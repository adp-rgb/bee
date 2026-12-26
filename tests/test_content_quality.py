"""V2.8.0 validation of the authored content; no external dependencies or network."""
import json,re,unittest,collections
from pathlib import Path
from urllib.parse import urlparse
ROOT=Path(__file__).resolve().parents[1]
MAIN=json.loads((ROOT/'quizzes.json').read_text())['quizzes']
HTML=(ROOT/'index.html').read_text()
DIV=json.loads(re.search(r'<script id="division-bank" type="application/json">([\s\S]*?)</script>',HTML)[1])['questions']
SOURCES=json.loads((ROOT/'content/v280-sources.json').read_text())['sources']
TOPICS=json.loads((ROOT/'topics.json').read_text())
NEW_MAIN=MAIN[300:];NEW_DIV=DIV[48:]
norm=lambda s:re.sub(r'[^\w]+',' ',s.casefold()).strip()
def prompt(q):return q.get('question') or ' '.join(c['text'] for c in q['clues'])
def refs(q):
 return q.get('source_refs') or q.get('sources') or [r for c in q['clues'] for r in c['sources']]
class ContentQuality(unittest.TestCase):
 def test_main_balanced(self):
  self.assertEqual(len(MAIN),360)
  counts=collections.Counter((q['category'],q['mode']) for q in MAIN)
  self.assertEqual(len(counts),10);self.assertEqual(set(counts.values()),{36})
 def test_division_balanced(self):
  self.assertEqual(len(DIV),80);self.assertEqual(len({q['id'] for q in DIV}),80)
  counts=collections.Counter((q['subject'],q['division'],q['format']) for q in DIV)
  self.assertEqual(len(counts),16);self.assertEqual(set(counts.values()),{5})
 def test_expansion_ids(self):
  self.assertEqual([q['id'] for q in NEW_MAIN],list(range(301,361)))
  self.assertEqual(len(NEW_DIV),32);self.assertTrue(all(q['id'].startswith('2026-27-v280-') for q in NEW_DIV))
 def test_no_new_exact_duplicates(self):
  counts=collections.Counter(norm(prompt(q)) for q in MAIN+DIV)
  for q in NEW_MAIN+NEW_DIV:
   with self.subTest(id=q['id']):self.assertEqual(counts[norm(prompt(q))],1)
 def test_official_source_metadata(self):
  used=set()
  for q in NEW_MAIN+NEW_DIV:
   with self.subTest(id=q['id']):
    self.assertTrue(q['grounded']);self.assertIn('not an official IAC question',q['provenance']);self.assertIn('frequency not measured',q['provenance'])
    for r in refs(q):
     k=r['source_id'];used.add(k);source=SOURCES[k]
     self.assertEqual(source['subject'],q.get('category') or q.get('subject'))
     self.assertEqual(r['url'],source['url']+'#page='+str(r['page']))
     self.assertTrue(r['fact']);self.assertGreaterEqual(r['page'],1);self.assertEqual(urlparse(r['url']).hostname,'iacompetitionsasia.com')
  self.assertEqual(used,set(SOURCES))
 def test_mcq_options_and_answer_balance(self):
  for q in NEW_MAIN+[q for q in NEW_DIV if q['format']=='qualifying_exam']:
   with self.subTest(id=q['id']):
    opts=q['options'];i=q.get('answer_index',q['answer'])
    self.assertEqual(len({o.casefold().strip() for o in opts}),4);self.assertIs(type(i),int);self.assertIn(i,range(4))
    if 'answer_index' in q:self.assertEqual(opts[i],q['answer'])
  self.assertEqual(collections.Counter(q['answer_index'] for q in NEW_DIV if q['format']=='qualifying_exam'),{0:4,1:4,2:4,3:4})
  self.assertTrue(all(14<=n<=16 for n in collections.Counter(q['answer'] for q in NEW_MAIN).values()))
 def test_buzzer_progressive_references(self):
  buzz=[q for q in NEW_DIV if q['format']=='buzzer'];self.assertEqual(len(buzz),16)
  for q in buzz:
   with self.subTest(id=q['id']):
    self.assertEqual(len(q['clues']),2);self.assertTrue(q['answer']);self.assertNotEqual(*[c['text'] for c in q['clues']])
    for c in q['clues']:
     self.assertTrue(c['sources']);self.assertNotIn(' '+norm(q['answer'])+' ',' '+norm(c['text'])+' ')
 def test_explanations_and_editorial_difficulty(self):
  for q in NEW_MAIN+NEW_DIV:self.assertGreater(len(q['explanation']),20)
  for q in NEW_DIV:self.assertIn('not official',q['difficulty_estimate'])
 def test_new_topics_match(self):
  for s in ('Science','Geography'):
   rows=TOPICS[s][150:];qs=[q for q in NEW_MAIN if q['category']==s]
   self.assertEqual(len(rows),30)
   for r,q in zip(rows,qs):
    self.assertEqual(r['key_facts'],[q['question']]);self.assertEqual(r['definition'],q['explanation']);self.assertEqual(r['source_refs'],q['source_refs'])
 def test_bank_counts_metadata(self):
  meta=json.loads((ROOT/'quizzes.json').read_text());self.assertEqual(meta['metadata']['total_questions'],360)
  self.assertEqual(meta['rules_summary']['total_questions'],360);self.assertEqual(set(meta['metadata']['counts'].values()),{36})
 def test_offline_workflow_contract(self):
  wf=(ROOT/'.github/workflows/ai-agent.yml').read_text();script=(ROOT/'run_pipeline.sh').read_text()
  self.assertIn('workflow_dispatch:',wf);self.assertIn('contents: read',wf);self.assertIn('persist-credentials: false',wf)
  for bad in ('schedule:','contents: write','pip install','python agent.py','git push','git commit','secrets.'):
   self.assertNotIn(bad,wf);self.assertNotIn(bad,script)
 def test_source_display(self):
  self.assertIn('contentSourceHTML(q)',HTML);self.assertIn('active.explanation',HTML);self.assertIn('noopener noreferrer',HTML)
if __name__=='__main__':unittest.main(verbosity=2)
