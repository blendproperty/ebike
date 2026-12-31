# Project context

## 2026-11-26 — Local e-bike test server and dashboard

- Implementation: Created a loopback-only MQTT 3.1.1 broker and local dashboard with four simulated bikes, illustrative map and static fleet data. Simulator publishes telemetry over MQTT; the dashboard shows a received-message count. Navigation is illustrative and commands are not implemented.
- Testing: `npm test` passed HTTP fleet endpoint checks and an MQTT publish/subscribe roundtrip; the browser showed the connected dashboard and simulated message count. `npm audit --omit=dev` reported zero vulnerabilities at validation time.
- Commit and push: Not committed or pushed; this checkout has no commits and no remote configured.
- Merge: Not applicable; no merge performed.
- Deployment and configuration: Local test process only, bound to 127.0.0.1 ports 1883 and 3000; not deployed or configured for external connections. Broker has no TLS or authentication and must not be exposed.
- Live production verification: Not performed; no production environment or real bikes connected.
- Outstanding: Alan's device protocol, MQTT version, SIM and APN, network bands, credentials and TLS support, and test hardware are unconfirmed. Device integration, actual telemetry handling, security, persistence, hosting, lock/unlock, operational testing, staff UAT and approval remain open.

## 2026-11-26 — VPS deployment preparation (incomplete)

- Implementation: Added Docker Compose scaffold for a separate password-protected Mosquitto test broker and the independent simulated dashboard. Both host ports bind to loopback. The dashboard is not integrated with Mosquitto or real devices. Test account is restricted to a test topic; no password is committed.
- Testing: `docker compose config -q` passed; dashboard image built; a local container served the fleet endpoint with four simulated bikes and connected local simulator. `npm audit --omit=dev` reported zero vulnerabilities. Mosquitto container authentication/ACL and the complete Compose stack have not been exercised.
- Commit and push: No commit or push; no remote configured. Connected GitHub account identified as blendproperty, repository destination unresolved.
- Merge: None.
- Deployment and configuration: VPS target not identified; no VPS deployment or secrets configured. Do not expose broker to the internet without TLS, access controls, and integration review.
- Live production verification: None. Supplier protocol, SIM and APN, device compatibility, real-device testing, security, staff UAT and approval remain outstanding.

## 2026-11-26 — GitHub destination

- Repository: `blendproperty/ebike`, public and empty when inspected. Initial scaffold prepared for its `main` branch; no secrets or real device data included.
- Testing: Docker Compose configuration validated and dashboard container smoke-tested locally; standalone MQTT roundtrip previously passed. Mosquitto authentication and complete deployment remain unverified.
- Commit/push: Initial scaffold prepared for push; consult repository history for exact commit. VPS selection remains outstanding.
- Merge: No merge performed. Deployment and live production verification: none. All supplier, SIM, device integration, security and acceptance gates remain open.

- Push evidence: Initial scaffold commit `3a6e3c7` was pushed to `blendproperty/ebike` `main` on 2026-11-26. This follow-up records the push; exact current head is available in Git history. No VPS deployment or production verification has occurred.

## 2026-11-26 — Authenticated Node broker preparation

- Implementation: Added a separate MQTT broker bound to loopback with mandatory credentials and a restricted `test/ebike/` namespace. Dashboard remains simulated and separate. External listener, TLS, real-device integration, persistence and commands remain unimplemented.
- Testing: Local broker accepted a synthetic publish/subscribe roundtrip, rejected incorrect credentials and denied an unrelated topic subscription. VPS deployment is in progress; no live device verification.
- Commit and push: See Git history for the prepared deployment. Merge: none. Deployment: pending. Supplier protocol, SIM/APN, security review, uptime and hardware tests remain outstanding.

## 2026-11-26 — VPS test services (partial deployment)

- Implementation: Authenticated MQTT 3.1.1 test broker in `deploy/broker.js`; demo dashboard remains separate with simulated values. No supplier protocol, real-bike ingestion, control, persistent telemetry or SIM/APN integration.
- Testing: Locally and on the VPS, synthetic MQTT publish/subscribe succeeded, wrong credentials were rejected and an unrelated subscription denied. VPS dashboard API returned four simulated bikes and a connected simulator. SSH tunnel from this workstation to the VPS dashboard verified. These checks do not verify real devices.
- Commit and push: Application commit `696733e` pushed to `blendproperty/ebike` main; this context update follows. Merge: none.
- Deployment and configuration: On the existing VPS as `brett-admin`, isolated PM2 home `~/ebike-test/.pm2`; `ebike-test-broker` listens only on 127.0.0.1:3184 with a generated credential in `~/ebike-test/private/broker.json` (restricted permissions); `ebike-demo-dashboard` listens on 127.0.0.1:3185 with its independent simulator. Processes online at verification. SSH tunnel maps workstation port 13185 to dashboard. No public MQTT or dashboard endpoint, DNS, TLS or external supplier access configured. Sudo and Docker daemon unavailable to this account. PM2 process list saved, but boot persistence is not established (`Linger=no`); services may require manual restart after reboot.
- Live production verification: None. VPS synthetic test only; not a production release or real-bike acceptance. Supplier protocol, hardware and SIM/APN configuration, public secure connection, telemetry persistence, device authorization, external integration, uptime/reboot recovery, UAT and business approval remain open.

## 2026-11-26 — Connected telemetry and SIM settings

- Implementation: Added loopback-only dashboard service subscribing to the authenticated test broker, validating and persisting explicitly simulated test telemetry; added saved SIM provider/APN planning fields. Saving a setting does not provision a SIM. Device integration, commands and operational map are not implemented.
- Testing: Local synthetic publish through broker was observed in dashboard API and planning settings saved. Deployment and further VPS verification pending.
- Commit/push: see Git history. Merge: none. Deployment: pending. Production/real-device verification: none. Supplier protocol, APN selection, external TLS/authorization, real-device connectivity, operations, UAT, reboot recovery and approval gates remain open.

## 2026-11-26 — VPS integrated test dashboard

- Implementation: VPS dashboard now subscribes to its authenticated MQTT broker and saves validated synthetic last-known telemetry and SIM provider/APN planning settings. Dashboard map is illustrative and the APN fields do not configure a bike or SIM. Only explicitly simulated test payloads are accepted; real supplier integration and controls are absent.
- Testing: On VPS, four synthetic bike messages published via MQTT appeared in the API and browser; test APN/provider settings and telemetry survived a dashboard process restart, then test settings were cleared. Wrong MQTT credentials and unrelated topic subscriptions were rejected in the earlier VPS check. Browser observed connected state and four simulated records.
- Commit and push: Application `bfab1e3` pushed to `main`; this evidence follows in a context-only commit. Merge: none.
- Deployment and configuration: Running as isolated PM2 processes on existing VPS, broker at loopback 3184 and connected dashboard at loopback 3185; workstation SSH tunnel 13185. `@reboot` user crontab invokes PM2 resurrect from the dedicated PM2 home; configuration installed but actual VPS reboot not tested. Private credentials and state stay outside repository. No public endpoint or TLS.
- Live production verification: None. All bike data is simulated. Real supplier MQTT version, payloads, hardware, SIM/APN selection, public secure ingress, per-device access, device telemetry storage, backup/recovery, staff UAT and approval remain open. System is not ready to give Alan a public server address.

## 2026-11-26 — Settings navigation and web access preparation

- Implementation: Added a visible Settings link and dedicated page with persisted SIM provider and APN, independent of broker status. Added a configurable dashboard origin for future HTTPS routing. Supplier integration remains pending.
- Testing: Node syntax and Git diff checks passed before VPS promotion. Runtime evidence follows.
- Commit/push: Recorded in Git history. Merge: none.
- Deployment/configuration: Existing private VPS service is the promotion target. Public HTTPS still requires the approved hostname, staff authentication and authorized edge configuration.
- Live production verification: Pending. No real bikes, SIM/APN provisioning, secure supplier ingress, staff UAT or approval.

- VPS evidence for `194ae0b`: deployed to the existing dashboard service and verified the overview Settings link, page response, API save/readback and rejection of an unapproved origin through the SSH tunnel. Temporary values were restored. GitHub main and VPS checkout received the application commit. No merge. The VPS SSH login lacks noninteractive sudo for the shared HTTPS edge. Browser access from outside the tunnel and real-device acceptance remain open.

## 2026-11-26 — External HTTPS preparation

