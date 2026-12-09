# Upgrade fixture: SQLite dump made from release 548e71fc24cb320441c467e05d2b398ed8049296
# with the actual 1.1.8 database and stock actions, synthetic data only.
from contextlib import closing
import datetime as dt
from pathlib import Path
import sqlite3
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch

from test_support import load_db

db = load_db(Path(__file__).parent / "custom_components" / "einkauf_alpha")
AT = dt.datetime.fromisoformat("2030-02-12T12:00:00+00:00")
OLD_TABLES = (
    "catalog", "shopping", "alpha_settings", "stock_location", "stock_lot",
    "stock_article_target", "stock_receipt", "stock_movement", "stock_pending",
    "purchase_stats", "purchase_days",
)

V118_SQL = r'''
BEGIN TRANSACTION;
CREATE TABLE aliases (name_key text primary key, article_id text not null references catalog(id));
CREATE TABLE alpha_clear_batches (batch_id text primary key, scope text not null, expires_at text not null);
CREATE TABLE alpha_settings (id integer primary key check(id=1), undo_delay integer not null check(undo_delay between 0 and 300), appearance text not null default '{}');
INSERT INTO "alpha_settings" VALUES(1,120,'{}');
CREATE TABLE article_price_history (
  id text primary key,
  article_id text references catalog(id) on delete set null,
  article_name text not null,
  merchant text, price_on text not null, unit text not null,
  currency text not null check(currency glob '[A-Z][A-Z][A-Z]'),
  unit_price_1e4 integer not null check(typeof(unit_price_1e4)='integer' and unit_price_1e4>=0),
  receipt_line_id text unique references purchase_receipt_lines(id) on delete set null
 );
CREATE TABLE article_store (article_id text references catalog(id), store_id integer references stores(id), rule text not null, primary key(article_id,store_id));
CREATE TABLE barcode (code text primary key, article_id text not null references catalog(id), pack_qty real not null check(pack_qty>0));
CREATE TABLE catalog (
 id text primary key, name text not null, name_key text not null unique,
 category text not null, subgroup text, position integer not null,
 icon text, unit text not null default 'Stück', home_location text, default_store text check(default_store in ('aldi','lidl','bauer','dm')),
 catalog_edited integer not null default 0 check(catalog_edited in (0,1))
);
INSERT INTO "catalog" VALUES('assigned','Test-Tomaten','test-tomaten','Testgruppe',NULL,1,NULL,'Stück',NULL,NULL,0);
INSERT INTO "catalog" VALUES('unassigned','Test-Mehl','test-mehl','Testgruppe',NULL,2,NULL,'Stück',NULL,NULL,0);
CREATE TABLE catalog_display_order (path text primary key, items text not null);
CREATE TABLE catalog_group_meta (path text primary key, name text not null, icon text);
CREATE TABLE layout (position integer primary key, parent text not null, subgroup text, kind text not null);
CREATE TABLE purchase_days (
  product_key text not null references purchase_stats(product_key) on delete cascade,
  purchase_day text not null,
  primary key(product_key,purchase_day)
 );
INSERT INTO "purchase_days" VALUES('article:unassigned','2030-01-08');
INSERT INTO "purchase_days" VALUES('article:unassigned','2030-01-15');
INSERT INTO "purchase_days" VALUES('article:unassigned','2030-01-22');
INSERT INTO "purchase_days" VALUES('article:unassigned','2030-01-29');
INSERT INTO "purchase_days" VALUES('article:unassigned','2030-02-05');
CREATE TABLE purchase_receipt_lines (
  id text primary key,
  receipt_id text not null references purchase_receipts(id) on delete cascade,
  line_no integer not null check(typeof(line_no)='integer' and line_no>0),
  label text not null, barcode text,
  article_id text references catalog(id) on delete set null,
  quantity_milli integer check(quantity_milli is null or (typeof(quantity_milli)='integer' and quantity_milli<>0)),
  total_minor integer check(total_minor is null or typeof(total_minor)='integer'),
  unique(receipt_id,line_no)
 );
CREATE TABLE purchase_receipts (
  id text primary key, fingerprint text not null unique
  check(length(fingerprint)=64 and fingerprint not glob '*[^0-9a-f]*'),
  merchant text not null, purchased_on text not null,
  currency text not null check(currency glob '[A-Z][A-Z][A-Z]'),
  imported_at text not null
 );
CREATE TABLE purchase_stats (
  product_key text primary key,
  article_id text references catalog(id) on delete set null,
  article_name text not null,
  purchase_count integer not null check(purchase_count>=0),
  quantity_total integer not null check(quantity_total>=0)
 );
INSERT INTO "purchase_stats" VALUES('article:unassigned','unassigned','Test-Mehl',5,10);
CREATE TABLE shopping (
 id text primary key, position integer not null, article_id text references catalog(id),
 name text not null, qty integer not null check(qty between 1 and 999),
 complete integer not null default 0 check(complete in (0,1)), bought_at text,
 needed_on text, buy_from text, note text, source text not null, store text check(store in ('aldi','lidl','bauer','dm')), clear_batch text, qty_removed_at text, trip_current integer not null default 0 check(trip_current in (0,1)), split_parent_id text
);
INSERT INTO "shopping" VALUES('31be655e53a94037a6d0007dfca02fe4',1,'assigned','Test-Tomaten',2,1,'2030-02-12T11:50:00+00:00',NULL,NULL,'Synthetisch','alpha',NULL,NULL,NULL,1,NULL);
INSERT INTO "shopping" VALUES('70e4db20a859441caa463e717aee2a31',2,'assigned','Test-Tomaten',5,0,NULL,NULL,NULL,'Noch offen','alpha',NULL,NULL,NULL,0,NULL);
INSERT INTO "shopping" VALUES('e097773666514d2797800c9370b93278',2,'assigned','Test-Tomaten',4,1,'2030-02-12T12:00:00+00:00',NULL,NULL,'Noch offen','alpha',NULL,NULL,NULL,1,'70e4db20a859441caa463e717aee2a31');
INSERT INTO "shopping" VALUES('334fc10534a04bfaa328573541b41f09',3,'unassigned','Test-Mehl',3,1,'2030-02-12T12:00:00+00:00',NULL,NULL,'Synthetisch','alpha',NULL,NULL,NULL,1,NULL);
CREATE TABLE stock_article_target (
 article_id text primary key references catalog(id),
 location_id text not null references stock_location(id)
);
INSERT INTO "stock_article_target" VALUES('assigned','keller');
CREATE TABLE stock_location (
 id text primary key, label text not null unique
);
INSERT INTO "stock_location" VALUES('keller','Keller');
INSERT INTO "stock_location" VALUES('eba7427c8c514b2bb46ee2feba89bdc7','Test-Vorratskammer');
CREATE TABLE stock_lot (
 id text primary key, article_id text not null references catalog(id),
 location_id text not null references stock_location(id),
 units integer not null check(units>=0), expires_on text, reserved_for text, reserved_on text
);
INSERT INTO "stock_lot" VALUES('c0540b37212f4ab5a0466b52ab7edea1','assigned','keller',7,'2031-02-12','Testrezept',NULL);
INSERT INTO "stock_lot" VALUES('313950c6be35438483d30e085f11690f','assigned','keller',2,NULL,NULL,NULL);
CREATE TABLE stock_movement (
 id text primary key, lot_id text not null references stock_lot(id),
 delta integer not null check(delta<>0), reason text not null, source_id text, at text not null
);
INSERT INTO "stock_movement" VALUES('fe9b75bc8ce54b449bc0d03308de075e','c0540b37212f4ab5a0466b52ab7edea1',7,'Einlagerung',NULL,'2026-12-09T20:20:34.699060+00:00');
INSERT INTO "stock_movement" VALUES('771e490a2a374c77801c55a51dc469fb','313950c6be35438483d30e085f11690f',2,'Einkauf','31be655e53a94037a6d0007dfca02fe4','2026-12-09T20:20:34.872394+00:00');
CREATE TABLE stock_pending (
 purchase_id text primary key, article_id text not null references catalog(id),
 location_id text not null references stock_location(id),
 units integer not null check(units>0), ready_at text not null
);
INSERT INTO "stock_pending" VALUES('e097773666514d2797800c9370b93278','assigned','keller',4,'2030-02-12T12:02:00+00:00');
CREATE TABLE stock_receipt (
 id text primary key, lot_id text not null references stock_lot(id),
 units integer not null check(units>0), status text not null check(status in ('posted','reversed'))
);
INSERT INTO "stock_receipt" VALUES('31be655e53a94037a6d0007dfca02fe4','313950c6be35438483d30e085f11690f',2,'posted');
CREATE TABLE stores (id integer primary key, name text not null unique);
CREATE INDEX article_price_history_article_date on article_price_history(article_id,price_on);
CREATE INDEX stock_pick on stock_lot(article_id,location_id,expires_on);
CREATE INDEX stock_pending_due on stock_pending(ready_at);
CREATE INDEX alpha_clear_lookup on shopping(clear_batch) where clear_batch is not null;
COMMIT;
'''

