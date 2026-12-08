import assert from 'node:assert/strict'
import { test } from 'node:test'
import { formatCoordinate } from '../src/lib/formatters.js'
import { locationToLatLng, longitudeNear } from '../src/lib/coordinates.js'
import { validateComplaint } from '../src/lib/validators.js'

const draft = {
  title: 'Streetlight stopped working',
  description: 'The streetlight is out near the junction.',
  category: 'streetlights',
  area: 'Ward 4',
  city: 'Bhubaneswar',
}

test('an unselected pin fails complaint validation without treating zero as missing', () => {
  for (const value of [null, '', ' ', undefined]) {
    const errors = validateComplaint({ ...draft, latitude: value, longitude: value })
    assert.ok(errors.latitude)
    assert.ok(errors.longitude)
  }
  assert.deepEqual(validateComplaint({ ...draft, latitude: 0, longitude: 0 }), {})
})

test('locations keep Leaflet coordinate order and reject invalid axes', () => {
  assert.deepEqual(locationToLatLng({ latitude: 20.2961, longitude: '85.8245' }), [20.2961, 85.8245])
  for (const location of [
    null,
    { latitude: false, longitude: 80 },
    { latitude: 20, longitude: NaN },
    { latitude: 20, longitude: 181 },
    { latitude: -91, longitude: 85 },
  ]) assert.equal(locationToLatLng(location), null)
  assert.equal(formatCoordinate(null, 'lat'), '—')
  assert.equal(longitudeNear(-179, 179), 181)
})
