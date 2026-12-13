from pathlib import Path
from contextlib import contextmanager
import datetime, json, re, sqlite3, unicodedata, uuid
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError
from . import stock
from .forecast import HISTORY_LIMIT, purchase_prediction

class ValidationError(ValueError):
 """Only fixed application validation messages are safe for browser display."""

SETTINGS_SCHEMA = "create table if not exists alpha_settings (id integer primary key check(id=1), undo_delay integer not null check(undo_delay between 0 and 300), appearance text not null default '{}')"
CLEAR_SCHEMA = "create table if not exists alpha_clear_batches (batch_id text primary key, scope text not null, expires_at text not null)"

GROUP_SCHEMA = "create table if not exists catalog_group_meta (path text primary key, name text not null, icon text)"
ORDER_SCHEMA = "create table if not exists catalog_display_order (path text primary key, items text not null)"

# Archive completed purchases separately; receipt and price records are not exposed
# in panel state and, for now, have no public import or price-editing action.
HISTORY_SCHEMA = (
 """create table if not exists purchase_stats (
  product_key text primary key,
  article_id text references catalog(id) on delete set null,
  article_name text not null,
  purchase_count integer not null check(purchase_count>=0),
  quantity_total integer not null check(quantity_total>=0)
 )""",
 """create table if not exists purchase_days (
  product_key text not null references purchase_stats(product_key) on delete cascade,
  purchase_day text not null,
  primary key(product_key,purchase_day)
 )""",
 """create table if not exists purchase_receipts (
  id text primary key, fingerprint text not null unique
  check(length(fingerprint)=64 and fingerprint not glob '*[^0-9a-f]*'),
  merchant text not null, purchased_on text not null,
  currency text not null check(currency glob '[A-Z][A-Z][A-Z]'),
  imported_at text not null
 )""",
 """create table if not exists purchase_receipt_lines (
  id text primary key,
  receipt_id text not null references purchase_receipts(id) on delete cascade,
  line_no integer not null check(typeof(line_no)='integer' and line_no>0),
  label text not null, barcode text,
  article_id text references catalog(id) on delete set null,
  quantity_milli integer check(quantity_milli is null or (typeof(quantity_milli)='integer' and quantity_milli<>0)),
  total_minor integer check(total_minor is null or typeof(total_minor)='integer'),
  unique(receipt_id,line_no)
 )""",
 """create table if not exists article_price_history (
  id text primary key,
  article_id text references catalog(id) on delete set null,
  article_name text not null,
  merchant text, price_on text not null, unit text not null,
  currency text not null check(currency glob '[A-Z][A-Z][A-Z]'),
  unit_price_1e4 integer not null check(typeof(unit_price_1e4)='integer' and unit_price_1e4>=0),
  receipt_line_id text unique references purchase_receipt_lines(id) on delete set null
 )""",
 "create index if not exists article_price_history_article_date on article_price_history(article_id,price_on)"
)

SCHEMA="""
pragma foreign_keys=on;
create table if not exists catalog (
 id text primary key, name text not null, name_key text not null unique,
 category text not null, subgroup text, position integer not null,
 icon text, unit text not null default 'Stück', home_location text, default_store text check(default_store in ('aldi','lidl','bauer','dm')),
 catalog_edited integer not null default 0 check(catalog_edited in (0,1))
);
create table if not exists layout (position integer primary key, parent text not null, subgroup text, kind text not null);
create table if not exists aliases (name_key text primary key, article_id text not null references catalog(id));
create table if not exists stores (id integer primary key, name text not null unique);
create table if not exists article_store (article_id text references catalog(id), store_id integer references stores(id), rule text not null, primary key(article_id,store_id));
create table if not exists barcode (code text primary key, article_id text not null references catalog(id), pack_qty real not null check(pack_qty>0));
create table if not exists shopping (
 id text primary key, position integer not null, article_id text references catalog(id),
 name text not null, qty integer not null check(qty between 1 and 999),
 complete integer not null default 0 check(complete in (0,1)), bought_at text,
 needed_on text, buy_from text, note text, source text not null, store text check(store in ('aldi','lidl','bauer','dm')), clear_batch text, qty_removed_at text, trip_current integer not null default 0 check(trip_current in (0,1)), split_parent_id text
);
""" + SETTINGS_SCHEMA + ';' + CLEAR_SCHEMA + ';' + GROUP_SCHEMA + ';' + ORDER_SCHEMA + ';' + ';'.join(HISTORY_SCHEMA) + ';' + stock.SCHEMA + stock.QUEUE_SCHEMA + ';' + stock.DUE_SCHEMA + ';' + ';'.join(stock.INCOMING_SCHEMA) + ';'
def key(x): return unicodedata.normalize("NFC",x).strip().casefold()
def aid(x): return uuid.uuid5(uuid.NAMESPACE_URL,'einkaufsliste-alpha:'+key(x)).hex
@contextmanager
def connect(p):
 d=sqlite3.connect(p,timeout=10)
 d.row_factory=sqlite3.Row
 d.execute("pragma foreign_keys=on")
 try:
  with d:
   yield d
 finally:
  d.close()
