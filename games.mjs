const gift = '1f381',
  cookie = '1f36a',
  tree = '1f384',
  bell = '1f514',
  penguin = '1f427',
  snow = '26c4',
  star = '1f31f',
  ice = '1f9ca',
  candy = '1f36d',
  sled = '1f6f7',
  sock = '1f9e6',
  bomb = '1f4a3'
const symbols = [
  gift,
  cookie,
  tree,
  bell,
  penguin,
  snow,
  star,
  candy,
  sled,
  sock,
  ice,
  '1f385',
]
export const games = [
  [
    'Gift Catch',
    'Arcade',
    '#38bcf4',
    gift,
    sock,
    'Move the stocking with your finger, mouse or arrow keys. Catch 15 gifts. Three misses end the round.',
  ],
  [
    'Cookie Pairs',
    'Memory',
    '#fa8a58',
    cookie,
    candy,
    'Flip two tiles at a time. Match all eight pairs in as few moves as possible.',
  ],
  [
    'Penguin Dash',
    'Arcade',
    '#9081ef',
    penguin,
    ice,
    'Move left or right with your finger, mouse or arrow keys. Dodge falling ice for 30 seconds.',
  ],
  [
    'Tree Lights',
    'Puzzle',
    '#24c9a0',
    tree,
    star,
    'Tap a tree to switch it and its neighbors. Light the whole forest in as few moves as possible.',
  ],
  [
    'Bell Echo',
    'Memory',
    '#ef76a2',
    bell,
    star,
    'Watch the bells flash, then repeat the sequence. Complete eight rounds.',
  ],
  [
    'Sleigh Hop',
    'Arcade',
    '#53cacf',
    sled,
    tree,
    'Tap the course or press Space to jump over 12 trees.',
  ],
  [
    'Snow Shuffle',
    'Puzzle',
    '#74a7fc',
    snow,
    ice,
    'Slide tiles next to the empty space. Arrange 1 to 8 in order with the gap last.',
  ],
  [
    'Star Tap',
    'Arcade',
    '#ae77e5',
    star,
    bell,
    'Tap as many stars as you can in 20 seconds. Avoid the bombs.',
  ],
  [
    'Lost Gifts',
    'Memory',
    '#fa697a',
    sock,
    gift,
    'Remember the gifts, then tap their hiding places. Find all five sets.',
  ],
  [
    'Candy Sort',
    'Puzzle',
    '#ffab48',
    candy,
    cookie,
    'Swap any two treats until every row has just one kind.',
  ],
  [
    'Frosty Three',
    'Puzzle',
    '#44bbdb',
    ice,
    snow,
    'You are the snowmen. Get three in a row before the penguins do.',
  ],
  [
    'Santa Says',
    'Memory',
    '#50ce95',
    '1f385',
    bell,
    'Remember the lineup. After it disappears, pick the requested item from left to right. Play five rounds.',
  ],
]
export const icon = (id) => '<img alt="" src="art/' + id + '.svg">'
const random = (n) => Math.floor(Math.random() * n)
function shuffle(list) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = random(i + 1)
    ;[list[i], list[j]] = [list[j], list[i]]
  }
  return list
}

