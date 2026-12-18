from review import prepare, render, shared_bench_acl
from pathlib import Path

acl = (Path(__file__).resolve().parent.parent / 'legacy' / 'acl').read_text()
assert prepare(acl, [], [])[1] == acl
assert len(prepare(acl, [], [])[0]) == 40
original = acl
acl = render(['SAMPLE1', 'SAMPLE2'])
rows = [{'id': 'TEST' + str(n)} for n in range(39)]
ids = [row['id'] for row in rows]
active, same = prepare(acl, rows, [])
assert same == acl
assert prepare(acl, rows, ids[:38] + ids[:1])[1] == render(active + ids[:38])
for batch in (ids, ['UNKNOWN'], ['#'], ['bike'], ['TEST1\nuser x']):
    try:
        prepare(acl, rows, batch)
    except ValueError:
        continue
    raise AssertionError(batch)
print('PASS unchanged defaults, exact batch, duplicate, unknown, unsafe and over-limit checks')

shared = shared_bench_acl()
assert prepare(shared, [], [])[0] == prepare(original, [], [])[0]
assert shared.count('topic readwrite ') == 41
try:
    prepare(shared, rows, ['TEST0'])
except ValueError:
    pass
else:
    raise AssertionError('Roster must stay fixed during shared testing')
