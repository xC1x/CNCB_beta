"""Inventory and durable purchase-to-stock workflow for local Alpha storage."""
import datetime as dt
import sqlite3
import uuid
from contextlib import contextmanager

SCHEMA = """
create table if not exists stock_location (
 id text primary key, label text not null unique
);
create table if not exists stock_article_target (
 article_id text primary key references catalog(id),
 location_id text not null references stock_location(id)
);
create table if not exists stock_lot (
 id text primary key, article_id text not null references catalog(id),
 location_id text not null references stock_location(id),
 units integer not null check(units>=0), expires_on text, reserved_for text, reserved_on text
);
create index if not exists stock_pick on stock_lot(article_id,location_id,expires_on);
create table if not exists stock_receipt (
 id text primary key, lot_id text not null references stock_lot(id),
 units integer not null check(units>0), status text not null check(status in ('posted','reversed'))
);
create table if not exists stock_movement (
 id text primary key, lot_id text not null references stock_lot(id),
 delta integer not null check(delta<>0), reason text not null, source_id text, at text not null
);
"""
class StockError(ValueError): pass

def install(db):
    db.execute("pragma foreign_keys=on")
    db.executescript(SCHEMA)

@contextmanager
def write(db):
    db.execute("begin immediate")
    try:
        yield
        db.commit()
    except Exception:
        db.rollback()
        raise

def amount(n):
    if type(n) is not int or not 1<=n<=1000000:
        raise StockError("Menge muss eine positive ganze Zahl sein.")
    return n

def checked_date(value):
    if value is not None:
        try:
            if dt.date.fromisoformat(value).isoformat()!=value: raise ValueError
        except (ValueError,TypeError):
            raise StockError("Bitte ein gültiges Datum angeben.") from None
    return value

def set_location(db, identifier, label):
    if not isinstance(identifier,str) or not identifier.strip() or not isinstance(label,str) or not label.strip():
        raise StockError("Lagerort fehlt.")
    with write(db):
        db.execute("insert into stock_location values(?,?) on conflict(id) do update set label=excluded.label",(identifier,label.strip()))

def set_target(db, article, location):
    with write(db):
        if location is None:
            db.execute("delete from stock_article_target where article_id=?",(article,))
        else:
            db.execute("insert into stock_article_target values(?,?) on conflict(article_id) do update set location_id=excluded.location_id",(article,location))

def movement(db, lot, delta, reason, source=None):
    db.execute("insert into stock_movement values(?,?,?,?,?,?)",(uuid.uuid4().hex,lot,delta,reason,source,dt.datetime.now(dt.timezone.utc).isoformat()))

def _put(db, article, location, units, expiry=None, reserved_for=None, reserved_on=None, source=None, reason="Einlagerung"):
    lot=uuid.uuid4().hex
    db.execute("insert into stock_lot values(?,?,?,?,?,?,?)",(lot,article,location,units,expiry,reserved_for,reserved_on))
    movement(db,lot,units,reason,source)
    return lot

def put(db, article, location, units, expiry=None, reserved_for=None, reserved_on=None):
    expiry=checked_date(expiry); reserved_on=checked_date(reserved_on); units=amount(units)
    if reserved_for is not None:
        if not isinstance(reserved_for,str) or not reserved_for.strip() or len(reserved_for)>150:
            raise StockError("Reservierung ungültig.")
        reserved_for=reserved_for.strip()
    with write(db):
        return _put(db,article,location,units,expiry,reserved_for,reserved_on)

def take(db, article, location, units):
    units=amount(units)
    with write(db):
        return _take_free(db,article,location,units,"Auslagerung")

