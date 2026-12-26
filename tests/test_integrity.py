"""Check immutable V2.2.1 artifacts using pinned SHA-256 values in baseline_manifest.json."""
import hashlib,json,re,unittest
from pathlib import Path
from collections import Counter
ROOT=Path(__file__).resolve().parents[1]
M=json.loads((ROOT/'tests/baseline_manifest.json').read_text())
class Integrity(unittest.TestCase):
 def test_unchanged_baseline_files(self):
  intentional=set(json.loads((ROOT/"tests/v280-baseline-manifest.json").read_text())["baseline_changed_original_hashes"])
  intentional.update(json.loads((ROOT/"tests/v281-baseline-manifest.json").read_text())["changed"])
  for name,sha in M['unchanged'].items():
   if name in intentional: continue
   with self.subTest(name=name):
    self.assertEqual(hashlib.sha256((ROOT/name).read_bytes()).hexdigest(),sha)
 def test_division_bank(self):
  s=(ROOT/'index.html').read_text()
  payload=re.search(r'<script id="division-bank" type="application/json">([\s\S]*?)</script>',s)[1]
  legacy=json.loads((ROOT/'tests/v280-baseline-manifest.json').read_text())
  canonical=json.dumps(json.loads(payload)['questions'][:48],sort_keys=True,ensure_ascii=False,separators=(',',':')).encode()
  self.assertEqual(hashlib.sha256(canonical).hexdigest(),legacy['division_rows'])
  rows=json.loads(payload)['questions']
  self.assertEqual(len(rows),80);self.assertEqual(len({q['id'] for q in rows}),80)
  self.assertEqual(set(Counter((q['subject'],q['division'],q['format']) for q in rows).values()),{5})
 def test_ids_and_resource_links(self):
  s=(ROOT/'index.html').read_text().split('<script>')[0]
  ids=re.findall(r'\bid="([^"]+)"',s)
  self.assertEqual(len(ids),len(set(ids)))
  self.assertIn('V3.0.0</span>',s);directory=re.search(r'<section id="v300-resource-directory"[\s\S]*?</section>',s)[0]
  self.assertEqual(re.findall(r'href="(https?://[^"]+)"',s.replace(directory,'')),M['external_links'])
  self.assertEqual(re.findall(r'href="(https?://[^"]+)"',directory),[x['url'] for x in json.loads((ROOT/'content/v300-resource-directory.json').read_text())['items']])
if __name__=='__main__': unittest.main()
