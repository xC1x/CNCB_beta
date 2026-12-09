
"""Acceptance tests for the durable incoming stock inbox."""
from concurrent.futures import ThreadPoolExecutor
from datetime import timedelta
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Barrier
import unittest

from test_support import load_db

db = load_db(Path(__file__).parent / "custom_components" / "einkauf_alpha")


class IntakeTest(unittest.TestCase):
    def setUp(self):
        tmp = TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.path = Path(tmp.name) / "alpha.sqlite"
        with db.connect(self.path) as conn:
            conn.executescript(db.SCHEMA)
            conn.execute("insert into catalog(id,name,name_key,category,position) values('abc','Tomaten','tomaten','Obst',1)")
            conn.execute("insert into catalog(id,name,name_key,category,position) values('def','Gurken','gurken','Obst',2)")
        db.migrate(self.path)

    def act(self, action, **data):
        with db.connect(self.path) as conn:
            return db.change(conn, {"action": action, **data})

    def state(self):
        with db.connect(self.path) as conn:
            self.assertFalse(conn.execute("pragma foreign_key_check").fetchall())
            self.assertEqual(conn.execute("pragma integrity_check").fetchone()[0], "ok")
            return db.get_state(conn)

    def buy(self, *, article_id="abc", name="Freitext", qty=6, part=None):
        self.act("add", article_id=article_id, name=name, qty=qty)
        with db.connect(self.path) as conn:
            checkout = conn.execute("select id from shopping where complete=0 order by position desc").fetchone()[0]
        if part is None:
            return self.act("complete", id=checkout)
        return self.act("complete_qty", id=checkout, qty=part)

    def assign(self, incoming, **kw):
        return self.act("stock_assign", purchase_id=incoming["purchase_id"], location_id="keller", **kw)

    def test_partial_to_inbox_and_back_after_post(self):
        self.act("settings_save", undo_delay=0)
        checked = self.buy(part=2)
        state = self.state()
        item, = state["stock"]["incoming"]
        self.assertEqual((checked["remaining_qty"], item["units"], item["article_id"], item["ready"]), (4, 2, "abc", True))
        self.assertEqual(self.assign(item)["status"], "posted")
        self.assertEqual(self.assign(item)["status"], "already_posted")
        self.assertEqual(self.state()["stock"]["lots"][0]["units"], 2)
        self.act("undo", id=checked["completed_id"])
        state = self.state()
        self.assertEqual(state["stock"]["lots"], [])
        self.assertEqual([r["qty"] for r in state["shopping"] if not r["complete"]], [6])
        self.assertEqual(state["stock"]["incoming"], [])

    def test_wait_then_announce_exactly_once_and_undo_before_post(self):
        self.act("settings_save", undo_delay=300)
        checked = self.buy()
        item, = self.state()["stock"]["incoming"]
        self.assertFalse(item["ready"])
        with self.assertRaises(db.ValidationError):
            self.assign(item)
        with db.connect(self.path) as conn:
            future = (db.utcnow() + timedelta(days=1)).isoformat()
            self.assertEqual(db.stock.announce_ready(conn, db.utcnow().isoformat()), 0)
            self.assertEqual(db.stock.announce_ready(conn, future), 1)
            self.assertEqual(db.stock.announce_ready(conn, future), 0)
        self.act("undo", id=checked["completed_id"])
        self.assertEqual(self.state()["stock"]["incoming"], [])

    def test_clear_and_restart_retain_freetext_and_no_duplicate_lot(self):
        self.act("settings_save", undo_delay=0)
        self.buy(article_id=None, name="Marktware", qty=5)
        item, = self.state()["stock"]["incoming"]
        self.assertIsNone(item["article_id"])
        self.assertEqual(item["name"], "Marktware")
        self.act("clear_done", scope="all")
        db.migrate(self.path)
        self.assertEqual(self.state()["stock"]["incoming"], [item])
        self.assertEqual(self.state()["shopping"], [])
        with self.assertRaises(db.ValidationError):
            self.assign(item)
        new = self.act("catalog_save", name="Marktware", category="Obst")["article_id"]
        self.assertEqual(self.assign(item, article_id=new)["units"], 5)
        self.assertEqual(self.assign(item, article_id=new)["status"], "already_posted")
        state = self.state()
        self.assertEqual([(r["article_id"], r["units"]) for r in state["stock"]["lots"]], [(new, 5)])
        self.assertNotIn(new, state["stock"]["targets"])

    def test_stale_request_after_recheckout_does_not_assign_new_generation(self):
        self.act("settings_save", undo_delay=0)
        first = self.buy()
        old, = self.state()["stock"]["incoming"]
        self.act("undo", id=first["completed_id"])
        again = self.act("complete", id=first["completed_id"])
        item, = self.state()["stock"]["incoming"]
        self.assertEqual(first["completed_id"], again["completed_id"])
        self.assertNotEqual(item["purchase_id"], old["purchase_id"])
        with self.assertRaises(db.ValidationError):
            self.assign(old)
        self.assertEqual(self.state()["stock"]["lots"], [])
        self.assertEqual(self.assign(item)["status"], "posted")
        self.act("undo", id=again["completed_id"])
        with self.assertRaises(db.ValidationError):
            self.assign(item)

    def test_concurrent_assign_books_one_lot_and_blocks_undo_after_use(self):
        self.act("settings_save", undo_delay=0)
        checked = self.buy(qty=3)
        item, = self.state()["stock"]["incoming"]
        start = Barrier(2)

        def client():
            start.wait(timeout=5)
            return self.assign(item)["status"]

        with ThreadPoolExecutor(max_workers=2) as pool:
            clients = [pool.submit(client), pool.submit(client)]
            self.assertEqual(sorted(f.result(timeout=12) for f in clients), ["already_posted", "posted"])
        self.assertEqual(len(self.state()["stock"]["lots"]), 1)
        self.act("stock_location_add", name="Schrank")
        alternate = next(r["id"] for r in self.state()["stock"]["locations"] if r["label"] == "Schrank")
        with self.assertRaises(db.ValidationError):
            self.act("stock_assign", purchase_id=item["purchase_id"], location_id=alternate)
        self.act("stock_out", article_id="abc", location_id="keller", qty=1)
        with self.assertRaises(db.ValidationError):
            self.act("undo", id=checked["completed_id"])
        state = self.state()
        self.assertEqual(state["stock"]["lots"][0]["units"], 2)
        self.assertTrue(state["shopping"][0]["complete"])

    def test_invalid_assignments_preserve_pending_purchase(self):
        self.act("settings_save", undo_delay=0)
        self.buy()
        item, = self.state()["stock"]["incoming"]
        for q in (
            {"purchase_id": "", "location_id": "keller"},
            {"purchase_id": "unknown", "location_id": "keller"},
            {"purchase_id": item["purchase_id"], "location_id": "invalid"},
            {"purchase_id": item["purchase_id"], "location_id": "keller", "article_id": "def"},
        ):
            with self.subTest(q=q), self.assertRaises(db.ValidationError):
                self.act("stock_assign", **q)
        with self.assertRaises(db.ValidationError):
            self.act("catalog_delete", article_id="abc")
        self.assertEqual(self.state()["stock"]["incoming"], [item])
        self.assertEqual(self.state()["stock"]["lots"], [])

    def test_catalog_save_target_preserved_cleared_and_rolled_back(self):
        params = dict(article_id="abc", name="Tomaten", category="Obst")
        self.act("catalog_save", **params, stock_location_id="keller")
        self.act("catalog_save", **params)
        self.assertEqual(self.state()["stock"]["targets"], {"abc": "keller"})
        with self.assertRaises(db.ValidationError):
            self.act("catalog_save", **{**params, "name": "Neuer Name"}, stock_location_id="invalid")
        with self.assertRaises(db.ValidationError):
            self.act("catalog_save", name="Neuer Artikel", category="Neue Gruppe", stock_location_id="invalid")
        state = self.state()
        self.assertEqual(state["stock"]["targets"], {"abc": "keller"})
        self.assertEqual({r["name"] for r in state["catalog"]}, {"Tomaten", "Gurken"})
        self.assertNotIn("Neue Gruppe", state["group_meta"])
        self.act("catalog_save", **params, stock_location_id=None)
        self.assertEqual(self.state()["stock"]["targets"], {})
        new = self.act("catalog_save", name="Spinat", category="Obst", stock_location_id="keller")["article_id"]
        self.assertEqual(self.state()["stock"]["targets"], {new: "keller"})

    def test_preexisting_checkout_without_target_not_backfilled(self):
        with db.connect(self.path) as conn:
            conn.execute("""insert into shopping(id,position,article_id,name,qty,complete,bought_at,source,trip_current)
                            values('old',1,'abc','Tomaten',4,1,?,'alpha',1)""", (db.utcnow().isoformat(),))
        db.migrate(self.path)
        db.migrate(self.path)
        self.assertEqual(self.state()["stock"]["incoming"], [])
        self.assertEqual(self.state()["stock"]["lots"], [])
        self.assertEqual(self.state()["shopping"][0]["id"], "old")


if __name__ == "__main__":
    unittest.main()
