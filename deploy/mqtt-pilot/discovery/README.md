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
