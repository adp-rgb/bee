"""Verify hashes of the release files and protected inline scripts against recorded accepted baseline."""
import hashlib,json,re
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
M=json.loads((ROOT/'tests/v270-baseline-manifest.json').read_text())
digest=lambda b:hashlib.sha256(b).hexdigest()
for name,expected in M['unchanged'].items():
 assert digest((ROOT/name).read_bytes())==expected,name
for name,expected in M['changed'].items():
 assert digest((ROOT/name).read_bytes())==expected['v270_sha256'],name
html=(ROOT/'index.html').read_text()
for id,expected in M['protected_inline_scripts'].items():
 assert digest(re.search(r'<script id="'+id+r'"[^>]*>([\s\S]*?)</script>',html)[1].encode())==expected,id
print('PASS:',len(M['unchanged']),'unchanged baseline files,',len(M['changed']),'expected changed files, and',len(M['protected_inline_scripts']),'byte-identical protected inline script payloads')