STORES = ("aldi", "lidl", "bauer", "dm")
def migrate(p):
 """Add only Alpha fields, preserving existing IDs, marks and history."""
 with connect(p) as d:
  d.execute("begin immediate")
  d.execute(SETTINGS_SCHEMA)
  d.execute(CLEAR_SCHEMA)
  d.execute(GROUP_SCHEMA)
  d.execute(ORDER_SCHEMA)
  for table,column,definition in (
   ("alpha_settings","appearance","text not null default '{}'"),
   ("shopping","split_parent_id","text"),
   ("catalog","default_store","text check(default_store in ('aldi','lidl','bauer','dm'))"),
   ("catalog","catalog_edited","integer not null default 0 check(catalog_edited in (0,1))"),
   ("shopping","store","text check(store in ('aldi','lidl','bauer','dm'))"),
   ("shopping","clear_batch","text"),
   ("shopping","qty_removed_at","text"),
   ("shopping","trip_current","integer not null default 0 check(trip_current in (0,1))"),
  ):
   if column not in {r[1] for r in d.execute(f"pragma table_info({table})")}:
    d.execute(f"alter table {table} add column {column} {definition}")
  d.execute("create index if not exists alpha_clear_lookup on shopping(clear_batch) where clear_batch is not null")
  for statement in (*HISTORY_SCHEMA, *stock.SCHEMA.split(";"), stock.QUEUE_SCHEMA, stock.DUE_SCHEMA, *stock.INCOMING_SCHEMA):
   if statement.strip(): d.execute(statement)
  d.execute("insert or ignore into stock_location values('keller','Keller')")
  archive_purchases(d, "trip_current=0")
  archive_old_current_trips(d)


CURRENT_TRIP_MAX_AGE_DAYS=30


def purchase_day(value):
 """Reduce rolls, split checkouts and day boundaries to a local purchase date."""
 if not value: return None
 try:
  at=datetime.datetime.fromisoformat(value)
  if at.tzinfo is None: return at.date().isoformat()
  try: return at.astimezone(ZoneInfo("Europe/Berlin")).date().isoformat()
  except ZoneInfoNotFoundError: return at.date().isoformat()
 except ValueError:
  return None


def archive_purchases(d, condition, args=()):
 """Summarize in the same transaction that removes finalized list positions."""
 eligible="complete=1 and clear_batch is null and qty_removed_at is null and "+condition
 rows=d.execute("select article_id,name,qty,bought_at from shopping where "+eligible,args).fetchall()
 updated=set()
 for row in rows:
  product="article:"+row["article_id"] if row["article_id"] else "name:"+key(row["name"])
  d.execute("""insert into purchase_stats(product_key,article_id,article_name,purchase_count,quantity_total)
   values(?,?,?,1,?) on conflict(product_key) do update set
    article_name=excluded.article_name, purchase_count=purchase_count+1,
    quantity_total=quantity_total+excluded.quantity_total""",
   (product,row["article_id"],row["name"],row["qty"]))
  day=purchase_day(row["bought_at"])
  if day:
   d.execute("insert or ignore into purchase_days values(?,?)",(product,day))
   updated.add(product)
 for product in updated:
  d.execute("""delete from purchase_days where product_key=? and purchase_day in
   (select purchase_day from purchase_days where product_key=? order by purchase_day desc limit -1 offset ?)""",
   (product,product,HISTORY_LIMIT))
 removed=d.execute("delete from shopping where "+eligible,args).rowcount
 if len(rows)!=removed: raise sqlite3.IntegrityError("Purchase archive count mismatch")
 if removed:
  d.execute("delete from stock_receipt where not exists (select 1 from shopping where shopping.id=stock_receipt.id)")
 return removed


def archive_old_current_trips(d):
 cutoff=(utcnow()-datetime.timedelta(days=CURRENT_TRIP_MAX_AGE_DAYS)).isoformat()
 return archive_purchases(d,"trip_current=1 and bought_at<?",(cutoff,))


def purchase_insight(d, article_id):
 """Read one article's forecast only when requested, not on every panel refresh."""
 if not isinstance(article_id,str) or not article_id or not d.execute(
      "select 1 from catalog where id=?",(article_id,)).fetchone():
  raise ValidationError("Artikel unbekannt.")
 product="article:"+article_id
 sums=d.execute("select purchase_count,quantity_total from purchase_stats where product_key=?",(product,)).fetchone()
 recent=d.execute("""select qty,bought_at from shopping where article_id=? and complete=1
  and clear_batch is null and qty_removed_at is null""",(article_id,)).fetchall()
 days=[r[0] for r in d.execute("select purchase_day from purchase_days where product_key=?",(product,))]
 days.extend(day for r in recent if (day:=purchase_day(r["bought_at"])))
 counts,quantity=tuple(sums) if sums else (0,0)
 return {"purchase_count":counts+len(recent),"quantity_total":quantity+sum(r["qty"] for r in recent),
         **purchase_prediction(days)}


def checked_store(value):
 if value is not None and (not isinstance(value,str) or value not in STORES):
  raise ValidationError("Unbekannter Laden.")
 return value

def clean_str(value, limit, field):
 if not isinstance(value,str) or not 1<=len(value.strip())<=limit or any(ord(c)<32 or ord(c)==127 for c in value):
  raise ValidationError(field+" fehlt oder ist ungültig.")
 return unicodedata.normalize("NFC",value.strip())

def valid_path(value):
 if value is None or value=="": return None
 value=clean_str(value,240,"Untergruppe")
 parts=[clean_str(part,60,"Untergruppe") for part in value.split(" / ")]
 if len(parts)>6 or any("/" in part for part in parts):
  raise ValidationError("Untergruppe ungültig.")
 return " / ".join(parts)

