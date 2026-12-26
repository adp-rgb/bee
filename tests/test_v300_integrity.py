"""V3 frozen baseline and content/usage/structural checks."""
import hashlib,json,re,unittest
from pathlib import Path
from collections import Counter
ROOT=Path(__file__).resolve().parents[1]
HTML=(ROOT/'index.html').read_text()
M=json.loads((ROOT/'tests/v300-baseline-manifest.json').read_text())
sha=lambda b:hashlib.sha256(b).hexdigest()
class V300(unittest.TestCase):
 def test_accepted_files(self):
  self.assertEqual(len(M['unchanged'])+len(M['intentional_changes']),89)
  for p,h in M['unchanged'].items():self.assertEqual(sha((ROOT/p).read_bytes()),h,p)
  for p,h in M['intentional_changes'].items():self.assertNotEqual(sha((ROOT/p).read_bytes()),h,p)
 def test_existing_inline_scripts(self):
  scripts=[m[2] for m in re.finditer(r'<script\b([^>]*)>([\s\S]*?)</script>',HTML)]
  for i,h in M['protected_script_indices'].items():self.assertEqual(sha(scripts[int(i)].encode()),h,i)
 def test_supplement_is_independent(self):
  added=json.loads((ROOT/'content/v300-supplement.json').read_text())
  self.assertEqual(added,json.loads(re.search(r'<script id="supplement-bank"[^>]*>([\s\S]*?)</script>',HTML)[1]))
  main=json.loads((ROOT/'quizzes.json').read_text())['quizzes']
  div=json.loads(re.search(r'<script id="division-bank"[^>]*>([\s\S]*?)</script>',HTML)[1])['questions']
  self.assertEqual((len(main),len(div),len(added['items'])),(360,80,12))
  rows=added['items'];self.assertEqual(len({r['id'] for r in rows}),12)
  self.assertFalse({str(q['id']) for q in main+div}&{q['id'] for q in rows})
  norm=lambda s:re.sub(r'\s+',' ',s).strip().lower()
  self.assertEqual(len({norm(q['question']) for q in rows}),12)
  self.assertFalse({norm(q['question']) for q in rows}&{norm(q['question']) for q in main+div if 'question' in q})
  self.assertEqual(Counter(r['subject'] for r in rows),{'Science':6,'Geography':6})
  self.assertEqual(len({r['topic'] for r in rows}),5)
  sources=json.loads((ROOT/'content/v280-sources.json').read_text())['sources']
  for r in rows:
   self.assertIn(r['source_id'],{'S1','G1'});self.assertEqual(r['source_url'],sources[r['source_id']]['url']+'#page='+str(r['page']))
   self.assertTrue(r['locator'] and r['explanation']);self.assertEqual(len(set(map(norm,r['options']))),4);self.assertIn(r['answer'],range(4));self.assertNotIn('division',r)
 def test_directory(self):
  directory=re.search(r'<section id="v300-resource-directory"[\s\S]*?</section>',HTML)[0]
  urls=[r['url'] for r in json.loads((ROOT/'content/v300-resource-directory.json').read_text())['items']]
  self.assertEqual(re.findall(r'href="([^"]+)"',directory),urls);self.assertEqual(len(set(urls)),5)
  self.assertEqual(directory.count('rel="noopener noreferrer"'),5);self.assertIn('supplementary only',directory)
 def test_no_new_web_or_storage_calls(self):
  for name in ['journey-core','journey-ui']:
   script=re.search(r'<script id="'+name+r'">([\s\S]*?)</script>',HTML)[1]
   self.assertNotRegex(script,r'\b(fetch|XMLHttpRequest|WebSocket|setItem|removeItem)\s*\(')
 def test_new_responsive_contract(self):
  css=re.search(r'<style id="v300-css">([\s\S]*?)</style>',HTML)[1]
  for term in ['max-width:480px','grid-template-columns:1fr','min-height:48px','overflow-wrap:anywhere','minmax(0,1fr)']:self.assertIn(term,css)
  self.assertEqual(css.count('{'),css.count('}'))
  self.assertIn('data-work="journey"',HTML);self.assertIn('data-work="mock"',HTML)
  for name in ['mock-subject','j-scope','j-subject','j-format','j-size']:self.assertRegex(HTML,r'<label>[^<]+<select id="'+name+'"')
 def test_readonly_candidate_workflow(self):
  y=(ROOT/'.github/workflows/ai-agent.yml').read_text()
  for phrase in ['workflow_dispatch:','contents: read','persist-credentials: false','tests/test_journey.cjs']:self.assertIn(phrase,y)
  self.assertNotRegex(y,r'git (push|commit)|schedule:|run:[^\n]*npm install|python agent\.py')
if __name__=='__main__':unittest.main(verbosity=2)
