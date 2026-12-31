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

## n8n email and incident reporting

The separate n8n instance receives a POST every 30 seconds from ebike-notify.
Keep its unique production webhook URL in /etc/ebike-notify.url (root only,
mode 0600). Treat it as a secret. Install notify.py as
/usr/local/sbin/ebike-notify.py, install both ebike-notify units into
/etc/systemd/system, daemon-reload and enable --now ebike-notify.timer.
Check the service journal and n8n webhook executions. Never commit the URL,
provider credentials, phone number or recipient configuration.

In n8n the POST webhook and a one-minute schedule share the same Code node
(incident.js). Route its output items to a text SMTP node using title and
detail. Set timezone Africa/Johannesburg. Keep this workflow published even
when the VPS is unavailable. The heartbeat is a report of local broker checks.
An isolated inbound firewall fault can pass local checks. Keep external
monitoring separate. The watchdog remains independent of n8n delivery.

Silence over 105 seconds triggers an incident at the next scheduled check.
An unresolved incident escalates after five minutes and then every 30 minutes.
Recovery attempts and a Monday 08:00 SAST summary use email. A healthy status
after a failure closes the incident. No WhatsApp transport is enabled in this
revision. Add a dedicated approved utility template and credential before
routing critical items to WhatsApp. Never repurpose customer templates.

Run node test_incident.cjs and python3 -B test_notify.py. For a real email
test execute the webhook trigger in manual mode only with deliveryTest true
in the JSON body. Verify receipt separately from SMTP acceptance.