- Implementation: Prepared a dedicated authenticated HTTPS route at the existing VPS edge for the fleet dashboard and Settings API. Its Nginx service uses a private Unix socket to reach the current dashboard and leaves the broker independent.
- Testing: Node syntax and Compose validation passed. External HTTPS baseline presented an untrusted certificate, so the hostname is not usable yet.
- Commit and push: Recorded in Git history. Merge: none.
- Deployment and configuration: Hostinger hostname resolves to the VPS. The SSH account cannot access the Docker socket and sudo requires an interactive password. Edge activation and certificate issuance are outstanding.
- Live production verification: Pending authenticated HTTPS access and Settings save/readback. APN provisioning and supplier hardware integration remain pending by request.

- Follow-up evidence: Nginx configuration passed `nginx -t` under the intended non-root container UID; the activation script passed `bash -n` on the VPS. The dashboard is deployed with the planned HTTPS origin and a mode-0600 Unix socket. The VPS Settings page and API respond through that socket. The Docker edge container, trusted certificate and authenticated external access remain pending interactive sudo.

## 2026-11-26 — Verified public HTTPS Settings

- Implementation: Activated the existing Docker Nginx edge behind the VPS's shared Traefik HTTPS router. The dashboard application remains Node.js with the authenticated MQTT test broker and a private Unix socket.
- Testing: From the workstation over public DNS and trusted HTTPS, unauthenticated requests to /settings and /api/settings returned 401. A temporary verification login loaded Settings, saved a test provider through the public API with the HTTPS origin, and read the saved value back in a fresh request. Restored the original blank provider and APN and removed the temporary login. The owner's fleet password was not used for verification.
- Commit and push: HTTPS configuration was already on GitHub main and the VPS. This record follows in a documentation commit. Merge: none.
- Deployment and configuration: The unprivileged activation prepared the password hash and socket. Its sudo step had no terminal, so the authorized Hostinger root console started only the e-bike edge container using the checked-in Compose definition. Public hostname is ebike.srv938083.hstgr.cloud.
- Live verification: Public dashboard authentication and Settings persistence verified without an SSH tunnel. Dashboard bike data remains simulated. SIM/APN selection and provisioning, real hardware integration, supplier ingress and acceptance remain pending.

## 2026-11-26 — Next.js dashboard migration

- Implementation: Ported the overview and Settings pages to Next.js App Router. The static export is built inside the e-bike web image. The deployed Traefik host, authentication, broker and persisted Settings backend remain in place.
- Testing: Next.js production build generated both routes. Deployment and public acceptance evidence follows.
- Commit and push: Recorded in Git history. Merge: none.
- Deployment and configuration: Existing e-bike Traefik route is the target. The app backend remains available on the VPS Unix socket. No APN value or actual bike integration configured.
- Live production verification: Pending public check of the new Next.js build and Settings.

- Migration verification: Built release `6633f75` locally and on the VPS. Nginx configuration validated under the deployed container UID before Compose replaced only the e-bike web container with `ebike-fleet-web:6633f75`. The same Traefik hostname and trusted certificate served the Next.js overview, Settings and a client script over authenticated HTTPS. The unauthenticated Settings API returned 401. A temporary login saved a test provider through the public API, read it back in a fresh request, and restored the original settings. The temporary login was removed. Settings saving was tested through the API, not by clicking the form in a browser. Application commit pushed to main and deployed. No merge. SIM selection and APN provisioning, supplier protocol, real-device verification and staff acceptance remain open.

## 2026-11-26 — Dashboard stylesheet delivery

- Implementation: Loaded the Nginx MIME types table so the Next.js export serves stylesheets as text/css. The previous migration verified a JavaScript response but missed the stylesheet media type.
- Testing: Rebuilt the image locally and validated Nginx configuration under the deployment UID. Public rollout and browser verification follow.
- Commit/push: Recorded in Git history. Merge: none.
- Deployment/configuration and live verification: Pending. SIM/APN and actual bike integration remain open.

- Deployment and live browser verification: Releases dfd7a7d and c144a83 were pushed to main and deployed by replacing the e-bike web container on the existing VPS. The latter emitted a fresh stylesheet URL after the MIME correction. The signed-in Edge browser showed the restored dashboard styling at the public HTTPS address. In the live Settings form, saved a temporary SIM provider, observed Saved, refreshed and confirmed it persisted, cleared it through the form, saved again and refreshed to confirm both fields were blank. VPS state confirmed blank; APN provisioning and actual bike integration remain pending. No merge.

## 2026-11-26 — Vodacom pilot SIM request

- Operations: Sent a request to Vodacom's IoT team for one pilot SIM, the exact APN and authentication settings for its plan, outbound connectivity confirmation, and activation instructions. Copied the project stakeholder and verified the message in Outlook Sent Items. Provider response and SIM supply are pending.
- Implementation and testing: No application changes or device tests for this outreach. APN and bike integration remain pending.
- Commit and push: Context record only. No merge, deployment, configuration change or live production verification for this outreach.

## 2026-11-26 — Fitcoo MQTT telemetry pilot

- Implementation: Added read-only parsing for Fitcoo heartbeat, GPS and vehicle parameter reports and a separate simulator publisher restricted to the supplier telemetry topic on the private broker. The dashboard persists and labels the registered test fixture as simulated. Directionless GPS remains unconfirmed. The supplier PDF stays outside the public repository.
- Testing: Local broker regression and Fitcoo MQTT-to-dashboard checks passed, covering valid reports, invalid battery, unregistered ID, subscription denial and Settings preservation. VPS evidence follows.
- Commit and push: Recorded in Git history. Merge: none.
- Deployment and configuration: Target is the existing private VPS broker and dashboard backend. External MQTT ingress and real-device credentials are pending.
- Live production verification: No real scooter, SIM/APN, supplier firmware or acceptance verification. Vodacom response, TLS compatibility, physical test, UAT and approval remain pending.

- VPS deployment and live synthetic verification: Application commit ff786e3 was pushed to GitHub main and fast-forwarded onto the VPS. Added a separate generated simulator credential to the private broker configuration and restarted the existing PM2 broker and fleet backend. The broker regression and Fitcoo test passed on the VPS, including persisted battery and GPS, invalid/unregistered reports ignored, simulator subscribe denied and Settings preserved. The signed-in HTTPS dashboard displayed FITCOO-SIM-01 with 76% battery and synthetic coordinates. MQTT and the backend remain loopback-only. No merge, external supplier test, physical hardware verification, device commands, or SIM/APN changes. All supplier, cellular, external MQTT security and acceptance gates remain open.

## 2026-11-26 — Supplier MQTT endpoint prepared

- Implementation: Added an isolated Mosquitto pilot with a publish-only supplier account for `bike`, a separate read-only observer, and a hostname-specific Traefik TLS route on the existing port 443. The project uses the pilot hostname `mqtt-ebike.srv938083.hstgr.cloud`. Pilot reports can be observed on the dedicated broker. Dashboard ingestion of physical devices remains open.
- Testing: DNS resolved to the existing VPS. Docker Compose configuration and Bash syntax passed locally. Mosquitto 2.0.22 accepted an authenticated MQTT 3.1.1 publish on `bike`, delivered it to the observer, and rejected anonymous and invalid credentials. Supplier subscriptions received no messages, and disallowed supplier and observer publishes were dropped.
- Commit and push: Deployment files and this evidence are recorded together in Git history. Merge: none.
- Deployment and configuration: Administrator activation, credential generation, and certificate issuance pending. The approved SSH deployment account requires interactive sudo for Docker.
- Live production verification: Pending external TLS and authorized publication verification, Fitcoo firmware TLS/SNI confirmation, supplier bench test, Vodacom SIM/APN validation, physical scooter telemetry, staff UAT and approval.

## 2026-11-27 — Supplier MQTT pilot activated and externally verified

