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

/**
 * Public, keyless tile sources.
 *
 * OSM is used for the standard street layer. The dark style is produced by a
 * CSS filter on that real tile layer, so it does not depend on a CARTO API key.
 * Esri World Imagery supplies the satellite layer.
 */
export const TILE_URLS = {
  dark: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
  light: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
  satellite:
    'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
}

export const OSM_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap contributors</a>'

export const SATELLITE_ATTRIBUTION =
  'Tiles &copy; Esri &mdash; Sources: Esri, Maxar, Earthstar Geographics, and the GIS User Community'

// Backwards-compatible attribution used by the existing complaint location picker.
export const TILE_ATTRIBUTION = OSM_ATTRIBUTION

export default L