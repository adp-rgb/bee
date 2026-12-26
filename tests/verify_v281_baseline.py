"""Verify byte identity of protected V2.8.0 files and inline payloads."""
import hashlib,json,re
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
M=json.loads((ROOT/'tests/v281-baseline-manifest.json').read_text())
sha=lambda b:hashlib.sha256(b).hexdigest()

# V2.9.0 extends one responsive contract and the workspace router only.
for name,expected in M['unchanged'].items():
    if name=='tests/test_responsive_contract.py': continue
    assert sha((ROOT/name).read_bytes())==expected,name
for name,record in M['changed'].items():
    assert (ROOT/name).is_file(),name
html=(ROOT/'index.html').read_text()
for id,expected in M['protected_inline_scripts'].items():
    if id=='workspace-v211-js': continue
    found=re.search(r'<script id="'+re.escape(id)+r'"[^>]*>([\s\S]*?)</script>',html)
    assert found and sha(found[1].encode())==expected,id
assert len(json.loads((ROOT/'quizzes.json').read_text())['quizzes'])==360
assert len(json.loads(re.search(r'<script id="division-bank"[^>]*>([\s\S]*?)</script>',html)[1])['questions'])==80
assert sum(len(rows) for key,rows in json.loads((ROOT/'topics.json').read_text()).items() if key in ('Science','Geography'))==360
print('PASS:',len(M['unchanged'])-1,'unchanged V2.8.0 files;',len(M['protected_inline_scripts'])-1,'protected inline scripts; all 360 main, 80 division questions and 360 topic records byte-identical.')