- Implementation: Activated the dedicated Mosquitto pilot from release `24fd94d`. The supplier account publishes only to `bike`. A separate observer receives the pilot reports. Dashboard ingestion of physical-unit telemetry remains open.
- Testing: From outside the VPS, the hostname validated against a trusted Let's Encrypt certificate. TLS 1.3 negotiated in a standalone handshake and a TLS 1.2 MQTT 3.1.1 roundtrip delivered one synthetic heartbeat to the observer. Anonymous and wrong-password connections were rejected. Supplier read access and unauthorized publishes were blocked. The existing dashboard Settings URL continued to return HTTP 401 to an unauthenticated request.
- Commit and push: Deployment configuration was pushed to GitHub `main` in `24fd94d` and fast-forwarded to the VPS. This verification entry is a documentation follow-up. Merge: no merge commit.
- Deployment and configuration: Administrator ran the activation script. The pilot container started and Traefik serves native MQTT over TLS on `mqtt-ebike.srv938083.hstgr.cloud:443` using hostname SNI. VPS credential files have mode 0600. The supplier-only handoff was saved in a restricted local file outside Git. No credentials sent to the supplier.
- Live production verification: Public pilot transport and authorization verified with a synthetic MQTT client. Shipping firmware TLS/SNI compatibility and supplier bench test, Vodacom SIM and APN verification, physical scooter and dashboard telemetry, VPS reboot recovery, staff UAT and business approval remain open.

## 2026-11-27 — Dashboard availability checked after MQTT activation

- Implementation: No application change. The dashboard uses `https://ebike.srv938083.hstgr.cloud/`; the separate MQTT hostname serves MQTT over TLS and returned no HTTP page.
- Testing and live production verification: From outside the VPS, unauthenticated requests to the dashboard and fleet API returned the expected HTTP 401 with the eBike Fleet authentication challenge. A temporary login returned HTTP 200 for the overview, Settings and fleet API. CSS and JavaScript returned HTTP 200 with their expected media types. The fleet API reported a connected dashboard broker and five simulated entries. The temporary login was removed and subsequently rejected. The reported browser symptom was not reproduced with authenticated HTTP requests. Real-unit telemetry and staff UAT remain pending.
- Commit and push: Documentation follow-up on GitHub `main`. Merge: no merge commit.
- Deployment and configuration: No software redeployment or persistent access change.

## 2026-11-27 — Supplier connection report

- Implementation and configuration: No change. The pilot requires native MQTT over TLS with SNI at `mqtt-ebike.srv938083.hstgr.cloud:443`.
- Testing and live production verification: After the supplier reported a connection failure from the Fitcoo desktop tool, an external MQTT 3.1.1 login over TLS 1.2 succeeded with the supplier account. TLS 1.3 also negotiated in a standalone check. Plain MQTT on port 443 failed as expected. External attempts on ports 1883 and 8883 timed out. The desktop tool screenshot shows no visible TLS option, and the stored hostname cannot be confirmed from the visible field. Fitcoo desktop-tool and shipping-firmware TLS/SNI compatibility, factory heartbeat, and physical Vodacom/APN testing remain open.
- Commit and push: Documentation only, on GitHub `main`. Merge and software deployment: none.

## 2026-11-27 — Restricted port 8883 factory-test route prepared

- Implementation: Prepared an optional host-network HAProxy relay on TCP 8883 for one approved source IPv4 address. It only forwards TLS with the exact eBikes MQTT SNI to the existing edge on 443, preserving the existing broker and certificate.
- Testing: Local Compose and HAProxy configuration validation passed. An isolated Docker test reached the live pilot TLS certificate through the relay from the allowed source, and rejected another hostname, missing SNI, plaintext and a second source.
- Commit and push: Relay configuration and evidence on GitHub `main`. Merge: none.
- Deployment and configuration: VPS checkout staged only. No firewall or monitoring change. STOR24's host-security inventory includes `/etc/ufw`, so a UFW change would be flagged while it differs from the baseline. Alan's public test-source IPv4 and interactive VPS administrator access are pending.
- Live production verification: No public 8883 listener was activated. External access from Alan, factory firmware compatibility and heartbeat, physical Vodacom/APN verification, and real dashboard telemetry remain open.

## 2026-11-27 — Separate VPS approval requested

- Operations: Emailed Mark Corbishley and copied Nazlie Hendricks at 08:33 SAST. Requested conditional approval for one month of Hostinger KVM 1 at US$11.49 including tax for a separate Fitcoo pilot broker. Outlook Sent Items contains the message. Alan's unit TLS capability and need for port 8883 remain pending, as does Mark's approval.
- Implementation and testing: No infrastructure change or new hardware test. The existing 443 route and staged, inactive 8883 relay remain as previously recorded.
- Commit and push: Documentation only on GitHub `main`. Merge, deployment, purchase and new live production verification: none.

## 2026-11-27 — Pilot credential and external heartbeat demonstrated

- Testing and live verification: At 09:00:48 SAST the workstation used the supplier credential to connect to `mqtt-ebike.srv938083.hstgr.cloud:443` over trusted TLS 1.2 and MQTT 3.1.1. A separate read-only observer received the exact synthetic non-retained QoS 1 heartbeat on `bike` for `DEMO-BRETT-a2afb2` with battery 76. This verified the endpoint and credentials from the workstation. Alan's unit `MV0006`, its firmware and factory-SIM connectivity, physical Vodacom/APN verification, and real dashboard telemetry remain open.
- Implementation, merge, deployment and configuration: No runtime change. Commit and push: documentation only on GitHub `main`.

## 2026-11-27 — Mark approved the Fitcoo pilot

- Operations and approval: Brett supplied a WhatsApp screenshot showing Mark's 08:52 SAST approval in response to the request for a one-month Hostinger VPS at US$11.49 including tax if Alan confirms that the unit supports an encrypted connection and needs port 8883. This closes the approval gate for that conditional one-month spend. Alan reported that he configured one IoT unit and is waiting to see if it connects. Firmware TLS support, need for 8883, and receipt of a real factory heartbeat remain open.
- Implementation, testing, merge, deployment and configuration: No change, purchase or new live verification. Port 443 remains the previously verified endpoint and the staged 8883 route remains inactive.
- Commit and push: Documentation only on GitHub `main`.

## 2026-11-27 — Dedicated 8883 broker prepared while Hostinger provisions the VPS

- Implementation: Added a standalone Mosquitto 2.0.23 Compose service for native MQTT TLS on 8883, using the existing pilot topic restrictions, and a certificate renewal deploy hook. The dedicated broker presents one certificate without requiring SNI.
- Testing: Local Compose validation and Bash syntax passed. A disposable Mosquitto container using a local test certificate completed an MQTT 3.1.1 roundtrip over TLS 1.2 with and without SNI. Anonymous access, invalid passwords, plaintext MQTT and unauthorized topic operations were rejected.
- Commit and push: Standalone deployment files and validation on GitHub `main`. Merge: none.
- Deployment and configuration: Hostinger onboarding for the new VPS reached root access setup with Düsseldorf and Docker (Ubuntu 24.04) selected. User must set the root password and enroll the public SSH key. Dedicated host access, DNS, ACME issuance, firewall, deployment and outside verification remain pending. STOR24 was not changed.
- Live production verification: None on 8883. The existing 443 endpoint remains as verified earlier. Alan's hardware TLS and telemetry, the Vodacom SIM/APN check, dashboard ingestion of real telemetry and staff UAT remain open.

## 2026-11-27 — Dedicated Hostinger MQTT endpoint deployed and verified

- Implementation: Reused the isolated Mosquitto 2.0.23 pilot broker and topic ACL from `831961c`. The direct TLS listener was updated to bind IPv4 and IPv6 because Hostinger provides both address records. Separate fresh credentials allow the supplier to publish only to `bike` and the observer to read it.
- Testing: On the public endpoint, MQTT 3.1.1 over verified TLS 1.2 worked both with and without SNI. An observer received the synthetic QoS 1 heartbeat `DEMO-8883-a05e33`. Anonymous and wrong-password logins, plaintext MQTT, unauthorized topic operations and supplier read access were rejected. Port 1883 was unavailable. An independent IPv6 TLS connection verified the hostname and certificate. Certbot's renewal simulation and deploy hook completed successfully while the broker stayed running.
- Commit and push: Listener change, deployment documentation and this evidence on GitHub `main`. The deployed ACL, Compose, listener and hook hashes matched the workstation files after line-ending normalization. Merge: none.
- Deployment and configuration: Hostinger KVM 1 `srv2205848.hstgr.cloud` was provisioned with Docker on Ubuntu 24.04. On that VPS only, UFW defaults to deny inbound, SSH is limited to the workstation's current egress address, TCP 80 is allowed for ACME and TCP 8883 is allowed for authenticated MQTT over TLS. The Let's Encrypt RSA certificate expires 2027-02-25 and the certbot renewal timer is active. The container runs unprivileged with restart policy `unless-stopped`. The supplier-only connection details were verified and saved in a restricted local handoff outside Git.
- Live production verification: The separate public broker at `srv2205848.hstgr.cloud:8883` is live and externally verified with a software client. The existing shared MQTT 443 certificate still validates and STOR24 public health returned HTTP 200. No configuration changes were made on the shared VPS. Physical unit `MV0006`, the factory network, Vodacom/APN, real dashboard telemetry, reboot recovery and staff UAT still require verification.

