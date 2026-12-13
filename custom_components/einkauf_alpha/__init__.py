"""Separate, administrator-only shopping alpha."""
from asyncio import Lock
from datetime import timedelta
from pathlib import Path
import json
import logging
import sqlite3
from urllib.parse import urlsplit
import aiohttp
import voluptuous as vol
from homeassistant.components import panel_custom, websocket_api as ws
from homeassistant.components.frontend import async_panel_exists, async_remove_panel
from homeassistant.exceptions import ConfigEntryNotReady
from homeassistant.components.http import StaticPathConfig
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from homeassistant.helpers.event import async_track_time_interval
from . import stock
from .database import SCHEMA, STORES, ValidationError, change, connect, get_state, migrate, utcnow

DOMAIN = "einkauf_alpha"
_LOGGER = logging.getLogger(__name__)
# Use a dedicated route: legacy YAML installations may already own /einkauf-alpha.
_PANEL = "einkauf-alpha-app"
_PANEL_ASSET = "/api/einkauf_alpha/panel.js"
_PANEL_VERSION = "1.1.9"
_SETUP = f"{DOMAIN}_setup"
CONFIG_SCHEMA = vol.Schema({vol.Optional(DOMAIN): vol.Schema({
    vol.Optional("api_url"): cv.string,
    vol.Optional("api_token"): cv.string,
})}, extra=vol.ALLOW_EXTRA)

def read_reference(path):
    """Read the prebuilt internal presentation data, never a public asset."""
    try:
        with path.open("rb") as f: content=f.read(2*1024*1024+1)
        if len(content)>2*1024*1024: raise ValueError("Alpha reference exceeds size limit")
        data=json.loads(content.decode("utf-8-sig"))
        if not isinstance(data,dict) or any(type(data.get(k)) is not t for k,t in (
            ("articles",dict),("groups",dict),("layout",list),("style",dict)
        )): raise ValueError("Invalid Alpha reference")
        return {k:data[k] for k in ("articles","groups","layout","style")}
    except FileNotFoundError:
        return None
    except (ValueError,OSError,RecursionError):
        _LOGGER.warning("Optionale Alpha-Katalogvorlage konnte nicht geladen werden")
        return None

class LocalStore:
    def __init__(self, path): self.path, self.reference = path, None
    def initialize(self):
        if not self.path.exists():
            with connect(self.path) as db:
                db.executescript(SCHEMA)
        if not self.path.is_file(): raise OSError("Alpha database is unavailable")
        migrate(self.path)
    def process_stock(self):
        with connect(self.path) as d:
            now = utcnow().isoformat()
            return stock.finalize_due(d,now) + stock.announce_ready(d,now)
    def _state(self):
        if not self.path.is_file(): raise OSError("Alpha database is unavailable")
        with connect(self.path) as d:
            return get_state(d)
    def _change(self, action):
        if not self.path.is_file(): raise OSError("Alpha database is unavailable")
        with connect(self.path) as d: return change(d,action,reference=self.reference)
    async def run(self,hass,action):
        if action is None: return await hass.async_add_executor_job(self._state)
        return await hass.async_add_executor_job(self._change,action)

class RemoteStore:
    def __init__(self, origin, token):
        u=urlsplit(origin)
        if u.scheme != "https" or not u.hostname or u.username or u.password or u.query or u.fragment or u.path not in ("","/"):
            raise ValueError("Alpha-API braucht einen festen HTTPS-Ursprung.")
        self.origin=origin.rstrip("/")
        self.token=token
    async def run(self,hass,action):
        session=async_get_clientsession(hass)
        async with session.request("GET" if action is None else "POST",
            self.origin + ("/api/state" if action is None else "/api/change"),
            json=action, headers={"Authorization":"Bearer "+self.token},
            allow_redirects=False, timeout=aiohttp.ClientTimeout(total=7)) as response:
            if response.status != 200: raise OSError("Alpha-API ist nicht verfügbar.")
            return await response.json()

async def async_setup(hass, config):
    """Keep the original YAML path available without requiring it."""
    if DOMAIN not in config:
        return True
    try:
        await _activate(hass, config[DOMAIN] or {})
    except (OSError, ValueError, sqlite3.Error):
        _LOGGER.error("Einkaufsliste Alpha konnte nicht eingerichtet werden")
        return False
    return True


async def async_setup_entry(hass, entry):
    """Enable a new local list from the UI; never ask for credentials."""
    if DOMAIN in hass.data:
        _LOGGER.error("Einkaufsliste Alpha ist bereits eingerichtet")
        return False
    try:
        await _activate(hass, {})
    except (OSError, ValueError, sqlite3.Error) as err:
        raise ConfigEntryNotReady("Einkaufslisten-Datenbank ist nicht verfügbar") from err
    return True


