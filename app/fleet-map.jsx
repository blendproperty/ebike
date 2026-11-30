'use client';

import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { useEffect, useRef, useState } from 'react';

const site = [-25.9997972, 28.1225297];
const google = 'https://www.google.com/maps/@-25.9997108,28.123131,1648m/data=!3m1!1e3';
const precinctStyle = { color: '#047857', fillColor: '#10b981', weight: 3, fillOpacity: 0.18, interactive: false };
const hubStyle = { color: '#9a4108', fillColor: '#f69d3b', weight: 3, fillOpacity: 0.62 };
const routeStyle = { color: '#2159a2', weight: 4, interactive: false };

function hubLocation(hub) {
  return hub.boundary.length === 1 ? L.latLng(hub.boundary[0]) : L.latLngBounds(hub.boundary).getCenter();
}

function formatDistance(metres) {
  return metres < 1000 ? Math.round(metres) + ' m' : (metres / 1000).toFixed(2) + ' km';
}

export default function FleetMap() {
  const element = useRef(null);
  const map = useRef(null);
  const features = useRef(null);
  const drawing = useRef(false);
  const [geometry, setGeometry] = useState(null);
  const [draft, setDraft] = useState(null);
  const [route, setRoute] = useState({ fromId: '', toId: '', bends: [] });
  const [measuring, setMeasuring] = useState(false);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState('');
  const [tileError, setTileError] = useState(false);
  const boundary = geometry?.boundary;
  const hubs = geometry?.hubs;
  const editingHub = draft?.kind === 'hub';
  const placingPin = editingHub && draft.shape === 'pin';
  const from = hubs?.find(hub => hub.id === route.fromId) ?? hubs?.[0];
  const to = hubs?.find(hub => hub.id === route.toId && hub.id !== from?.id) ??
    hubs?.find(hub => hub.id !== from?.id);
  const origin = from && hubLocation(from);
  const destination = to && hubLocation(to);
  const routePoints = origin && destination ? [origin, ...route.bends, destination] : [];
  const directDistance = origin && destination ? origin.distanceTo(destination) : 0;
  const tracedDistance = routePoints.reduce((total, point, index) =>
    index === 0 ? total : total + L.latLng(routePoints[index - 1]).distanceTo(point), 0);

  function addBend(point) {
    setRoute(current => current.bends.length >= 64 ? current : {
      ...current, bends: [...current.bends, [point.lat, point.lng]],
    });
  }

  function addCorner(point) {
    setDraft(current => {
      if (!current) return current;
      const location = [point.lat, point.lng];
      if (current.shape === 'pin') return { ...current, points: [location] };
      if (current.points.length >= 64) return current;
      return { ...current, points: [...current.points, location] };
    });
  }

  useEffect(() => {
    const view = L.map(element.current, { scrollWheelZoom: false, attributionControl: false }).setView(site, 16);
    L.control.attribution({ prefix: false }).addTo(view);
    L.control.scale({ imperial: false }).addTo(view);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      keepBuffer: 1,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>',
    }).on('tileerror', () => setTileError(true)).on('tileload', () => setTileError(false)).addTo(view);
    L.circleMarker(site, { radius: 6, color: '#fff', weight: 2, fillColor: '#193f30', fillOpacity: 1 })
      .addTo(view).bindPopup('162 Tonetti Street, Midrand');
    features.current = L.layerGroup().addTo(view);
    view.on('click', event => {
      if (drawing.current === 'route') addBend(event.latlng);
      else if (drawing.current === 'geometry') addCorner(event.latlng);
    });
    map.current = view;
    const observer = new ResizeObserver(() => view.invalidateSize({ pan: false }));
    observer.observe(element.current);
    const controller = new AbortController();
    fetch('/api/precinct', { signal: controller.signal })
      .then(response => {
        if (!response.ok) throw Error('The saved map could not be loaded.');
        return response.json();
      })
      .then(data => {
        if (controller.signal.aborted) return;
        setGeometry(data);
        if (data.boundary) view.fitBounds(data.boundary, { padding: [28, 28], maxZoom: 17 });
      })
      .catch(error => { if (!controller.signal.aborted) setStatus(error.message); });
    return () => { controller.abort(); observer.disconnect(); view.remove(); };
  }, []);

  useEffect(() => {
    const layer = features.current;
    layer.clearLayers();
    if (boundary && draft?.kind !== 'precinct') L.polygon(boundary, precinctStyle).addTo(layer);
    for (const hub of hubs ?? []) {
      if (hub.id === draft?.id) continue;
      const label = document.createElement('span');
      label.textContent = hub.name;
      const single = hub.boundary.length === 1;
      const feature = single
        ? L.circleMarker(hub.boundary[0], { ...hubStyle, radius: 8, color: '#fff', fillOpacity: 1 })
        : L.polygon(hub.boundary, hubStyle);
      feature.addTo(layer)
        .bindTooltip(label, { permanent: true, direction: single ? 'top' : 'center', offset: single ? [0, -8] : [0, 0], className: 'hub-map-label', opacity: 1 });
    }
    if (!draft && from && to) {
      const start = hubLocation(from);
      const end = hubLocation(to);
      L.polyline([start, end], { ...routeStyle, dashArray: '6 7' }).addTo(layer);
      if (route.bends.length) {
        L.polyline([start, ...route.bends, end], routeStyle).addTo(layer);
        route.bends.forEach(point => L.circleMarker(point, {
          ...routeStyle, radius: 4, weight: 2, fillColor: '#fff', fillOpacity: 1,
        }).addTo(layer));
      }
    }
    if (!draft) return;
    const points = draft.points;
    const style = draft.kind === 'hub' ? { ...hubStyle, interactive: false, dashArray: '6 4' } : precinctStyle;
    if (points.length > 2) L.polygon(points, style).addTo(layer);
    else if (points.length > 1) L.polyline(points, style).addTo(layer);
    points.forEach(point => L.circleMarker(point, { ...style, radius: 5, fillOpacity: 1, dashArray: undefined }).addTo(layer));
  }, [boundary, draft, from, hubs, route.bends, to]);

  function start(kind, hub) {
    setStatus('');
    const shape = kind === 'hub' && (!hub || hub.boundary.length === 1) ? 'pin' : 'outline';
    setDraft({ kind, shape, id: hub?.id, name: hub?.name ?? '', points: hub?.boundary ?? [] });
    drawing.current = 'geometry';
    if (hub) focusHub(hub);
    else if (kind === "hub") element.current.scrollIntoView({ block: "nearest" });
  }

  function focusHub(hub) {
    if (hub.boundary.length === 1) map.current.setView(hub.boundary[0], 19);
    else map.current.fitBounds(hub.boundary, { padding: [46, 46], maxZoom: 19 });
    element.current.scrollIntoView({ block: 'nearest' });
  }

  function fitRoute() {
    map.current.fitBounds(routePoints, { padding: [40, 40], maxZoom: 19 });
    element.current.scrollIntoView({ block: 'nearest' });
  }

  function toggleMeasurement() {
    drawing.current = measuring ? false : 'route';
    setMeasuring(!measuring);
    if (!measuring) fitRoute();
  }

  function cancel() {
    drawing.current = false;
    setDraft(null);
    setStatus('');
  }

  async function save(payload, message) {
    setSaving(true);
    drawing.current = false;
    try {
      const response = await fetch('/api/precinct', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw Error(data.error || 'Could not save the map change.');
      setGeometry(data);
      if (payload.hub || payload.removeHub) setRoute(current => ({ ...current, bends: [] }));
      cancel();
      setStatus(message);
    } catch (error) {
      drawing.current = draft ? 'geometry' : false;
      setStatus(error.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="map-workbench" id="map" aria-label="Precinct and lock-up hubs">
      <div className="map-board">
        <div className="map-heading">
          <div><h2>Precinct map</h2><p className="subtitle">162 Tonetti Street, Midrand</p></div>
          <div className="actions map-links">
            <a href={google} target="_blank" rel="noreferrer">Satellite view ↗</a>
            <button className="fleet-button" type="button" disabled={!geometry || !!draft || saving || measuring}
              onClick={() => start('precinct')}>{boundary ? 'Redraw precinct' : 'Draw precinct'}</button>
          </div>
        </div>
        <div ref={element} className={'precinct-map' + (draft || measuring ? ' is-drawing' : '')} role="region" aria-label="Tonetti Street precinct map" />
        {tileError && <p className="precinct-note">Map tiles are temporarily unavailable.</p>}
        <div className="map-key">
          <span><i /> Precinct boundary</span><span className="map-key-hub"><i /> Lock-up hub</span>
          {!!routePoints.length && !draft && <span className="map-key-route"><i /> Straight line</span>}
          {!!route.bends.length && !draft && <span className="map-key-route is-traced"><i /> Traced route</span>}
        </div>
        {draft && (
          <div className="map-editor">
            {editingHub && (
              <div className="hub-editor-fields">
                <label>Hub name<input autoComplete="off" maxLength={60} value={draft.name} disabled={saving}
                  onChange={event => setDraft({ ...draft, name: event.target.value })} /></label>
                <div className="hub-shape" role="group" aria-label="Hub shape">
                  {['pin', 'outline'].map(shape => (
                    <button className="fleet-button" type="button" key={shape} disabled={saving} aria-pressed={draft.shape === shape}
                      onClick={() => { if (shape !== draft.shape) setDraft({ ...draft, shape, points: [] }); }}>
                      {shape === 'pin' ? 'Pin' : 'Outline'}
                    </button>
                  ))}
                </div>
              </div>
            )}
            <p className="precinct-note">{placingPin
              ? draft.points.length ? 'Pin placed. Tap another spot to move it, or save the hub.' : 'Tap the map once to place the hub pin.'
              : <>Tap each corner of the {editingHub ? 'lock-up area' : 'precinct'}. Use at least three corners. {draft.points.length} / 64</>}</p>
            <div className="actions">
              <button className="fleet-button" type="button" onClick={() => addCorner(map.current.getCenter())} disabled={saving || draft.points.length >= 64}>{placingPin ? "Pin map centre" : "Add map centre"}</button>
              <button className="fleet-button" type="button" onClick={() => setDraft({ ...draft, points: draft.points.slice(0, -1) })} disabled={saving || !draft.points.length}>Undo</button>
              <button className="fleet-button" type="button" onClick={() => setDraft({ ...draft, points: [] })} disabled={saving || !draft.points.length}>Clear points</button>
              <button className="fleet-button" type="button" onClick={cancel} disabled={saving}>Cancel</button>
              <button className="settings-link" type="button" disabled={saving || draft.points.length < (placingPin ? 1 : 3) || (editingHub && !draft.name.trim())}
                onClick={() => editingHub
                  ? save({ hub: { id: draft.id, name: draft.name, boundary: draft.points } }, 'Lock-up hub saved.')
                  : save({ boundary: draft.points }, 'Precinct boundary saved.')}>{saving ? 'Saving…' : editingHub ? 'Save hub' : 'Save boundary'}</button>
            </div>
          </div>
        )}
        {from && to && (
          <section className="route-panel" aria-labelledby="route-title">
            <div className="route-heading">
              <h2 id="route-title">Hub distances</h2>
              <button className="fleet-button" type="button" disabled={!!draft || saving} onClick={fitRoute}>Fit both hubs</button>
            </div>
            <div className="route-hubs">
              <label>From
                <select value={from.id} disabled={!!draft || measuring} onChange={event => setRoute({ fromId: event.target.value, toId: to.id, bends: [] })}>
                  {hubs.filter(hub => hub.id !== to.id).map(hub => <option key={hub.id} value={hub.id}>{hub.name}</option>)}
                </select>
              </label>
              <label>To
                <select value={to.id} disabled={!!draft || measuring} onChange={event => setRoute({ fromId: from.id, toId: event.target.value, bends: [] })}>
                  {hubs.filter(hub => hub.id !== from.id).map(hub => <option key={hub.id} value={hub.id}>{hub.name}</option>)}
                </select>
              </label>
            </div>
            <dl className="route-distances" aria-live="polite">
              <div><dt>Straight line</dt><dd>{formatDistance(directDistance)}</dd></div>
              <div><dt>Traced route</dt><dd>{route.bends.length ? formatDistance(tracedDistance) : 'Add bends to measure'}</dd></div>
            </dl>
            <p className="precinct-note">{measuring
              ? 'Tap the bends in travel order, starting from the From hub. Follow the paths riders can use.'
              : 'Trace the path on the map to measure a ride between the selected hubs.'}</p>
            <div className="actions">
              <button className="fleet-button" type="button" disabled={!!draft || saving} onClick={() => setRoute({ fromId: to.id, toId: from.id, bends: [...route.bends].reverse() })}>Reverse</button>
              <button className="fleet-button" type="button" disabled={!!draft || saving} onClick={toggleMeasurement}>{measuring ? 'Finish tracing' : route.bends.length ? 'Continue tracing' : 'Trace route'}</button>
              {measuring && <button className="fleet-button" type="button" disabled={route.bends.length >= 64} onClick={() => addBend(map.current.getCenter())}>Add map centre</button>}
              {measuring && <button className="fleet-button" type="button" disabled={!route.bends.length} onClick={() => setRoute({ ...route, bends: route.bends.slice(0, -1) })}>Undo bend</button>}
              {!!route.bends.length && <button className="fleet-button" type="button" disabled={!!draft || saving} onClick={() => setRoute({ ...route, bends: [] })}>Clear route</button>}
            </div>
          </section>
        )}
        {status && <p className="precinct-note" role="status">{status}</p>}
      </div>
      <aside className="hub-panel" aria-label="Lock-up hubs">
        <div className="hub-heading"><h2>Lock-up hubs</h2><span>{hubs?.length ?? '–'}</span></div>
        <p className="subtitle">Areas where riders collect and lock bikes.</p>
        <button className="settings-link" type="button" disabled={!geometry || !!draft || saving || measuring} onClick={() => start('hub')}>Add hub</button>
        {hubs?.length === 0 && <p className="hub-empty">No lock-up hubs have been marked.</p>}
        <ul>
          {hubs?.map(hub => (
            <li key={hub.id}>
              <button className="hub-name" type="button" onClick={() => focusHub(hub)}>{hub.name}</button>
              <div className="actions">
                <button className="hub-action" type="button" disabled={!!draft || saving || measuring} onClick={() => start('hub', hub)}>Edit</button>
                <button className="hub-action" type="button" disabled={!!draft || saving || measuring}
                  onClick={() => { if (window.confirm('Remove ' + hub.name + ' from the precinct map?')) save({ removeHub: hub.id }, 'Lock-up hub removed.'); }}>Remove</button>
              </div>
            </li>
          ))}
        </ul>
      </aside>
    </section>
  );
}
