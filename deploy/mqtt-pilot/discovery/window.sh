#!/bin/bash
set -euo pipefail
test "$(hostname -f)" = srv2205848.hstgr.cloud
exec 9>/run/lock/ebike-mqtt-1883.lock
flock -w 30 9
umask 077
cd /opt/fitcoo-discovery
acl=/opt/ebike-mqtt-pilot/legacy/acl
backup=/etc/ebike-mqtt-1883/original-feb2027.acl
broker=ebike-mqtt-legacy-broker-1
normal=017faa565bc0ea641085aeee03c0b248e60765297ec73c7c62b6217c7c241c27
shared=9a734a816827a284b1e9f8e60e2de3cbe341e3ea229a945e1be3249947fc6bee
check() { echo "$1  $2" | sha256sum -c -; }
reload() {
    docker kill -s HUP "$broker" >/dev/null
    sleep 1
    docker exec "$broker" cat /mosquitto/config/acl | cmp - "$acl"
}
restore() {
    check "$normal" "$backup"
    cat "$backup" > "$acl"
    reload
}
case "$1" in
  enable)
    test "$(date +%s)" -lt "$(date -ud '2027-02-15 16:00 UTC' +%s)"
    systemctl is-enabled --quiet fitcoo-restore.timer
    systemctl is-active --quiet fitcoo-restore.timer
    check "$normal" "$acl"
    if [ ! -e "$backup" ]; then install -m 600 "$acl" "$backup"; fi
    check "$normal" "$backup"
    tmp=$(mktemp)
    trap 'rm -f "$tmp"' EXIT
    python3 -B -c 'import review; print(review.shared_bench_acl(), end="")' > "$tmp"
    check "$shared" "$tmp"
    trap 'systemctl --no-block start fitcoo-restore.service' ERR
    cat "$tmp" > "$acl"
    reload
    check "$shared" "$acl"
    ;;
  restore)
    restore
    check "$normal" "$acl"
    ;;
  *) exit 2 ;;
esac