def valid_icon(value):
 if value is None or value=="": return None
 if not isinstance(value,str) or not re.fullmatch(r"[a-z][a-z0-9_-]*:[a-z0-9][a-z0-9_-]{0,80}",value):
  raise ValidationError("Icon ungültig.")
 return value

def group_path(value, *, root=False):
 if value == "" and root: return ""
 value=clean_str(value,560,"Gruppenpfad")
 parts=value.split(" / ")
 if len(parts)>7 or any("/" in s for s in parts): raise ValidationError("Ungültiger Gruppenpfad.")
 return " / ".join(clean_str(s,80 if i==0 else 60,"Gruppenname") for i,s in enumerate(parts))

def catalog_group_save(d,q):
 path=group_path(q.get("path"))
 name=clean_str(q.get("name"),80 if " / " not in path else 60,"Gruppenname")
 if "/" in name: raise ValidationError("Im Gruppennamen ist kein Schrägstrich erlaubt.")
 icon=valid_icon(q.get("icon"))
 d.execute("begin immediate")
 parent=path.rpartition(" / ")[0]
 for other,label in d.execute("select path,name from catalog_group_meta where path<>?",(path,)):
  p,_,leaf=other.rpartition(" / ")
  if p==parent and key(name) in (key(label),key(leaf)):
   raise ValidationError("Der Gruppenname ist hier bereits vergeben.")
 d.execute("insert into catalog_group_meta values(?,?,?) on conflict(path) do update set name=excluded.name, icon=excluded.icon",(path,name,icon))

def visible_group_path(article, reference):
 raw=[article["category"], *((article["subgroup"] or "").split(" / ") if article["subgroup"] else [])]
 if article["catalog_edited"]: return raw
 refs=(reference or {}).get("articles",{})
 match=refs.get(article["name"]) or refs.get(key(article["name"])) or {}
 nested=match.get("path") if isinstance(match,dict) else None
 path=nested if (isinstance(nested,list) and nested[:len(raw)]==raw
                 and all(isinstance(part,str) for part in nested)) else raw
 if " / ".join(path) in ("Backzutaten / Mandeln","Backzutaten / Nüsse"):
  name=key(article["name"])
  if name.startswith(("gehackt","gemahlen")): return [*path,"Gehackt oder gemahlen"]
  if name.startswith(("gehobelt","ganz")): return [*path,"Gehobelt oder ganz"]
 return path

def retain_group(d, parts):
 if not parts: return
 try: path=group_path(" / ".join(parts))
 except ValidationError: return
 d.execute("insert or ignore into catalog_group_meta(path,name,icon) values(?,?,null)",(path,parts[-1]))

def remove_order_item(d, identifier, *, parent=None):
 for path,raw in d.execute("select path,items from catalog_display_order").fetchall():
  if parent is not None and path!=parent: continue
  order=json.loads(raw)
  if identifier in order:
   d.execute("update catalog_display_order set items=? where path=?",
     (json.dumps([i for i in order if i!=identifier],ensure_ascii=False),path))

def catalog_delete(d,q,reference):
 item=clean_str(q.get("article_id"),120,"Artikel")
 d.execute("begin immediate")
 article=d.execute("select * from catalog where id=?",(item,)).fetchone()
 if article is None: raise ValidationError("Artikel unbekannt.")
 if any(d.execute(f"select 1 from {table} where article_id=? limit 1",(item,)).fetchone()
        for table in ("stock_lot","stock_pending","stock_incoming")):
  raise ValidationError("Dieser Artikel hat Lagerbuchungen und kann nicht gelöscht werden.")
 d.execute("delete from stock_article_target where article_id=?",(item,))
 retain_group(d,visible_group_path(article,reference))
 # Keep all list entries, including quantities, dates, notes and purchase history.
 d.execute("update shopping set article_id=null where article_id=?",(item,))
 d.execute("delete from aliases where article_id=?",(item,))
 d.execute("delete from article_store where article_id=?",(item,))
 d.execute("delete from barcode where article_id=?",(item,))
 d.execute("delete from catalog where id=?",(item,))
 remove_order_item(d,"a:"+item)

def catalog_group_delete(d,q,reference):
 path=group_path(q.get("path"))
 parts=path.split(" / ")
 d.execute("begin immediate")
 for a in d.execute("select * from catalog where category=?",(parts[0],)):
  raw=[a["category"],*((a["subgroup"] or "").split(" / ") if a["subgroup"] else [])]
  if any(p[:len(parts)]==parts for p in (raw,visible_group_path(a,reference))):
   raise ValidationError("Die Gruppe enthält Artikel. Verschiebe oder lösche sie zuerst.")
 if d.execute("select 1 from catalog_group_meta where substr(path,1,?)=?",
              (len(path)+3,path+" / ")).fetchone():
  raise ValidationError("Die Gruppe enthält Untergruppen. Lösche diese zuerst.")
 if not d.execute("delete from catalog_group_meta where path=?",(path,)).rowcount:
  raise ValidationError("Gruppe unbekannt oder nicht mehr vorhanden.")
 retain_group(d,parts[:-1])
 d.execute("delete from catalog_display_order where path=?",(path,))
 remove_order_item(d,"g:"+parts[-1],parent=" / ".join(parts[:-1]))