## 2026-11-27 — Factory connection attempt diagnosed

- Testing and observation: Alan reported the test IoT module retrying around 11:00 SAST. The dedicated 8883 broker logged repeated TCP connections and TLS protocol rejection between 10:58 and 11:01 SAST. A focused packet-header check matched a plaintext MQTT CONNECT at 11:01:52 SAST, corresponding to a broker rejection of the same connection. No credentials or full packet capture were retained. The rejected connection did not authenticate and cannot be conclusively attributed to a specific unit.
- Previous endpoint comparison: The retained Hostinger Docker Manager logs for the previous 443 broker showed only the diagnostic observer login in the 10:55 to 11:04 SAST review window. Live subscribers observed no reports from MV0006 on either broker during their checks. The dedicated broker remained running with zero restarts.
- Implementation, merge, deployment and configuration: No runtime changes. Commit and push: documentation only on GitHub `main`.
- Live production verification: Supplier firmware TLS configuration and first successful factory heartbeat remain open. Physical Vodacom/APN, real telemetry in the dashboard and staff UAT remain pending.

## 2026-11-27 — Temporary plaintext factory bench-test port 1883

- Implementation: Added a separate Mosquitto container, publish-only `fitcoo-1883` identity scoped to `bike`, read-only observer, and two-hour automatic teardown. It shares no TLS listener or credentials with 8883.
- Testing: Local Compose and Bash validation passed. External MQTT 3.1.1 on port 1883 accepted the temporary credentials and delivered synthetic heartbeat `DEMO-1883-ee63e1` to the independent observer. Anonymous and invalid credentials, supplier read access and unauthorized topic publishes were rejected. The 8883 TLS certificate continued to validate. Teardown was scheduled and had not yet fired at handoff.
- Deployment and configuration: Enabled an IPv4-only runtime firewall rule and temporary container on dedicated VPS `srv2205848.hstgr.cloud` only. Systemd scheduled teardown for approximately 13:25 SAST on 27 November, removing the temporary rule, listener and credentials. The rule and container do not persist across reboot. Connection details stored in a restricted local file outside Git. No change on the shared VPS.
- Commit and push: Implementation and evidence on GitHub `main`. Merge: none.
- Live production verification: Public temporary factory endpoint verified using a software client. Fitcoo hardware heartbeat, actual firmware TLS capability, final encrypted production path, Vodacom/APN, dashboard ingestion and staff UAT remain open.

## 2026-11-27 — First Fitcoo factory heartbeat received

- Testing and live verification: The dedicated plain-MQTT bench broker authenticated client `MV0006` on port 1883 at 11:30:19 SAST with the temporary publish-only account. A read-only observer received a real Fitcoo heartbeat (report 27) on `bike` at 11:31:32 SAST from `MV0006`, reporting battery 100 percent. This verifies the supplier factory unit-to-broker path during the temporary test.
- Implementation and deployment: No application or server configuration change for this check. The 1883 teardown timer remained scheduled for approximately 13:25 SAST. Commit and push: this evidence only on GitHub `main`. Merge: none.
- Open: Sustained connectivity, encrypted factory and production transport, South African Vodacom SIM/APN validation, dashboard ingestion, and staff UAT remain unverified.

## 2026-11-30 — Private RideLink fleet-status integration

- Implementation. Added a dedicated TLS MQTT subscriber for registered pilot units and a loopback-only HTTPS status service with a server credential and per-unit lookup. The read-only MQTT credential is distinct from supplier and simulator credentials. Pilot records remain separate from the existing simulated dashboard records. The existing authenticated staff edge can read pilot telemetry at `/api/pilot-units`.
- Testing. Local dashboard HTTP/MQTT regression and production static build passed.
- Commit and push. Application commit 0c37bd6 was fast-forward pushed to GitHub main. Merge. No PR merge was used.
- Deployment and configuration. Fast-forwarded the shared VPS fleet checkout to 0c37bd6 and restarted/saved the existing PM2 fleet process. Enabled a distinct read-only MQTT identity on the dedicated broker and reloaded it. Registered MV0006 for the pilot. The private HTTPS service listens on the shared VPS loopback and is reached from a restricted SSH forward on the dedicated VPS's RideLink Docker bridge.
- Live pilot verification. MQTT TLS subscription active and a labelled synthetic battery/GPS pair travelled from the dedicated broker via the fleet backend to the assigned rider’s RideLink status endpoint. The unregistered unit was ignored. The staff endpoint and private fleet service rejected anonymous access, and TCP 3186 was inaccessible from the workstation. Removed the temporary MQTT publisher and unit and verified the subscription again. Physical GPS, local SIM/APN, the staff dashboard map, real rider assignment and operational acceptance remain open.
- Open. Physical encrypted GPS, Divan’s local SIM/APN confirmation, hardware UAT, staff dashboard map changes, release operating approval and approved real rider assignments remain open.

## 2026-11-30 — Dedicated VPS fleet cutover

- Implementation. Added separate fleet API, staff dashboard and simulator broker containers on srv2205848. RideLink reaches the authenticated HTTPS fleet API over a private Docker network. Public Fitcoo TLS stays on the dedicated broker at TCP 8883.
- Testing. Both Compose configurations and Node syntax passed. Built both eBike images and checked Nginx configuration. Copied the stopped shared fleet state with matching SHA-256 and read back all five existing entries. The dashboard overview, Settings, and both fleet APIs returned HTTP 200 after a temporary login, then the temporary login was removed. Anonymous API requests returned 401. The new fleet API connected to the simulator and dedicated TLS MQTT brokers. From RideLink, the private service rejected anonymous requests and returned the expected authenticated 404 for the registered unit with no current telemetry.
- Commit and push. Deployment sources and this evidence are recorded together in Git. Merge. No pull request merge is part of this cutover.
- Deployment and configuration. The dedicated dashboard is https://fleet.srv2205848.hstgr.cloud/ with the prior staff credentials. RideLink's public address and database stayed in place. Disabled the dedicated SSH tunnel and removed its firewall exception. Removed the exact RideLink SSH entry on the shared STOR24 host, verified ordinary admin SSH still works with three entries, and stopped the shared PM2 fleet and simulator processes. The owner ran the targeted sudo cleanup. The former dashboard returned 404 and the former MQTT route no longer returned a broker response. The 10:43 SAST host heartbeat reported security, backups and resources healthy. The retained incident was archived and the active Cloudflare record removed. The next scheduled STOR24 monitor result is tracked in the portal context.
- Live production verification. Dedicated dashboard HTTPS, RideLink web/database health, private fleet API TLS and authorization, both fleet MQTT subscriptions, and STOR24 portal/database health passed. Physical Fitcoo telemetry after cutover, rider handset and staff UAT, SIM/APN, real rider assignments, operating approval, and reboot recovery remain open.

## 2026-11-30 — Persistent Fitcoo MQTT listener on port 1883

- Implementation. Reused the isolated Mosquitto service that received the 27 November heartbeat from `MV0006`. The IPv4 firewall rule now persists, the broker has Docker's `unless-stopped` restart policy, and credentials are reused across activation and restart. A fresh supplier credential can publish only to `bike`. A separate observer credential can read that topic. MQTT on 1883 is unencrypted.
- Testing. Bash syntax, Docker Compose configuration, UFW dry run and Git whitespace checks passed. Repeated activation preserved the existing firewall rule and credentials. Restarted only the port 1883 broker and confirmed it returned to running status with the configured restart policy.
- Commit and push. The activation, runbook and evidence are recorded together in the Git commit promoted to `main`. Merge. No pull request merge is part of this change.
- Deployment and configuration. Updated the broker at `srv2205848.hstgr.cloud` on the dedicated eBikes VPS. Verified the persistent IPv4 UFW rule, enabled Docker and UFW services, and inactive bench-test expiry timer. Saved the supplier-only setup details in a private local handoff outside Git. The existing TLS broker, fleet subscriptions and shared VPS configuration were untouched.
- Live production verification. After the broker restart, an external MQTT 3.1.1 software client authenticated and published non-retained QoS 1 synthetic heartbeat `DEMO-1883-d968f6`, which the separate observer received. Anonymous and wrong-password logins failed. The supplier received no telemetry. A separate TLS handshake on 8883 still validated. A fresh factory heartbeat, physical SIM/APN and telemetry, dashboard ingestion from the plain listener, full VPS reboot recovery, rider and staff UAT, real rider assignments and operating approval remain open.

