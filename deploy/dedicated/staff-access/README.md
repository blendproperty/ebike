# Fleet staff access

The dedicated fleet edge can use the staff-access Compose override to replace the browser password prompt with a landing page and Authelia. A named account in the `fleet-staff` group must complete two-factor authentication to access the dashboard, Settings and staff APIs.

## Reset the current browser prompt password

On the dedicated VPS, the active Basic Auth configuration reads `/var/lib/ebike-dedicated/edge/staff.htpasswd`. Before rotating the legacy login, tell staff who use it and plan a private handoff. The on-call administrator can run the following from an interactive root shell. Supply the existing username when prompted. OpenSSL prompts for the new password and confirmation. The update preserves other entries and publishes the complete file atomically.

```bash
(
  set -eu
  file=/var/lib/ebike-dedicated/edge/staff.htpasswd
  read -r -p 'Existing dashboard username: ' staff_user
  [[ "$staff_user" =~ ^[A-Za-z0-9_.-]+$ ]]
  umask 077
  temp=$(mktemp "${file}.XXXXXX")
  trap 'rm -f -- "$temp"' EXIT
  hash=$(openssl passwd -6)
  test -n "$hash"
  NEW_HASH="$hash" awk -F: -v user="$staff_user" '
    $1 == user { print user ":" ENVIRON["NEW_HASH"]; found++; next }
    { print }
    END { if (found != 1) exit 1 }
  ' "$file" > "$temp"
  chown --reference="$file" "$temp"
  chmod --reference="$file" "$temp"
  mv -f -- "$temp" "$file"
)
```

Verify the new login and Settings from a fresh private browsing window. Nginx reads the password file on each Basic Auth request.

## Prepare a staff access rollout

1. Use the dedicated fleet checkout or release under `/opt/ebike-fleet`. Keep the Basic Auth file and current edge image available for rollback.
2. Create `/var/lib/ebike-dedicated/staff-auth` mode 0700, owned by UID/GID 1000. In that directory create `session-secret`, `storage-key` and `reset-secret` with independent values from `openssl rand -hex 48`, readable only by UID 1000. Preserve the storage key alongside protected backups of the database and the user file.
3. Create `users.yaml` with the approved named accounts. Add each authorized account to `fleet-staff` and use its verified staff email. Generate each password hash through Authelia's interactive `authelia crypto hash generate argon2` command. Set ownership to UID/GID 1000 and mode 0600. Do not commit this file.

   ```yaml
   users:
     named-user:
       displayname: "Staff member"
       email: "staff@example.com"
       password: "<Argon2id hash>"
       groups: ["fleet-staff"]
   ```

4. Configure an approved authenticated SMTP relay in `notifier.yaml` using [Authelia's SMTP configuration](https://www.authelia.com/configuration/notifications/smtp/). Store the SMTP password in `smtp-password` in the protected directory, owned by UID/GID 1000 with mode 0600. Leave the password field out of `notifier.yaml`. Verify delivery to the approved staff mailbox before cutover. A working notifier is required both for first-time 2FA enrollment and for password recovery.
5. Run `docker compose -f deploy/dedicated/compose.yaml -f deploy/dedicated/staff-access/compose.yaml config -q` and build the `edge` service with the same files. Validate Authelia with `docker compose` using those files and `run --rm --no-deps staff-auth authelia config validate -c /etc/authelia/base.yaml -c /config/notifier.yaml`.
6. Test staff sign-in, enrollment, password recovery, Settings and sign-out with a named account in staging. Schedule the switch once staff can enroll and a fallback is available. With both Compose files selected, start only `staff-auth`, then replace only `edge` using `up -d --no-deps --no-build edge`. Verify anonymous access protection and repeat the staff acceptance checks on the public HTTPS host. Keep ordinary deployment commands on the same two Compose files while the staff access gate is active.

To roll back, use only the original Compose file and run `docker compose -f deploy/dedicated/compose.yaml up -d --no-deps --no-build edge`. Confirm the original Basic Auth prompt before stopping the authentication sidecar. Do not remove the private staff account data or fleet state.

Staff can sign in and request a password reset with their registered email address. Select **Reset your password** from the landing page and follow the emailed link. A lost second factor requires an administrator to verify the staff member's identity before resetting 2FA. If the registered account is being revoked, disable it in the user database and invalidate its active sessions as part of the change.
