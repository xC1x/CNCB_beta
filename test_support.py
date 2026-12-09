"""Load SQL modules without importing Home Assistant in isolated tests."""
from importlib.util import module_from_spec, spec_from_file_location
from types import ModuleType
import sys


def load_db(directory):
    package=ModuleType("_cncb_sql_test")
    package.__path__=[str(directory)]
    sys.modules[package.__name__]=package
    for name in ("stock","forecast"):
        sys.modules.pop(f"{package.__name__}.{name}",None)
    spec=spec_from_file_location(f"{package.__name__}.database",directory/"database.py")
    db=module_from_spec(spec)
    spec.loader.exec_module(db)
    return db
