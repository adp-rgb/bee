"""Prove the accepted baseline is retained, including every historic question and topic row."""
import hashlib,json,re
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
M=json.loads((ROOT/'tests/v280-baseline-manifest.json').read_text())
digest=lambda b:hashlib.sha256(b).hexdigest()
canonical=lambda x:digest(json.dumps(x,sort_keys=True,ensure_ascii=False,separators=(',',':')).encode())
for name,expected in M['unchanged'].items():
 assert digest((ROOT/name).read_bytes())==expected,name
html=(ROOT/'index.html').read_text()
for id,expected in M['protected_inline_scripts'].items():
 assert digest(re.search(r'<script id="'+id+r'"[^>]*>([\s\S]*?)</script>',html)[1].encode())==expected,id
main=json.loads((ROOT/'quizzes.json').read_text())['quizzes']
division=json.loads(re.search(r'<script id="division-bank" type="application/json">([\s\S]*?)</script>',html)[1])['questions']
topics=json.loads((ROOT/'topics.json').read_text())
assert canonical(main[:300])==M['main_rows']
assert canonical(division[:48])==M['division_rows']
for sub,sha in M['topic_rows'].items():assert canonical(topics[sub][:150])==sha
print('PASS:',len(M['unchanged']),'unchanged files;',len(M['protected_inline_scripts']),'protected inline script payloads; 348 baseline questions and 300 baseline topic rows unchanged.')