## 2026-11-30 — Fitcoo factory heartbeat on the persistent listener

- Testing and live production verification. After Alan reported the unit connected, the dedicated port 1883 broker logs showed `MV0006` authenticating as `fitcoo-1883` at 11:33:12 SAST following earlier rejected attempts. At 11:35:44 SAST a separate read-only subscriber received report 27 from `MV0006` on `bike` with battery 86%. This verifies the factory unit-to-broker path on the persistent listener.
- Implementation, deployment and configuration. Read-only verification. Commit and push. Verification evidence recorded on GitHub `main`. Merge. No pull request merge.
- Open. Sustained physical telemetry including GPS, South African SIM/APN, plain listener ingestion into the dashboard and RideLink, encrypted device transport, full VPS reboot recovery, rider and staff UAT, real rider assignments and operating approval.

## 2026-11-30 — Fleet staff access with two-factor authentication

- Implementation. Added a responsive Fleet Operations landing page and a dedicated-VPS Compose override for Authelia. Named fleet staff must complete two-factor authentication to reach the dashboard, Settings and staff APIs. Added email-based password recovery and sign-out. Documented the current Nginx password rotation and the rollout and rollback commands.
- Testing. Docker edge build, Compose validation, Nginx syntax, Authelia configuration validation, legacy rotation command syntax, and the existing HTTP/MQTT regression passed. In a local HTTPS Docker environment, Edge rendered desktop and mobile layouts, blocked anonymous and password-only API requests, rejected a non-staff account, and verified email-backed authenticator enrollment, successful TOTP login, protected Settings and fleet API access, Settings POST forwarding to a test backend, sign-out, and a password reset and login with the replacement password. Mail was delivered only to a local test inbox.
- Commit and push. Implementation and this evidence are recorded together on the GitHub review branch `codex/ebike-staff-access`. The Git commit identifies the candidate release.
- Merge. Review branch only. The base is GitHub `main` at `8047865`.
- Deployment and configuration. The candidate ran in local Docker only. Production still uses the Nginx HTTP Basic gate on the dedicated fleet hostname. Production SMTP relay and named staff accounts are pending.
- Live production verification. Public HTTPS still returned HTTP 401 with the expected Basic challenge on 30 November. The staff-access candidate has no live verification. Production mailbox delivery, first staff enrollment, recovery and cutover checks remain open. Existing Fitcoo, SIM/APN, rider and staff acceptance, and operating approval gates remain open.

## 2026-11-30 — Fleet staff access production rollout

- Implementation. Enabled staff email lookup for sign-in and recovery. Configured SMTP passwords to load from a protected file. Provisioned the owner's account as the first named fleet staff account with an unusable-to-staff random initial password that is replaced through the emailed reset flow.
- Testing. Compose, Authelia configuration and Nginx validation passed. The candidate edge built on the dedicated VPS. Private preflight served the welcome and reset pages, denied anonymous fleet and Settings APIs, and blocked the private authorization endpoint. Authelia accepted a reset request using the registered email. Outlook mailbox metadata confirmed receipt at 13:12:38 SAST from the existing Blend Hostinger sender. The reset token was not accessed during verification.
- Commit and push. Candidate source `4921206b0330` is the VPS release. This rollout record and the candidate are included in the GitHub main fast-forward, with the same history on the review branch.
- Merge. Fast-forward promotion from main base `8047865`. No pull request merge.
- Deployment and configuration. The active production edge and Authelia sidecar use Compose from `/opt/ebike-fleet-releases/4921206b0330`. The fleet and simulator services continue under their original Compose definition. Copied the already-working Blend SMTP configuration from Job Cards to the dedicated fleet VPS using a separate protected file, without editing the source service. The prior edge image was tagged `ebike-fleet-web:pre-staff-access` and the prior Basic Auth file and base Compose definition were retained for rollback.
- Live production verification. Public HTTPS redirected the dashboard root to the welcome page. Sign-in and recovery pages returned 200, Settings redirected to sign-in, and anonymous fleet, Settings and pilot-unit API requests returned 401. The Authelia container was healthy. The fleet, simulator and RideLink application/database container identities remained the same through cutover, and the external Fitcoo 8883 TLS handshake passed. The owner still needs to set a password from the email, register their authenticator and verify the signed-in production dashboard and Settings.
- Open. Owner and other staff acceptance, approved additional staff accounts, production authentication backup/restore, hardware and SIM/APN verification, rider handset UAT, real rider assignments, and operating approval remain open.

## 2026-11-30 — Fleet authenticator enrollment mail timeout

- Implementation. The owner successfully changed their fleet password. Production logs showed the enrollment email failed while the SMTP server was acknowledging the message body. Increased the fleet notifier timeout from the default 5 seconds to 25 seconds.
- Testing. Validated the updated configuration with Authelia, restarted the authentication container, and checked startup, container health and public access protection.
- Commit and push. Configuration is VPS-local. This evidence is recorded as a documentation-only fast-forward on GitHub main and the staff access branch.
- Merge. No pull request merge.
- Deployment and configuration. Updated only the dedicated fleet notifier configuration and restarted the Authelia sidecar. Existing staff credentials and authentication policy stayed in place. Users must sign in again after the restart.
- Live production verification. Welcome and sign-in still respond, and the anonymous fleet API still returns 401. The owner must retry the enrollment email and confirm the QR code, authenticator registration and signed-in dashboard access. Other acceptance, backup, device and operating gates remain open.

## 2026-11-30 — First fleet staff authenticator provisioned

- Implementation. Repeated self-service identity-code requests created live challenges, but Outlook and Junk checks showed no enrollment email and the sender mailbox showed no bounce. At the owner's request, used Authelia's administrator command to provision the first staff account's six-digit authenticator. Checked that no authenticator existed before creating it.
- Testing. Authelia returned an intact QR image over the administrative connection and the server recorded one authenticator for the intended account. Delivered the QR through a private local desktop file and verified that the temporary VPS copy was removed. No credential or QR image was committed.
- Commit and push. Production provisioning is stored in the fleet authentication database. The evidence record is a documentation-only fast-forward to GitHub main.
- Merge. No pull request merge.
- Deployment and configuration. Only the first staff account's 2FA enrollment state changed. The deployed authentication policy and SMTP configuration remain in effect.
- Live production verification. The Authelia sidecar was healthy, sign-in returned 200, and unauthenticated fleet API access returned 401. The owner's phone scan and successful 2FA sign-in were pending at the first check. Self-service enrollment mail delivery and the existing staff acceptance, recovery, hardware and operating gates remain open.
- Follow-up live verification. The owner confirmed the sign-in issue was resolved. The production authentication database recorded a successful authenticator verification at 13:50:21 SAST. Settings workflow acceptance and self-service enrollment email delivery remain open.

## 2026-11-30 — 162 Tonetti Street precinct map

- Implementation. Replaced the illustrated fleet map with an interactive map centred on the supplied 162 Tonetti Street coordinates. Staff can draw, undo, cancel and save one precinct outline. The server validates location and geometry and persists the boundary independently of SIM settings. An authenticated private TLS endpoint supplies the same outline to RideLink. The map uses OpenStreetMap streets and links to the supplied Google satellite view.
- Testing. Next.js production build, Node syntax, Compose and Nginx validation, and the HTTP/MQTT regression passed. In a local 390 px touch-browser test with tile fixtures, tapped corners, undid a point, saved and reloaded the outline, cancelled a redraw, and checked that the existing SIM settings were preserved. Invalid origins and self-crossing geometry were rejected.
- Commit and push. Application source `b52f74a8945c` was pushed to the precinct review branch and promoted with this record to main. Companion RideLink application source `e6910abfb655` is tracked in the RideLink context.
- Merge. Fast-forward promotion from `9dd0c13`. No pull request merge.
- Deployment and configuration. Built and replaced the fleet API and staff edge on the dedicated VPS from `/opt/ebike-fleet-releases/b52f74a8945c` using both the dedicated and staff-access Compose files. Retained the previous images and a protected state snapshot for rollback. Preserved the 2FA policy and the existing simulator and Fitcoo broker configuration.
- Live production verification. Verified the fleet Unix-socket endpoint, five existing fleet records, connected simulator and Fitcoo MQTT subscriptions, HTTPS rejection of anonymous boundary access, and the authenticated private request from the newly deployed RideLink app. Production boundary remains empty pending the owner's outline. Signed-in staff drawing and physical rider handset readback remain open. Enrollment email delivery and existing physical telemetry, SIM/APN, operational and recovery gates remain open.

