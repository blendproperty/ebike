"""Send only a health summary to the independent n8n instance."""
import json
from pathlib import Path
import subprocess
import time
import urllib.request
import urllib.error


def summary(lines, now, previous):
    current = {}
    attempt = previous
    for line in lines:
        entry = json.loads(line)
        at = int(entry['__REALTIME_TIMESTAMP']) // 1000
        fields = entry.get('MESSAGE', '').split()
        if len(fields) < 2 or fields[0] not in ('1883', '8883'):
            continue
        if fields[1:] == ['MQTT', 'OK'] or fields[1] == 'FAILED':
            current[fields[0]] = (at, fields[1] == 'FAILED')
        if fields[1] in ('start', 'restart'):
            attempt = max(attempt, at)
    health = 'guard'
    if len(current) == 2 and all(0 <= now - at < 100000 for at, _ in current.values()):
        failed = [port for port, (_, bad) in current.items() if bad]
        health = 'both' if len(failed) == 2 else failed[0] if failed else 'ok'
    return dict(at=now, health=health, attempt=attempt > previous, event=attempt)


def main():
    target = Path('/etc/ebike-notify.url').read_text().strip()
    if not target.startswith('https://n8n.sensibledesigns.online/webhook/ebike-'):
        raise SystemExit('Invalid alert destination')
    marker = Path('/var/lib/ebike-notify/event')
    last = int(marker.read_text()) if marker.exists() else 0
    logs = subprocess.check_output(['journalctl', '-u', 'ebike-mqtt-guard.service',
                                    '-o', 'json', '--since', '15 minutes ago',
                                    '--no-pager', '-b'], timeout=6)
    data = summary(logs.splitlines(), int(time.time() * 1000), last)
    req = urllib.request.Request(target, json.dumps(data).encode(),
                                 {'Content-Type': 'application/json'})
    try:
        with urllib.request.urlopen(req, timeout=12) as response:
            if response.status != 200 or response.geturl() != target:
                raise SystemExit('Unexpected heartbeat acknowledgement')
    except urllib.error.HTTPError as error:
        raise SystemExit('Heartbeat HTTP error %s' % error.code) from None
    if data['attempt']:
        marker.write_text(str(data['event']))
    print('Heartbeat accepted', data['health'], 'recovery attempt', data['attempt'])


if __name__ == '__main__':
    main()