export function play(name, board, score, beep, signal, end) {
  board.replaceChildren()
  board.style.gridTemplateColumns = '1fr'
  score.textContent = ''
  const say = (text) => (score.textContent = text)
  const later = (fn, ms) => {
    const timer = setTimeout(() => {
      if (!signal.aborted) fn()
    }, ms)
    signal.addEventListener('abort', () => clearTimeout(timer), { once: true })
  }
  const size = [
    'Cookie Pairs',
    'Lost Gifts',
    'Candy Sort',
    'Santa Says',
  ].includes(name)
    ? 4
    : name === 'Bell Echo'
      ? 2
      : 3
  if (['Gift Catch', 'Penguin Dash', 'Sleigh Hop'].includes(name))
    return runCourse(name, board, say, beep, signal, end)

  board.style.gridTemplateColumns = 'repeat(' + size + ',1fr)'
  let click,
    locked = false,
    moves = 0,
    points = 0
  const cells = Array.from({ length: size * size }, (_, i) => {
    const cell = document.createElement('button')
    cell.setAttribute('aria-label', 'Tile ' + (i + 1))
    cell.addEventListener(
      'click',
      () => {
        if (!locked) click(i)
      },
      { signal },
    )
    board.append(cell)
    return cell
  })
  const draw = (i, id, style = '') => {
    cells[i].innerHTML = id ? icon(id) : ''
    cells[i].className = style
  }
  const move = () => {
    say('Moves · ' + ++moves)
    beep()
  }
  const win = () => end(Math.max(1, 200 - moves), 'Solved!')
  const neighbors = (i) =>
    cells
      .map((_, j) => j)
      .filter(
        (j) =>
          Math.abs((i % size) - (j % size)) +
            Math.abs(Math.floor(i / size) - Math.floor(j / size)) ===
          1,
      )

  if (name === 'Cookie Pairs') {
    const deck = shuffle([...symbols.slice(0, 8), ...symbols.slice(0, 8)])
    let first = null
    cells.forEach((c) => (c.textContent = '?'))
    click = (i) => {
      if (i === first || cells[i].className === 'done') return
      draw(i, deck[i])
      if (first === null) {
        first = i
        return
      }
      move()
      if (deck[first] === deck[i]) {
        cells[first].className = cells[i].className = 'done'
        first = null
        if (++points === 8) win()
      } else {
        locked = true
        later(() => {
          cells[first].textContent = cells[i].textContent = '?'
          first = null
          locked = false
        }, 650)
      }
    }
  } else if (name === 'Tree Lights') {
    const lights = cells.map(() => true)
    function toggle(i) {
      for (const j of [i, ...neighbors(i)]) lights[j] = !lights[j]
      lights.forEach((on, j) => draw(j, on ? tree : '1f332', on ? 'lit' : ''))
    }
    shuffle(cells.map((_, i) => i))
      .slice(0, 5)
      .forEach(toggle)
    click = (i) => {
      toggle(i)
      move()
      if (lights.every(Boolean)) win()
    }
  } else if (name === 'Bell Echo') {
    const sequence = []
    let step
    function flash(i) {
      cells[i].className = 'lit'
      beep([330, 440, 550, 660][i])
      later(() => (cells[i].className = ''), 300)
    }
    function next() {
      locked = true
      step = 0
      sequence.push(random(4))
      say('Listen · Round ' + sequence.length)
      sequence.forEach((i, j) => later(() => flash(i), 500 + j * 620))
      later(
        () => {
          locked = false
          say('Your turn')
        },
        500 + sequence.length * 620,
      )
    }
    cells.forEach((_, i) => draw(i, bell))
    next()
    click = (i) => {
      flash(i)
      if (i !== sequence[step++]) return end(points, 'Wrong bell')
      if (step === sequence.length) {
        if (++points === 8) return end(points, 'Perfect!')
        next()
      }
    }
  } else if (name === 'Snow Shuffle') {
    const tiles = cells.map((_, i) => (i + 1) % 9)
    function slide(i) {
      const gap = tiles.indexOf(0)
      if (!neighbors(gap).includes(i)) return false
      tiles[gap] = tiles[i]
      tiles[i] = 0
      tiles.forEach((n, j) => (cells[j].textContent = n || ''))
      return true
    }
    const solved = () => tiles.every((n, i) => n === (i + 1) % 9)
    for (let n = 0; n < 100 || solved(); n++) {
      const choices = neighbors(tiles.indexOf(0))
      slide(choices[random(choices.length)])
    }
    click = (i) => {
      if (slide(i)) {
        move()
        if (solved()) win()
      }
    }
  } else if (name === 'Candy Sort') {
    const deck = shuffle(
      cells.map((_, i) => [cookie, candy, bell, gift][i % 4]),
    )
    let first = null
    const paint = () => deck.forEach((id, i) => draw(i, id))
    paint()
    click = (i) => {
      if (first === null) {
        first = i
        cells[i].className = 'lit'
        return
      }
      ;[deck[first], deck[i]] = [deck[i], deck[first]]
      first = null
      paint()
      move()
      if (deck.every((id, j) => id === deck[j - (j % 4)])) win()
    }
  } else if (name === 'Frosty Three') {
    const lines = [
      [0, 1, 2],
      [3, 4, 5],
      [6, 7, 8],
      [0, 3, 6],
      [1, 4, 7],
      [2, 5, 8],
      [0, 4, 8],
      [2, 4, 6],
    ]
    const marks = Array(9).fill(null)
    function place(i, id) {
      marks[i] = id
      draw(i, id)
      beep()
      if (lines.some((line) => line.every((j) => marks[j] === id))) {
        end(id === snow ? 10 : 0, id === snow ? 'You win!' : 'Penguins win')
        return true
      }
      if (marks.every(Boolean)) {
        end(5, 'Draw')
        return true
      }
    }
    click = (i) => {
      if (marks[i] || place(i, snow)) return
      locked = true
      later(() => {
        const empty = marks.flatMap((v, j) => (v ? [] : [j]))
        const close = (id) =>
          empty.find((j) =>
            lines.some(
              (line) =>
                line.includes(j) &&
                line.every((k) => k === j || marks[k] === id),
            ),
          )
        place(
          close(penguin) ?? close(snow) ?? empty[random(empty.length)],
          penguin,
        )
        locked = false
      }, 320)
    }
  } else if (name === 'Star Tap') {
    const start = performance.now()
    let target
    function tick() {
      const left = Math.ceil(20 - (performance.now() - start) / 1000)
      if (left <= 0) return end(points, 'Time up!')
      say(left + 's · ' + points + ' stars')
      target = random(9)
      cells.forEach((_, i) => draw(i, i === target ? star : bomb))
      later(tick, 800)
    }
    click = (i) => {
      if (target === null) return
      if (i !== target) return end(points, 'Boom!')
      points++
      beep()
      draw(i, null, 'done')
      target = null
    }
    tick()
  } else {
    const lost = name === 'Lost Gifts'
    let answers
    function round() {
      locked = true
      const order = shuffle(cells.map((_, i) => i))
      const items = shuffle([...symbols])
      const length = 3 + points
      const ask = random(length)
      answers = lost ? order.slice(0, length) : [ask]
      say('Memorize · Round ' + (points + 1))
      cells.forEach((_, i) =>
        draw(
          i,
          lost
            ? answers.includes(i)
              ? gift
              : null
            : i < length
              ? items[i]
              : null,
        ),
      )
      later(
        () => {
          locked = false
          cells.forEach((_, i) => draw(i, lost ? ice : items[i]))
          say(
            lost
              ? 'Find the gifts'
              : 'Which item was number ' + (ask + 1) + '?',
          )
          if (!lost) {
            const choices = shuffle([...items])
            answers = [choices.indexOf(items[ask])]
            cells.forEach((c, i) => {
              draw(i, choices[i])
              c.disabled = i >= choices.length
            })
          }
        },
        2200 + points * 300,
      )
    }
    round()
    click = (i) => {
      if (cells[i].className === 'done') return
      if (!answers.includes(i)) return end(points, 'Try again')
      beep()
      if (lost) draw(i, gift, 'done')
      answers = answers.filter((j) => j !== i)
      if (!answers.length) {
        if (++points === 5) return end(points, 'Perfect!')
        locked = true
        later(round, 500)
      }
    }
  }
}

