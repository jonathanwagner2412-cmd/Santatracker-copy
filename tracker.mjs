// Hours from 10:00 UTC on December 24. Each city gets a 10-minute visit.
const itinerary = [
  [0, 'North Pole', 90, 0],
  [1, 'Auckland', -36.85, 174.76],
  [3, 'Sydney', -33.87, 151.21],
  [5, 'Tokyo', 35.68, 139.69],
  [6, 'Manila', 14.6, 120.98],
  [8.5, 'Delhi', 28.61, 77.21],
  [10, 'Dubai', 25.2, 55.27],
  [11, 'Nairobi', -1.29, 36.82],
  [12, 'Cairo', 30.04, 31.24],
  [13, 'Paris', 48.86, 2.35],
  [14, 'London', 51.51, -0.13],
  [17, 'Rio de Janeiro', -22.91, -43.17],
  [19, 'New York', 40.71, -74.01],
  [20, 'Mexico City', 19.43, -99.13],
  [22, 'Los Angeles', 34.05, -118.24],
  [24, 'Honolulu', 21.31, -157.86],
  [26, 'North Pole', 90, 0],
]

const hour = 3600000
const rad = Math.PI / 180

export function schedule(year) {
  const start = Date.UTC(year, 11, 24, 10)
  return itinerary.map(([offset, name, lat, lon], i) => {
    const arrival = start + offset * hour
    const city = i > 0 && i < itinerary.length - 1
    return {name, lat, lon, arrival, departure: arrival + (city ? hour / 6 : 0),
      gifts: city ? 1000000 : 0}
  })
}

// Spherical interpolation follows the shorter arc across the date line.
function vector({lat, lon}) {
  const radius = Math.cos(lat * rad)
  return [radius * Math.cos(lon * rad), radius * Math.sin(lon * rad), Math.sin(lat * rad)]
}

export function positionBetween(from, to, fraction) {
  if (fraction <= 0) return {lat: from.lat, lon: from.lon}
  if (fraction >= 1) return {lat: to.lat, lon: to.lon}
  const a = vector(from), b = vector(to)
  const dot = a.reduce((sum, v, i) => sum + v * b[i], 0)
  const angle = Math.acos(Math.max(-1, Math.min(1, dot)))
  if (angle < 1e-8) return {lat: from.lat, lon: from.lon}
  const [x, y, z] = a.map((v, i) =>
    v * Math.sin((1 - fraction) * angle) + b[i] * Math.sin(fraction * angle))
  return {lat: Math.atan2(z, Math.hypot(x, y)) / rad, lon: Math.atan2(y, x) / rad}
}

export function track(now = Date.now()) {
  if (!Number.isFinite(new Date(now).getTime()) || typeof now !== 'number')
    throw new TypeError('Expected a Unix timestamp in milliseconds')
  const year = new Date(now).getUTCFullYear()
  const stops = schedule(year)
  const home = stops[0]
  const index = stops.findIndex(stop => stop.arrival > now)
  if (index === 0 || index === -1) {
    const complete = index === -1
    const launch = complete ? schedule(year + 1)[0].departure : home.departure
    return {phase: complete ? 'complete' : 'countdown', current: home.name,
      next: stops[1].name, remaining: launch - now, lat: home.lat, lon: home.lon,
      delivered: complete ? stops.reduce((sum, s) => sum + s.gifts, 0) : 0}
  }

  const current = stops[index - 1], next = stops[index]
  const visiting = now < current.departure
  const end = visiting ? current.departure : next.arrival
  const progress = visiting ? (now - current.arrival) / (current.departure - current.arrival)
    : (now - current.departure) / (next.arrival - current.departure)
  const previous = stops.slice(0, index - 1).reduce((sum, s) => sum + s.gifts, 0)
  return {phase: visiting ? 'delivering' : 'flying', current: current.name, next: next.name,
    remaining: end - now, delivered: previous + Math.floor(current.gifts * (visiting ? progress : 1)),
    ...positionBetween(current, next, visiting ? 0 : progress)}
}