def _take_free(db, article, location, units, reason, source=None):
    lots=db.execute("""select id,units from stock_lot where article_id=? and location_id=? and units>0
       and reserved_for is null and reserved_on is null
       order by expires_on is null,expires_on,rowid""",(article,location)).fetchall()
    if sum(n for _,n in lots)<units: raise StockError("Nicht genug freier Bestand in diesem Lager.")
    remaining=units
    for lot,available in lots:
        n=min(available,remaining)
        db.execute("update stock_lot set units=units-? where id=?",(n,lot))
        movement(db,lot,-n,reason,source)
        remaining-=n
        if not remaining: break
    return units

def scan_out(db, barcode, location="keller"):
    if not isinstance(barcode,str) or not barcode.strip(): raise StockError("Barcode fehlt.")
    with write(db):
        row=db.execute("select article_id,pack_qty from barcode where code=?",(barcode.strip(),)).fetchone()
        if row is None: raise StockError("Unbekannter Barcode.")
        article,pack=row
        if not pack or not float(pack).is_integer(): raise StockError("Die Packungsmenge braucht eine ganze Stückzahl.")
        return _take_free(db,article,location,amount(int(pack)),"Barcode-Auslagerung",barcode.strip())

def post_purchase(db, purchase_id, article, units):
    """Call only after the correction window; one stock receipt per purchase."""
    units=amount(units)
    with write(db):
        prior=db.execute("select lot_id,units,status from stock_receipt where id=?",(purchase_id,)).fetchone()
        if prior and prior[2]=="posted": return {"status":"already_posted","lot_id":prior[0]}
        target=db.execute("select location_id from stock_article_target where article_id=?",(article,)).fetchone()
        if not target: return {"status":"needs_location"}
        lot=_put(db,article,target[0],units,source=purchase_id,reason="Einkauf")
        db.execute("insert into stock_receipt values(?,?,?,'posted') on conflict(id) do update set lot_id=excluded.lot_id,units=excluded.units,status='posted'",(purchase_id,lot,units))
        return {"status":"posted","lot_id":lot}

def reverse_purchase(db,purchase_id):
    with write(db):
        return _reverse_purchase(db,purchase_id)


def _reverse_purchase(db,purchase_id):
        row=db.execute("""select r.lot_id,r.units,l.units,r.status from stock_receipt r join stock_lot l on l.id=r.lot_id
                         where r.id=?""",(purchase_id,)).fetchone()
        if row is None or row[3]=="reversed": return False
        lot,booked,rest,_=row
        if rest<booked: raise StockError("Bestand wurde bereits verwendet. Korrektur bitte manuell klären.")
        db.execute("update stock_lot set units=units-? where id=?",(booked,lot))
        movement(db,lot,-booked,"Einkauf rückgängig",purchase_id)
        db.execute("update stock_receipt set status='reversed' where id=?",(purchase_id,))
        return True

def balances(db):
    return [dict(zip(("article_id","location_id","total","reserved","free"),r)) for r in db.execute("""
        select article_id,location_id,sum(units),
          sum(case when reserved_for is not null or reserved_on is not null then units else 0 end),
          sum(case when reserved_for is null and reserved_on is null then units else 0 end)
        from stock_lot group by article_id,location_id having sum(units)>0 order by article_id,location_id
    """)]

# Pending purchases are persisted even if the shopping position gets archived.
QUEUE_SCHEMA = """create table if not exists stock_pending (
 purchase_id text primary key, article_id text not null references catalog(id),
 location_id text not null references stock_location(id),
 units integer not null check(units>0), ready_at text not null
)"""
DUE_SCHEMA = "create index if not exists stock_pending_due on stock_pending(ready_at)"


def enqueue(db, purchase_id, article, units, ready_at):
    target = db.execute("select location_id from stock_article_target where article_id=?", (article,)).fetchone()
    if target:
        db.execute("insert into stock_pending values(?,?,?,?,?)", (purchase_id, article, target[0], units, ready_at))


