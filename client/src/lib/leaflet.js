import L from 'leaflet'
// markercluster registers itself on the Leaflet instance (UMD require('leaflet')).
import 'leaflet.markercluster'

// leaflet.heat reads Leaflet off the global scope, so expose it early.
if (typeof window !== 'undefined' && !window.L) {
  window.L = L
}

let heatPluginPromise = null

/** Lazily loads leaflet.heat once window.L is available. */
export function ensureHeatPlugin() {
  if (!heatPluginPromise) {
    if (typeof window !== 'undefined') window.L = window.L || L
    heatPluginPromise = import('leaflet.heat')
  }
  return heatPluginPromise
}

export const STATUS_COLORS = {
  submitted: '#64748b',
  acknowledged: '#2563eb',
  in_progress: '#d97706',
  resolved: '#0d9488',
  rejected: '#dc2626',
}

export const CATEGORY_COLORS = {
  roads: '#f59e0b',
  sanitation: '#14b8a6',
  water: '#3b82f6',
  electricity: '#eab308',
  drainage: '#0ea5e9',
  streetlights: '#f97316',
  other: '#94a3b8',
}

/** Category / status → hex used by heat gradients and legends. */
export function colorFor(key, map) {
  return map[key] || '#2563eb'
}

export function pinIcon(color, size = 30) {
  return L.divIcon({
    className: 'map-marker',
    html: `<span class="map-marker__pin" style="background:${color}"></span>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size - 2],
    popupAnchor: [0, -size + 4],
  })
}

export function escapeHtml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

export const TILE_URLS = {
  dark: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
  light: 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png',
}

export const TILE_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'

export default L