async def _activate(hass, opt):
    url, token = opt.get("api_url"), opt.get("api_token")
    if bool(url) != bool(token):
        raise ValueError("External storage settings are incomplete")
    store = RemoteStore(url, token) if url else LocalStore(
        Path(hass.config.path(".storage", "einkauf_alpha.sqlite"))
    )
    if not url:
        await hass.async_add_executor_job(store.initialize)
        await store.run(hass, None)

    reference = await hass.async_add_executor_job(
        read_reference, Path(hass.config.path(".storage", "einkauf_alpha_reference.json"))
    )
    if isinstance(store, LocalStore): store.reference = reference
    flags = hass.data.setdefault(_SETUP, set())
    if not async_panel_exists(hass, _PANEL):
        if "static" not in flags:
            await hass.http.async_register_static_paths([
                StaticPathConfig(_PANEL_ASSET, str(Path(__file__).with_name("panel.js")), False)
            ])
            flags.add("static")
        await panel_custom.async_register_panel(
            hass, frontend_url_path=_PANEL,
            webcomponent_name="cncb-einkauf-alpha-panel", module_url=f"{_PANEL_ASSET}?v={_PANEL_VERSION}",
            config={"version": _PANEL_VERSION},
            sidebar_title="Einkaufsliste Alpha (Marketplace)", sidebar_icon="mdi:cart-outline",
            require_admin=True,
        )
        flags.add("panel")
    if "websocket" not in flags:
        ws.async_register_command(hass, ws_state)
        ws.async_register_command(hass, ws_change)
        flags.add("websocket")
    lock = Lock()
    if not url:
        async def tick_stock(_now):
            try:
                async with lock:
                    posted=await hass.async_add_executor_job(store.process_stock)
                if posted: hass.bus.async_fire("einkauf_alpha_updated")
            except (OSError, sqlite3.Error):
                _LOGGER.warning("Offene Lagerbuchungen konnten nicht ausgeführt werden")
        flags.add(("stock_timer",async_track_time_interval(hass,tick_stock,timedelta(seconds=10))))
    hass.data[DOMAIN] = (store, lock, reference)


async def async_unload_entry(hass, entry):
    """Hide the sidebar on unload; local data is deliberately retained."""
    flags = hass.data.get(_SETUP, set())
    if "panel" in flags:
        async_remove_panel(hass, _PANEL, warn_if_unknown=False)
        flags.discard("panel")
    for timer in [entry for entry in flags if isinstance(entry,tuple) and entry[0]=="stock_timer"]:
        timer[1]()
        flags.discard(timer)
    hass.data.pop(DOMAIN, None)
    return True


async def _run(hass,connection,msg,action):
    runtime = hass.data.get(DOMAIN)
    if runtime is None:
        connection.send_error(msg["id"], "unavailable", "Die Einkaufsliste ist nicht eingerichtet.")
        return
    try:
        store, lock, reference=runtime
        async with lock: result=await store.run(hass,action)
        if action is None and reference is not None and msg.get("include_reference", True): result={**result,"reference":reference}
    except ValidationError as error:
        connection.send_error(msg["id"],"invalid_value",str(error))
    except (ValueError,TypeError):
        connection.send_error(msg["id"],"invalid_value","Eingabe ungültig.")
    except (OSError,sqlite3.Error,aiohttp.ClientError,TimeoutError):
        connection.send_error(msg["id"],"unavailable","Die Alpha-Datenbank ist gerade nicht erreichbar.")
    else:
        if action is not None and action.get("action") not in {"catalog_group_preview","purchase_insight"}:
            hass.bus.async_fire('einkauf_alpha_updated')
        connection.send_result(msg["id"],result)

@ws.require_admin
@ws.async_response
@ws.websocket_command({"type":"einkauf_alpha/state",vol.Optional("include_reference",default=True):bool})
async def ws_state(hass,connection,msg):
    await _run(hass,connection,msg,None)

@ws.require_admin
@ws.async_response
@ws.websocket_command({"type":"einkauf_alpha/change",
    "data":vol.Schema({
        "action":vol.In(("add","complete","undo","catalog_save","catalog_set_store","settings_save","clear_open","undo_clear","adjust_qty","reset_qty","clear_done","catalog_group_save","catalog_order_save","catalog_group_preview","catalog_delete","catalog_group_delete","catalog_group_move","complete_qty","purchase_insight","stock_location_add","stock_target","stock_in","stock_out","stock_scan_out","stock_barcode_set","stock_assign")),
        vol.Optional("article_id"):str,vol.Optional("id"):str,vol.Optional("name"):str,
        vol.Optional("qty"):int,vol.Optional("needed_on"):str,vol.Optional("buy_from"):str,
        vol.Optional("note"):str,
        vol.Optional("category"):str,
        vol.Optional("subgroup"):vol.Any(None,str),
        vol.Optional("icon"):vol.Any(None,str),
        vol.Optional("default_store"):vol.Any(None,vol.In(STORES)),
        vol.Optional("store_override"):vol.Any(None,vol.In(STORES)),
        vol.Optional("scope"):str, vol.Optional("planned_for"):str,
        vol.Optional("batch_id"):str,
        vol.Optional("undo_delay"):int,vol.Optional("appearance"):dict,
        vol.Optional("path"):str,vol.Optional("target_parent"):str,vol.Optional("items"):[str],
        vol.Optional("group_icons"):{str:vol.Any(None,str)},
        vol.Optional("qty_delta"):int,
        vol.Optional("location_id"):vol.Any(None,str),vol.Optional("expires_on"):str,
        vol.Optional("stock_location_id"):vol.Any(None,str),vol.Optional("purchase_id"):str,
        vol.Optional("reserved_for"):str,vol.Optional("reserved_on"):str,vol.Optional("barcode"):str
    })})
async def ws_change(hass,connection,msg):
    await _run(hass,connection,msg,msg["data"])
