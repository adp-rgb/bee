"""Non-destructive question bank validation; legacy duplicates are reported, not deleted."""
import json
from collections import Counter
from pathlib import Path
SUBJECTS=('Science','Geography')
MODES=('standard','high-frequency','flashcards','good-to-know','practice-specific')
def validate(items, coverage=False):
    ids=set(); counts=Counter()
    for q in items:
        assert type(q['id']) is int and q['id']>0 and q['id'] not in ids, 'invalid/duplicate ID'
        ids.add(q['id']); assert q['category'] in SUBJECTS and q['mode'] in MODES
        assert isinstance(q['question'],str) and q['question'].strip()
        opts=q['options']; assert len(opts)==4 and all(isinstance(o,str) and o.strip() for o in opts)
        assert len({o.strip().casefold() for o in opts})==4
        assert type(q['answer']) is int and 0<=q['answer']<4
        counts[q['category'],q['mode']]+=1
    if coverage:
        assert all(counts[s,m]>=30 for s in SUBJECTS for m in MODES), counts
    return counts
if __name__=='__main__':
    items=json.loads(Path('quizzes.json').read_text())['quizzes'];print(validate(items,True))
    repeats=Counter(q['question'].strip().casefold() for q in items)
    print('Repeated exact texts beyond first:',sum(n-1 for n in repeats.values()))