class IntakeUpgradeTest(unittest.TestCase):
    def setUp(self):
        tmp = TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.path = Path(tmp.name) / "released-v118.sqlite"
        with closing(sqlite3.connect(self.path)) as d, d:
            d.executescript(V118_SQL)
            self.assertEqual(d.execute("pragma integrity_check").fetchone()[0], "ok")
            self.assertFalse(d.execute("pragma foreign_key_check").fetchall())
            self.assertIsNone(d.execute(
                "select name from sqlite_master where name='stock_incoming'"
            ).fetchone())
            self.columns = {
                name: [row[1] for row in d.execute(f"pragma table_info({name})")]
                for name in OLD_TABLES
            }
        clock = patch.object(db, "utcnow", return_value=AT)
        clock.start()
        self.addCleanup(clock.stop)

    def legacy_rows(self):
        # Compare all existing fields, allowing additive migration columns.
        with db.connect(self.path) as d:
            return {
                name: [tuple(row) for row in d.execute(
                    "select " + ", ".join(cols) + f" from {name} order by rowid"
                )]
                for name, cols in self.columns.items()
            }

    def assert_integrity(self, d):
        self.assertEqual(d.execute("pragma integrity_check").fetchone()[0], "ok")
        self.assertFalse(d.execute("pragma foreign_key_check").fetchall())

    def test_existing_stock_checkout_queue_and_forecast_survive_twice(self):
        before = self.legacy_rows()
        self.assertEqual(len(before["catalog"]), 2)
        self.assertEqual(len(before["stock_pending"]), 1)
        self.assertEqual(len(before["stock_receipt"]), 1)
        self.assertEqual(len(before["stock_lot"]), 2)
        self.assertEqual(len(before["purchase_days"]), 5)
        for _ in range(2):
            db.migrate(self.path)
            self.assertEqual(self.legacy_rows(), before)
            with db.connect(self.path) as d:
                self.assert_integrity(d)
                state = db.get_state(d)
                self.assertEqual(state["stock"]["incoming"], [])
                self.assertEqual(d.execute("select count(*) from stock_incoming").fetchone()[0], 0)
                self.assertEqual(sorted(
                    (r["article_id"], r["complete"], r["qty"]) for r in state["shopping"]
                ), [
                    ("assigned", 0, 5), ("assigned", 1, 2), ("assigned", 1, 4),
                    ("unassigned", 1, 3),
                ])
                self.assertEqual(db.purchase_insight(d, "unassigned"), {
                    "purchase_count": 6, "quantity_total": 13, "purchase_days": 6,
                    "mean_interval_days": 7.0, "next_purchase_day": "2030-02-19",
                })

    def test_assigned_legacy_pending_posts_once_only_after_undo_deadline(self):
        db.migrate(self.path)
        before = self.legacy_rows()
        ready = AT + dt.timedelta(seconds=120)
        with db.connect(self.path) as d:
            purchase, item, location, quantity, cutoff = before["stock_pending"][0]
            self.assertEqual((item, location, quantity, cutoff),
                             ("assigned", "keller", 4, ready.isoformat()))
            self.assertEqual(db.stock.finalize_due(
                d, (ready - dt.timedelta(seconds=1)).isoformat()), 0)
            self.assertEqual(db.stock.finalize_due(d, ready.isoformat()), 1)
        db.migrate(self.path)
        with db.connect(self.path) as d:
            self.assertEqual(db.stock.finalize_due(d, ready.isoformat()), 0)
            self.assertEqual(db.get_state(d)["stock"]["incoming"], [])
            self.assertEqual(d.execute(
                "select count(*) from stock_movement where source_id=?", (purchase,)
            ).fetchone()[0], 1)
            self.assertEqual(d.execute(
                "select units,status from stock_receipt where id=?", (purchase,)
            ).fetchone()[:], (4, "posted"))
            self.assertEqual(d.execute(
                "select article_id, location_id, sum(units) from stock_lot group by 1,2"
            ).fetchone()[:], ("assigned", "keller", 13))
            self.assert_integrity(d)


if __name__ == "__main__":
    unittest.main()
