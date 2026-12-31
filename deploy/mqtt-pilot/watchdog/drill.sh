#!/bin/bash
# Run in the staging directory on the Linux host. Only the disposable container is changed.
set -euo pipefail
name="mqtt-drill-$$"
image=$(docker inspect -f '{{.Config.Image}}' ebike-mqtt-legacy-broker-1)
work=$(mktemp -d)
printf 'listener 21883 127.0.0.1\nallow_anonymous false\n' > "$work/test.conf"
chmod 644 "$work/test.conf"
docker create --network host --name "$name" --user 1883:1883 --cap-drop ALL \
  -v "$work/test.conf:/test.conf:ro" "$image" mosquitto -c /test.conf
trap 'docker rm -f "$name" >/dev/null; rm -f "$work/test.conf" "$work/21883.attempt" "$work/21883"; rmdir "$work"' EXIT
python3 -B - "$name" "$work" <<'PY'
import guard, sys
guard.STATE = guard.Path(sys.argv[2])
guard.TARGETS = {21883: sys.argv[1]}
assert guard.docker('inspect', '-f', '{{.State.Status}}', sys.argv[1]) == 'created'
assert guard.main(True) == 0
assert guard.docker('inspect', '-f', '{{.State.Status}}', sys.argv[1]) == 'running'
guard.docker('stop', sys.argv[1])
(guard.STATE / '21883.attempt').unlink()
assert guard.main(True) == 0
guard.docker('kill', '-s', 'STOP', sys.argv[1])
(guard.STATE / '21883.attempt').unlink()
assert guard.main(True) == 1
assert guard.main(True) == 0
assert guard.main(True) == 0
PY