def catalog_group_move(d,q,reference):
 source=group_path(q.get("path"))
 parent=group_path(q.get("target_parent"))
 src=source.split(" / "); dst=parent.split(" / ")
 if len(src)<2: raise ValidationError("Nur Unterkategorien lassen sich hier verschieben.")
 if dst==src[:-1] or dst[:len(src)]==src:
  raise ValidationError("Diese Kategorie ist kein zulässiges Ziel.")
 d.execute("begin immediate")
 metadata={r["path"]:(r["name"],r["icon"]) for r in d.execute("select * from catalog_group_meta")}
 orders={r["path"]:json.loads(r["items"]) for r in d.execute("select * from catalog_display_order")}
 articles=[(r["id"],visible_group_path(r,reference)) for r in d.execute("select * from catalog")]
 known={tuple(k.split(" / ")) for k in metadata}
 known.update(tuple(parts[:i]) for _,parts in articles for i in range(1,len(parts)+1))
 known={parts[:i] for parts in known for i in range(1,len(parts)+1)}
 if tuple(src) not in known or tuple(dst) not in known:
  raise ValidationError("Die Quell- oder Zielkategorie ist nicht mehr vorhanden.")
 root_name=metadata.get(source,(src[-1],None))[0]
 for other in known:
  if list(other[:-1])==dst:
   label=metadata.get(" / ".join(other),(other[-1],None))[0]
   if {key(src[-1]),key(root_name)} & {key(other[-1]),key(label)}:
    raise ValidationError("Im Ziel gibt es bereits eine gleichnamige Unterkategorie: "+root_name)
 prefix=source+" / "; new_parts=[*dst,src[-1]]
 new_path=group_path(" / ".join(new_parts))
 def destination(old):
  return group_path(new_path+old[len(source):])
 group_changes=[(k,destination(k),v) for k,v in metadata.items() if k==source or k.startswith(prefix)]
 order_changes=[(k,destination(k),v) for k,v in orders.items() if k==source or k.startswith(prefix)]
 if any(new in orders for _,new,_ in order_changes):
  raise ValidationError("Die gespeicherte Anordnung im Ziel kollidiert mit der Unterkategorie.")
 article_changes=[]
 for ident,parts in articles:
  if parts[:len(src)]!=src: continue
  moved=[*new_parts,*parts[len(src):]]
  group_path(" / ".join(moved))
  article_changes.append((moved[0],valid_path(" / ".join(moved[1:])),ident))
 # Move only paths. Existing article IDs, open entries, purchases and stock references remain intact.
 d.executemany("update catalog set category=?, subgroup=?, catalog_edited=1 where id=?",article_changes)
 for old,new,_ in group_changes:
  d.execute("update catalog_group_meta set path=? where path=?",(new,old))
 if source not in metadata: retain_group(d,new_parts)
 retain_group(d,src[:-1])
 for old,new,_ in order_changes:
  d.execute("update catalog_display_order set path=? where path=?",(new,old))
 remove_order_item(d,"g:"+src[-1],parent=" / ".join(src[:-1]))
 if parent in orders:
  order=orders[parent]; marker="g:"+src[-1]
  if marker not in order:
   d.execute("update catalog_display_order set items=? where path=?",(json.dumps([*order,marker],ensure_ascii=False),parent))
 return {"ok":True,"moved_path":new_path}

def catalog_order_save(d,q):
 path=group_path(q.get("path"),root=True)
 items=q.get("items")
 if not isinstance(items,list) or len(items)>1024:
  raise ValidationError("Reihenfolge ungültig.")
 items=[clean_str(item,100,"Reihenfolge") for item in items]
 if len(items)!=len(set(items)): raise ValidationError("Reihenfolge enthält doppelte Einträge.")
 d.execute("insert into catalog_display_order values(?,?) on conflict(path) do update set items=excluded.items",(path,json.dumps(items,ensure_ascii=False)))

def plan_new_article_groups(d, category, subgroup):
 """Reuse existing paths (including renamed groups) and plan missing levels without writing."""
 groups={}
 def register(path, label=None):
  parent=()
  for part in path.split(" / "):
   parent=(*parent,part)
   groups.setdefault(parent,part)
  if label is not None:
   groups[parent]=label
 for cat,sub in d.execute("select distinct category,subgroup from catalog"):
  register(cat + (" / "+sub if sub else ""))
 for path,label in d.execute("select path,name from catalog_group_meta"):
  register(path,label)
 parent=()
 missing=[]
 for label in [category,*(subgroup.split(" / ") if subgroup else [])]:
  siblings=sorted(g for g in groups if g[:-1]==parent)
  existing=next((g for g in siblings if key(g[-1])==key(label)),None)
  if existing is None:
   existing=next((g for g in siblings if key(groups[g])==key(label)),None)
  if existing is None:
   existing=(*parent,label)
   path=group_path(" / ".join(existing))
   missing.append({"path":path,"name":label})
   groups[existing]=label
  parent=existing
 return parent[0]," / ".join(parent[1:]) or None,missing

def article_group_input(q):
 category=clean_str(q.get("category"),240,"Artikelgruppe")
 explicit_sub=q.get("subgroup")
 category_parts=category.split("/")
 if len(category_parts)>1:
  combined_path=valid_path(" / ".join(part.strip() for part in category_parts[1:]))
  if explicit_sub and key(valid_path(explicit_sub))!=key(combined_path):
   raise ValidationError("Untergruppe widerspricht dem Pfad in der Artikelgruppe.")
  category=clean_str(category_parts[0],80,"Artikelgruppe")
  q={**q,"subgroup":combined_path}
 else:
  category=clean_str(category,80,"Artikelgruppe")
 return category,q