## 2026-11-30 — Fleet Operations redesign and lock-up hubs

- Implementation. Reworked the staff dashboard around the precinct map and one fleet inventory. Added staff controls to draw, name, locate, edit and remove lock-up hub footprints. Hub outlines are stored independently of the saved precinct and SIM settings and shared with RideLink over the existing private TLS connection.
- Testing. Node syntax, production build, Compose, Nginx and the existing fleet HTTP/MQTT regression passed. A local 390 px touch-browser test exercised drawing, undo, save and reload, renaming, two separate hubs, removal, preservation of precinct and SIM settings, origin rejection and invalid geometry rejection. A desktop rendering check confirmed one inventory and the map/hub panel layout. Test map tiles and hub positions were fixtures.
- Commit and push. Application source `4c5ff890ea52` is the running release. It was pushed on `codex/fleet-hubs` and promoted together with this context entry to GitHub main. Companion rider release is `03f29b867e62`.
- Merge. Fast-forward promotion from `d4425c4`. No pull request merge.
- Deployment and configuration. Replaced the fleet API and staff web edge from `/opt/ebike-fleet-releases/4c5ff890ea52` using the dedicated and staff-access Compose files. Retained the previous images and a protected fleet state snapshot for rollback.
- Live production verification. The pre-existing 10-corner precinct matched the snapshot, five fleet records remained readable, both MQTT subscriptions connected, anonymous staff map access returned 401, and the new RideLink app read the map feed over private TLS. No confirmed hub footprints have been entered in production. Signed-in staff placement and rider acceptance on a physical handset remain open. Existing enrollment mail, physical telemetry and SIM/APN, recovery and operating gates remain open.

## 2026-11-30 — One-tap lock-up hub pins and editor containment

- Implementation. Added Pin and Outline options. Pin is the default for a new hub and can be saved after one tap. Existing outlines remain editable. Contained Leaflet's drawing layer and allowed the editor fields and controls to wrap within the map panel.
- Testing. Next.js production build, Node syntax, Compose and Nginx validation, and existing fleet HTTP/MQTT regression passed. In a 390 px touch-browser test a pin saved and reloaded after changing its location, and both outline editing and SIM settings were preserved. A 320 px browser reproduced the map overflow before the fix and verified that the panel and editor fit after it.
- Commit and push. Source `f6b0f3ae3b46` pushed on `codex/hub-pins` and promoted with this record to main. Companion RideLink source `d257fad7dbf2`.
- Merge. Fast-forward promotion from `d95a365`. No pull request merge.
- Deployment and configuration. Replaced the fleet API and staff edge using the dedicated and staff access configuration at `/opt/ebike-fleet-releases/f6b0f3ae3b46`. Retained previous images and a protected state snapshot. Saved the requested Midpoint Hub pin using the exact coordinates in the owner's Google Maps link.
- Live production verification. Read back the Midpoint Hub pin from the fleet API and the RideLink container over private TLS. Verified that the existing precinct points were unchanged, five records remained readable, both MQTT subscriptions connected, and anonymous map-data access returned 401. Signed-in pin editing and rider readback on a physical handset remain open. Existing enrollment mail, telemetry, SIM/APN, recovery and operating gates remain open.

## 2026-12-01 — Fleet Operations back-office demo

- Implementation. Added a protected per-staff simulation workspace with an operations map and totals, searchable rider and vehicle records, CSV fleet import and export, dispatch and damage handling, manual trip close and fee waiver, wallet top-ups, deposit and refund approvals, message drafts and simulated delivery, maintenance logs, pricing, zones and dispatch points, role-based demo permissions and workspace audit. Each staff login gets separate sample data. The demo sidecar has no network interface and uses a separate state directory and Unix socket. It does not read or post STOR24, Netcash, RideLink rider demo or physical fleet data.
- Testing. Three Node tests passed, covering role enforcement, trip state, CSV, restrictions, repair and prevention of duplicate or excess refunds. Dedicated, staff access and demo Compose validation plus Nginx syntax passed. A desktop and 390 px browser test used a synthetic staff identity and exercised inventory import/export, rider history, trip waiver, payments/refunds, message delivery, maintenance, zones, staff roles and workspace separation. The map tile responses were fixtures. A demo record survived the local container replacement.
- Commit and push. Source 25bbe1689c56 pushed on codex/fleet-operations-back-office-demo and promoted together with this record to GitHub main.
- Merge. Fast-forward promotion from 9173085. No pull request merge.
- Deployment and configuration. Started the network-isolated demo service from /opt/ebike-fleet-releases/25bbe1689c56 with dedicated data storage. Recreated only the Fleet Operations edge using the existing deployed 2dcea979c647 UI image and welcome assets, with the reviewed demo location overlaid on its Nginx config. Retained the preceding edge configuration for rollback. Verified Fleet API, MQTT, simulator, Authelia and RideLink container identities were preserved.
- Live production verification. The public demo routes redirect unauthenticated requests to staff sign-in, including a request with a caller-supplied staff header. The private hosted API passed a synthetic trip close, role denial, top-up, single refund approval and workspace isolation; synthetic writes were cleaned up. Signed-in browser acceptance with the owner's authenticator is pending. Physical hardware, real operator provisioning and audit integration, rider demo integration, payment providers and prior operational gates remain open.

## 2026-12-03 — Fitcoo bike SIM and APN bundle sizing

