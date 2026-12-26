"""V2.9.0 source, compatibility and responsive structural contracts."""
import hashlib,json,re,unittest
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
HTML=(ROOT/'index.html').read_text()
M=json.loads((ROOT/'tests/v290-baseline-manifest.json').read_text())
sha=lambda x:hashlib.sha256(x).hexdigest()
class V290(unittest.TestCase):
 def test_accepted_files_and_payloads(self):
  for path,hash in M['unchanged'].items():self.assertEqual(sha((ROOT/path).read_bytes()),hash,path)
  for path,hash in M['intentional_changes'].items():self.assertNotEqual(sha((ROOT/path).read_bytes()),hash,path)
  scripts=[m[2] for m in re.finditer(r'<script\b([^>]*)>([\s\S]*?)</script>',HTML)]
  # Original script order remains; only the loader and workspace route script are intentionally extended.
  for i,h in M['protected_script_indices'].items():self.assertEqual(sha(scripts[int(i)].encode()),h,i)
 def test_new_route_and_responsive_styles(self):
  self.assertIn('data-work="preparation"',HTML)
  self.assertIn("show(by('preparation-panel'),next==='preparation')",HTML)
  css=re.search(r'<style id="preparation-css">([\s\S]*?)</style>',HTML)[1]
  for token in ['minmax(min(185px,100%),1fr)','max-width:480px','grid-template-columns:1fr','min-height:48px','overflow-wrap:anywhere']:self.assertIn(token,css)
  for id in ['prep-scope','prep-subject','prep-format','prep-stage']:self.assertRegex(HTML,r'<label>[^<]+<select id="'+id+'"')
 def test_no_new_network_or_storage_operations(self):
  for id in ['preparation-core','preparation-ui']:
   script=re.search(r'<script id="'+id+r'">([\s\S]*?)</script>',HTML)[1]
   self.assertNotRegex(script,r'\b(fetch|XMLHttpRequest|WebSocket|setItem|removeItem)\s*\(')
 def test_registered_sources_match_accepted_manifest(self):
  records=json.loads((ROOT/'content/v280-sources.json').read_text())['sources']
  main=json.loads((ROOT/'quizzes.json').read_text())['quizzes']
  div=json.loads(re.search(r'<script id="division-bank"[^>]*>([\s\S]*?)</script>',HTML)[1])['questions']
  n=0
  for q in main+div:
   refs=q.get('source_refs',[])+[r for r in q.get('sources',[]) if isinstance(r,dict)]+[r for c in q.get('clues',[]) for r in c.get('sources',[]) if isinstance(r,dict)]
   refs=[r for r in refs if 'source_id' in r]
   if refs:n+=1
   for r in refs:
    self.assertIn(r['source_id'],records)
    self.assertEqual(r['url'].split('#')[0],records[r['source_id']]['url'])
    self.assertGreater(r['page'],0)
  self.assertEqual(n,92)
 def test_runtime_contract(self):
  y=(ROOT/'.github/workflows/ai-agent.yml').read_text()
  for s in ['checkout@v5','setup-node@v5','setup-python@v6',"node-version: '22'","python-version: '3.11'",'package-manager-cache: false','tests/test_preparation.cjs','workflow_dispatch:','contents: read','persist-credentials: false']:self.assertIn(s,y)
if __name__=='__main__':unittest.main(verbosity=2)
