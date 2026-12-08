const DECIMAL = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i

export function parseCoordinate(value, limit) {
  const number = typeof value === 'string' && DECIMAL.test(value.trim())
    ? Number(value)
    : value
  return Number.isFinite(number) && Math.abs(number) <= limit ? number : null
}

export function locationToLatLng(location) {
  const latitude = parseCoordinate(location?.latitude, 90)
  const longitude = parseCoordinate(location?.longitude, 180)
  return latitude === null || longitude === null ? null : [latitude, longitude]
}

export function wrapLongitude(longitude) {
  return ((longitude + 180) % 360 + 360) % 360 - 180
}

// Keep a dateline viewport continuous when displaying results near a wrapped world copy.
export function longitudeNear(longitude, reference) {
  return reference + wrapLongitude(longitude - reference)
}
