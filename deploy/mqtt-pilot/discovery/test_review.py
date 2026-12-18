from review import prepare, render
from pathlib import Path

acl = (Path(__file__).resolve().parent.parent / 'legacy' / 'acl').read_text()
assert prepare(acl, [], [])[1] == acl
assert len(prepare(acl, [], [])[0]) == 40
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
