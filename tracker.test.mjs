import test from 'node:test'
import assert from 'node:assert/strict'
import {schedule, track, positionBetween} from './tracker.mjs'

const stops = schedule(2026)
const start = stops[0].departure
const finish = stops.at(-1).arrival

test('launch and annual reset use UTC', () => {
  assert.equal(track(start - 1).remaining, 1)
  assert.equal(track(start).phase, 'flying')
  assert.equal(track(finish).phase, 'complete')
  assert.equal(track(finish).remaining, schedule(2027)[0].arrival - finish)
  assert.equal(track(Date.UTC(2027, 0)).delivered, 0)
  assert.equal(track(Date.UTC(2027, 0)).phase, 'countdown')
})

test('every delivery starts and ends on schedule', () => {
  let total = 0
  for (const s of stops.slice(1,-1)) {
    assert.equal(track(s.arrival - 1).remaining, 1)
    const state = track(s.arrival)
    assert.equal(state.phase, 'delivering')
    assert.equal(state.current, s.name)
    assert.equal(state.lat, s.lat)
    assert.equal(state.delivered, total)
    assert.equal(track((s.arrival + s.departure)/2).delivered, total + s.gifts/2)
    total += s.gifts
    assert.equal(track(s.departure).phase, 'flying')
    assert.equal(track(s.departure).delivered, total)
  }
  assert.equal(track(finish).delivered, total)
})

test('flight crosses the date line along the short arc', () => {
  const mid = positionBetween({lat:0,lon:170}, {lat:0,lon:-170}, 0.5)
  assert.equal(Math.abs(mid.lon), 180)
})

test('full route stays in bounds and totals never decrease', () => {
  let last = 0
  for (let t = start; t <= finish; t += 30000) {
    const s = track(t)
    assert.ok(Math.abs(s.lat) <= 90 && Math.abs(s.lon) <= 180)
    assert.ok(s.remaining > 0 && s.delivered >= last)
    last = s.delivered
  }
})

test('invalid times fail explicitly', () => assert.throws(() => track(NaN), TypeError))
