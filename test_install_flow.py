"""Offline contract checks for UI setup and the actual SQLite-backed lifecycle."""
import asyncio
import ast
from contextlib import contextmanager
from importlib.util import module_from_spec, spec_from_file_location
from pathlib import Path
import sqlite3
from tempfile import TemporaryDirectory
from types import SimpleNamespace
import unittest

COMPONENT = Path(__file__).parent / "custom_components" / "einkauf_alpha"
DOMAIN = "einkauf_alpha"
STORE = "einkauf_alpha_setup"
spec = spec_from_file_location("einkauf_alpha_test_db", COMPONENT / "database.py")
db = module_from_spec(spec)
spec.loader.exec_module(db)


def code(filename, names, scope):
    path = COMPONENT / filename
    nodes = ast.parse(path.read_text(encoding="utf-8")).body
    selected = [node for node in nodes if getattr(node, "name", "") in names]
    exec(compile(ast.Module(body=selected, type_ignores=[]), str(path), "exec"), scope)
    return scope


class ConfigFlow:
    def __init_subclass__(cls, **kwargs):
        cls.domain = kwargs["domain"]

    def _async_current_entries(self):
        return self.entries

    def async_abort(self, reason):
        return "abort", reason

    def async_show_form(self, step_id, data_schema):
        return "form", step_id, data_schema

    async def async_set_unique_id(self, value):
        self.unique_id = value

    def _abort_if_unique_id_configured(self):
        if self.entries:
            raise RuntimeError("duplicate")

    def async_create_entry(self, title, data):
        return "create", title, data


class TestUISetup(unittest.IsolatedAsyncioTestCase):
    async def test_empty_form_single_local_entry(self):
        env = code("config_flow.py", {"EinkaufAlphaConfigFlow"}, {
            "DOMAIN": DOMAIN, "config_entries": SimpleNamespace(ConfigFlow=ConfigFlow),
            "vol": SimpleNamespace(Schema=lambda value: value),
        })
        flow = env["EinkaufAlphaConfigFlow"]()
        flow.hass = SimpleNamespace(data={})
        flow.entries = []
        self.assertEqual(await flow.async_step_user(), ("form", "user", {}))
        self.assertEqual(await flow.async_step_user({}), ("create", "Einkaufsliste Alpha", {}))
        self.assertEqual(flow.unique_id, DOMAIN)
        flow.entries = [object()]
        self.assertEqual(await flow.async_step_user(), ("abort", "already_configured"))
        flow.entries.clear()
        flow.hass.data[DOMAIN] = object()
        self.assertEqual(await flow.async_step_user(), ("abort", "already_configured"))

    async def test_actual_sqlite_panel_registration_and_reload_with_legacy_panel(self):
        with TemporaryDirectory() as temp:
            path = Path(temp)
            (path / ".storage").mkdir()
            old_panel = {"module_url": "/local/legacy-shopping.js"}
            state = {"routes": [], "panels": {"einkauf-alpha": old_panel}, "commands": []}

            async def routes(configs):
                state["routes"].extend(configs)

            async def panel(_hass, **options):
                state["panels"][options["frontend_url_path"]] = options

            async def job(fn, *args):
                return fn(*args)

            hass = SimpleNamespace(data={}, config=SimpleNamespace(path=lambda *parts: str(path.joinpath(*parts))),
                async_add_executor_job=job, http=SimpleNamespace(async_register_static_paths=routes))
            fake = {
                "DOMAIN": DOMAIN, "_SETUP": STORE, "_PANEL": "einkauf-alpha-app", "_PANEL_ASSET": "/api/einkauf_alpha/panel.js",
                "_PANEL_VERSION": "1.1.6",
                "__file__": str(COMPONENT / "__init__.py"), "Path": Path, "sqlite3": sqlite3, "Lock": asyncio.Lock,
                "ConfigEntryNotReady": RuntimeError, "_LOGGER": SimpleNamespace(error=lambda *_: None),
                "panel_custom": SimpleNamespace(async_register_panel=panel), "StaticPathConfig": lambda *p: p,
                "async_panel_exists": lambda _, name: name in state["panels"],
                "async_remove_panel": lambda _, name, **opts: state["panels"].pop(name),
                "read_reference": lambda _: None, "ws_state": "state", "ws_change": "change",
                "ws": SimpleNamespace(async_register_command=lambda _, cmd: state["commands"].append(cmd)),
            }
            fake.update({item:getattr(db,item) for item in ("SCHEMA", "connect", "migrate", "get_state", "change")})
            env = code("__init__.py", {"LocalStore", "async_setup", "async_setup_entry", "_activate", "async_unload_entry"}, fake)
            db_path = path / ".storage" / "einkauf_alpha.sqlite"
            self.assertTrue(await env["async_setup"](hass, {}))
            self.assertFalse(db_path.exists())
            self.assertTrue(await env["async_setup_entry"](hass, object()))
            self.assertTrue(state["panels"]["einkauf-alpha-app"]["require_admin"])
            self.assertTrue(state["panels"]["einkauf-alpha-app"]["module_url"].endswith("?v=1.1.6"))
            self.assertEqual(state["panels"]["einkauf-alpha-app"]["config"]["version"],"1.1.6")
            self.assertEqual(state["panels"]["einkauf-alpha"], old_panel)
            self.assertEqual(state["panels"]["einkauf-alpha-app"]["webcomponent_name"], "cncb-einkauf-alpha-panel")
            self.assertEqual(len(state["routes"]), 1)
            self.assertEqual(state["commands"], ["state", "change"])
            local = hass.data[DOMAIN][0]
            local._change({"action": "catalog_group_save", "path": "Test", "name": "Test"})
            self.assertFalse(await env["async_setup_entry"](hass, object()))
            self.assertTrue(await env["async_unload_entry"](hass, object()))
            self.assertEqual(state["panels"], {"einkauf-alpha": old_panel})
            self.assertTrue(db_path.exists())
            self.assertTrue(await env["async_setup_entry"](hass, object()))
            self.assertIn("Test", hass.data[DOMAIN][0]._state()["group_meta"])
            self.assertEqual(state["panels"]["einkauf-alpha"], old_panel)
            self.assertEqual(state["panels"]["einkauf-alpha-app"]["webcomponent_name"], "cncb-einkauf-alpha-panel")
            self.assertEqual(len(state["routes"]), 1)
            self.assertEqual(state["commands"], ["state", "change"])

    async def test_unavailable_runtime_returns_error(self):
        env = code("__init__.py", {"_run"}, {"DOMAIN": DOMAIN})
        errors = []
        await env["_run"](SimpleNamespace(data={}), SimpleNamespace(send_error=lambda *args:errors.append(args)), {"id": 7}, None)
        self.assertEqual(errors[0][:2], (7, "unavailable"))


if __name__ == "__main__":
    unittest.main()
