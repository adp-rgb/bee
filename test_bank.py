import ast,json,tempfile,unittest,zipfile
from pathlib import Path
from collections import Counter
from validate_bank import validate
class BankTests(unittest.TestCase):
 def setUp(self): self.items=json.loads(Path('quizzes.json').read_text())['quizzes']
 def test_coverage(self): self.assertEqual(len(self.items),360);validate(self.items,True)
 def test_reject_invalid(self):
  for patch in ({'answer':4},{'id':0},{'options':['a']*4}):
   with self.assertRaises(AssertionError):validate([dict(self.items[0],**patch)])
 def test_duplicate_id(self):
  with self.assertRaises(AssertionError):validate([self.items[0]]*2)
 def test_new_sources(self):
  new=self.items[190:300];self.assertEqual(len(new),110);self.assertEqual(len({q['source_locator'] for q in new}),110);self.assertTrue(all(q['sources'] and q['grounded'] for q in new))
 def test_stable_ids(self):self.assertEqual([q['id'] for q in self.items],list(range(1,361)))
 def test_topics(self):
  t=json.loads(Path('topics.json').read_text());self.assertEqual(len(t['Science']),180);self.assertEqual(len(t['Geography']),180)
if __name__=='__main__':unittest.main()