- Implementation. Research and planning only. The [Fitcoo IoT specification](https://www.fitcoo.com/products/fitrider-iot-device/) lists 4G LTE Cat 4, a 3FF SIM, MQTT, GPS and over-the-air firmware upgrades. The [Fitrider protocol](https://www.fitriderscooter.com/wp-content/uploads/sites/36/2024/03/TS10-MQTT-Protocol.pdf) and the supplier V3.4.2 copy both describe GPS reports about every 30 seconds by default when a position is available, with configurable GPS and heartbeat intervals.
- Validation. Calculated 30-day traffic at an assumed 250–500 bytes per report after routine protocol overhead, with a separate assumed 60-second heartbeat. Continuous 30-second GPS gives 1.08–2.16 MB/day or 32.4–64.8 MB/month per bike. A 4-hour riding day at 30-second GPS and 5-minute parked GPS gives 0.54–1.08 MB/day or 16.2–32.4 MB/month if the firmware supports that profile. The [1NCE worked example](https://www.1nce.com/en-eu/resources/iot-knowledge-base/what-is-gps-sim-card) gives about 43 MB/month for continuous 30-second GPS alone at 500 bytes/report. Bulk firmware updates and abnormal reconnect traffic are outside the model.
- Commit and push. Documentation-only evidence recorded on GitHub main.
- Merge. Direct documentation update.
- Deployment and configuration. Proposed opening allowance is 100 MB/month per active SIM, or that capacity pooled across the fleet where offered. [Vodacom GDSP](https://www.vodacombusiness.co.za/business/solutions/internet-of-things/global-data-service-platform) offers private APN options and per-SIM usage reporting. Provider quote, billing increments, top-up terms and intended broker routing require confirmation. The estimate did not change device, broker, SIM or APN settings.
- Live production verification. The prior MV0006 factory heartbeat established broker connectivity. Actual parked/riding intervals, metered South African SIM data and final allowance remain unverified. Collect a representative week of billed upload and download usage on the intended APN, confirm OTA footprint with Fitcoo, and keep the existing secure transport, live GPS/dashboard, physical operations and staff acceptance gates open.

## 2026-12-18 — Fitcoo bench access preparation

- Implementation. Proposed dedicated tester identity reads the shared bench report topic and publishes only to ME001 and MV0006. Existing supplier devices can receive both bench topics and publish reports. Observer stays read-only. Since the devices share credentials, this does not isolate one test bike from the other. The shared report topic must remain restricted to factory data.
- Testing. Ran deploy/test-factory-acl.js against a disposable loopback container using the pinned Mosquitto 2.0.23 image and legacy listener config. Verified both command topics and report delivery, wildcard delivery filtering, wrong-password rejection, blocked observer and device commands, and denied out-of-scope tester publishes. No commands sent to hardware.
- Commit and push. Prepared on codex/fitcoo-factory-tests from b33db58. Check remote branch history for publication.
- Merge. Pending.
- Deployment and configuration. Pending Ubuntu console login to restore workstation-only SSH. Do not enable credentials on other brokers. The 1883 listener is plaintext and suitable only for controlled bench testing. Remove tester access after testing.
- Live production verification. Hostinger showed the legacy broker running and authenticated ME001 and ZEVS_FITCOO connections on 18 December. MV0006 was verified previously. Assumed ME001 is the new vehicle and ZEVS_FITCOO is a tool. Confirm actual vehicle subscriptions with Fitcoo. No live two-way verification yet. Supplier functional testing, secure transport, physical SIM/APN, GPS and dashboard integration, staff and rider UAT, training and operating approval remain open.

## 2026-12-18 — Factory broker enabled, hardware acceptance pending

- Implementation. Commit 9a22b14 adds exact ME001 and MV0006 command topics, a separate tester role and a local permissions test. This entry supersedes the preparation status above.
- Testing. The isolated Mosquitto test passed for both vehicle topics, report delivery and role boundaries. No physical actuation was attempted.
- Commit and push. Verified 9a22b14 on origin/codex/fitcoo-factory-tests. Evidence accompanies promotion from main base b33db58. No passwords in Git.
- Merge. Direct fast-forward promotion, no separate merge commit. Verify branch heads after push.
- Deployment and configuration. Added only the approved workstation IPv4 address to the dedicated VPS SSH firewall, preserving office access. Existing key and pinned host verification succeeded in new SSH sessions. Logged out of the recovery console. Backed up legacy ACL and password hashes, installed a separate bench tester login, and reloaded the 1883 broker without restarting it. No change to TLS broker or shared VPS. Private handoff saved locally, delivery pending. Plaintext and shared device access remain bench-only risks. Revoke tester credentials and remove test grants when testing ends. Review Wi-Fi rule if address changes. Mosquitto reported future ACL ownership/mode compatibility and message_size_limit deprecation warnings.
- Live production verification. On the dedicated bench broker the tester received a 63-character ME001 report using MQTT 3.1.1. A software device client received a non-retained tester publish on a temporary probe topic. Removed that grant, verified the exact final ACL and confirmed an unrelated publish was rejected with MQTT 5 reason 135. This verifies broker paths only. No hardware topic was exercised live. Fitcoo must confirm commands and replies, physical functions and current MV0006 connectivity. Encrypted field transport, SIM/APN, GPS, dashboard integration, training, rider and staff UAT and operating approval remain outstanding.

## 2026-12-18 — Capacity for 40 Fitcoo factory units

- Implementation. Commit 72ba539 isolates the legacy 1883 configuration and increases max_connections from 10 to 100. Each unit needs a distinct MQTT client ID. Device and tester credentials, endpoint and command grants are unchanged.
- Testing. Compose validation and Git whitespace checks passed. On the pinned disposable Mosquitto 2.0.23 container the role isolation test passed and deploy/test-factory-capacity.js connected 40 MQTT 3.1.1 simulations plus tester and observer. Both subscribers received all 40 distinct reports.
- Commit and push. Implementation and evidence prepared on codex/fitcoo-40 for atomic publication with main from c98641b.
- Merge. Direct fast-forward promotion with no merge commit. Verify remote heads after publication.
- Deployment and configuration. Backed up Compose and recreated only the dedicated legacy broker. Verified the effective config and Compose file hashes, unchanged normalized ACL, and unless-stopped restart policy. The restart interrupted sessions. No TLS, dashboard or shared VPS change.
- Live verification. The running factory listener accepted 40 software device sessions plus tester and observer concurrently over loopback and returned all 42 MQTT PINGRESP packets. The public listener rejected anonymous login (CONNACK 5). ME001 and an MQTTX client reconnected using the device identity. The tester received a fresh ME001 report on bike after restart.
- Gates. Only ME001 and MV0006 have command topics. Obtain the exact 40 IDs before adding further grants. Use the separate tester login on the test computer. No physical commands sent. Real simultaneous connections and per-unit functional acceptance remain pending. Plaintext 1883 and shared credentials are bench-only. Verify the secure field transport and firmware or private APN migration path before locking device provisioning. Preserve prior tester revocation, firewall review, Mosquitto upgrade warnings, SIM/APN, GPS, dashboard, training, staff/rider UAT and operating approval gates.

## 2026-12-18 — Automatic discovery with owner-approved batches

- Implementation. 07e933b introduces a read-only observer and an operator review tool. Valid report 27 messages on bike contribute the claimed vehicle ID, first and latest observation times and count. New IDs remain pending until Brett approves the exact batch and an operator applies and verifies the proposed grants. No automated approval, alerts or dashboard changes. Existing sample grants count toward the 40 limit pending reconciliation.
- Testing. Node and Python offline tests passed for 40 simulated IDs, duplicate observations, malformed and unsafe messages, unchanged grants, exact batches, unknown IDs and cap enforcement. Docker Compose config and Git diff checks passed.
- Commit and push. Source and evidence prepared together on codex/fitcoo-discovery for atomic publication with main from 2904dec.
- Merge. Direct fast-forward promotion without a separate merge commit. Verify heads after push.
- Deployment and configuration. Started fitcoo-discovery-observer-1 on the dedicated VPS using the installed fleet image and a read-only observer identity. Restricted state directory persists outside the container. Broker ACL unchanged. No credentials in Git.
- Live verification. ME001 was recorded at 10:21:50 UTC on 18 December and listed as enabled. No pending IDs at 10:22:30 UTC. Previewing ME001 produced the same ACL as the live file. MV0006 remains enabled from prior testing. No new grants or physical commands. New live candidate and approved batch activation remain unverified.
- Gates. Shared plaintext credentials cannot establish hardware identity. Confirm each batch with Brett and reconcile test units before counting the final 40. All-unit connection and functional tests, field transport and APN, GPS validation, dashboard integration, training, UAT, operating approval, access cleanup and earlier maintenance warnings remain open.

## 2026-12-18 — Approved 40-unit command roster deployed

- Implementation. Brett approved the supplied ranges MS001–MS020 and ME001–ME020 directly. Commit ec24652 replaces sample MV0006 with the final roster, retains ME001 and lists all 40 command topics explicitly. This supersedes the earlier two-topic scope. No observed-ID requirement for this explicitly preapproved roster. Future unknown IDs remain pending review. The shared device identity can receive any listed topic, so devices must subscribe to their own number.
- Testing. The disposable pinned broker passed 40 simultaneous MQTT 3.1.1 simulated device command deliveries on matching subscriptions and 40 reports to each of tester and observer. ACL tests rejected device/observer command writes, tester writes to bike, sample MV0006, boundary and unrelated topics. Discovery and Python review tests passed.
- Commit and push. ec24652 plus this evidence prepared for atomic publication to codex/fitcoo-approved-roster and main from f7d8ae6.
- Merge. Direct fast-forward promotion without a separate merge commit. Verify remote heads after push.
- Deployment and configuration. Backed up the prior ACL and reloaded the dedicated RideLink 1883 broker with SIGHUP. No restart, credential, endpoint, TLS listener or firmware changes. Inside-container ACL matched the tested file (SHA256 017faa565bc0ea641085aeee03c0b248e60765297ec73c7c62b6217c7c241c27).
- Live production verification. Review showed exactly 40 grants. An unrelated tester publish received MQTT 5 denial 135. ME001 heartbeat recorded at 10:32:15 UTC after reload, and the tester received ME001 report 19. No physical commands sent. Other 39 devices and all hardware command replies remain unverified.
- Gates. Factory must confirm functional results per unit. Plaintext shared credentials are bench-only. Secure field connectivity, APN, GPS accuracy, fleet integration, operating approval, training, UAT, tester revocation and previously recorded maintenance warnings remain open.

## 2026-12-18 — Factory software receive diagnosis

- Implementation. Diagnostic evidence only. The supplied Fitrider IoT MQTT Box screenshot used the device role. The app needs the separate factory tester login and a unique client ID. Clear the prefilled server settings command (101, supplier protocol page 26) before connecting with write access. No commands published.
- Testing and live verification. Two concurrent MQTT 3.1.1 clients subscribed to bike via loopback on the live factory broker. Both authenticated. Tester received ME001 report 27 at 12:45:16 SAST and report 19 at 12:45:34 SAST. The device-role subscriber received neither and timed out at 85 seconds. The private handoff matches the tester login. Supplier desktop receipt and command replies still require confirmation.
- Commit and push. Documentation on codex/fitcoo-receipt-check for atomic promotion to main.
- Merge. Fast-forward only, no separate merge commit.
- Deployment and configuration. No change. Preserve approved roster, field transport, credential cleanup, physical acceptance, provider, data, training, UAT and operating approval gates.

## 2026-12-18 — Shared login enabled for supervised factory testing

- Implementation. bc339d7 temporarily permits fitcoo-1883 to read and write bike and the 40 exact topics MS001–MS020 and ME001–ME020. This supersedes the separate-login requirement during the window. Static defaults stay restricted. No change to passwords, endpoints, separate tester, observer or TLS service.
- Testing. Local pinned Mosquitto tests passed with shared and normal ACLs, including 40 simultaneous simulated device routes, both report subscribers, disallowed topics and observer restrictions. Review tests, Bash syntax, systemd unit verification and Git checks passed.
- Commit and push. Source and evidence on codex/fitcoo-temporary-shared-testing for atomic promotion with main from e258627.
- Merge. Direct fast-forward, no separate merge commit.
- Deployment and configuration. Backed up the prior restricted ACL. Invoked restoration successfully against the existing baseline before enabling. Reloaded without restart, verified the mounted ACL hash and 41 exact readwrite entries. Mid-February interpreted as through 15 February 2027 China time. Persistent fitcoo-restore.timer active for 15 February 16:00 UTC (18:00 SAST). Verify actual restoration then or close earlier on confirmed completion. Separate tester revocation remains outstanding.
- Live verification. Original login received real ME001 report 27 by 11:00:53 UTC and an unrelated MQTT 5 publish was denied with reason 135. No physical commands sent. Alan must confirm desktop receipt, replies and all hardware results. Never publish the prefilled 101 server-change payload.
- Gates. Any shared password holder can read reports and command these bikes over plaintext during the exception. Supervised factory testing only. Secure transport and credential review before field use, APN, GPS, dashboard, training, approvals, UAT, access cleanup and maintenance warnings remain open.

## 2026-12-31 — Factory MQTT outage and recovery

- Implementation. Incident response only. The VPS journal records hypervisor-initiated shutdowns on 29 December at 21:57 UTC and 30 December at 00:06 UTC. Both host-network brokers exited cleanly at 21:57:28 UTC on 29 December and were still stopped on inspection despite unless-stopped. Provider reason and Docker restart failure remain unexplained.
- Testing. External IPv4 MQTT CONNECT received anonymous refusal code 5 on both ports after recovery. TLS hostname and trust checks passed on 8883.
- Commit and push. Evidence only on codex/fitcoo-recovery-20261231 for atomic publication with main from e35aa22.
- Merge. Direct fast-forward, no merge commit.
- Deployment and configuration. Started the existing legacy and standalone brokers on srv2205848 at 10:25:24 UTC. No credential, firewall, ACL or restart policy changes. February restoration timer still active.
- Live verification. Factory observer reconnected, fleet ingestion authenticated on 8883 and ME016 authenticated on 1883 at 12:25:34 SAST. No commands issued.
- Gates. Verify Alan's desktop, hardware replies and recovery on future boot. Investigate provider events and service monitoring. Existing supervised factory-only restriction, February rollback verification, tester cleanup, maintenance warnings, field security, APN, GPS, data, training, UAT and approvals remain open.
- Follow-up live evidence. The observer recorded a fresh ME016 report 27 at 12:26:48 SAST (1798712808165 ms, count increased from 5 to 6). Recovery record 9f892c0 verified on both remote branches.

## 2026-12-31 — MQTT restart protection and independent monitoring

- Investigation. QEMU guest shutdown and systemd hypervisor shutdown at 21:57 UTC on 29 December, then hypervisor shutdown at 00:06 UTC on 30 December. Both Mosquitto processes exited cleanly during the first shutdown. Docker 29.9.3 completed restore with neither broker serving. No matching hPanel Latest Actions entry, backup or broker-specific startup error found. The platform trigger and precise Docker restore decision are unresolved. The prolonged outage was possible because no independent process checked and restored these listeners.
- Implementation. 1a252db and 329a17e add restart always, systemd boot and 30-second checks, a five-minute recovery cooldown per broker and a public GitHub Actions check scheduled every five minutes with one retry. Only stopped or repeatedly unresponsive brokers are targeted. TLS verification or unexpected policy failures require operator review. See deploy/mqtt-pilot/watchdog/README.md for maintenance and rollback.
- Testing. Six tests passed on Windows and Ubuntu. systemd-analyze verify and both Compose validations passed. A disposable loopback Mosquitto on 21883 started from created and exited states, then recovered after SIGSTOP and repeated failed probes. No deliberate production interruption. Git diff checks passed.
- Commit and push. Verified source 329a17e on codex/mqtt-watchdog and main. Evidence follows in a documentation commit.
- Merge. Atomic fast-forward promotion from e989e9b. No separate merge commit.
- Deployment and configuration. Both live Compose files match source after newline normalization. Both Docker policies now always with original start timestamps intact. Guard enabled at 10:33:10 UTC. Installed script SHA256 4f2cbe9d9fefabaf7aca2165ecd02ca33d062caa112acca54b3fe9e2e5f1228e. February ACL rollback timer active. No access, firewall or credential changes.
- Live production verification. Repeated timer checks passed on 1883 and 8883. External main push run https://github.com/blendproperty/ebike/actions/runs/52948870062 passed both MQTT checks. Public workflow active. ME016 heartbeat count reached 12 at 10:34:36 UTC after deployment.
- Outstanding. Confirm first scheduled GitHub execution and failure notification delivery, real boot recovery at next planned restart and provider explanation. A powered-off host cannot recover itself. Anonymous refusal checks do not test credentials, device replies or data quality. Retain prior supervised-use restrictions, February rollback verification, tester revocation, field connectivity, APN, GPS, dashboard, maintenance, staff training, acceptance and approval gates.

## 2026-12-31 — n8n monitoring and email live, WhatsApp blocked

- Implementation. a1616ae adds a journal reporter, incident state logic and tests. A separate n8n server processes status reports and checks for silence every minute. Alert on broker failure or stale watchdog, missing heartbeat after 105 seconds at next check, five-minute escalation then half-hourly reminders, recovery, attempt and Monday 08:00 SAST summary emails. No WhatsApp dispatch yet.
- Testing. Python journal fixtures passed locally and on the VPS, systemd validation passed, Node simulations covered duplicate suppression, silence, escalation, recovery and Monday summary. No deliberate live outage. SMTP-only test EB-1244 confirmed in Outlook at 12:45:13 SAST. Manual test 23872 through the published workflow's email node received SMTP 250 for EB-1249. Mailbox confirmation of that second message pending at review.
- Commit and push. Source and evidence prepared on codex/ebike-n8n-alerts from 390bcd6 for atomic publication with main.
- Merge. Fast-forward promotion without a separate merge commit.
- Deployment and configuration. ebike-notify.timer enabled on the dedicated host with a private URL outside Git. Reporter hash 11acca37f5a2e418faaaaafbb5c5a165a90f79d3bdf7fd77578c42e141aa41f1. n8n production workflow published, two triggers active, matching incident logic. Normal successful execution data retention disabled after checks. Existing broker recovery independent.
- Live verification. Healthy webhook execution 23878, independent scheduled execution 23879 and repeated VPS acknowledgements. These check local guard results and reporting continuity. Public GitHub scheduled run remains unconfirmed. No genuine outage, live Monday report or full boot drill verified.
- Blockers. Blend WhatChimp reply window closed and no matching utility template. Admin login, approved template, ongoing credential integration and handset delivery remain pending. Preserve earlier provider investigation, supervised factory limits, February ACL rollback, secure transport, tester cleanup, hardware, APN, GPS, data, maintenance, training, UAT and approval gates.
- Follow-up verification. Outlook matched the exact SMTP Internet Message-ID of EB-1249 at 12:51:45 SAST, confirming both test emails reached the mailbox. Source and evidence at 139c6ac verified on both remote heads. WhatsApp still blocked.
