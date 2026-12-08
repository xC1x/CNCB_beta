from importlib.util import spec_from_file_location,module_from_spec
from pathlib import Path
from tempfile import TemporaryDirectory
import ast,json,sys
root=Path(sys.argv[1])
d=root/'custom_components'/'einkauf_alpha'
spec=spec_from_file_location('alpha_db',d/'database.py')
db=module_from_spec(spec); spec.loader.exec_module(db)
tree=ast.parse((d/'__init__.py').read_text(encoding='utf-8'))
version=json.loads((d/'manifest.json').read_text(encoding='utf-8'))['version']
panel_version=next(n.value.value for n in tree.body if isinstance(n,ast.Assign) and getattr(n.targets[0],'id',None)=='_PANEL_VERSION')
assert version==panel_version
assert 'Alpha.'+version.rsplit('.',1)[1]+' · separate Liste' in (d/'panel.js').read_text(encoding='utf-8')
cls=next(n for n in tree.body if isinstance(n,ast.ClassDef) and n.name=='LocalStore')
scope={name:getattr(db,name) for name in ('SCHEMA','connect','migrate','change','get_state')}
exec(compile(ast.Module(body=[cls],type_ignores=[]),'local-store','exec'),scope)
with TemporaryDirectory() as tmp:
    path=Path(tmp)/'new.sqlite'
    store=scope['LocalStore'](path)
    store.initialize()
    assert store._state()['catalog'] == []
    store._change({'action':'catalog_group_save','path':'Obst','name':'Obst'})
    store._change({'action':'catalog_save','name':'Testapfel','category':'Obst'})
    store._change({'action':'add','article_id':store._state()['catalog'][0]['id'],'qty':2})
    scope['LocalStore'](path).initialize()
    assert store._state()['shopping'][0]['qty']==2
assert not any(f.is_file() for f in root.rglob('*.sqlite*'))
assert not any(f.is_file() for f in root.rglob('catalog-reference.json'))
for f in root.rglob('*'):
    if f.is_file() and f.name!='test_release.py' and f.suffix in {'.py','.js','.json','.md','.yaml'}:
        data=f.read_text(encoding='utf-8')
        assert not any(x in data for x in ('192.168.', 'homeassistant.local', 'H:\\', 'Kaffee EP'))
print('Cold startup, stored test entry across restart, and package privacy checks passed.')
