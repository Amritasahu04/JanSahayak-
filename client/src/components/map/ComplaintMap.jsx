import { useEffect, useState } from 'react'
import { MapContainer, TileLayer, useMap } from 'react-leaflet'
import L, {
  TILE_URLS,
  OSM_ATTRIBUTION,
  SATELLITE_ATTRIBUTION,
  STATUS_COLORS,
  CATEGORY_COLORS,
  pinIcon,
  escapeHtml,
  ensureHeatPlugin,
} from '../../lib/leaflet.js'
import { getCategory, DEFAULT_MAP_CENTER, DEFAULT_MAP_ZOOM } from '../../lib/constants.js'
import { statusLabel } from '../../lib/formatters.js'

function toLatLng(complaint) {
  const { latitude, longitude } = complaint.location || {}
  if (latitude == null || longitude == null) return null
  return [latitude, longitude]
}

function popupHtml(complaint) {
  const category = getCategory(complaint.category)
  const area = complaint.location?.area || ''
  const city = complaint.location?.city || ''
  return `<div style="min-width:170px">
    <strong style="display:block;margin-bottom:4px;color:#0b2038">${escapeHtml(complaint.title)}</strong>
    <div style="font-size:11px;color:#64748b">${escapeHtml(category.short)} · ${escapeHtml(area)}${city ? `, ${escapeHtml(city)}` : ''}</div>
    <div style="font-size:11px;margin-top:5px;color:#0b2038">Status: <strong>${escapeHtml(statusLabel(complaint.status))}</strong></div>
  </div>`
}

function colorForComplaint(complaint, colorBy) {
  if (colorBy === 'category') {
    return CATEGORY_COLORS[complaint.category] || '#2563eb'
  }
  return STATUS_COLORS[complaint.status] || STATUS_COLORS.submitted
}

function MarkersLayer({ complaints, clustered, onSelect, colorBy = 'status', showPopup = true }) {
  const map = useMap()

  useEffect(() => {
    const points = complaints
      .map((c) => ({ c, ll: toLatLng(c) }))
      .filter((p) => p.ll)

    if (clustered) {
      const group = L.markerClusterGroup({
        showCoverageOnHover: false,
        maxClusterRadius: 46,
        spiderfyOnMaxZoom: true,
        removeOutsideVisibleBounds: true,
      })
      points.forEach(({ c, ll }) => {
        const marker = L.marker(ll, { icon: pinIcon(colorForComplaint(c, colorBy)) })
        if (showPopup) marker.bindPopup(popupHtml(c))
        if (onSelect) marker.on('click', () => onSelect(c))
        group.addLayer(marker)
      })
      map.addLayer(group)
      return () => map.removeLayer(group)
    }

    const layers = points.map(({ c, ll }) => {
      const marker = L.marker(ll, { icon: pinIcon(colorForComplaint(c, colorBy)) })
      if (showPopup) marker.bindPopup(popupHtml(c))
      if (onSelect) marker.on('click', () => onSelect(c))
      marker.addTo(map)
      return marker
    })
    return () => layers.forEach((l) => map.removeLayer(l))
  }, [map, complaints, clustered, onSelect, colorBy, showPopup])

  return null
}

function HeatLayer({ complaints, radius, blur }) {
  const map = useMap()
  const [ready, setReady] = useState(Boolean(L.heatLayer))

  useEffect(() => {
    let cancelled = false
    if (!L.heatLayer) {
      ensureHeatPlugin().then(() => {
        if (!cancelled) setReady(true)
      })
    }
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (!ready || !L.heatLayer) return undefined
    const points = complaints
      .map((c) => {
        const ll = toLatLng(c)
        return ll ? [ll[0], ll[1], 0.65] : null
      })
      .filter(Boolean)
    const layer = L.heatLayer(points, {
      radius: radius ?? 28,
      blur: blur ?? 22,
      maxZoom: 16,
      minOpacity: 0.28,
      gradient: {
        0.15: '#2563eb',
        0.35: '#14b8a6',
        0.55: '#facc15',
        0.75: '#f97316',
        1: '#dc2626',
      },
    })
    map.addLayer(layer)
    return () => map.removeLayer(layer)
  }, [map, complaints, ready, radius, blur])

  return null
}

function FitToMarkers({ complaints }) {
  const map = useMap()
  useEffect(() => {
    const pts = complaints.map(toLatLng).filter(Boolean)
    if (pts.length > 1) {
      map.fitBounds(pts, { padding: [46, 46], maxZoom: 14 })
    } else if (pts.length === 1) {
      map.setView(pts[0], 14)
    }
  }, [map, complaints])
  return null
}

/**
 * Reusable Leaflet map. Supports dark tiles, marker clustering, a heat layer
 * and auto-fit to the supplied complaints. Never renders the default Leaflet
 * marker asset (uses a divIcon pin) so no image config is required.
 */
export function ComplaintMap({
  complaints = [],
  center = DEFAULT_MAP_CENTER,
  zoom = DEFAULT_MAP_ZOOM,
  height = 520,
  dark = false,
  tile,
  showHeat = false,
  showClusters = true,
  showPopup = true,
  colorBy = 'status',
  fit = false,
  onSelect,
  className = '',
  children,
}) {
  const tileUrl = tile ? TILE_URLS[tile] : dark ? TILE_URLS.dark : TILE_URLS.light
  return (
    <div className={`map-canvas ${className}`} style={{ height }}>
      <MapContainer
        center={center}
        zoom={zoom}
        scrollWheelZoom
        preferCanvas
        worldCopyJump
        style={{ height: '100%', width: '100%' }}
      >
        <TileLayer
          key={tile || (dark ? 'dark' : 'light')}
          url={tileUrl}
          attribution={tile === 'satellite' ? SATELLITE_ATTRIBUTION : OSM_ATTRIBUTION}
          className={tile === 'dark' || (!tile && dark) ? 'leaflet-tile-layer--dark' : ''}
          maxZoom={tile === 'satellite' ? 19 : 19}
          updateWhenIdle
          keepBuffer={3}
        />
        {fit && <FitToMarkers complaints={complaints} />}
        {showHeat && <HeatLayer complaints={complaints} />}
        {showClusters && (
          <MarkersLayer
            complaints={complaints}
            clustered
            onSelect={onSelect}
            colorBy={colorBy}
            showPopup={showPopup}
          />
        )}
        {!showClusters && !showHeat && (
          <MarkersLayer
            complaints={complaints}
            clustered={false}
            onSelect={onSelect}
            colorBy={colorBy}
            showPopup={showPopup}
          />
        )}
        {children}
      </MapContainer>
    </div>
  )
}

export default ComplaintMap
