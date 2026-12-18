import { track, schedule } from './tracker.mjs'
const get = (id) => document.getElementById(id)
const slider = get('time')
const stops = schedule(new Date().getUTCFullYear())
const start = stops[0].departure
slider.max = (stops.at(-1).arrival - start) / 60000
let preview = false
function render() {
  const now = preview ? start + slider.valueAsNumber * 60000 : Date.now()
  const s = track(now)
  const flying = s.phase === 'flying'
  const visiting = s.phase === 'delivering'
  get('status').textContent =
    (preview ? 'Preview' : 'Simulation') + ' · ' + s.phase
  get('location').textContent = flying
    ? s.current + ' → ' + s.next
    : visiting
      ? 'Delivering in ' + s.current
      : 'At the North Pole'
  get('event').textContent = flying
    ? 'Arrival in'
    : visiting
      ? 'Departure for ' + s.next + ' in'
      : 'Launch for ' + s.next + ' in'
  const seconds = Math.ceil(s.remaining / 1000)
  const days = Math.floor(seconds / 86400)
  const clock = [3600, 60, 1]
    .map((unit, i) =>
      String(Math.floor(seconds / unit) % (i ? 60 : 24)).padStart(2, '0'),
    )
    .join(':')
  get('timer').textContent = (days ? days + 'd ' : '') + clock
  get('total').textContent = s.delivered.toLocaleString()
  get('coords').textContent = s.lat.toFixed(3) + '°, ' + s.lon.toFixed(3) + '°'
  get('stamp').textContent = new Date(now).toUTCString()
}
get('mode').onclick = () => {
  preview = !preview
  slider.parentElement.hidden = !preview
  get('mode').textContent = preview ? 'Use current time' : 'Preview trip'
  render()
}
slider.oninput = render
render()
setInterval(render, 1000)

import { games, play, icon } from './games.mjs'

function countdown() {
  const s = track()
  get('caption').textContent =
    s.phase === 'flying'
      ? 'Arrival in ' + s.next
      : s.phase === 'delivering'
        ? 'Leaving ' + s.current + ' in'
        : 'Countdown to takeoff'
  const seconds = Math.ceil(s.remaining / 1000)
  const labels = ['Days', 'Hrs', 'Min', 'Sec']
  get('count').innerHTML = [86400, 3600, 60, 1]
    .map(
      (unit, i) =>
        '<span>' +
        String(Math.floor(seconds / unit) % [400, 24, 60, 60][i]).padStart(
          2,
          '0',
        ) +
        '<small>' +
        labels[i] +
        '</small></span>',
    )
    .join('')
}
countdown()
setInterval(countdown, 1000)
for (let i = 0; i < 100; i++) {
  const star = document.createElement('span')
  star.className = 'star'
  star.textContent = i % 9 ? '•' : '✦'
  star.style.cssText =
    'left:' +
    Math.random() * 100 +
    '%;top:' +
    Math.random() * 100 +
    '%;opacity:' +
    (0.25 + Math.random() * 0.55) +
    ';font-size:' +
    (8 + Math.random() * 16) +
    'px'
  document.querySelector('header').prepend(star)
}
document.querySelector('.track').onclick = () => get('flight').showModal()
document
  .querySelectorAll('.close')
  .forEach((b) => (b.onclick = () => b.parentElement.close()))

let audio,
  enabled = false
function beep(freq = 650) {
  if (!enabled) return
  const oscillator = audio.createOscillator(),
    gain = audio.createGain()
  oscillator.frequency.value = freq
  oscillator.connect(gain).connect(audio.destination)
  gain.gain.value = 0.1
  gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.18)
  oscillator.start()
  oscillator.stop(audio.currentTime + 0.2)
}
get('sound').onclick = () => {
  audio ??= new AudioContext()
  enabled = !enabled
  get('sound').setAttribute('aria-pressed', enabled)
  beep()
}
const modal = get('game')
let session
modal.onclose = () => session?.abort()
function openGame(game) {
  const [name, , , image, , help] = game
  const key = 'village.' + name
  let best = 0
  try {
    best = Number(localStorage.getItem(key)) || 0
  } catch {}
  get('title').textContent = name
  get('help').textContent = help
  get('board').innerHTML = icon(image)
  get('score').textContent = 'Best score · ' + best
  const button = get('start')
  button.textContent = 'Start'
  button.onclick = () => {
    session?.abort()
    session = new AbortController()
    const round = session
    button.textContent = 'Restart'
    play(
      name,
      get('board'),
      get('score'),
      beep,
      round.signal,
      (points, message) => {
        round.abort()
        best = Math.max(best, points)
        try {
          localStorage.setItem(key, best)
        } catch {}
        get('score').textContent =
          message + ' · Score ' + points + ' · Best ' + best
        button.textContent = 'Play again'
        beep(points ? 980 : 175)
      },
    )
  }
  modal.showModal()
}
for (const category of ['All', 'Arcade', 'Puzzle', 'Memory']) {
  const filter = document.createElement('button')
  filter.textContent = category
  filter.onclick = () => {
    for (const b of get('filters').children)
      b.classList.toggle('active', b === filter)
    get('cards').replaceChildren()
    for (const game of games) {
      const [name, type, color, image, extra] = game
      if (category !== 'All' && category !== type) continue
      const card = document.createElement('button')
      card.className = 'card'
      card.style.setProperty('--color', color)
      card.innerHTML =
        '<span class="pic">' +
        icon(image) +
        icon(extra) +
        '</span><span class="name">' +
        name +
        '<i aria-hidden="true">▶</i></span>'
      card.onclick = () => openGame(game)
      get('cards').append(card)
    }
  }
  get('filters').append(filter)
}
get('filters').firstChild.click()
