# Fleet Operations demo

Use [/demo/](https://fleet.srv2205848.hstgr.cloud/demo/) with your existing
Fleet Operations staff sign-in. Each account gets its own sample fleet, riders,
trips and ledger. The role selector changes the permissions being previewed
inside that workspace. It cannot provision or change a real staff login.

The service uses a separate state directory and a Unix socket. It has no
network interface. Wallet entries and refunds are simulated locally. The
workspace does not use STOR24, Netcash, RideLink rider accounts, a message
provider, or the fleet command and telemetry service. The browser uses
OpenStreetMap tiles for the map.

## Test and deploy

Run `node --test deploy/dedicated/operations-demo/model.test.cjs` from the
repository root. Validate the dedicated and staff access Compose files before
promotion. The demo sidecar Compose file is in this directory and uses
`/var/lib/ebike-dedicated/operations-demo` for state. Create that directory with
UID/GID 1000 and mode 0700 before starting the service. The staff edge includes
`nginx-location.conf` and forwards the identity returned by Authelia through
the existing staff gate. No standalone port is published.

For an edge-only update, mount the reviewed staff Nginx configuration and demo
location over the deployed staff edge. Keep its deployed UI image and welcome
assets. Check Nginx syntax and confirm the existing fleet access gate before
recreating the edge. To roll back the route, restore the preceding edge
configuration and stop the demo sidecar. Retain the isolated state for review.
