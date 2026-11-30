'use client';

import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
const FleetMap = dynamic(() => import('./fleet-map'), {
  ssr: false,
  loading: () => <div className="map-loading" role="status">Loading precinct map…</div>,
});

const metrics = [
  ['Bikes', null],
  ['Available', 'Available'],
  ['On ride', 'On ride'],
  ['Needs charging', 'Needs charging'],
];

function bikeTone(status) {
  if (status === 'Available') return 'available';
  if (status === 'On ride') return 'on-ride';
  if (status === 'Needs charging') return 'charging';
  return 'neutral';
}

export default function Dashboard() {
  const [fleet, setFleet] = useState(null);
  const [offline, setOffline] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    async function refresh() {
      try {
        const response = await fetch('/api/fleet', { cache: 'no-store', signal: controller.signal });
        if (!response.ok) throw Error('Fleet request failed');
        setFleet(await response.json());
        setOffline(false);
      } catch {
        if (!controller.signal.aborted) setOffline(true);
      }
    }
    refresh();
    const interval = setInterval(refresh, 5000);
    return () => { controller.abort(); clearInterval(interval); };
  }, []);

  const bikes = fleet?.bikes ?? [];
  return (
    <div className="fleet-shell">
      <header className="fleet-bar">
        <a className="fleet-brand" href="/" aria-label="eBike Fleet home"><span aria-hidden="true" />eBike Fleet</a>
        <nav aria-label="Fleet navigation">
          <a href="#map">Map</a><a href="#bikes">Bikes</a>
          <a href="/settings">Settings</a>
          {process.env.NEXT_PUBLIC_STAFF_ACCESS === '1' && <a href="/auth/logout">Sign out</a>}
        </nav>
      </header>
      <main className="fleet-main">
        <div className="fleet-title">
          <div><h1>Fleet Operations</h1><p>Midpoint precinct · Midrand</p></div>
          <span role="status" className={'fleet-feed' + (offline || fleet?.connected === false ? ' offline' : '')}>
            {offline ? 'Fleet data unavailable' : !fleet ? 'Connecting…' : fleet.connected ? 'Simulator online' : 'Simulator offline'}
          </span>
        </div>
        <FleetMap />
        <section className="fleet-inventory" id="bikes">
          <div className="fleet-inventory-head"><div><h2>Fleet inventory</h2><p>Simulated bike locations and battery readings</p></div></div>
          <dl className="fleet-metrics">
            {metrics.map(([label, status]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{fleet ? (status ? bikes.filter(bike => bike.status === status).length : bikes.length) : '—'}</dd>
              </div>
            ))}
          </dl>
          {bikes.length > 0 ? (
            <table className="fleet-table">
              <thead><tr><th scope="col">Bike</th><th scope="col">Status</th><th scope="col">Battery</th><th scope="col">Last reported location</th></tr></thead>
              <tbody>
                {bikes.map(bike => (
                  <tr key={bike.id}>
                    <th scope="row"><strong>{bike.name}</strong><span>{bike.id}</span></th>
                    <td><span className={'fleet-bike-status ' + bikeTone(bike.status)}>{bike.status}</span></td>
                    <td className="fleet-charge">{bike.battery == null ? '—' : bike.battery + '%'}</td>
                    <td>{bike.location || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : <p className="fleet-empty">{fleet ? 'No bike records yet.' : offline ? 'Bike records could not be loaded.' : 'Loading bikes…'}</p>}
        </section>
      </main>
    </div>
  );
}
