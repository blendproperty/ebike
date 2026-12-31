# eBike MQTT recovery

Docker starts both existing brokers on daemon startup. The systemd timer checks
loopback after boot and 30 seconds after each run finishes. Only the named
brokers can be started or restarted. A stopped broker starts on first failure.
A running broker needs two failed cycles and a final failed recheck. Recovery
is checked again and limited to one attempt per broker per five minutes.
Check the journal for failures, cooldowns and recoveries.

The public GitHub Actions workflow uses the same probe every five minutes
(subject to scheduler delays), retries after 20 seconds and reports a failed
run if either listener still fails. Check GitHub Actions notification settings
for the scheduling actor. No VPS keys or MQTT passwords are required. A valid
response is a refusal of anonymous MQTT 3.1.1 access. TLS also requires the
expected hostname and a trusted certificate. Unexpected policy responses and
certificate verification errors need operator action. These checks cannot
prove device credentials, telemetry, command delivery or client connectivity.
Expect anonymous refusal entries from the monitor in broker logs.

## Install on the dedicated host

Run from this directory as root after validating both Compose definitions and
checking the live container names. Keep the existing mounts and access rules.

```sh
python3 -B test_guard.py
systemd-analyze verify ebike-mqtt-guard.service ebike-mqtt-guard.timer
bash drill.sh
docker update --restart=always ebike-mqtt-legacy-broker-1 ebike-mqtt-standalone-broker-1
install -m 0755 guard.py /usr/local/sbin/ebike-mqtt-guard.py
install -m 0644 ebike-mqtt-guard.service ebike-mqtt-guard.timer /etc/systemd/system/
systemctl daemon-reload
systemctl enable --now ebike-mqtt-guard.timer
systemctl start ebike-mqtt-guard.service
systemctl list-timers ebike-mqtt-guard.timer
journalctl -u ebike-mqtt-guard.service -n 25
```

The drill requires unused loopback port 21883 and uses a disposable Mosquitto
container. For planned downtime create /etc/ebike-mqtt-guard.disabled and wait
for any running check to finish. If a service must stay offline across reboots,
also set its Docker restart policy to no before stopping it. When maintenance
ends restore the policy, start the intended brokers, remove the maintenance
file and run a check. For retirement remove the corresponding target from
local and external monitoring. To roll back the guard, disable and stop its
timer, wait for any check to finish, restore both Compose definitions and
set both containers back to unless-stopped. Revert the workflow separately.

When external checks fail inspect the VPS power state, DNS, firewall, Docker,
certificate and local journal. Do not open new ports or change credentials to
silence an alert. A host that remains powered off needs provider intervention.
After the next planned reboot confirm the timer, both policies, fresh broker
start timestamps, public checks and a real device report.