def preview_article_groups(d,q):
 category,q=article_group_input(q)
 _,_,missing=plan_new_article_groups(d,category,valid_path(q.get("subgroup")))
 return {"missing_groups":missing}

def catalog_save(d,q):
 item=q.get("article_id")
 name=clean_str(q.get("name"),120,"Artikelname")
 category,q=article_group_input(q)
 d.execute("begin immediate")
 prior=None if item is None else d.execute("select * from catalog where id=?",(item,)).fetchone()
 if item is not None and prior is None: raise ValidationError("Artikel unbekannt.")
 if prior:
  category=next((x[0] for x in d.execute("select category from catalog union select path from catalog_group_meta where instr(path,' / ')=0 order by category") if key(x[0])==key(category)),None)
  if category is None: raise ValidationError("Artikelgruppe unbekannt. Bitte eine vorhandene Gruppe auswählen.")
 sub=valid_path(q["subgroup"]) if "subgroup" in q else prior["subgroup"] if prior and prior["category"]==category else None
 icon=valid_icon(q["icon"]) if "icon" in q else prior["icon"] if prior else None
 store=checked_store(q["default_store"]) if "default_store" in q else prior["default_store"] if prior else None
 name_key=key(name)
 collision=d.execute("select id from catalog where name_key=? union all select article_id from aliases where name_key=?",(name_key,name_key)).fetchall()
 if any(r[0]!=item for r in collision): raise ValidationError("Artikelname bereits vorhanden.")
 if prior:
  edited=int(bool(prior["catalog_edited"] or "subgroup" in q or category!=prior["category"]))
  d.execute("update catalog set name=?,name_key=?,category=?,subgroup=?,icon=?,default_store=?,catalog_edited=? where id=?",
   (name,name_key,category,sub,icon,store,edited,item))
 else:
  category,sub,missing=plan_new_article_groups(d,category,sub)
  choices=q.get("group_icons",{})
  if not isinstance(choices,dict) or len(choices)>7:
   raise ValidationError("Ungültige Symbolauswahl für Artikelgruppen.")
  choices={group_path(path):valid_icon(value) for path,value in choices.items()}
  for group in missing:
   d.execute("insert into catalog_group_meta(path,name,icon) values(?,?,?)",
    (group["path"],group["name"],choices.get(group["path"])))
  item=uuid.uuid4().hex
  d.execute("""insert into catalog(id,name,name_key,category,subgroup,position,icon,default_store,catalog_edited)
    values(?,?,?,?,?,(select coalesce(max(position),0)+1 from catalog),?,?,1)""",
   (item,name,name_key,category,sub,icon,store))
 if "stock_location_id" in q:
  try: stock.update_target(d,item,q["stock_location_id"])
  except stock.StockError as exc: raise ValidationError(str(exc)) from exc
 return item

def catalog_rows(path):
 cat=sub=None
 seen=set(); cats=set(); groups=set()
 for n,line in enumerate(path.read_text(encoding="utf-8-sig").splitlines(),1):
  if not line.strip() or line.lstrip().startswith("#") or line.strip()=="kategorien:": continue
  m=re.fullmatch(r"  - name: (.+)",line)
  if m:
   cat=m[1];sub=None;groups=set()
   if key(cat) in cats: raise ValueError(f"Doppelte Kategorie: Zeile {n}")
   cats.add(key(cat)); continue
  if line in ('    artikel:', '        artikel:') and cat: continue
  m=re.fullmatch(r"      - popup: (.+)",line)
  if cat and m:
   sub=m[1]
   if key(sub) in groups: raise ValueError(f"Doppelte Unterkategorie: Zeile {n}")
   groups.add(key(sub));continue
  m=re.fullmatch(r"( {6}| {10})- (.+)",line)
  if not cat or not m: raise ValueError(f"Unbekannte Katalogstruktur in Zeile {n}")
  indent,name=m.groups()
  if len(indent)==6: sub=None
  elif sub is None: raise ValueError(f"Fehlende Unterkategorie in Zeile {n}")
  if name in ('neue_zeile: true','trennlinie: true'):
   yield ('layout',n,cat,sub,name.split(':')[0]);continue
  if name.startswith('"'):
   name=json.loads(name)
  elif name.startswith("'") and name.endswith("'"):
   name=name[1:-1].replace("''","'")
  elif ': ' in name or name.startswith(('[','{','&','*','!','|','>')):
   raise ValueError(f"Nicht unterstützter Artikelwert in Zeile {n}")
  k=key(name)
  if not k or k in seen: raise ValueError(f"Leerer oder doppelter Artikel in Zeile {n}")
  seen.add(k);yield ('article',n,cat,sub,name)
