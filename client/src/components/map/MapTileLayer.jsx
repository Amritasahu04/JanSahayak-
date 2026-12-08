import { useMemo, useRef, useState } from 'react'
import { TileLayer } from 'react-leaflet'
import { OSM_ATTRIBUTION, SATELLITE_ATTRIBUTION, TILE_URLS } from '../../lib/leaflet.js'

export function MapTileLayer({ tile = 'light' }) {
  const [retry, setRetry] = useState(0)
  const [failed, setFailed] = useState(false)
  const loaded = useRef(0)
  const errors = useRef(0)
  const events = useMemo(() => ({
    loading() {
      loaded.current = 0
      errors.current = 0
    },
    tileload() {
      loaded.current += 1
    },
    tileerror() {
      errors.current += 1
    },
    load() {
      setFailed(loaded.current === 0 && errors.current > 0)
    },
  }), [])

  return (
    <>
      <TileLayer
        key={retry}
        url={TILE_URLS[tile] || TILE_URLS.light}
        attribution={tile === 'satellite' ? SATELLITE_ATTRIBUTION : OSM_ATTRIBUTION}
        className={tile === 'dark' ? 'leaflet-tile-layer--dark' : ''}
        maxZoom={19}
        updateWhenIdle
        keepBuffer={2}
        eventHandlers={events}
      />
      {failed && (
        <div className="map-tile-feedback" role="status">
          Map background unavailable.
          <button type="button" className="btn btn--secondary btn--sm" onClick={() => {
            setFailed(false)
            setRetry((value) => value + 1)
          }}>
            Retry tiles
          </button>
        </div>
      )}
    </>
  )
}
