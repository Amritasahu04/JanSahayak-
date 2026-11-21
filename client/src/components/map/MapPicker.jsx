import { useEffect, useRef, useState } from 'react'
import { MapContainer, TileLayer, Marker, useMap } from 'react-leaflet'
import { Crosshair, MapPin, Loader2 } from 'lucide-react'
import L, { TILE_URLS, TILE_ATTRIBUTION } from '../../lib/leaflet.js'
import { DEFAULT_MAP_CENTER, DEFAULT_MAP_ZOOM } from '../../lib/constants.js'

const PICK_ICON = L.divIcon({
  className: 'map-marker',
  html: '<span class="map-marker__pin" style="background:#2563eb;width:34px;height:34px"></span>',
  iconSize: [34, 34],
  iconAnchor: [17, 32],
})

function ClickHandler({ onPick }) {
  const map = useMap()
  useEffect(() => {
    const handler = (e) => onPick(e.latlng.lat, e.latlng.lng)
    map.on('click', handler)
    return () => map.off('click', handler)
  }, [map, onPick])
  return null
}

function Recenter({ position, trigger }) {
  const map = useMap()
  useEffect(() => {
    if (position) map.setView(position, Math.max(map.getZoom(), 15))
  }, [map, position, trigger])
  return null
}

/**
 * Location picker: click anywhere or drag the pin to set coordinates.
 * Emits `onChange({ latitude, longitude })`.
 */
export function MapPicker({
  latitude,
  longitude,
  onChange,
  height = 340,
  areaHint = '',
}) {
  const markerRef = useRef(null)
  const [locating, setLocating] = useState(false)
  const [recenterKey, setRecenterKey] = useState(0)

  const hasPoint = latitude != null && longitude != null && !Number.isNaN(Number(latitude))
  const position = hasPoint ? [Number(latitude), Number(longitude)] : null
  const center = position || DEFAULT_MAP_CENTER

  const setPoint = (lat, lng) => {
    onChange({
      latitude: Number(lat.toFixed(6)),
      longitude: Number(lng.toFixed(6)),
    })
  }

  const useMyLocation = () => {
    if (!navigator.geolocation) return
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setPoint(pos.coords.latitude, pos.coords.longitude)
        setRecenterKey((k) => k + 1)
        setLocating(false)
      },
      () => setLocating(false),
      { enableHighAccuracy: true, timeout: 8000 },
    )
  }

  return (
    <div className="stack gap-3">
      <div className="map-canvas" style={{ height, border: '1px solid var(--border)' }}>
        <MapContainer center={center} zoom={position ? 15 : DEFAULT_MAP_ZOOM} scrollWheelZoom style={{ height: '100%', width: '100%' }}>
          <TileLayer url={TILE_URLS.light} attribution={TILE_ATTRIBUTION} maxZoom={19} />
          <ClickHandler onPick={setPoint} />
          <Recenter position={position} trigger={recenterKey} />
          {position && (
            <Marker
              position={position}
              draggable
              icon={PICK_ICON}
              ref={markerRef}
              eventHandlers={{
                dragend: () => {
                  const m = markerRef.current
                  if (m) {
                    const ll = m.getLatLng()
                    setPoint(ll.lat, ll.lng)
                  }
                },
              }}
            />
          )}
        </MapContainer>
      </div>

      <div className="row between gap-3 wrap">
        <span className="row gap-2 text-xs text-muted fw-600">
          <MapPin size={14} aria-hidden="true" />
          {hasPoint
            ? `Pinned at ${Number(latitude).toFixed(5)}, ${Number(longitude).toFixed(5)}`
            : 'Click on the map to drop a pin for the exact issue location.'}
          {areaHint ? ` · ${areaHint}` : ''}
        </span>
        <button
          type="button"
          className="btn btn--secondary btn--sm"
          onClick={useMyLocation}
          disabled={locating}
        >
          {locating ? <Loader2 size={14} style={{ animation: 'js-spin .7s linear infinite' }} /> : <Crosshair size={14} />}
          Use my location
        </button>
      </div>
    </div>
  )
}

export default MapPicker