def import_snapshot(p, catalog, aliases, shopping):
 rows=list(catalog_rows(catalog)); lookup={}
 data=json.loads(shopping.read_text(encoding='utf-8-sig'))
 aliases=json.loads(aliases.read_text(encoding='utf-8-sig'))
 if not rows or not isinstance(data,list) or not isinstance(aliases,dict): raise ValueError('Ungültiger Import')
 if p.exists(): raise ValueError("Import nur in eine neue Alpha-Datenbank")
 try:
  with connect(p) as d:
   d.executescript(SCHEMA)
   for kind,n,cat,sub,name in rows:
    if kind=='layout':
     d.execute('insert into layout values(?,?,?,?)',(n,cat,sub,name));continue
    i=aid(name);lookup[key(name)]=i
    d.execute('insert into catalog(id,name,name_key,category,subgroup,position) values(?,?,?,?,?,?)',(i,name,key(name),cat,sub,n))
   for name,old in aliases.items():
    i=lookup.get(key(name))
    if i and key(old) not in lookup:
     lookup[key(old)]=i
     d.execute('insert into aliases values(?,?)',(key(old),i))
   for n,r in enumerate(data):
    name=r['name']; complete=r['complete']; ident=r['id']
    if not isinstance(name,str) or not name.strip() or type(complete) is not bool or not isinstance(ident,str) or not ident:
     raise ValueError(f'Ungültiger Einkaufseintrag {n+1}')
    m=re.fullmatch(r'(.+?)\s*×\s*([1-9][0-9]{0,2})',name)
    base,qty=(m[1],int(m[2])) if m else (name,1)
    d.execute('insert into shopping(id,position,article_id,name,qty,complete,source) values(?,?,?,?,?,?,?)',
     (ident,n,lookup.get(key(base)),name,qty,complete,'import'))
   integrity=d.execute('pragma integrity_check').fetchone()[0]
   assert integrity=='ok'
   got=d.execute('select id,name,complete from shopping order by position').fetchall()
   assert [(x['id'],x['name'],bool(x['complete'])) for x in got]==[(x['id'],x['name'],x['complete']) for x in data]
   print(json.dumps({'products':sum(x[0]=='article' for x in rows),'categories':len({x[2] for x in rows}),
      'shopping':len(data),'completed':sum(x['complete'] for x in data),'integrity':integrity}))
 except Exception:
  p.unlink(missing_ok=True)
  raise
def get_rows(d,table):
 if table not in ("catalog","shopping","layout"): raise ValueError("Invalid state table")
 filters=[col+" is null" for col in ("clear_batch","qty_removed_at") if table=="shopping" and col in {r[1] for r in d.execute("pragma table_info(shopping)")}]
 suffix=(" where "+" and ".join(filters)) if filters else ""
 return [dict(r) for r in d.execute('select * from '+table+suffix+' order by position')]

def utcnow():
 return datetime.datetime.now(datetime.timezone.utc)

def get_settings(d):
 row=d.execute("select undo_delay,appearance from alpha_settings where id=1").fetchone()
 return {"undo_delay":row[0],"appearance":json.loads(row[1])} if row else {"undo_delay":60,"appearance":{}}

def validate_appearance(value):
 plain=("buttonColor","textColor","badgeColor","badgeTextColor")
 grouped=("storeColors","storeIcons")
 if not isinstance(value,dict) or any(k not in (*plain,*grouped) for k in value):
  raise ValidationError("Ungültige Darstellungseinstellungen.")
 def checked_color(color):
  if not isinstance(color,str) or not re.fullmatch(r"#[a-fA-F0-9]{6}",color):
   raise ValidationError("Farbe muss im Format #RRGGBB angegeben werden.")
  return color
 result={}
 for field,val in value.items():
  if field in plain:
   result[field]=checked_color(val)
   continue
  if not isinstance(val,dict) or any(k not in (*STORES,"egal") for k in val):
   raise ValidationError("Unbekannter Laden in den Darstellungseinstellungen.")
  if field=="storeColors":
   result[field]={store:checked_color(v) for store,v in val.items()}
  else:
   if any(not isinstance(v,str) or not 1<=len(v)<=128 for v in val.values()):
    raise ValidationError("Icon ungültig.")
   result[field]={store:valid_icon(v) for store,v in val.items()}
 return result

def get_state(d):
 recent=d.execute("""select b.batch_id,b.scope,b.expires_at,count(s.id) as count
  from alpha_clear_batches b join shopping s on s.clear_batch=b.batch_id and s.complete=0
  where b.expires_at>? group by b.batch_id order by b.expires_at desc,b.batch_id desc limit 1""",(utcnow().isoformat(),)).fetchone()
 return {**{k:get_rows(d,k) for k in ("catalog","shopping","layout")},
   "catalog_group_move": True,
 "group_meta": {r["path"]:{"name":r["name"],"icon":r["icon"]} for r in d.execute("select * from catalog_group_meta")},
   "display_order": {r["path"]:json.loads(r["items"]) for r in d.execute("select * from catalog_display_order")},
   "settings":get_settings(d),"recent_clear":dict(recent) if recent else None,
   "stock":stock.stock_state(d,utcnow().isoformat())}

def local_today():
 try:
  return datetime.datetime.now(ZoneInfo("Europe/Berlin")).date().isoformat()
 except ZoneInfoNotFoundError:
  return datetime.datetime.now().astimezone().date().isoformat()

