# Inventory source

[Rebuild instructions](coverage.md#rebuild). Run from the pinned root. This is a listing for reproducing the index, outside the application build.

```python
from pathlib import Path
from collections import defaultdict,Counter
import re,json,subprocess,sys,os
base='de8de6a27b6645972e872fdccaaa4c2b88587d87'
paths=subprocess.check_output(['git','ls-tree','-r','--name-only',base],text=True).splitlines()
track=set(paths)
def read(p):
 assert p in track and not p.startswith('docs/private/') and (not Path(p).name.startswith('.env') or Path(p).name=='.env.example')
 return Path(p).read_text()
def allrx(p,s):return re.findall(p,s,re.I|re.S)
def first(p,s,d=''):
 m=re.search(p,s,re.I|re.S)
 return m[1] if m else d
def norm(s):return ' '.join(s.split())
def qual(s):return s.lower() if '.' in s else 'public.'+s.lower()
def splitargs(s):
 out=[''];n=0
 for c in s:
  n+=int(c in '([')-int(c in ')]')
  if not n and c==',':out.append('')
  else:out[-1]+=c
 return [x.strip() for x in out if x.strip()]
def typ(s):
 s=re.split(r'\s+(?:default|=)\s*',s.lower())[0]
 s=re.sub(r'^(inout |in |variadic )','',s)
 return re.sub(r'^(?:\w+ )?((?:timestamp with(?:out)? time zone|double precision|character varying|[\w.]+)(?:\[\])?)$',r'\1',s).replace('timestamp with time zone','timestamptz').replace('integer','int').replace('boolean','bool')
def sig(n,a):return qual(n)+'('+','.join(map(typ,splitargs(a)))+')'
def statements(s):
 a=[];cut=0
 for m in re.finditer(r"""--[^\n]*|/\*.*?\*/|'(?:''|[^'])*'|"(?:""|[^"])*"|(\$\w*\$).*?\1|;""",s,re.S):
  a.append(s[cut:m.start()]);cut=m.end();t=m[0]
  if t==';':
   if norm(''.join(a)):yield norm(''.join(a))
   a=[]
  elif t.startswith(('--','/*')):a.append(' ')
  else:a.append(t)
 if norm(''.join(a)+s[cut:]):yield norm(''.join(a)+s[cut:])
migrations=[p for p in paths if re.fullmatch(r'supabase/migrations/[^/]+\.sql',p)]
db=defaultdict(dict);history=defaultdict(list);ddl=[];acl=defaultdict(list);alter=defaultdict(list)
def save(k,n,p,s):
 db[k][n]=(p,s);history[(k,n)].append(p)
def drop(k,n):db[k].pop(n,None)
def apply(p,s):
 lower=s.lower()
 m=re.match(r'(create(?: or replace)?|alter|drop) function (?:if exists )?([\w.]+)\s*\((.*?)\)(?= returns| language| security| set | rename| cascade|$)',lower)
 if m:
  action,n,a=m.groups();k=sig(n,a)
  if action=='drop':drop('RPC',k);acl.pop(k,None)
  elif action=='alter':
   if ' rename to ' in lower:
    new=qual(lower.split(' rename to ')[1])+k[k.index('('):]
    db['RPC'][new]=db['RPC'].pop(k);acl[new]=acl.pop(k,[]);alter[new].append((p,s))
   else:alter[k].append((p,s))
  else:save('RPC',k,p,s)
  return
 m=re.match(r'(create(?: or replace)?|drop|alter) (?:constraint )?(policy|trigger) (?:if exists )?("[^"]+"|\w+).*? on (?:only )?([\w.]+)',lower)
 if m:
  act,kind,n,t=m.groups();kind=kind.upper();k=qual(t)+' / '+s[m.start(3):m.end(3)].strip('"')
  if act=='drop':drop(kind,k)
  elif act=='alter':alter[k].append((p,s))
  else:save(kind,k,p,s)
  return
 m=re.match(r'(create(?: or replace)?|drop|alter) (?:unlogged )?(table|view|type|(?:unique )?index) (?:if (?:not )?exists )?(?:only )?([\w.]+)',lower)
 if m:
  act,kind,n=m.groups();k=qual(n);kind=kind.split()[-1].upper()
  if kind=='INDEX' and ' on smarter_dog_private.' in lower:k='smarter_dog_private.'+k.split('.')[-1]
  if act=='drop':
   drop(kind,k)
   if kind=='TABLE':
    for z in ('POLICY','TRIGGER'):
     for key in list(db[z]):
      if key.startswith(k+' / '):drop(z,key)
  elif act=='alter':alter[k].append((p,s))
  else:save(kind,k,p,s)
  return
 if lower.startswith(('grant ','revoke ')):
  for name,args in allrx(r'([\w.]+)\s*\(([^()]*)\)',s):
   if 'function ' in lower:acl[sig(name,args)].append((p,s))
  if 'function ' not in lower:
   for n in splitargs(first(r' on (?:table )?(.+?) (?:to|from) ',s)):acl[qual(n)].append((p,s))
 if lower.startswith('do '):
  for stmt in allrx(r"(?:then|begin|;) ((?:create (?:policy|trigger)|alter table) [^;]+);",s):
   if '%I' not in stmt:apply(p,stmt)
  for name,items in allrx(r'v_(\w+)_tables text\[\] := array\[(.*?)\]',s):
   for table in allrx(r"'(\w+)'",items):
    for stmt in allrx(r"execute format\( '((?:''|[^'])+)'",s):
     if name=='guarded' or (name=='blocked')==('block_unrelated' in stmt):apply(p,stmt.replace('%I',table).replace("''","'"))
  for st in allrx(r"execute '(create trigger [^']+)'",s):apply(p,st)
 for target in allrx(r'alter publication supabase_realtime add table public\.([%\w]+)',s):
  for n in ([target] if target!='%I' else allrx(r"'(\w+)'",first(r'array\s*\[(.*?)\]',s))):save('REALTIME',n,p,s)
 for n in allrx(r"insert into storage.buckets .*?values\s*\(\s*'([^']+)'",s):save('BUCKET',n,p,s)
 if 'cron.unschedule(' in lower:
  for n in allrx(r"'([\w-]+)'",s):drop('CRON',n)
 for n,expr in allrx(r"cron\.schedule\(\s*'([^']+)',\s*'([^']+)'",s):save('CRON',n,p,s)
for p in migrations:
 for s in statements(read(p)):ddl.append((p,s));apply(p,s)
rows=defaultdict(dict)
def add(k,n,p):rows[k][n]=p
for k,d in db.items():
 for n,(p,s) in d.items():add(k,n,p)
for p in migrations:add('MIGRATION',Path(p).stem,p)
def test(p):return bool(re.search(r'(\.test\.|\.spec\.|_test\.|/tests?/|/AuthCoreTests/|/__tests__/|^e2e|Tests\.swift|/fixtures/|/test_)',p))
code={};variables=defaultdict(set)
for p in paths:
 f=Path(p);b=f.name
 if p.startswith(('docs/','archive/','.design-sync/','.superpowers/')) and p!='.design-sync/build-css-entry.mjs':continue
 if p.startswith('.github/workflows/') and f.suffix in ('.yml','.yaml'):add('CI',b,p)
 if p.startswith(('scripts/','ci_scripts/','website/scripts/','.claude/hooks/','.agents/hooks/','.codex/hooks/')) and f.suffix in ('.mjs','.js','.ts','.sh','.py','.pl','.swift','.sql'):add('SCRIPT',p,p)
 if p.startswith('prompts/'):add('PROMPT',p,p)
 if p=='.design-sync/build-css-entry.mjs':add('SCRIPT',p,p)
 if b=='SKILL.md' or b=='hooks.json' or p in ('.claude/agents/codebase-memory.md','.claude/settings.json','.agent/PLANS.md'):add('AGENT',p,p)
 if p.startswith('supabase/tests/') and f.suffix=='.sql':add('PGTAP',b,p)
 if re.fullmatch('supabase/functions/[^_][^/]*/index.ts',p):add('EDGE',p.split('/')[2],p)
 if re.fullmatch(r'api/.+(?<!\.d)\.ts',p):add('HTTP','/'+p[:-3],p)
 if b=='package.json':
  for n in json.loads(read(p)).get('scripts',{}):add('NPM',p+' / '+n,p)
 if b.startswith('.env') and b!='.env.example':continue
 if f.suffix not in ('.example','.mjs','.jsx','.tsx','.ts','.js','.swift','.sh','.pl','.py','.yml','.yaml','.toml','.plist','.xcconfig','.sql','.pbxproj','.html') or f.is_symlink():continue
 s=read(p);code[p]=s
 if b=='.env.example':
  for n in re.findall(r'^#?\s*([A-Z][A-Z0-9_]+)\s*=',s,re.M):variables[n].add(p)
 for pat in (r'(?:\benv|\bvars|\bsecrets)\??\.([A-Z][A-Z0-9_]{1,})\b',r'''(?:env(?:iron)?(?:\.get)?|getenv|environment|requireEnv|readEnv|optionalEnv|getEnv|envOrThrow|secret|envValue|mustEnv|envString|envFlag|envBool)\s*[(\[]\s*['"]([A-Z][A-Z0-9_]+)['"]''',r'\b(VITE_[A-Z0-9_]+|[A-Z][A-Z0-9_]+_ENABLED)\b'):
  for n in re.findall(pat,s):variables[n].add(p)
 if f.suffix in ('.sh','.yml','.yaml','.plist','.xcconfig','.pbxproj'):
  for n in re.findall(r'\$[{(]?([A-Z][A-Z0-9_]{1,})\b',s):variables[n].add(p)
 if test(p):continue
 if p.startswith('mcp/'):
  for n in allrx(r'registerTool\(\s*"(\w+)"',s):add('TOOL',n,p)
 if p.startswith('ios/') and f.suffix=='.swift':
  for nc in re.findall(r'(?:struct|class|enum|actor|protocol)\s+(\w+(?:Client|Provider|Coordinator))\b',s):add('SWIFT',nc,p)
  for n in re.findall(r'(?:struct|class|enum|actor|protocol)\s+(\w+)[^{\n]*:\s*(?:SwiftUI\.)?(?:View|App|UIViewControllerRepresentable|UIViewRepresentable)\b',s):add('SWIFTUI',n,p)
  if re.search(r'(Client|Service|Delegate|Model|Engine|Config|Switch|Push|Auth|Flow|Session|Booking|Terminal)',b):add('SWIFT',f.stem,p)
  for m in re.finditer(r'(?m)^[ \t]*(?!(?:file)?private\b)(?:\w+[ \t]+)*func\s+(\w+)\s*(?:<.*?>)?\s*\(([^)]*)\)',s):
   add('IOSFUNC',p+' / '+m[1]+'('+''.join(n+':' for n in re.findall(r'(?:^|,)\s*(\w+)[^,:]*:',m[2]))+') @'+str(s[:m.start()].count('func '+m[1]+'(')+1),p)
 if p.startswith(('src/','website/src/')) and f.suffix in ('.jsx','.tsx'):
  for n in re.findall(r'(?:function|const|class)\s+([A-Z]\w*[a-z]\w*)\s*(?=[(=:<{])',s):
   if re.search(r'(Modal|Dialog|Drawer|Sheet|Panel|Page|View|Wizard|Screen|Form|Gate|Popover|Dashboard|Overlay|Editor|Picker|Workspace|Step|Prompt|Menu|Banner|Onboarding|Welcome|Login|Signup|Card|Detail|Layout|Shell|Preview|Composer|Routes|App)$',n) or ('/modals/' in p or '/customer/' in p or '/emergency/' in p or '/auth/' in p or 'role="dialog"' in s) or n==f.stem:add('UI',p+' / '+n,p)
 if p in ('src/components/layout/StaffRoutes.jsx','src/CustomerApp.jsx','website/src/App.jsx'):
  for n in allrx(r'<Route\s+path="([^"]+)"',s):
   if p.startswith('website'):add('PAGE',n,p)
   else:add('ROUTE',('/book/' if 'CustomerApp' in p else '/staff' if n.startswith('/') else '/staff/' if n=='*' else '/staff/reports/')+n,p)
 if p=='website/src/content/needPages.js':
  for n in allrx(r"path: '([^']+)'",s):add('PAGE',n,p)
 if p=='src/App.jsx':
  for n in allrx(r'location.pathname === "(/dev/[^"]+)"',s):add('ROUTE','/staff'+n,p)
 if p=='src/components/views/SettingsView.jsx':
  for n in allrx(r'slug: "([^"]+)"',s):add('SETTING',n,p)
 if p=='src/routing/entrypoints.ts':
  for n in allrx(r'"(/(?:stafflogin|book|staff|reset-password))"',s):add('ROUTE',n,p)
# Modal hooks, non-default exports and class components can mount outside the usual filename convention.
for p,s in code.items():
 if test(p) or not p.startswith(('src/','website/src/')) or not p.endswith(('.jsx','.tsx')):continue
 for n in re.findall(r'(?:class\s+([A-Z]\w+)\s+extends|(?:function|const)\s+((?:useReschedulePrompt|ProfileLoading|ProfileUnavailable|DeclineConfirm|DeclineOutcome|CustomerAppContent))\b)',s):
  add('UI',p+' / '+(n[0] or n[1]),p)
for n,ps in variables.items():
 add('ENV',n,sorted(ps,key=lambda p:(test(p),p.endswith('.example'),p))[0])
 if n.endswith('_ENABLED') or n.startswith('VITE_'):add('FLAG',n,rows['ENV'][n])
for k,(p,s) in db['TABLE'].items():
 for n in set(re.findall(r'\b(\w+)\s+boolean\b',(' '+s+' '+' '.join(t for _,t in alter[k])).lower())):
  if n not in ('not','is','as','to','type','returns','set','default','or'):add('SWITCH',k+'.'+n,next(q for q,t in [(p,s)]+alter[k] if re.search(r'\b'+n+r'\s+boolean\b',t,re.I)))
for k in ('redirects','rewrites'):
 for i,r in enumerate(json.loads(read('vercel.json'))[k]):add('ROUTING',k+' '+str(i+1)+' '+r['source'],'vercel.json')
for r in json.loads(read('whatsapp-flows/appointment-booking.json'))['screens']:add('FLOW',r['id'],'whatsapp-flows/appointment-booking.json')
# Use the compiler's module exports to include arrow functions and re-exports.
js=r"""
const ts=require('typescript'),fs=require('fs')
const files=JSON.parse(fs.readFileSync(0,'utf8'))
const pg=ts.createProgram(files,{allowJs:true,checkJs:false,noLib:true,noResolve:false,types:[],skipLibCheck:true,allowImportingTsExtensions:true,jsx:ts.JsxEmit.ReactJSX,moduleResolution:ts.ModuleResolutionKind.Bundler,module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ESNext})
const c=pg.getTypeChecker(),result=[]
for(const p of files){
 const file=pg.getSourceFile(p),sym=file&&c.getSymbolAtLocation(file)
 if(!sym)continue
 for(const x of c.getExportsOfModule(sym)){
  const y=x.flags&ts.SymbolFlags.Alias?c.getAliasedSymbol(x):x
  const d=y.valueDeclaration||y.declarations?.[0]
  if(!d||x.name.startsWith('__'))continue
  const t=c.getTypeOfSymbolAtLocation(y,d)
  const local=d.getSourceFile().fileName.replace(process.cwd()+'/','')
  const add=(name,f)=>result.push([p,name,f.getCallSignatures().map(z=>z.parameters.map(q=>q.name.replace(/^__\d+$/,'options')).join(', ')).join(' / '),local])
  if(t.getCallSignatures().length || ts.isFunctionDeclaration(d))add(x.name,t)
  else if(ts.isVariableDeclaration(d)&&d.initializer&&ts.isObjectLiteralExpression(d.initializer)){
   for(const m of d.initializer.properties)if(m.name&&(ts.isMethodDeclaration(m)||ts.isArrowFunction(m.initializer||m)||ts.isFunctionExpression(m.initializer||m)))add(x.name+'.'+m.name.getText(file),c.getTypeAtLocation(m.name))
  }
  if(ts.isClassDeclaration(d))for(const m of d.members)if(ts.isMethodDeclaration(m)&&!m.modifiers?.some(q=>[ts.SyntaxKind.PrivateKeyword,ts.SyntaxKind.ProtectedKeyword].includes(q.kind))&&!ts.isPrivateIdentifier(m.name))add(x.name+'.'+m.name.getText(),c.getTypeAtLocation(m.name))
 }
}
process.stdout.write(JSON.stringify(result))
"""
tsfiles=[p for p in code if re.search(r'\.[mc]?[jt]sx?$',p) and p.startswith(('src/','website/src/','mcp/','api/','supabase/functions/','scripts/lib/','public/')) and not test(p) and not p.endswith('.d.ts')]
exports=json.loads(subprocess.check_output(['node','-e',js],input=json.dumps(tsfiles),text=True))
for p,n,a,origin in exports:add('EXPORT',p+' / '+n,p)
if 'public.booking_event_party(public.bookings)' in acl:acl['public.booking_event_party(bookings)']+=acl.pop('public.booking_event_party(public.bookings)')
rows['SWITCH'].pop('public.salon_config.enforce_capacity',None)
for n in list(rows['ENV']):
 if n.endswith('_'):rows['ENV'].pop(n);rows['FLAG'].pop(n,None)
 elif re.search('AUTO_SEND|KNOWN_CUSTOMER|DRY_RUN|ALLOWLIST|DISABLE_|_ROLLOUT|_FEATURE|_TESTERS|_GATE$',n):add('FLAG',n,rows['ENV'][n])
for p,s in code.items():
 if test(p):continue
 if p.startswith('ios/SmarterDog/') and p.endswith('.swift'):
  for n in re.findall(r'"(-[a-zA-Z]\w+)"',s):add('LAUNCH',n,p)
 if p.startswith('supabase/functions/_shared/') and p.endswith('.ts'):add('SHARED',Path(p).stem,p)
 if p in ('src/CustomerApp.jsx','src/App.jsx'):add('UI',p+' / '+Path(p).stem,p)
for p,s in ddl:
 if 'create policy mcp_oauth_block_unrelated on %I.%I' in s:
  for key,(q,t) in list(db['POLICY'].items()):
   table=key.split(' / ')[0];n=table+' / mcp_oauth_block_unrelated'
   if table.startswith(('public.','storage.')) and not any(table+' / '+r in rows['POLICY'] for r in ('mcp_oauth_require_grant_select','mcp_oauth_block_unrelated')) and re.search(r'\b(?:authenticated|public)\b',first(r'\bto (.*?)(?: using| with check|$)',t,'public')) and 'as restrictive' not in t.lower():
    save('POLICY',n,p,'inferred from catalogue loop: restrictive all to authenticated, absent or empty client_id required');add('POLICY',n,p)
for n in re.findall(r'registerUri\("([\w-]+)"',code['mcp/widget.ts']):
 assert '"'+n+'"' in code['mcp/widget.ts']
 add('RESOURCE',n,'mcp/widget.ts')
for n in re.findall(r'static var (\w+): Bool',code['ios/SmarterDog/CustomerFeature.swift']):add('NATIVEFLAG',n,'ios/SmarterDog/CustomerFeature.swift')
for n in ('STAFF_RESCHEDULE_NOTIFICATION_ROUTE','EMERGENCY_REBOOKING_NOTIFICATION_ROUTE','SQUARE_ENVIRONMENT','AI_BOOKING_DAILY_CAP'):
 if n in rows['ENV']:add('FLAG',n,rows['ENV'][n])
for p,s in code.items():
 if p.endswith(('.py','.sh','.js','.ts','.mjs','.swift','.yml')) and not test(p):
  for n in re.findall(r'''(?:environment|environ|process\.env|Deno\.env|env|envOr|envVar|readSetting|envValue|optionalEnv|readSecret|requiredEnv|readEnv|getEnv|secret|readVariable|readEnvVar|requireSecret|envOrThrow|maybeEnv|requireEnv|lookupEnv|envGet|needEnv|mustGetEnv|envString|envBool|getenv)(?:\.get)?\s*[(\[]\s*['"]([A-Z][A-Z0-9_]+)['"]''',s):
   variables[n].add(p)
   if n not in rows['ENV']:add('ENV',n,p)
for name,field in [('public.app_booking_access','mode'),('public.app_booking_testers','human_id')]:
 p,s=db['TABLE'][name]
 assert re.search(r'\b'+field+r'\b',s)
 add('SWITCH',name+'.'+field,p)
ids={(k,n):k+str(i+1).zfill(4) for k,v in sorted(rows.items()) for i,n in enumerate(sorted(v))}
if __name__=='__main__':
 for (k,n),i in ids.items():print(i,n,rows[k][n],sep='\t')
```
