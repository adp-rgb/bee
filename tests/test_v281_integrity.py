"""New offline safety and explicit format register checks."""
import json,re,subprocess,sys,unittest,os
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
HTML=(ROOT/'index.html').read_text()
M=json.loads((ROOT/'content/v281-format-review.json').read_text())
Q=json.loads((ROOT/'quizzes.json').read_text())['quizzes']
D=json.loads(re.search(r'<script id="division-bank"[^>]*>([\s\S]*?)</script>',HTML)[1])['questions']
def signature(s):
    h=2166136261
    for c in s:h=((h^ord(c))*16777619)&0xffffffff
    return f'{h:08x}'
class V281(unittest.TestCase):
    def test_exact_reviewed_overlay(self):
        a=M['main_reviewed']
        self.assertEqual([r['id'] for r in a],list(range(1,191)))
        self.assertEqual(len({q['id'] for q in Q}),360)
        by={q['id']:q for q in Q}
        for r in a:
            q=by[r['id']]
            self.assertEqual(r['signature'],signature('\0'.join([q['category'],q['question'],q['options'][q['answer']]])))
            self.assertEqual(r['format'],'legacy_tossup')
            self.assertEqual(r['answer_type'],'text')
        actual=json.loads(re.search(r'const legacyRows = (.*);',HTML)[1])
        self.assertEqual(actual,[[r['id'],r['signature'],r['aliases']] for r in a])
    def test_division_aliases_bound_to_exact_key(self):
        d={q['id']:q for q in D}
        actual=json.loads(re.search(r'const divisionRows = (.*);',HTML)[1])
        key=next(k for k in M if k.startswith('division'))
        self.assertEqual(actual,[[r['id'],r['answer'],r['aliases']] for r in M[key]])
        for id,answer,aliases in actual:
            self.assertEqual(d[id]['format'],'buzzer')
            self.assertEqual(d[id]['answer'],answer)
            self.assertTrue(aliases)
    def test_dependency_free_reject_generation_flags(self):
        for arg in ['--fresh','--no-scrape','--rebuild-index','--subjects']:
            proc=subprocess.run([sys.executable,'-S',str(ROOT/'agent.py'),arg],capture_output=True,text=True,cwd=ROOT,env={k:v for k,v in os.environ.items() if k not in ('GEMINI_API_KEY','GOOGLE_API_KEY')})
            self.assertEqual(proc.returncode,2)
            self.assertIn('Generation arguments are disabled',proc.stderr)
        proc=subprocess.run([sys.executable,'-S',str(ROOT/'agent.py'),'--help'],capture_output=True,text=True,cwd=ROOT)
        self.assertEqual(proc.returncode,0)
        self.assertIn('offline validation',proc.stdout)
    def test_read_only_workflow(self):
        text=(ROOT/'.github/workflows/ai-agent.yml').read_text()
        for token in ['workflow_dispatch:','contents: read','persist-credentials: false','bash run_pipeline.sh','node --test','timeout-minutes: 5']:
            self.assertIn(token,text)
        for token in ['schedule:','push:','pip install','npm install\n','secrets.','git commit','git push','python agent.py','build_topics.py']:
            self.assertNotIn(token,text)
if __name__=='__main__':unittest.main(verbosity=2)
