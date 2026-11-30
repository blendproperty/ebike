#!/usr/bin/env bash
set -euo pipefail
umask 077

test "$(id -u)" -eq 0
test "$(hostname -f)" = srv2205848.hstgr.cloud
here="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
private=/etc/ebike-mqtt-1883
export MQTT_LEGACY_SECRETS="$private/secrets"
compose=(docker compose -p ebike-mqtt-legacy -f "$here/compose.yaml")
rule=(in proto tcp from 0.0.0.0/0 to any port 1883)
exec 9>/run/lock/ebike-mqtt-1883.lock
flock 9

stop() {
    ufw --force delete allow "${rule[@]}"
    "${compose[@]}" down
}

if [[ "${1:-}" == stop ]]; then
    stop
    exit
fi

if systemctl is-active --quiet ebike-mqtt-1883-expiry.timer; then
    echo 'Stop the temporary bench test before starting the persistent listener' >&2
    exit 1
fi

install -d -o root -g 1883 -m 0750 "$private" "$MQTT_LEGACY_SECRETS"
if [[ ! -e "$private/credentials" && ! -e "$MQTT_LEGACY_SECRETS/passwd" ]]; then
    scratch="$(mktemp -d /run/ebike-mqtt-1883.XXXXXXXX)"
    trap 'rm -f -- "$scratch/credentials" "$scratch/passwd"; rmdir -- "$scratch"' EXIT
    printf 'fitcoo-1883:%s\nfitcoo-1883-observer:%s\n' \
        "$(openssl rand -hex 16)" "$(openssl rand -hex 16)" > "$scratch/credentials"
    cp -- "$scratch/credentials" "$scratch/passwd"
    chown 1883:1883 "$scratch" "$scratch/passwd"
    image="$("${compose[@]}" config --images)"
    docker run --rm --user 1883:1883 \
        --mount "type=bind,source=$scratch,target=/stage" \
        --entrypoint mosquitto_passwd "$image" -U /stage/passwd
    if ! install -o root -g root -m 0600 "$scratch/credentials" "$private/credentials" ||
       ! install -o 1883 -g 1883 -m 0600 "$scratch/passwd" "$MQTT_LEGACY_SECRETS/passwd"; then
        rm -f -- "$private/credentials" "$MQTT_LEGACY_SECRETS/passwd"
        exit 1
    fi
fi
test -s "$private/credentials"
test -s "$MQTT_LEGACY_SECRETS/passwd"

"${compose[@]}" up -d
timeout 10 bash -c 'until (echo > /dev/tcp/127.0.0.1/1883) 2>/dev/null; do sleep 0.25; done'
ufw allow "${rule[@]}" comment 'Fitcoo plain MQTT telemetry'
