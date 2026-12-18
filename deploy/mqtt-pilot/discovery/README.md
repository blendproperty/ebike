# Factory heartbeat review

The observer reads only bike on the dedicated bench broker. Report 27 must pass
the Fitcoo battery and power checks. Vehicle IDs are case sensitive and limited
to 1?48 ASCII letters, digits, hyphens and underscores, starting with a letter
or digit. Numeric JSON IDs, unsupported formats and other reports are ignored.
A heartbeat is a claim under shared credentials. It does not authenticate
hardware or prove that the device accepted commands.

On the dedicated VPS place collect.js, compose.yaml, review.py and the repository's
root fitcoo.js in /opt/fitcoo-discovery. Set FLEET_IMAGE in the private .env to
the locally installed fleet image ID with Node 24 and mqtt 5.16.1. Mount only
the observer password in the configured file (owner 1000, mode 0600) and provide
the configured state directory (owner 1000, mode 0700). Start with docker compose
up -d. The collector uses an atomic JSON snapshot and restarts automatically.
Review and archive after the factory exercise. Investigate the 400-candidate
safety limit if reached. Counts are observations, not a message audit.

Run python3 review.py in the deployment directory to list all observed and
pending IDs. Show the pending list to Brett and obtain explicit approval for
the exact batch. Do not infer approval from connection order, client ID or count.
Only after approval, run python3 review.py ID1 ID2 with the exact approved IDs
to generate a proposed ACL on stdout. Review the diff against the live ACL.
The tool never installs it. Existing grants count toward 40, including any
sample units. Reconcile samples separately with Brett before replacing grants.
Back up the live ACL, preserve its bind-mounted inode when applying a reviewed
change, reload only the legacy broker with SIGHUP and verify grants, denial of
unrelated topics and actual factory replies. Restore backup and reload on failure.

From the repository root run node deploy/mqtt-pilot/discovery/test.js and
python3 -B deploy/mqtt-pilot/discovery/test_review.py for offline checks.

## Temporary shared factory login

The approved exception runs through 15 February 2027 in China. The normal ACL
in legacy/acl remains the deployment default. The temporary overlay grants
fitcoo-1883 read and write on bike and the exact 40 vehicle topics. Any holder
of that password can issue commands or read all reports during the window.
Do not use this for field operations. Keep units secured for supervised testing.

On the dedicated VPS the review module and window.sh live in /opt/fitcoo-discovery.
The enabled persistent fitcoo-restore.timer calls fitcoo-restore.service at
2027-02-15 16:00 UTC to restore the backed-up restricted ACL and reload the broker.
For early closure start the service manually, verify receipt restrictions and
disable the timer after successful restoration to avoid overwriting later changes.
The separate tester account and its eventual revocation are independent.
Check the timer, ACL and live receipt after any redeploy. The roster stays fixed.
For offline tests, generate the temporary ACL with review.shared_bench_acl()
and run the two factory tests with SHARED_BENCH=1 on the disposable listener.
Repeat with the normal ACL and SHARED_BENCH=0.