def adjust_qty(d,q,today):
 reset=q.get("action")=="reset_qty"
 delta=0 if reset else q.get("qty_delta")
 if not reset and (type(delta) is not int or delta not in (-1,1)):
  raise ValidationError("Menge kann hier nur um eins geändert werden.")
 item=q.get("article_id")
 if not isinstance(item,str) or not item:
  raise ValidationError("Bitte einen Artikel auswählen.")
 d.execute("begin immediate")
 article=d.execute("select name,default_store from catalog where id=?",(item,)).fetchone()
 if article is None: raise ValidationError("Artikel unbekannt.")
 store=checked_store(q["store_override"]) if "store_override" in q else article["default_store"]
 ready="""article_id=? and store is ? and complete=0 and clear_batch is null
  and qty_removed_at is null and (buy_from is null or buy_from='' or buy_from<=?)"""
 params=(item,store,today or local_today())
 is_plain="(coalesce(note,'')='' and coalesce(needed_on,'')='' and coalesce(buy_from,'')='')"
 if reset:
  candidates=d.execute("select id,qty from shopping where "+ready+" order by "+
   is_plain+" desc,position desc,id desc",params).fetchall()
  changed=bool(candidates and (len(candidates)>1 or candidates[0]["qty"]!=1))
  if changed:
   d.execute("update shopping set qty=1 where id=?",(candidates[0]["id"],))
   d.executemany("update shopping set qty_removed_at=? where id=?",
    [(utcnow().isoformat(),r["id"]) for r in candidates[1:]])
 elif delta==1:
  row=d.execute("select id,qty from shopping where "+ready+" and "+is_plain+
   " and qty<999 order by position desc,id desc limit 1",params).fetchone()
  if row:
   d.execute("update shopping set qty=qty+1 where id=?",(row["id"],))
  else:
   d.execute("""insert into shopping(id,position,article_id,name,qty,source,store)
    values(?,(select coalesce(max(position),0)+1 from shopping),?,?,1,'alpha',?)""",
    (uuid.uuid4().hex,item,article["name"],store))
  changed=True
 else:
  row=d.execute("select id,qty from shopping where "+ready+" order by "+
   is_plain+" desc,position desc,id desc limit 1",params).fetchone()
  if row and row["qty"]==1:
   d.execute("update shopping set qty_removed_at=? where id=?",(utcnow().isoformat(),row["id"]))
  elif row:
   d.execute("update shopping set qty=qty-1 where id=?",(row["id"],))
  changed=row is not None
 count=d.execute("select coalesce(sum(qty),0) from shopping where "+ready,params).fetchone()[0]
 return {"ok":True,"count":count,"changed":changed}

def checkout(d,q,today):
 ident=q.get("id")
 if not isinstance(ident,str) or not ident: raise ValidationError("Eintrag nicht mehr verfügbar.")
 route=q.get("action")
 amount=q.get("qty") if route=="complete_qty" else None
 if route=="complete_qty" and (type(amount) is not int or not 1<=amount<=999):
  raise ValidationError("Ungültige Menge.")
 d.execute("begin immediate")
 row=d.execute("select * from shopping where id=? and clear_batch is null and qty_removed_at is null",(ident,)).fetchone()
 if row is None or bool(row["complete"])!=(route=="undo"): raise ValidationError("Eintrag nicht mehr verfügbar.")
 if route=="undo":
  try: stock.cancel_checkout(d,ident)
  except stock.StockError as exc: raise ValidationError(str(exc)) from exc
  # Merge only with the original, still open and unchanged in its identifying details.
  parent=row["split_parent_id"]
  if parent:
   fields=("article_id","name","position","needed_on","buy_from","note","source","store")
   criteria=" and ".join(field+" is ?" for field in fields)
   changed=d.execute("update shopping set qty=qty+? where id=? and qty<=? and complete=0 and clear_batch is null and qty_removed_at is null and "+criteria,
    (row["qty"],parent,999-row["qty"],*(row[field] for field in fields))).rowcount
   if changed:
    d.execute("delete from shopping where id=?",(ident,))
    return {"ok":True}
  d.execute("update shopping set complete=0,bought_at=null,trip_current=0,split_parent_id=null where id=?",(ident,))
  return {"ok":True}
 if row["buy_from"] and row["buy_from"]>(today or local_today()):
  raise ValidationError("Dieser Artikel steht erst später zum Einkauf an.")
 available=row["qty"]
 amount=available if amount is None else amount
 if amount>available: raise ValidationError("Die offene Menge wurde geändert. Bitte erneut auswählen.")
 remaining=available-amount
 at=utcnow()
 now=at.isoformat()
 ready_at=(at+datetime.timedelta(seconds=get_settings(d)["undo_delay"])).isoformat()
 if remaining:
  completed=uuid.uuid4().hex
  d.execute("update shopping set qty=? where id=?",(remaining,ident))
  d.execute("""insert into shopping(id,position,article_id,name,qty,complete,bought_at,needed_on,buy_from,note,source,store,trip_current,split_parent_id)
   select ?,position,article_id,name,?,1,?,needed_on,buy_from,note,source,store,1,id from shopping where id=?""",(completed,amount,now,ident))
 else:
  completed=ident
  d.execute("update shopping set complete=1,bought_at=?,trip_current=1 where id=?",(now,ident))
 stock.enqueue(d,completed,row["article_id"],row["name"],amount,ready_at)
 archive_old_current_trips(d)
 return {"ok":True,"completed_id":completed,"remaining_qty":remaining}