function runCourse(name, board, say, beep, signal, end) {
  const jump = name === 'Sleigh Hop',
    catchMode = name === 'Gift Catch'
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 800
  board.append(canvas)
  const ctx = canvas.getContext('2d')
  ctx.scale(2, 2)
  const player = new Image(),
    obstacle = new Image()
  player.src = 'art/' + (jump ? sled : catchMode ? sock : penguin) + '.svg'
  obstacle.src = 'art/' + (jump ? tree : catchMode ? gift : ice) + '.svg'
  let x = jump ? 70 : 200,
    y = 345,
    v = 0,
    time = 0,
    last = performance.now(),
    spawn = 0,
    hits = 0,
    misses = 0
  const objects = [],
    keys = new Set()
  function hop() {
    if (y === 345) {
      v = -490
      beep(440)
    }
  }
  function steer(event) {
    if (jump) return
    const rect = canvas.getBoundingClientRect()
    x = Math.max(
      24,
      Math.min(376, ((event.clientX - rect.left) * 400) / rect.width),
    )
  }
  canvas.addEventListener('pointermove', steer, { signal })
  canvas.addEventListener('pointerdown', jump ? hop : steer, { signal })
  window.addEventListener(
    'keydown',
    (e) => {
      if (!['ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) return
      e.preventDefault()
      keys.add(e.code)
      if (jump && e.code === 'Space' && !e.repeat) hop()
    },
    { signal },
  )
  window.addEventListener('keyup', (e) => keys.delete(e.code), { signal })
  function frame(now) {
    if (signal.aborted) return
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    time += dt
    if (jump) {
      v += 1300 * dt
      y = Math.min(345, y + v * dt)
    } else {
      x = Math.min(
        376,
        Math.max(
          24,
          x + dt * 420 * (keys.has('ArrowRight') - keys.has('ArrowLeft')),
        ),
      )
    }
    if (time >= spawn) {
      objects.push(jump ? { x: 425, y: 345 } : { x: 22 + random(356), y: -20 })
      spawn = time + (jump ? 1.2 + Math.random() * 0.7 : catchMode ? 1 : 0.52)
    }
    ctx.fillStyle = '#1665b6'
    ctx.fillRect(0, 0, 400, 400)
    ctx.fillStyle = '#def7ff'
    for (let i = 0; i < 55; i++)
      ctx.fillRect((i * 113) % 400, (i * 73 + time * 33) % 400, 3, 3)
    ctx.fillRect(0, 370, 400, 30)
    ctx.drawImage(player, x - 25, y - 25, 50, 50)
    for (let j = objects.length - 1; j >= 0; j--) {
      const obj = objects[j]
      if (jump) obj.x -= dt * (220 + time * 4)
      else obj.y += dt * (150 + time * 3)
      ctx.drawImage(obstacle, obj.x - 18, obj.y - 18, 36, 36)
      if (Math.abs(obj.x - x) < 34 && Math.abs(obj.y - y) < 34) {
        if (!catchMode) return end(jump ? hits : Math.floor(time), 'Crash!')
        hits++
        beep()
        objects.splice(j, 1)
      } else if (obj.y > 410 || obj.x < -20) {
        objects.splice(j, 1)
        if (jump) hits++
        if (catchMode && ++misses === 3) return end(hits, 'Three missed!')
      }
    }
    say(
      jump
        ? hits + ' / 12 trees'
        : catchMode
          ? hits + ' / 15 gifts · Missed ' + misses
          : Math.floor(time) + ' / 30 seconds',
    )
    if (jump ? hits >= 12 : catchMode ? hits >= 15 : time >= 30)
      return end(jump || catchMode ? hits : 30, 'You win!')
    requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
}
