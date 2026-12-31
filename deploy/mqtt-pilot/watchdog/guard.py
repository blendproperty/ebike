"""MQTT availability check. Recovery is only enabled by the local systemd unit."""
import secrets
import socket
import ssl
import subprocess
import sys
import time
from pathlib import Path

HOST = 'srv2205848.hstgr.cloud'
TARGETS = {1883: 'ebike-mqtt-legacy-broker-1', 8883: 'ebike-mqtt-standalone-broker-1'}
STATE = Path('/run/ebike-mqtt-guard')


def probe(host, port, secure):
    # MQTT 3.1.1 clean session, random ID, no credentials or publications.
    client = b'guard-' + secrets.token_hex(6).encode()
    body = b'\x00\x04MQTT\x04\x02\x00\x0a\x00' + bytes([len(client)]) + client
    with socket.create_connection((host, port), timeout=4) as raw:
        with (ssl.create_default_context().wrap_socket(raw, server_hostname=HOST)
              if secure else raw) as conn:
            conn.sendall(b'\x10' + bytes([len(body)]) + body)
            with conn.makefile('rb') as stream:
                if stream.read(4) != b'\x20\x02\x00\x05':
                    raise ValueError('expected MQTT anonymous access refusal')


def docker(*args):
    return subprocess.check_output(['/usr/bin/docker', *args], timeout=18, text=True).strip()


def check(port, name, local):
    host = '127.0.0.1' if local else HOST
    secure = port == 8883
    try:
        probe(host, port, secure)
    except (ssl.SSLCertVerificationError, ValueError):
        raise  # Restart cannot fix trust or policy errors.
    except OSError as error:
        if not local:
            raise
        print(port, 'probe failed', error, flush=True)
        status = docker('inspect', '-f', '{{.State.Status}}', name)
        marker = STATE / str(port)
        if status == 'running':
            if not marker.exists():
                marker.touch()
                raise
            action = 'restart'
        elif status in ('created', 'exited'):
            action = 'start'
        else:
            raise RuntimeError('No action in state ' + status)
        cooldown = STATE / (str(port) + '.attempt')
        if cooldown.exists() and time.monotonic() - float(cooldown.read_text()) < 300:
            raise RuntimeError('Recovery cooldown')
        if status == 'running':
            # Recheck immediately before disrupting an existing process.
            try:
                probe(host, port, secure)
            except ssl.SSLCertVerificationError:
                raise
            except OSError:
                pass
            else:
                marker.unlink(missing_ok=True)
                return
        cooldown.write_text(str(time.monotonic()))
        print(port, action, name, flush=True)
        docker(action, name)
        for attempt in range(6):
            time.sleep(1)
            try:
                probe(host, port, secure)
                break
            except OSError:
                if attempt == 5:
                    raise
        print(port, 'recovered')
    if local:
        (STATE / str(port)).unlink(missing_ok=True)


def main(local):
    failed = False
    for port, name in TARGETS.items():
        try:
            check(port, name, local)
            print(port, 'MQTT OK')
        except Exception as exc:
            print(port, 'FAILED', exc, file=sys.stderr)
            failed = True
    return int(failed)


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:] == ['--recover-local']))
