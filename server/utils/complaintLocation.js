const DECIMAL = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i;

function parseCoordinate(value, limit) {
  const number = typeof value === "string" && DECIMAL.test(value.trim())
    ? Number(value)
    : value;
  return Number.isFinite(number) && Math.abs(number) <= limit ? number : null;
}

function complaintPoint(location) {
  const latitude = parseCoordinate(location?.latitude, 90);
  const longitude = parseCoordinate(location?.longitude, 180);
  if (latitude === null || longitude === null) return null;
  return { type: "Point", coordinates: [longitude, latitude] };
}

module.exports = { parseCoordinate, complaintPoint };
