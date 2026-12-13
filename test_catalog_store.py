"""Run with plain CPython; the live SQLite database is opened read-only."""
from test_support import load_db
from pathlib import Path
from tempfile import TemporaryDirectory
from contextlib import closing
from concurrent.futures import ThreadPoolExecutor
from threading import Barrier
import ast,json,logging,sqlite3,sys,unittest
ROOT=Path(__file__).parent
TARGET=ROOT/'custom_components'/'einkauf_alpha'
db=load_db(TARGET)
LIVE=None
DO_SNAPSHOT='--snapshot' in sys.argv
if DO_SNAPSHOT: sys.argv.remove('--snapshot')
def action(p,**q):
 with db.connect(p) as d: return db.change(d,q,today="2026-12-08")
def state(p):
 with db.connect(p) as d: return tuple(db.get_rows(d,k) for k in ('catalog','shopping','layout'))
class BackendTest(unittest.TestCase):
 def setUp(self):
  self.tmp=TemporaryDirectory()
  self.addCleanup(self.tmp.cleanup)
  self.p=Path(self.tmp.name)/'test.sqlite'
  with db.connect(self.p) as d:
   d.executescript(db.SCHEMA)
   d.execute("insert into catalog(id,name,name_key,category,subgroup,position,icon) values('abc','Tomaten','tomaten','Gemuese','Frisch',1,'mdi:food')")
   d.execute("insert into aliases values('paradeiser','abc')")
   d.execute("insert into shopping(id,position,article_id,name,qty,complete,source) values('historic',1,'abc','Tomaten alt',5,1,'import')")
 def rows(self): return state(self.p)
 def test_catalog_article_removal_preserves_all_shopping_rows(self):
  with db.connect(self.p) as d:
   d.execute("insert into stores values(1,'Test')")
   d.execute("insert into article_store values('abc',1,'default')")
   d.execute("insert into barcode values('111','abc',1)")
  action(self.p,action='add',article_id='abc',qty=3,note='Behalten')
  action(self.p,action='catalog_order_save',path='Gemuese / Frisch',items=['a:abc','g:Andere'])
  before=self.rows()[1]
  action(self.p,action='catalog_delete',article_id='abc')
  with db.connect(self.p) as d:
   out=db.get_state(d)
   for table in ('aliases','article_store','barcode'):
    self.assertFalse(d.execute('select 1 from '+table).fetchall())
   self.assertEqual(d.execute('pragma foreign_key_check').fetchall(),[])
  self.assertEqual(out['catalog'],[])
  self.assertEqual(out['shopping'],[dict(row,article_id=None) for row in before])
  self.assertIn('Gemuese / Frisch',out['group_meta'])
  self.assertEqual(out['display_order']['Gemuese / Frisch'],['g:Andere'])
  with self.assertRaises(db.ValidationError):
   action(self.p,action='catalog_delete',article_id='abc')

 def test_group_removal_is_nonrecursive_and_cleans_order(self):
  action(self.p,action='catalog_group_save',path='Gemuese',name='Gemüse',icon='mdi:food')
  action(self.p,action='catalog_group_save',path='Gemuese / Andere',name='Andere',icon=None)
  action(self.p,action='catalog_order_save',path='Gemuese',items=['g:Andere','g:Frisch'])
  action(self.p,action='catalog_order_save',path='Gemuese / Andere',items=[])
  for path in ('Gemuese','Gemuese / Frisch'):
   with self.assertRaisesRegex(db.ValidationError,'enthält Artikel'):
    action(self.p,action='catalog_group_delete',path=path)
  action(self.p,action='catalog_delete',article_id='abc')
  with self.assertRaisesRegex(db.ValidationError,'enthält Untergruppen'):
   action(self.p,action='catalog_group_delete',path='Gemuese')
  action(self.p,action='catalog_group_delete',path='Gemuese / Andere')
  with db.connect(self.p) as d:
   out=db.get_state(d)
  self.assertNotIn('Gemuese / Andere',out['group_meta'])
  self.assertNotIn('Gemuese / Andere',out['display_order'])
  self.assertEqual(out['display_order']['Gemuese'],['g:Frisch'])
  self.assertEqual(out['group_meta']['Gemuese']['name'],'Gemüse')

 def test_private_nested_group_cannot_be_removed_while_in_use(self):
  path='Gemuese / Frisch / Salate'
  ref={'articles':{'Tomaten':{'path':path.split(' / ')}}}
  action(self.p,action='catalog_group_save',path=path,name='Salate',icon=None)
  with self.assertRaisesRegex(db.ValidationError,'enthält Artikel'), db.connect(self.p) as d:
   db.change(d,{'action':'catalog_group_delete','path':path},reference=ref)
  with db.connect(self.p) as d:
   self.assertIn(path,db.get_state(d)['group_meta'])

 def test_move_group_preserves_item_and_shopping_identity_and_nested_order(self):
  action(self.p,action='catalog_group_save',path='Gemuese / Frisch',name='Frisch',icon='mdi:food')
  action(self.p,action='catalog_group_save',path='Gemuese / Frisch / Sorten',name='Sorten')
  action(self.p,action='catalog_group_save',path='Vorrat',name='Vorrat')
  action(self.p,action='catalog_group_save',path='Vorrat / Konserven',name='Konserven')
  action(self.p,action='catalog_order_save',path='Gemuese',items=['g:Frisch'])
  action(self.p,action='catalog_order_save',path='Gemuese / Frisch',items=['a:abc','g:Sorten'])
  action(self.p,action='catalog_order_save',path='Vorrat / Konserven',items=[])
  action(self.p,action='add',article_id='abc',qty=3,note='Behalten')
  before=self.rows()[1]
  res=action(self.p,action='catalog_group_move',path='Gemuese / Frisch',target_parent='Vorrat / Konserven')
  self.assertEqual(res['moved_path'],'Vorrat / Konserven / Frisch')
  self.assertEqual(self.rows()[1],before)
  with db.connect(self.p) as d:
   state=db.get_state(d)
   self.assertEqual([state['catalog'][0][k] for k in ('id','category','subgroup')],['abc','Vorrat','Konserven / Frisch'])
   self.assertEqual(state['group_meta']['Vorrat / Konserven / Frisch']['icon'],'mdi:food')
   self.assertIn('Vorrat / Konserven / Frisch / Sorten',state['group_meta'])
   self.assertEqual(state['display_order']['Gemuese'],[])
   self.assertEqual(state['display_order']['Vorrat / Konserven'],['g:Frisch'])
   self.assertEqual(state['display_order']['Vorrat / Konserven / Frisch'],['a:abc','g:Sorten'])
   self.assertEqual(d.execute('pragma foreign_key_check').fetchall(),[])

 def test_group_move_rejects_cycle_and_destination_collision_without_changes(self):
  action(self.p,action='catalog_group_save',path='Gemuese / Frisch / Sorten',name='Sorten')
  action(self.p,action='catalog_group_save',path='Vorrat / Frisch',name='Frisch')
  before=self.rows()
  for target in ('Gemuese / Frisch / Sorten','Vorrat','Unbekannt'):
   with self.assertRaises(db.ValidationError):
    action(self.p,action='catalog_group_move',path='Gemuese / Frisch',target_parent=target)
  self.assertEqual(self.rows(),before)

 def test_group_move_keeps_referenced_nested_path_without_copying_reference(self):
  action(self.p,action='catalog_group_save',path='Ziel',name='Ziel')
  ref={'articles':{'Tomaten':{'path':['Gemuese','Frisch','Sorten']}}}
  with db.connect(self.p) as d:
   db.change(d,{'action':'catalog_group_move','path':'Gemuese / Frisch / Sorten','target_parent':'Ziel'},reference=ref)
  item=self.rows()[0][0];self.assertEqual((item['id'],item['category'],item['subgroup']),('abc','Ziel','Sorten'))

 def test_legacy_migration(self):
  with db.connect(self.p) as d:
   d.execute('alter table catalog drop column default_store')
   d.execute('alter table catalog drop column catalog_edited')
   d.execute('alter table shopping drop column store')
   d.execute('alter table shopping drop column clear_batch')
   d.execute('alter table shopping drop column qty_removed_at')
   d.execute('drop table alpha_settings')
   d.execute('alter table shopping drop column split_parent_id')
   d.execute('drop table alpha_clear_batches')
  before=self.rows()
  db.migrate(self.p); db.migrate(self.p)
  after=self.rows()
  self.assertEqual(after[0],[dict(before[0][0],default_store=None,catalog_edited=0)])
  self.assertEqual(after[1],[])
  with db.connect(self.p) as d:
   row=d.execute("select article_name,purchase_count,quantity_total from purchase_stats").fetchall()
   self.assertEqual([tuple(x) for x in row],[('Tomaten alt',1,5)])
   self.assertEqual(d.execute("select count(*) from purchase_days").fetchone()[0],0)
  self.assertEqual(after[2],before[2])
 def test_group_labels_order_and_icons_preserve_references(self):
  before=self.rows()
  with db.connect(self.p) as d:
   d.execute("drop table catalog_group_meta")
   d.execute("drop table catalog_display_order")
  db.migrate(self.p); db.migrate(self.p)
  action(self.p,action='catalog_group_save',path='Gemuese',name='Gemüse',icon='motif:4b-a')
  action(self.p,action='catalog_group_save',path='Gemuese / Frisch',name='Frischware',icon=None)
  action(self.p,action='catalog_group_save',path='Gemuese / Frisch',name='Frisches',icon=None)
  action(self.p,action='catalog_order_save',path='Gemuese / Frisch',items=['g:Pilze','a:abc'])
  self.assertEqual(self.rows(),(before[0],[],before[2]))
  with db.connect(self.p) as d:
   self.assertEqual(d.execute('select count(*) from purchase_stats').fetchone()[0],1)
   out=db.get_state(d)
  self.assertEqual(out['group_meta']['Gemuese'],{'name':'Gemüse','icon':'motif:4b-a'})
  self.assertEqual(out['group_meta']['Gemuese / Frisch']['name'],'Frisches')
  self.assertEqual(out['display_order']['Gemuese / Frisch'],['g:Pilze','a:abc'])
  for data in (
    dict(action='catalog_group_save',path='Gemuese / F',name='Frisches'),
    dict(action='catalog_group_save',path='Gemuese / xx',name='F/F'),
    dict(action='catalog_group_save',path='Gemuese / x',name='x',icon='<svg onload=a>'),
    dict(action='catalog_order_save',path='',items=['a:abc','a:abc']),
  ):
   with self.assertRaises(db.ValidationError): action(self.p,**data)
 def test_new_group_can_receive_article(self):
  action(self.p,action='catalog_group_save',path='Deli',name='Deli')
  action(self.p,action='catalog_group_save',path='Deli / Import',name='Import')
  action(self.p,action='catalog_save',name='Apfel',category='deli',subgroup='Import',icon='motif:abcd-ef')
  item=self.rows()[0][-1]
  self.assertEqual((item['category'],item['subgroup'],item['icon']),('Deli','Import','motif:abcd-ef'))
 def test_override_and_default_stay_distinct(self):
  action(self.p,action='catalog_set_store',article_id='abc',default_store='aldi')
  action(self.p,action='add',article_id='abc')
  action(self.p,action='add',article_id='abc',store_override=None)
  action(self.p,action='add',article_id='abc',store_override='lidl',qty=2,needed_on='2026-12-11',note='Test')
  action(self.p,action='catalog_set_store',article_id='abc',default_store=None)
  action(self.p,action='add',article_id='abc')
  c,s,_=self.rows()
  self.assertIsNone(c[0]['default_store'])
  self.assertEqual([x['store'] for x in s],[None,'aldi',None,'lidl',None])
  self.assertEqual((s[3]['qty'],s[3]['needed_on'],s[3]['note']),(2,'2026-12-11','Test'))
  self.assertEqual((s[0]['name'],s[0]['complete'],s[0]['qty']),('Tomaten alt',1,5))
 def test_catalog_save_edit_and_validation(self):
  action(self.p,action='catalog_save',name='Paprika',category='gemuese',subgroup='Frisch / Mild / Rot',icon='mdi:chili-mild',default_store='bauer')
  p=self.rows()[0][1]
  self.assertEqual((p['category'],p['subgroup'],p['default_store']),('Gemuese','Frisch / Mild / Rot','bauer'))
  action(self.p,action='catalog_save',article_id=p['id'],name='Gelbe Paprika',category='Gemuese')
  p2=self.rows()[0][1]
  self.assertEqual((p2['id'],p2['name'],p2['default_store'],p2['icon'],p2['subgroup']),(p['id'],'Gelbe Paprika','bauer','mdi:chili-mild','Frisch / Mild / Rot'))
  for q in (
   {'action':'catalog_save','name':'Paradeiser','category':'Gemuese'},
   {'action':'catalog_save','name':'ToMaTeN','category':'Gemuese'},
   {'action':'catalog_save','name':'Kartoffel','category':'Gemuese','icon':'javascript:alert(1)'},
   {'action':'catalog_save','name':'Kartoffel','category':'Gemuese','subgroup':'A / '},
   {'action':'catalog_set_store','article_id':'abc','default_store':'fake'},
   {'action':'add','article_id':'abc','store_override':'fake'},
   {'action':'catalog_set_store','article_id':'kein-treffer','default_store':None},
   {'action':'catalog_set_store','article_id':'abc'},
  ):
   with self.assertRaises(ValueError): action(self.p,**q)
  self.assertEqual(len(self.rows()[0]),2)
  self.assertEqual(len(self.rows()[1]),1)
 def test_catalog_clear_marks_explicit_placement(self):
  self.assertEqual(self.rows()[0][0]['catalog_edited'],0)
  action(self.p,action='catalog_set_store',article_id='abc',default_store='dm')
  self.assertEqual(self.rows()[0][0]['catalog_edited'],0)
  action(self.p,action='catalog_save',article_id='abc',name='Tomaten',category='Gemuese',subgroup=None)
  r=self.rows()[0][0]
  self.assertIsNone(r['subgroup'])
  self.assertEqual(r['catalog_edited'],1)
 def test_optional_private_reference(self):
  # Unit-test the loader without importing Home Assistant on Windows.
  tree=ast.parse((TARGET/'__init__.py').read_text(encoding='utf-8'))
  reader=next(n for n in tree.body if isinstance(n,ast.FunctionDef) and n.name=='read_reference')
  scope={'json':json,'_LOGGER':logging.getLogger('alpha.test')}
  exec(compile(ast.Module(body=[reader],type_ignores=[]),'read_reference','exec'),scope)
  load=scope['read_reference']
  path=self.p.with_name('catalog-reference.json')
  self.assertIsNone(load(path))
  expected={'articles':{'Tomaten':{'path':['Gemuese'],'icon':'mdi:food','position':0}},'groups':{},'layout':[],'style':{}}
  path.write_text(json.dumps({**expected,'unused':123}),encoding='utf-8')
  self.assertEqual(load(path),expected)
  for raw in ('not JSON',json.dumps({'articles':[]}), ' '*(2*1024*1024+1)):
   path.write_text(raw,encoding='utf-8')
   with self.assertLogs('alpha.test',level='WARNING'): self.assertIsNone(load(path))
 def test_scoped_soft_clear_and_restore(self):
  for name,store,day in (
   ('Aldi offen','aldi',None),('Egal offen',None,None),('Lidl offen','lidl',None),
   ('Heute Aldi','aldi','2026-12-08'),('Spaeter Aldi','aldi','2026-12-09'),
  ):
   action(self.p,action='add',name=name,store_override=store,buy_from=day)
  clear=action(self.p,action='clear_open',scope='aldi')
  self.assertEqual(clear['count'],2)
  self.assertEqual([x['name'] for x in self.rows()[1]],['Tomaten alt','Egal offen','Lidl offen','Spaeter Aldi'])
  with db.connect(self.p) as d:
   hidden=d.execute('select complete,bought_at from shopping where clear_batch=?',(clear['batch_id'],)).fetchall()
   self.assertEqual([tuple(r) for r in hidden],[(0,None),(0,None)])
   self.assertEqual(db.get_state(d)['recent_clear'],
    {'batch_id':clear['batch_id'],'expires_at':clear['expires_at'],'count':2,'scope':'aldi'})
  self.assertEqual(action(self.p,action='clear_open',scope='aldi'),{'ok':True,'count':0,'batch_id':None,'expires_at':None})
  egal=action(self.p,action='clear_open',scope='egal')
  self.assertEqual(egal['count'],1)
  self.assertEqual(action(self.p,action='undo_clear',batch_id=clear['batch_id'])['count'],2)
  self.assertNotIn('Egal offen',[x['name'] for x in self.rows()[1]])
  self.assertEqual(action(self.p,action='clear_open',scope='all')['count'],3)
  self.assertEqual([x['name'] for x in self.rows()[1]],['Tomaten alt','Spaeter Aldi'])
  with self.assertRaises(db.ValidationError): action(self.p,action='clear_open')
  with self.assertRaises(db.ValidationError): action(self.p,action='undo_clear',batch_id=clear['batch_id'])
 def test_planned_clear_is_date_scoped_and_reversible(self):
  for name,store,day in (
   ('Heute','aldi','2026-12-08'),('Aktuell',None,None),
   ('Salat','aldi','2026-12-09'),('Brot',None,'2026-12-09'),
   ('Mehl','dm','2026-12-09'),('Anderer Termin','aldi','2026-12-10'),
  ):
   action(self.p,action='add',name=name,store_override=store,buy_from=day)
  for day in (None, '', '20261209', '2026-02-30','2026-12-08','2026-12-07'):
   with self.assertRaises(db.ValidationError): action(self.p,action='clear_open',scope='all',planned_for=day)
  with self.assertRaises(db.ValidationError): action(self.p,action='clear_open',scope='aldi',planned_for='2026-12-09')
  self.assertEqual(action(self.p,action='clear_open',scope='all',planned_for='2026-12-11')['count'],0)
  clear=action(self.p,action='clear_open',scope='all',planned_for='2026-12-09')
  self.assertEqual(clear['count'],3)
  self.assertEqual([x['name'] for x in self.rows()[1]],['Tomaten alt','Heute','Aktuell','Anderer Termin'])
  with db.connect(self.p) as d:
   self.assertEqual(db.get_state(d)['recent_clear']['scope'],'planned:2026-12-09')
  self.assertEqual(action(self.p,action='clear_open',scope='all',planned_for='2026-12-09')['count'],0)
  self.assertEqual(action(self.p,action='undo_clear',batch_id=clear['batch_id'])['count'],3)
  self.assertEqual([x['name'] for x in self.rows()[1]],['Tomaten alt','Heute','Aktuell','Salat','Brot','Mehl','Anderer Termin'])
 def test_bulk_undo_expiry_survives_reload(self):
  action(self.p,action='add',name='Offen',store_override='dm')
  clear=action(self.p,action='clear_open',scope='dm')
  with db.connect(self.p) as d:
   self.assertEqual(db.get_state(d)['recent_clear']['batch_id'],clear['batch_id'])
   d.execute('update alpha_clear_batches set expires_at=?',('2000-01-01T00:00:00+00:00',))
  with db.connect(self.p) as d: self.assertIsNone(db.get_state(d)['recent_clear'])
  with self.assertRaises(db.ValidationError): action(self.p,action='undo_clear',batch_id=clear['batch_id'])
  self.assertNotIn('Offen',[x['name'] for x in self.rows()[1]])
 def test_undo_delay_persists(self):
  def settings():
   with db.connect(self.p) as d: return db.get_state(d)['settings']
  self.assertEqual(settings(),{'undo_delay':60,'appearance':{}})
  for n in (0,15,300):
   self.assertEqual(action(self.p,action='settings_save',undo_delay=n)['settings'],{'undo_delay':n,'appearance':{}})
   self.assertEqual(settings(),{'undo_delay':n,'appearance':{}})
  for n in (-1,301,None,True,5.1,'30'):
   with self.assertRaisesRegex(db.ValidationError,'0 und 300'): action(self.p,action='settings_save',undo_delay=n)
  self.assertEqual(settings(),{'undo_delay':300,'appearance':{}})
 def test_adjust_qty_scope_and_soft_remove(self):
  action(self.p,action='catalog_set_store',article_id='abc',default_store='aldi')
  for store,day,qty in ((None,None,5),('lidl',None,8),('aldi','2026-12-09',11)):
   action(self.p,action='add',article_id='abc',store_override=store,buy_from=day,qty=qty)
  def adj(n,**k):
   return action(self.p,action='adjust_qty',article_id='abc',qty_delta=n,**k)
  self.assertEqual(adj(-1),{'ok':True,'count':0,'changed':False})
  self.assertEqual(adj(1),{'ok':True,'count':1,'changed':True})
  first=self.rows()[1][-1]['id']
  self.assertEqual(adj(1),{'ok':True,'count':2,'changed':True})
  self.assertEqual(self.rows()[1][-1]['id'],first)
  self.assertEqual(adj(-1),{'ok':True,'count':1,'changed':True})
  self.assertEqual(adj(-1),{'ok':True,'count':0,'changed':True})
  self.assertEqual(adj(-1),{'ok':True,'count':0,'changed':False})
  self.assertEqual(adj(1,store_override=None),{'ok':True,'count':6,'changed':True})
  self.assertEqual([x['qty'] for x in self.rows()[1]],[5,6,8,11])
  with db.connect(self.p) as d:
   row=d.execute("select complete,bought_at,qty_removed_at from shopping where id=?",(first,)).fetchone()
   self.assertEqual((row[0],row[1]),(0,None)); self.assertIsNotNone(row[2])
  with self.assertRaises(db.ValidationError): action(self.p,action='complete',id=first)
  for n in (False,True,0,2,None,1.0):
   with self.assertRaises(db.ValidationError): adj(n)
 def test_adjust_qty_plain_preference_and_today_scope(self):
  for note,needed,buy,qty in (
   ('Notiz','2026-12-08','2026-12-08',2), (None,None,'2026-12-08',3), (None,None,None,999),
  ):
   action(self.p,action='add',article_id='abc',note=note,needed_on=needed,buy_from=buy,qty=qty)
  def adj(n): return action(self.p,action='adjust_qty',article_id='abc',qty_delta=n)
  self.assertEqual(adj(1)['count'],1005)
  self.assertEqual([(x['qty'],x['note']) for x in self.rows()[1]],[(5,None),(2,'Notiz'),(3,None),(999,None),(1,None)])
  self.assertEqual(adj(-1)['count'],1004)
  self.assertEqual(adj(-1)['count'],1003)
  self.assertEqual([x['qty'] for x in self.rows()[1]],[5,2,3,998])
 def test_bier_one_combined_category_and_feedback(self):
  group='Getr'+chr(228)+'nke'
  with db.connect(self.p) as d:
   d.execute("insert into catalog(id,name,name_key,category,position) values('w','Wasser','wasser',?,2)",(group,))
  action(self.p,action='catalog_save',name='Bier eins',category=group+' / Bier',subgroup=None,icon=None,default_store=None)
  row=self.rows()[0][-1]
  self.assertEqual((row['name'],row['category'],row['subgroup']),('Bier eins',group,'Bier'))
  with self.assertRaisesRegex(db.ValidationError,'bereits vorhanden'):
   action(self.p,action='catalog_save',name=' Bier EINS ',category=group,subgroup='Bier')
  with self.assertRaisesRegex(db.ValidationError,'widerspricht'):
   action(self.p,action='catalog_save',name='Neues Bier',category=group+' / Bier',subgroup='Wasser')
 def test_new_article_automatically_creates_group_and_subgroups(self):
  action(self.p,action='catalog_save',name='Reiscracker',category=' Snacks / Salzgebäck / Reis ')
  action(self.p,action='catalog_save',name='Maiscracker',category=' snacks ',subgroup='salzgebäck / REIS')
  with db.connect(self.p) as d:
   out=db.get_state(d)
  self.assertEqual(list(out['group_meta']), ['Snacks','Snacks / Salzgebäck','Snacks / Salzgebäck / Reis'])
  self.assertEqual([(a['category'],a['subgroup']) for a in out['catalog'] if a['name'].endswith('cracker')], [('Snacks','Salzgebäck / Reis')]*2)

 def test_new_article_reuses_renamed_groups_and_keeps_icon(self):
  action(self.p,action='catalog_group_save',path='Gemuese',name='Gemüse',icon='mdi:carrot')
  action(self.p,action='catalog_group_save',path='Gemuese / Frisch',name='Frischware',icon='mdi:leaf')
  action(self.p,action='catalog_save',name='Gurke',category='GEMÜSE / Frischware')
  with db.connect(self.p) as d:
   out=db.get_state(d)
  self.assertEqual(len(out['group_meta']),2)
  self.assertEqual(out['group_meta']['Gemuese / Frisch']['icon'],'mdi:leaf')
  saved=next(a for a in out['catalog'] if a['name']=='Gurke')
  self.assertEqual((saved['category'],saved['subgroup']),('Gemuese','Frisch'))

 def test_group_icon_preview_does_not_save_and_existing_icons_are_untouched(self):
  with db.connect(self.p) as d:
   preview=db.change(d,{'action':'catalog_group_preview','category':'Märkte / Gemüse'})
   self.assertEqual(preview['missing_groups'],[{'path':'Märkte','name':'Märkte'},{'path':'Märkte / Gemüse','name':'Gemüse'}])
   self.assertEqual(db.get_state(d)['group_meta'],{})
  action(self.p,action='catalog_group_save',path='Märkte',name='Märkte',icon='mdi:cart')
  action(self.p,action='catalog_save',name='Artischocken',category='Märkte / Gemüse',
   group_icons={'Märkte':'mdi:store','Märkte / Gemüse':'mdi:carrot'})
  with db.connect(self.p) as d:
   groups=db.get_state(d)['group_meta']
   self.assertEqual(groups['Märkte']['icon'],'mdi:cart')
   self.assertEqual(groups['Märkte / Gemüse']['icon'],'mdi:carrot')
   self.assertEqual(db.change(d,{'action':'catalog_group_preview','category':'märkte / gemüse'}),{'missing_groups':[]})

 def test_failed_article_creates_no_orphan_groups(self):
  for values in (
   {'name':'ToMaTeN','category':'Phantom / Versuch'},
   {'name':'Avocado','category':'Phantom / Versuch','icon':'javascript:alert(1)'},
   {'name':'Avocado','category':'Phantom / Versuch','subgroup':'Widerspruch'},
   {'name':'Avocado','category':'Phantom / / Versuch'},
  ):
   with self.subTest(values=values),self.assertRaises(db.ValidationError):
    action(self.p,action='catalog_save',**values)
  with db.connect(self.p) as d:
   self.assertEqual(db.get_state(d)['group_meta'],{})
  with self.assertRaisesRegex(db.ValidationError,'Artikelgruppe unbekannt'):
   action(self.p,action='catalog_save',article_id='abc',name='Tomaten',category='Phantom')
 def test_partial_checkout_merges_undo_and_keeps_all_details(self):
  action(self.p,action='add',article_id='abc',qty=7,store_override='dm',note='Einkauf',needed_on='2026-12-09',buy_from='2026-12-08')
  before=self.rows()[1][-1]
  split=action(self.p,action='complete_qty',id=before['id'],qty=2)
  self.assertEqual(split['remaining_qty'],5)
  self.assertNotEqual(split['completed_id'],before['id'])
  open_row,purchased=({r['id']:r for r in self.rows()[1]}[i] for i in (before['id'],split['completed_id']))
  self.assertEqual((open_row['qty'],open_row['complete'],purchased['qty'],purchased['complete'],purchased['trip_current']),(5,0,2,1,1))
  self.assertTrue(purchased['bought_at'])
  for f in ('store','article_id','name','position','buy_from','needed_on','note','source'):
   self.assertEqual((open_row[f],purchased[f]),(before[f],before[f]))
  action(self.p,action='undo',id=split['completed_id'])
  self.assertEqual(self.rows()[1][-1],before)
  full=action(self.p,action='complete_qty',id=before['id'],qty=7)
  self.assertEqual((full['completed_id'],full['remaining_qty']),(before['id'],0))
  with self.assertRaises(db.ValidationError): action(self.p,action='complete_qty',id=before['id'],qty=1)
  action(self.p,action='undo',id=full['completed_id'])
  self.assertEqual(self.rows()[1][-1],before)

 def test_partial_checkout_undo_survives_closed_parent_and_limit(self):
  action(self.p,action='add',article_id='abc',qty=9,note='nicht verlieren')
  i=self.rows()[1][-1]['id']
  purchased=action(self.p,action='complete_qty',id=i,qty=3)['completed_id']
  action(self.p,action='complete',id=i)
  action(self.p,action='undo',id=purchased)
  rows={r['id']:r for r in self.rows()[1]}
  self.assertEqual((rows[i]['qty'],rows[i]['complete'],rows[purchased]['qty'],rows[purchased]['complete'],rows[purchased]['note']),(6,1,3,0,'nicht verlieren'))
  action(self.p,action='add',article_id='abc',qty=999,store_override='aldi')
  i=self.rows()[1][-1]['id']
  purchased=action(self.p,action='complete_qty',id=i,qty=2)['completed_id']
  action(self.p,action='adjust_qty',article_id='abc',qty_delta=1,store_override='aldi')
  action(self.p,action='undo',id=purchased)
  rows={r['id']:r for r in self.rows()[1]}
  self.assertEqual((rows[i]['qty'],rows[purchased]['qty'],rows[purchased]['complete']),(998,2,0))

 def test_partial_checkout_rejects_bad_qty_and_serializes_stale_requests(self):
  action(self.p,action='add',article_id='abc',qty=5)
  i=self.rows()[1][-1]['id']
  for amount in (True,0,-1,6,1000,1.5,'1',None):
   with self.assertRaises(db.ValidationError): action(self.p,action='complete_qty',id=i,qty=amount)
  ready=Barrier(2)
  def claim():
   ready.wait(timeout=5)
   try: return action(self.p,action='complete_qty',id=i,qty=4)
   except db.ValidationError: return None
  with ThreadPoolExecutor(max_workers=2) as pool:
   results=[pool.submit(claim) for _ in range(2)]
   qty=[f.result(timeout=10) for f in results]
  self.assertEqual(sum(r is not None for r in qty),1)
  rows=[r for r in self.rows()[1] if r['source']=='alpha']
  self.assertEqual(sum(r['qty'] for r in rows),5)
  self.assertEqual(sum(r['qty'] for r in rows if r['complete']),4)
  action(self.p,action='add',article_id='abc',qty=1,buy_from='2026-12-09')
  with self.assertRaises(db.ValidationError): action(self.p,action='complete_qty',id=self.rows()[1][-1]['id'],qty=1)

 def test_appearance_migration_validation_and_persistence(self):
  with db.connect(self.p) as d:
   d.execute('alter table alpha_settings drop column appearance')
   d.execute('insert into alpha_settings values(1,17)')
  db.migrate(self.p); db.migrate(self.p)
  def settings():
   with db.connect(self.p) as d: return db.get_state(d)['settings']
  self.assertEqual(settings(),{'undo_delay':17,'appearance':{}})
  data={'buttonColor':'#ff7700','textColor':'#AABBCC','badgeColor':'#000000','badgeTextColor':'#ffffff',
        'storeColors':{'aldi':'#FF0000','egal':'#888888'},'storeIcons':{'aldi':'mdi:store','egal':'motif:ab-c'}}
  action(self.p,action='settings_save',undo_delay=17,appearance=data)
  self.assertEqual(settings()['appearance'],data)
  action(self.p,action='settings_save',undo_delay=0)
  for val in (None,[],{'other':'#ffffff'},{'buttonColor':'#888'},{'textColor':'transparent'},
              {'storeColors':{'one':'#ffffff'}},{'storeIcons':{'aldi':'<img>'}},{'storeIcons':{'aldi':None}}):
   with self.assertRaises(db.ValidationError): action(self.p,action='settings_save',undo_delay=30,appearance=val)
  self.assertEqual(settings(),{'undo_delay':0,'appearance':data})
  action(self.p,action='settings_save',undo_delay=0,appearance={})
  self.assertEqual(settings()['appearance'],{})

 def test_checkout_and_undo_preserve_store(self):
  action(self.p,action='add',name='Freitext',store_override='dm')
  i=self.rows()[1][-1]['id']
  action(self.p,action='complete',id=i)
  self.assertEqual((self.rows()[1][-1]['complete'],self.rows()[1][-1]['store']),(1,'dm'))
  action(self.p,action='undo',id=i)
  self.assertEqual((self.rows()[1][-1]['complete'],self.rows()[1][-1]['store']),(0,'dm'))
 @unittest.skipUnless(DO_SNAPSHOT,'pass --snapshot for read-only live backup')
 def test_live_snapshot_copy(self):
  with closing(sqlite3.connect(LIVE.as_uri()+'?mode=ro',uri=True)) as src, closing(sqlite3.connect(self.p)) as dst:
   src.backup(dst)
  before=state(self.p)
  db.migrate(self.p); db.migrate(self.p)
  after=state(self.p)
  self.assertEqual(tuple(len(t) for t in before),tuple(len(t) for t in after))
  for old,new in zip(before,after):
   for r1,r2 in zip(old,new): self.assertTrue(all(r2[k]==v for k,v in r1.items()))
  with db.connect(self.p) as d: self.assertEqual(d.execute('pragma integrity_check').fetchone()[0],'ok')
  i=after[0][0]['id']; action(self.p,action='catalog_set_store',article_id=i,default_store='dm'); action(self.p,action='add',article_id=i)
  self.assertEqual(state(self.p)[1][-1]['store'],'dm')
  group='Getr'+chr(228)+'nke'
  # Reproduce the exact report if it was not already saved in the current snapshot.
  name='Bier eins'
  existing=[r for r in after[0] if db.key(r['name'])==db.key(name)]
  if existing:
   with self.assertRaisesRegex(db.ValidationError,'bereits vorhanden'):
    action(self.p,action='catalog_save',name=name,category=group,subgroup='Bier',icon=None,default_store=None)
  else:
   action(self.p,action='catalog_save',name=name,category=group,subgroup='Bier',icon=None,default_store=None)
   article=next(r for r in state(self.p)[0] if r['name']==name)
   self.assertEqual((article['category'],article['subgroup']),(group,'Bier'))


 def test_reset_quantity_only_ready_selected_store_and_keeps_history(self):
  with db.connect(self.p) as d:
   for i,qty,store,buy_from in (('a',20,'aldi',None),('b',2,'aldi',None),('l',14,'lidl',None),('f',3,'aldi','2099-12-01')):
    d.execute("insert into shopping(id,position,article_id,name,qty,source,store,buy_from) values(?,2,'abc','Tomaten',?,'alpha',?,?)",(i,qty,store,buy_from))
  self.assertEqual(action(self.p,action='reset_qty',article_id='abc',store_override='aldi')['count'],1)
  visible={r['id']:r['qty'] for r in self.rows()[1]}
  self.assertEqual(visible,{'historic':5,'b':1,'l':14,'f':3})
  self.assertFalse(action(self.p,action='reset_qty',article_id='abc',store_override='dm')['changed'])
  with db.connect(self.p) as d:
   self.assertEqual(d.execute("select qty from shopping where id='a'").fetchone()[0],20)
 def test_clear_current_purchases_preserves_history_open_and_other_stores(self):
  ids={}
  for store in ('aldi','lidl',None):
   action(self.p,action='add',article_id='abc',store_override=store)
   ids[store]=self.rows()[1][-1]['id']
  for store in ('aldi','lidl',None): action(self.p,action='complete',id=ids[store])
  action(self.p,action='add',article_id='abc',store_override='aldi')
  self.assertEqual(action(self.p,action='clear_done',scope='aldi')['count'],2)
  rows={r['id']:r for r in self.rows()[1]}
  self.assertEqual(rows[ids['lidl']]['trip_current'],1)
  self.assertIn('historic',rows) # inherited hidden purchase before migration
  self.assertNotIn(ids['aldi'],rows);self.assertNotIn(ids[None],rows)
  with db.connect(self.p) as d:
   stats=d.execute("select purchase_count,quantity_total from purchase_stats where article_id='abc'").fetchone()
   self.assertEqual(tuple(stats),(2,2))
   self.assertEqual(d.execute("select count(*) from purchase_days").fetchone()[0],1)
   self.assertNotIn('purchase_stats',db.get_state(d))
  self.assertEqual(action(self.p,action='clear_done',scope='aldi')['count'],0)
  self.assertEqual(sum(r['complete']==0 for r in rows.values()),1)
  action(self.p,action='undo',id=ids['lidl'])
  self.assertEqual(sum(r['trip_current'] for r in self.rows()[1]),0)


 def test_history_keeps_25_dates_and_all_totals_without_bloating_list(self):
  with db.connect(self.p) as d:
   first=db.datetime.date(2026,1,1)
   rows=[(str(n),2,(first+db.datetime.timedelta(days=7*n)).isoformat()) for n in range(40)]
   # Include a second in-store checkout and a legacy row with no date.
   rows.extend([("same-day",3,rows[-1][2]),("no-date",4,None)])
   d.executemany("insert into shopping(id,position,article_id,name,qty,complete,bought_at,source) values(?,2,'abc','Tomaten',?,1,?,'test')",rows)
  db.migrate(self.p);db.migrate(self.p)
  with db.connect(self.p) as d:
   self.assertEqual(tuple(d.execute("select purchase_count,quantity_total from purchase_stats").fetchone()),(43,92))
   saved=[r[0] for r in d.execute("select purchase_day from purchase_days order by purchase_day")]
   self.assertEqual(saved,[r[2] for r in rows[15:40]])
   self.assertEqual(db.get_state(d)['shopping'],[])
   next_day=(first+db.datetime.timedelta(days=7*40)).isoformat()
   self.assertEqual(db.purchase_prediction(saved),{"purchase_days":25,"mean_interval_days":7.0,"next_purchase_day":next_day})

 def test_insight_includes_recent_checkout_and_excludes_undo(self):
  db.migrate(self.p)
  action(self.p,action='add',article_id='abc',qty=2)
  i=self.rows()[1][-1]['id']
  action(self.p,action='complete',id=i)
  get=lambda:action(self.p,action='purchase_insight',article_id='abc')
  self.assertEqual(get(),{'purchase_count':2,'quantity_total':7,'purchase_days':1,'mean_interval_days':None,'next_purchase_day':None})
  action(self.p,action='undo',id=i)
  self.assertEqual(get()['purchase_count'],1)
  self.assertEqual(get()['purchase_days'],0)
  with self.assertRaises(db.ValidationError): action(self.p,action='purchase_insight',article_id='invalid')
 def test_prediction_needs_minimum_days_and_resists_an_outlier(self):
  self.assertIsNone(db.purchase_prediction(['2026-01-01','2026-01-01','2026-01-08'])['next_purchase_day'])
  p=db.purchase_prediction(['2026-01-01','2026-01-08','2026-01-15','2026-01-22','2026-02-26'])
  self.assertEqual(p['mean_interval_days'],14.0)
  self.assertEqual(p['next_purchase_day'],'2026-03-05')
  self.assertEqual(db.purchase_day('2026-01-01T22:30:00+00:00'),'2026-01-01')
  self.assertEqual(db.purchase_day('2026-01-01T23:30:00+00:00'),'2026-01-02')
  self.assertIsNone(db.purchase_day('invalid'))

 def test_receipt_and_price_schema_preserves_catalog_and_history(self):
  with db.connect(self.p) as d:
   d.execute("insert into purchase_receipts values(?,?,?,?,?,?)",("b1","a"*64,"Bauer","2026-12-07","EUR","2026-12-08T10:00:00Z"))
   with self.assertRaises(db.sqlite3.IntegrityError):
    d.execute("insert into purchase_receipts values(?,?,?,?,?,?)",("b2","a"*64,"Bauer","2026-12-07","EUR","2026-12-08T10:00:00Z"))
   d.execute("insert into purchase_receipt_lines values(?,?,?,?,?,?,?,?)",("l1","b1",1,"Tomaten","0123456789012","abc",1250,249))
   d.execute("insert into article_price_history values(?,?,?,?,?,?,?,?,?)",("p1","abc","Tomaten","Bauer","2026-12-07","kg","EUR",19920,"l1"))
   d.execute("insert into article_price_history values(?,?,?,?,?,?,?,?,?)",("p2","abc","Tomaten","Bauer","2026-12-08","kg","EUR",24900,None))
   with self.assertRaises(db.sqlite3.IntegrityError):
    d.execute("insert into article_price_history values(?,?,?,?,?,?,?,?,?)",("bad","abc","Tomaten",None,"2026-12-08","kg","EUR",1.992,None))
   d.execute("delete from aliases where article_id='abc'")
   d.execute("update shopping set article_id=null where article_id='abc'")
   d.execute("delete from catalog where id='abc'")
   prices=d.execute("select article_id,article_name,unit_price_1e4 from article_price_history order by price_on").fetchall()
   self.assertEqual([tuple(r) for r in prices],[(None,"Tomaten",19920),(None,"Tomaten",24900)])
   self.assertIsNone(d.execute("select article_id from purchase_receipt_lines").fetchone()[0])
   self.assertEqual(d.execute("pragma integrity_check").fetchone()[0],"ok")


if __name__=='__main__':
 for file in ('database.py','__init__.py'): compile((TARGET/file).read_bytes(),file,'exec')
 unittest.main()