def change(d, q, *, today=None, reference=None):
 route=q.get("action")
 if isinstance(route,str) and route.startswith("stock_"):
  try: return stock.change(d,q)
  except stock.StockError as exc: raise ValidationError(str(exc)) from exc
 if route=="catalog_group_preview":
  return preview_article_groups(d,q)
 if route=="purchase_insight":
  return purchase_insight(d,q.get("article_id"))
 if route in ("adjust_qty","reset_qty"):
  return adjust_qty(d,q,today)
 elif route=="catalog_group_save":
  catalog_group_save(d,q)
  return {"ok":True}
 elif route=="catalog_delete":
  catalog_delete(d,q,reference)
  return {"ok":True}
 elif route=="catalog_group_move":
  return catalog_group_move(d,q,reference)
 elif route=="catalog_group_delete":
  catalog_group_delete(d,q,reference)
  return {"ok":True}
 elif route=="catalog_order_save":
  catalog_order_save(d,q)
  return {"ok":True}
 elif route=="settings_save":
  n=q.get("undo_delay")
  if type(n) is not int or not 0<=n<=300:
   raise ValidationError("Verzögerung muss eine ganze Zahl zwischen 0 und 300 Sekunden sein.")
  if "appearance" in q:
   appearance=validate_appearance(q["appearance"])
   d.execute("insert into alpha_settings(id,undo_delay,appearance) values(1,?,?) on conflict(id) do update set undo_delay=excluded.undo_delay,appearance=excluded.appearance",(n,json.dumps(appearance)))
  else:
   d.execute("insert into alpha_settings(id,undo_delay) values(1,?) on conflict(id) do update set undo_delay=excluded.undo_delay",(n,))
  return {"ok":True,"settings":get_settings(d)}
 elif route=="clear_open":
  scope=q.get("scope")
  if scope not in ("all","egal",*STORES): raise ValidationError("Bitte einen gültigen Listenfilter auswählen.")
  batch=uuid.uuid4().hex
  cond, args = ("",()) if scope=="all" else (" and store is null",()) if scope=="egal" else (" and store=?",(scope,))
  cutoff=today or local_today()
  if "planned_for" in q:
   day=q["planned_for"]
   try:
    if scope!="all" or datetime.date.fromisoformat(day).isoformat()!=day or day<=cutoff: raise ValueError
   except (ValueError,TypeError):
    raise ValidationError("Bitte einen zukünftigen Termin auswählen.") from None
   where,params="buy_from=?",(day,)
   scope="planned:"+day
  else:
   where,params="(buy_from is null or buy_from='' or buy_from<=?)"+cond,(cutoff,*args)
  count=d.execute("""update shopping set clear_batch=? where clear_batch is null and qty_removed_at is null and complete=0
   and """+where,(batch,*params)).rowcount
  if not count: return {"ok":True,"count":0,"batch_id":None,"expires_at":None}
  expires=(utcnow()+datetime.timedelta(minutes=10)).isoformat()
  d.execute("insert into alpha_clear_batches(batch_id,scope,expires_at) values(?,?,?)",(batch,scope,expires))
  return {"ok":True,"count":count,"batch_id":batch,"expires_at":expires}
 elif route=="clear_done":
  scope=q.get("scope")
  if scope not in ("all","egal",*STORES): raise ValidationError("Ungültiger Listenfilter.")
  cond,args=("",()) if scope=="all" else (" and store is null",()) if scope=="egal" else (" and (store=? or store is null)",(scope,))
  d.execute("begin immediate")
  count=archive_purchases(d,"trip_current=1"+cond,args)
  return {"ok":True,"count":count}
 elif route=="undo_clear":
  i=q.get("batch_id")
  if not isinstance(i,str) or not re.fullmatch(r"[a-f0-9]{32}",i):
   raise ValidationError("Diese Löschaktion ist nicht verfügbar.")
  count=d.execute("""update shopping set clear_batch=null where clear_batch=? and complete=0
   and exists (select 1 from alpha_clear_batches where batch_id=? and expires_at>?)""",
   (i,i,utcnow().isoformat())).rowcount
  if not count: raise ValidationError("Diese Löschaktion ist nicht mehr verfügbar.")
  return {"ok":True,"count":count}
 elif route=="catalog_save":
  return {"ok":True,"article_id":catalog_save(d,q)}
 elif route=="catalog_set_store":
  if "default_store" not in q: raise ValidationError("Standardladen fehlt.")
  store=checked_store(q["default_store"])
  n=d.execute("update catalog set default_store=? where id=?",(store,q.get("article_id"))).rowcount
  if not n: raise ValidationError("Artikel unbekannt.")
 elif route=="add":
  item=q.get("article_id"); name=q.get("name")
  d.execute("begin immediate")
  default_store=None
  if item is not None:
   a=d.execute("select name,default_store from catalog where id=?",(item,)).fetchone()
   if not a: raise ValidationError("Artikel unbekannt.")
   name=a["name"]
   default_store=a["default_store"]
  if not isinstance(name,str) or not 1<=len(name.strip())<=120 or any(ord(c)<32 for c in name):
   raise ValidationError("Name fehlt oder ist ungültig.")
  name=name.strip()
  qty=q.get("qty",1)
  if type(qty) is not int or not 1<=qty<=999: raise ValidationError("Ungültige Menge.")
  for field in ("needed_on","buy_from"):
   if q.get(field):
    try:
     if datetime.date.fromisoformat(q[field]).isoformat()!=q[field]: raise ValueError
    except (ValueError,TypeError):
     raise ValidationError("Bitte ein gültiges Datum eingeben.") from None
  note=q.get("note")
  if note is not None and (not isinstance(note,str) or len(note)>400): raise ValidationError("Kommentar ungültig.")
  store=checked_store(q["store_override"]) if "store_override" in q else default_store
  d.execute("""insert into shopping(id,position,article_id,name,qty,needed_on,buy_from,note,source,store)
    values(?,(select coalesce(max(position),0)+1 from shopping),?,?,?,?,?,?,'alpha',?)""",
    (uuid.uuid4().hex,item,name,qty,q.get("needed_on"),q.get("buy_from"),note,store))
 elif route in ("complete","complete_qty","undo"):
  return checkout(d,q,today)
 else: raise ValidationError("Aktion unbekannt.")
 return {"ok":True}
