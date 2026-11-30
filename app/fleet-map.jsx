'use client';

import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { useEffect, useRef, useState } from 'react';

const site = [-25.9997972, 28.1225297];
const google = 'https://www.google.com/maps/@-25.9997108,28.123131,1648m/data=!3m1!1e3';

export default function FleetMap() {
  const element = useRef(null);
  const map = useRef(null);
  const outline = useRef(null);
  const drawing = useRef(false);
  const [boundary, setBoundary] = useState(null);
  const [draft, setDraft] = useState(null);
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState('');
  const [tileError, setTileError] = useState(false);

  function addCorner(point) {
    setDraft(points => points && points.length < 64 ? [...points, [point.lat, point.lng]] : points);
  }

  useEffect(() => {
    const view = L.map(element.current, { scrollWheelZoom: false, attributionControl: false }).setView(site, 16);
    L.control.attribution({ prefix: false }).addTo(view);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      keepBuffer: 1,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>',
    }).on('tileerror', () => setTileError(true)).on('tileload', () => setTileError(false)).addTo(view);
    L.circleMarker(site, { radius: 7, color: '#fff', weight: 2, fillColor: '#193f30', fillOpacity: 1 })
      .addTo(view).bindPopup('162 Tonetti Street, Midrand');
    outline.current = L.layerGroup().addTo(view);
    view.on('click', event => { if (drawing.current) addCorner(event.latlng); });
    map.current = view;
    const observer = new ResizeObserver(() => view.invalidateSize({ pan: false }));
    observer.observe(element.current);
    const controller = new AbortController();
    fetch('/api/precinct', { signal: controller.signal })
      .then(response => {
        if (!response.ok) throw Error('Could not load the saved boundary.');
        return response.json();
      })
      .then(data => {
        if (controller.signal.aborted) return;
        setBoundary(data.boundary);
        setLoaded(true);
        if (data.boundary) view.fitBounds(data.boundary, { padding: [24, 24], maxZoom: 17 });
      })
      .catch(error => { if (!controller.signal.aborted) setStatus(error.message); });
    return () => { controller.abort(); observer.disconnect(); view.remove(); };
  }, []);

  useEffect(() => {
    const layer = outline.current;
    const points = draft ?? boundary ?? [];
    layer.clearLayers();
    const style = { color: '#047857', fillColor: '#10b981', weight: 3, fillOpacity: 0.22, interactive: false };
    if (points.length > 2) L.polygon(points, style).addTo(layer);
    else if (points.length > 1) L.polyline(points, style).addTo(layer);
    if (draft) points.forEach(point => L.circleMarker(point, { ...style, radius: 5, fillOpacity: 1 }).addTo(layer));
  }, [boundary, draft]);

  function finishDrawing() {
    drawing.current = false;
    setDraft(null);
  }

  async function saveBoundary() {
    setSaving(true);
    drawing.current = false;
    try {
      const response = await fetch('/api/precinct', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ boundary: draft }),
      });
      const data = await response.json();
      if (!response.ok) throw Error(data.error || 'Could not save the boundary.');
      setBoundary(data.boundary);
      finishDrawing();
      setStatus('Precinct boundary saved.');
    } catch (error) {
      drawing.current = true;
      setStatus(error.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="card" id="map">
      <div className="card-head precinct-header">
        <div><h2>Fleet map</h2><p className="subtitle">162 Tonetti Street, Midrand</p></div>
        <a className="precinct-satellite" href={google} target="_blank" rel="noreferrer">Google satellite view</a>
      </div>
      <div ref={element} className="precinct-map" role="region" aria-label="Tonetti Street precinct map" />
      {tileError && <p className="precinct-note">Map tiles are temporarily unavailable.</p>}
      <div className="actions precinct-actions">
        {draft ? (
          <>
            <button type="button" onClick={() => addCorner(map.current.getCenter())} disabled={saving || draft.length >= 64}>Add map centre</button>
            <button type="button" onClick={() => setDraft(draft.slice(0, -1))} disabled={saving || !draft.length}>Undo</button>
            <button type="button" onClick={() => { finishDrawing(); setStatus(''); }} disabled={saving}>Cancel</button>
            <button type="button" className="settings-link" onClick={saveBoundary} disabled={saving || draft.length < 3}>{saving ? 'Saving…' : 'Save boundary'}</button>
          </>
        ) : (
          <button type="button" className="settings-link" disabled={!loaded} onClick={() => {
            setStatus('');
            setDraft([]);
            drawing.current = true;
          }}>{boundary ? 'Redraw precinct' : 'Draw precinct'}</button>
        )}
      </div>
      {draft && <p className="precinct-note">Tap or click each corner in order. Saving closes the outline. {draft.length} / 64 corners.</p>}
      {status && <p className="precinct-note" role="status">{status}</p>}
    </section>
  );
}
