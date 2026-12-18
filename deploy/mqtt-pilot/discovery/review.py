"""List candidates or prepare an ACL for explicitly approved IDs. Never applies it."""
from datetime import datetime, timezone
import json
import os
from pathlib import Path
import re
import sys

ACL = Path('/opt/ebike-mqtt-pilot/legacy/acl')
STATE = '/var/lib/fitcoo-discovery/seen.json'


def valid(name):
    return isinstance(name, str) and name != 'bike' and re.fullmatch(r'[A-Za-z0-9][A-Za-z0-9_-]{0,47}', name)


def render(ids):
    reads = ''.join('topic read ' + name + '\n' for name in ids)
    writes = ''.join('topic write ' + name + '\n' for name in ids)
    return ('user fitcoo-1883\ntopic write bike\n' + reads +
            '\nuser fitcoo-1883-observer\ntopic read bike\n'
            '\nuser fitcoo-factory-test\ntopic read bike\n' + writes)


def shared_bench_acl():
    ids = [f'{prefix}{n:03}' for prefix in ('MS', 'ME') for n in range(1, 21)]
    device, rest = render(ids).split('\n\n', 1)
    return device.replace('topic write ', 'topic readwrite ').replace(
        'topic read ', 'topic readwrite ') + '\n\n' + rest


def prepare(acl, rows, requested):
    if acl == shared_bench_acl():
        if requested:
            raise ValueError('Restore device permissions before changing the roster.')
        return [line.split()[-1] for line in acl.splitlines()
                if line.startswith('topic write ')], acl
    active = [line[11:] for line in acl.split('\n\n')[0].splitlines() if line.startswith('topic read ')]
    if not all(map(valid, active)) or render(active) != acl:
        raise ValueError('Unexpected ACL structure. Review manually.')
    seen = {r['id'] for r in rows if valid(r['id'])}
    if not all(map(valid, requested)) or not set(requested) <= seen:
        raise ValueError('Only exact observed IDs may be added.')
    ids = list(dict.fromkeys(active + requested))
    if len(ids) > 40:
        raise ValueError('More than 40 grants including existing test IDs. Reconcile the roster first.')
    return active, render(ids)


def utc(ms):
    return datetime.fromtimestamp(ms / 1000, timezone.utc).isoformat(timespec='seconds')


if __name__ == '__main__':
    try:
        with os.fdopen(os.open(STATE, os.O_RDONLY | os.O_NOFOLLOW | os.O_NONBLOCK)) as stream:
            rows = json.loads(stream.read(200000))
    except FileNotFoundError:
        rows = []
    active, proposal = prepare(ACL.read_text(), rows, sys.argv[1:])
    if sys.argv[1:]:
        print(proposal, end='')
    else:
        print('Current grants:', ', '.join(active))
        print('Observed ID | status | heartbeat count | first UTC | last UTC')
        for row in rows:
            name = row['id']
            if valid(name):
                print(name, 'enabled' if name in active else 'pending', int(row['count']),
                      utc(row['first']), utc(row['last']), sep=' | ')
        print('Pending:', sum(bool(valid(r['id'])) and r['id'] not in active for r in rows))