def finalize_due(db, now):
    """Atomically consume due entries; restarts cannot post them twice."""
    if not db.execute("select 1 from stock_pending where ready_at<=? limit 1", (now,)).fetchone():
        return 0
    with write(db):
        rows = db.execute("select * from stock_pending where ready_at<=? order by ready_at,purchase_id", (now,)).fetchall()
        for row in rows:
            purchase, article, location, units, _ = row
            lot = _put(db, article, location, units, source=purchase, reason="Einkauf")
            if db.execute("select 1 from shopping where id=? and complete=1", (purchase,)).fetchone():
                db.execute("insert into stock_receipt values(?,?,?,'posted')", (purchase, lot, units))
            db.execute("delete from stock_pending where purchase_id=?", (purchase,))
    return len(rows)


def cancel_checkout(db, purchase):
    """Run inside shopping undo's transaction, including failure rollback."""
    db.execute("delete from stock_pending where purchase_id=?", (purchase,))
    _reverse_purchase(db, purchase)
    db.execute("delete from stock_receipt where id=?", (purchase,))


def require_item(db, article):
    if not isinstance(article, str) or not db.execute("select 1 from catalog where id=?", (article,)).fetchone():
        raise StockError("Bitte einen Artikel auswählen.")


def require_location(db, location):
    if not isinstance(location, str) or not db.execute("select 1 from stock_location where id=?", (location,)).fetchone():
        raise StockError("Bitte einen Lagerort auswählen.")


def stock_state(db):
    locations = [dict(r) for r in db.execute("select id,label from stock_location order by label collate nocase")]
    lots = [dict(r) for r in db.execute("""select l.id,l.article_id,l.location_id,l.units,l.expires_on,l.reserved_for,l.reserved_on
        from stock_lot l join catalog c on c.id=l.article_id where l.units>0
        order by c.name collate nocase,l.expires_on is null,l.expires_on,l.rowid""")]
    return {"locations": locations, "lots": lots, "targets": dict(db.execute(
        "select article_id,location_id from stock_article_target"
    )), "pending": db.execute("select count(*) from stock_pending").fetchone()[0]}


def change(db, q):
    action = q["action"]
    if action == "stock_location_add":
        name = q.get("name")
        if not isinstance(name, str) or not 1<=len(name.strip())<=60 or any(ord(c)<32 for c in name):
            raise StockError("Lagerort braucht einen gültigen Namen (max. 60 Zeichen).")
        name = name.strip()
        with write(db):
            if any(row[0].casefold()==name.casefold() for row in db.execute("select label from stock_location")):
                raise StockError("Der Lagerort existiert bereits.")
            db.execute("insert into stock_location values(?,?)", (uuid.uuid4().hex,name))
        return {"ok": True}
    location = q.get("location_id")
    if action == "stock_scan_out":
        require_location(db, location)
        return {"ok": True, "units": scan_out(db, q.get("barcode"), location)}
    article = q.get("article_id")
    require_item(db, article)
    if action == "stock_barcode_set":
        code=q.get("barcode")
        if not isinstance(code,str) or not 1<=len(code.strip())<=120 or any(ord(c)<32 for c in code):
            raise StockError("Bitte einen gültigen Barcode eingeben.")
        units=amount(q.get("qty"))
        with write(db):
            prior=db.execute("select article_id from barcode where code=?",(code.strip(),)).fetchone()
            if prior and prior[0]!=article: raise StockError("Der Barcode ist bereits einem anderen Artikel zugeordnet.")
            db.execute("insert into barcode values(?,?,?) on conflict(code) do update set pack_qty=excluded.pack_qty",
                       (code.strip(),article,units))
    elif action == "stock_target":
        if location is not None:
            require_location(db, location)
        set_target(db, article, location)
    elif action == "stock_in":
        require_location(db, location)
        put(db, article, location, q.get("qty"), q.get("expires_on"),
            q.get("reserved_for"), q.get("reserved_on"))
    elif action == "stock_out":
        require_location(db, location)
        take(db, article, location, q.get("qty"))
    else:
        raise StockError("Unbekannte Lageraktion.")
    return {"ok": True}
