import datetime as dt
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest

from test_support import load_db

db=load_db(Path(__file__).parent/"custom_components"/"einkauf_alpha")

class InventoryTest(unittest.TestCase):
    def setUp(self):
        tmp=TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.path=Path(tmp.name)/"test.sqlite"
        with db.connect(self.path) as d:
            d.executescript(db.SCHEMA)
            d.execute("insert into catalog(id,name,name_key,category,position) values('abc','Tomaten','tomaten','Obst',1)")
        db.migrate(self.path)

    def act(self, action, **data):
        with db.connect(self.path) as d:
            return db.change(d,{"action":action,**data})

    def tick(self, expires=False):
        with db.connect(self.path) as d:
            at=db.utcnow()+dt.timedelta(days=1,seconds=0) if expires else db.utcnow()
            return db.stock.finalize_due(d,at.isoformat())

    def stock(self):
        with db.connect(self.path) as d:
            self.assertFalse(d.execute("pragma foreign_key_check").fetchall())
            return db.stock.stock_state(d)

    def buy(self,qty,complete=None):
        self.act('add',article_id='abc',qty=qty)
        with db.connect(self.path) as d:
            ident=d.execute("select id from shopping where complete=0").fetchone()[0]
        if complete is None:
            return self.act('complete',id=ident)["completed_id"]
        return self.act('complete_qty',id=ident,qty=complete)["completed_id"]

    def test_existing_bought_not_retroactively_added(self):
        self.buy(5)
        self.act('stock_target',article_id='abc',location_id='keller')
        db.migrate(self.path)
        self.assertEqual(self.tick(True),0)
        self.assertEqual(self.stock()['lots'],[])

    def test_partial_undo_before_and_after_stock_booking(self):
        self.act('stock_target',article_id='abc',location_id='keller')
        ident=self.buy(6,4)
        self.assertEqual(self.stock()['pending'],1)
        self.assertEqual(self.tick(),0)
        self.act('undo',id=ident)
        self.assertEqual(self.stock()['pending'],0)
        with db.connect(self.path) as d:
            current=d.execute("select qty,id from shopping where complete=0").fetchone()
            self.assertEqual(current[0],6)
        marked=self.act('complete_qty',id=current[1],qty=3)['completed_id']
        db.migrate(self.path)
        self.assertEqual(self.tick(True),1)
        self.assertEqual(self.tick(True),0)
        self.assertEqual(self.stock()['lots'][0]['units'],3)
        self.act('undo',id=marked)
        self.assertEqual(self.stock()['lots'],[])

    def test_use_of_stock_blocks_undo_atomically(self):
        self.act('stock_target',article_id='abc',location_id='keller')
        ident=self.buy(3)
        self.tick(True)
        self.act('stock_out',article_id='abc',location_id='keller',qty=1)
        with self.assertRaises(db.ValidationError):
            self.act('undo',id=ident)
        self.assertEqual(self.stock()['lots'][0]['units'],2)
        with db.connect(self.path) as d:
            self.assertEqual(d.execute('select complete from shopping where id=?',(ident,)).fetchone()[0],1)

    def test_clear_preserves_queue_and_history(self):
        self.act('stock_target',article_id='abc',location_id='keller')
        self.buy(4)
        self.act('clear_done',scope='all')
        self.assertEqual(self.stock()['pending'],1)
        self.assertEqual(self.tick(True),1)
        self.assertEqual(self.stock()['lots'][0]['units'],4)
        result=self.act('purchase_insight',article_id='abc')
        self.assertEqual((result["purchase_count"],result["quantity_total"],result["purchase_days"]),(1,4,1))

    def test_barcode_reservation_and_earliest_date(self):
        for qty,day,purpose in [(5,'2030-01-01',None),(6,'2029-01-01',None),(7,'2028-01-01','Rezept')]:
            fields={**({'reserved_for':purpose} if purpose else {})}
            self.act('stock_in',article_id='abc',location_id='keller',qty=qty,expires_on=day,**fields)
        self.act('stock_barcode_set',article_id='abc',barcode='12345678',qty=2)
        self.act('stock_scan_out',location_id='keller',barcode='12345678')
        result=self.stock()['lots']
        self.assertEqual([(r['units'],r['expires_on']) for r in result],[(7,'2028-01-01'),(4,'2029-01-01'),(5,'2030-01-01')])
        with self.assertRaises(db.ValidationError):
            self.act('stock_out',article_id='abc',location_id='keller',qty=10)
        self.assertEqual(self.stock()['lots'],result)

if __name__=="__main__":
    unittest.main()
