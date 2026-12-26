"""Offline integration of unmodified agent full-bank path, validation and topic generation.
Network SDK imports are explicit stubs; no live service or credentials are used.
"""
import os, sys, json, tempfile, shutil, types, unittest
from pathlib import Path
from argparse import Namespace
from unittest.mock import patch
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT))
google=types.ModuleType('google')
genai=types.ModuleType('google.genai')
genai.types=types.ModuleType('google.genai.types')
errors=types.ModuleType('google.genai.errors')
errors.APIError=type('APIError',(Exception,),{})
genai.Client=lambda **kw: object()
google.genai=genai
with patch.dict(sys.modules,{'requests':types.ModuleType('requests'),'google':google,'google.genai':genai,'google.genai.types':genai.types,'google.genai.errors':errors}):
    import agent
from validate_bank import validate
from build_topics import generate_300_topics_db
class Pipeline(unittest.TestCase):
    def test_full_bank_offline_no_model_call(self):
        initial=json.loads((ROOT/'quizzes.json').read_text())['quizzes']
        cwd=Path.cwd()
        with tempfile.TemporaryDirectory() as d:
            try:
                os.chdir(d)
                for name in ['quizzes.json','rules.json','topics.json']: shutil.copy2(ROOT/name,name)
                args=Namespace(model='offline-fixture',fallback_model='',topics=None,no_scrape=True,rebuild_index=False,fresh=False,drop_unleveled=False,subjects=list(agent.DEFAULT_TOPICS),modes=list(agent.MODES),per_mode=30,batch_size=5,max_attempts=12)
                with patch.dict(os.environ,{'GEMINI_API_KEY':'offline-test-not-a-real-key'}),patch.object(agent,'build_index',return_value=None),patch.object(agent,'call_model',side_effect=AssertionError('No generation should be needed for a full bank')) as call:
                    self.assertEqual(agent.run(args),0);call.assert_not_called()
                    items=json.loads(Path('quizzes.json').read_text())['quizzes']
                    self.assertEqual(items,initial);validate(items,True)
                    generate_300_topics_db()
                    t=json.loads(Path('topics.json').read_text())
                    self.assertEqual((len(t['Science']),len(t['Geography'])),(180,180))
                    before=Path('quizzes.json').read_bytes()
                    args.fresh=True
                    self.assertEqual(agent.run(args),2)
                    self.assertEqual(Path('quizzes.json').read_bytes(),before)
            finally: os.chdir(cwd)
if __name__=='__main__': unittest.main()
