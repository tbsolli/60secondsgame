const $ = (s) => document.querySelector(s),
  main = $('main')
const names = ['Reflex', 'Memory', 'Numbers', 'Logic', 'Precision', 'Mixed']
const colors = [
  '#bcff35',
  '#b18aff',
  '#48cdff',
  '#ffad51',
  '#ff729f',
  '#61f5c4',
]
const paths = [
  'M14 2 4 14h7l-1 8 10-13h-7z',
  'M4 3h6v7H3V3zM15 3h6v7h-7V3zM3 14h7v7H3zM14 14h7v7h-7z',
  'M10 3 6 21M18 3l-4 18M4 9h17M3 15h17',
  'M12 2l5 5-5 5-5-5zM6 12l5 5-5 5-5-5zM18 12l5 5-5 5-5-5z',
  'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 8a4 4 0 1 0 .01 0M12 12h.01',
  'M3 6h3c5 0 7 12 12 12h3m-3-3 3 3-3 3M3 18h3q2 0 4-3m4-6q2-3 4-3h3m-3-3 3 3-3 3',
  'M4 9h4l5-4v14l-5-4H4zM17 9q3 3 0 6M20 6q5 6 0 12',
  'M4 9h4l5-4v14l-5-4H4zM17 10l5 5m0-5-5 5',
  'M5 20v-6M12 20V4M19 20V9',
  'M5 5l14 14M19 5 5 19',
  'M8 5l11 7-11 7z',
  'M5 4h14v16H5zM9 2v4m6-4v4M5 9h14m-10 5 2 2 4-4',
  'M9 6l6 6-6 6',
]
const icon = (i) =>
  `<svg viewBox="0 0 24 24" fill="${i === 10 ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[i]}"/></svg>`
let data = JSON.parse(
  localStorage.seconds ||
    '{"best":[0,0,0,0,0,0],"xp":0,"days":0,"sound":true,"rounds":0}',
)
let mode = 0,
  day = '',
  daily = false,
  audio,
  score,
  combo,
  max,
  correct,
  end,
  timer,
  frame,
  kind,
  level
function save() {
  localStorage.seconds = JSON.stringify(data)
}
function tone(f) {
  if (!data.sound || !window.AudioContext) return
  try {
    audio ??= new AudioContext()
    audio.resume()
    let a = audio.createOscillator(),
      g = audio.createGain(),
      t = audio.currentTime
    a.frequency.value = f
    g.gain.value = 0.085
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.14)
    a.connect(g).connect(audio.destination)
    a.start()
    a.stop(t + 0.15)
  } catch {
    data.sound = false
  }
}
const closeBtn =
  '<button aria-label="Tilbake" onclick="home()">' + icon(9) + '</button>'
const version = '1.0.0'
data = {
  history: [],
  streak: data.day ? 1 : 0,
  theme: 0,
  peak: 0,
  vibrate: true,
  weekly: {},
  ...data,
}
const themes = ['#bcff35', '#52e7ff', '#d69aff', '#ffb84e']
const rank = () => Math.min(100, 1 + Math.floor(data.xp / 500))
const title = () =>
  ['Nybegynner', 'Utfordrer', 'Sprinter', 'Ekspert', 'Mester', 'Legende'][
    [3, 10, 25, 50, 100].filter((x) => rank() >= x).length
  ]
const progress = () =>
  `<section><em>Nivå ${rank()}</em><div class=track><div style="width:${rank() == 100 ? 100 : (data.xp % 500) / 5}%"></div></div>${rank() == 100 ? data.xp : (data.xp % 500) + ' / 500'} XP</section>`
const rules = [
  'Treff lynet. To lyn krever to raske trykk.',
  'Se mønsteret, og trykk i samme rekkefølge.',
  'Finn riktig tall eller løs regnestykket.',
  'Finn neste tall eller symbol i rekken.',
  'Treff blinken før den forsvinner.',
  'Ny oppgavekategori hvert tiende sekund.',
]
let misses,
  segment,
  order,
  seed,
  state,
  weekly = false,
  rival = null,
  lastSecond
const today = () => new Date().toDateString()
function dateId(d) {
  const t = new Date(d)
  return Date.UTC(t.getFullYear(), t.getMonth(), t.getDate()) / 86400000
}
const week = () => Math.floor((dateId(today()) + 3) / 7)
const streak = () =>
  data.day && dateId(today()) - dateId(data.day) <= 1 ? data.streak : 0
function rand(n) {
  state = (Math.imul(1664525, state) + 1013904223) >>> 0
  return Math.floor((state / 4294967296) * n)
}
function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    let j = rand(i + 1)
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
let updateReady = false
function home() {
  clearTimeout(timer)
  cancelAnimationFrame(frame)
  daily = false
  day = new Date().toDateString()
  main.innerHTML = `<header><strong><i></i> 60 SECONDS</strong><button aria-label="Lyd" aria-pressed="${data.sound}" onclick="data.sound=!data.sound;save();home();tone(600)">${icon(data.sound ? 6 : 7)}</button><button aria-label="Meny" onclick="menu()"><svg viewBox="0 0 24 24"><path stroke="currentColor" stroke-width="2" d="M3 6h18M3 12h18M3 18h18"/></svg></button></header>
 <div class=hero><canvas></canvas><div class=dial><svg viewBox="0 0 200 200">${Array.from({ length: 60 }, (_, i) => `<path transform="rotate(${i * 6} 100 100)" stroke="var(--l)" stroke-width="${i % 5 ? 1.7 : 3}" d="M100 3V${i % 5 ? 12 : 18}"/>`).join('')}<circle cx="100" cy="100" r="78" fill="none" stroke="#bcff3533"/></svg><b>60</b><small>Sekunder</small></div></div>
 <div class=row><small>Velg modus</small><small id=best></small></div>
 <div class=grid>${names.map((n, i) => `<button class=mode style="--c:${colors[i]}" onclick="selectMode(${i});tone(400+${i}*60)">${icon(i)}${n}</button>`).join('')}</div>
 <button class=play onclick="start()">${icon(10)}Start spill</button>
 <button class=daily onclick="challenge()">${icon(11)}<span>Dagens utfordring<div>${task()} · ${data.day === day ? 'Fullført ✓' : '+100 XP'}</div></span>${icon(12)}</button>${progress()}`
  selectMode(mode)
  waves()
  if (updateReady) showUpdate()
}
function selectMode(i) {
  mode = i
  document.querySelectorAll('.mode').forEach((b, j) => {
    b.classList.toggle('on', i === j)
    b.setAttribute('aria-pressed', i === j)
  })
  $('#best').innerHTML = 'Rekord <em>' + data.best[i] + '</em>'
}
function waves() {
  const c = $('canvas')
  if (!c) return
  const w = (c.width = c.clientWidth * 2),
    h = (c.height = c.clientHeight * 2),
    x = c.getContext('2d')
  for (let j = 0; j < 35; j++)
    for (let i = 0; i < w; i += 9) {
      weekly = false
      rival = null
      main.className = ''
      document.body.style.setProperty('--l', themes[data.theme])
      let a = (i - w / 2) / h,
        b = j / 35,
        y =
          h *
          (0.47 +
            b * 0.26 +
            0.13 * Math.sin(a * 5 + b * 4) +
            0.09 * Math.sin(a * 9 - b * 3))
      x.fillStyle =
        'rgba(174,255,38,' +
        0.48 * (1 - b) ** 1.5 * Math.min(1, Math.abs(a) * 2) +
        ')'
      x.fillRect(i, y, 2.6, 2.6)
    }
}
addEventListener('resize', waves)
function stats() {
  main.innerHTML = `<header><h2>Personlige rekorder</h2>${closeBtn}</header>${progress()}<div class=panel>${names.map((n, i) => `<div class=row style="color:${colors[i]}">${icon(i)}<b style="margin-right:auto">${n}</b>${data.best[i]}</div>`).join('')}</div><p>${data.rounds} runder · ${data.days} daglige utfordringer fullført</p>${chart()}`
}
const goal = () => 200 + (new Date(day).getDate() % 4) * 50
const task = () => goal() + ' poeng i ' + names[new Date(day).getDate() % 6]
function challenge() {
  day = new Date().toDateString()
  mode = new Date(day).getDate() % 6
  daily = true
  main.innerHTML = `<header><h2>Dagens utfordring</h2>${closeBtn}</header><h1 style="font-size:46px">${names[mode]}</h1><p>Få minst ${task()} på 60 sekunder.<br>${data.day === day ? 'Du har allerede fått dagens bonus.' : 'Belønning · 100 XP'}</p><button class=play onclick="start()">Start utfordring</button>`
}
function start() {
  if (daily && day !== today()) return challenge()
  if (weekly && weekly !== week()) return weekPage()
  seed =
    rival?.seed ??
    (weekly
      ? weekly
      : daily
        ? dateId(day)
        : crypto.getRandomValues(new Uint32Array(1))[0])
  state = seed
  order = [...shuffle([0, 1, 2, 3, 4]), 0]
  if (order[4] === 0) order[5] = 4
  score = combo = max = correct = misses = segment = 0
  clearTimeout(timer)
  main.className = 'count'
  main.innerHTML = `<header><h2>${names[mode]}</h2>${closeBtn}</header><h1 id=count></h1><p>${rules[mode]}</p>`
  let step = 3
  function countdown() {
    if (step < 0) return begin()
    $('#count').textContent = step || 'GO!'
    tone(step ? 410 : 830)
    if (!reduced())
      $('#count').animate(
        [
          { transform: 'scale(.76)', opacity: 0.3 },
          { transform: 'scale(1)', opacity: 1 },
        ],
        270,
      )
    timer = setTimeout(countdown, step-- ? 850 : 380)
  }
  countdown()
}
function begin() {
  main.className = 'playing'
  main.innerHTML = `<header><h2 id=time>60</h2><b>${names[mode]}</b><button aria-label="Avbryt runden" onclick="home()">${icon(9)}</button></header><div class=track><div id=bar></div></div><div class=row><small id=points>0 poeng</small><em id=combo>0× combo</em></div><h2 id=prompt></h2><div class=board></div><p id=hint></p>`
  lastSecond = 61
  end = performance.now() + 60000
  next()
  tick()
}
function tick() {
  let left = end - performance.now()
  if (left <= 0) return finish()
  const seconds = Math.ceil(left / 1000)
  if (lastSecond !== seconds) {
    lastSecond = seconds
    $('#time').textContent = seconds + ' s'
    if (seconds <= 10) {
      main.classList.add('urgent')
      tone(200 + (10 - seconds) * 28)
    }
  }
  $('#bar').style.transform = 'scaleX(' + left / 60000 + ')'
  if (mode === 5 && segment !== Math.floor((60000 - left) / 10000)) next()
  frame = requestAnimationFrame(tick)
}
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches
const levels = [0, 5, 10, 20, 30, 50]
function feedback(ok, gain, tier) {
  const color = [
    'var(--l)',
    '#71ff74',
    '#50cbff',
    '#c789ff',
    '#ffc64f',
    '#ff7561',
  ][tier]
  main.style.setProperty('--combo', color)
  $('#combo').textContent =
    (tier === 5 ? 'FEVER ' : '') +
    combo +
    ' på rad · ×' +
    [1, '1,5', 2, 3, 4, 5][tier]
  if (data.vibrate) navigator.vibrate?.(ok ? 9 : 35)
  if (reduced()) return
  const board = $('.board')
  if (!ok) {
    board.animate(
      [
        { transform: 'translateX(-7px)' },
        { transform: 'translateX(6px)' },
        { transform: 'none' },
      ],
      180,
    )
    return
  }
  for (let i = 0; i < 9; i++) {
    const el = document.createElement('b')
    el.className = i ? 'particle' : 'gain'
    if (!i) el.textContent = '+' + gain
    board.parentElement.append(el)
    const angle = (i * Math.PI) / 4
    el.animate(
      [
        { opacity: 1 },
        {
          opacity: 0,
          transform: i
            ? 'translate(' +
              Math.cos(angle) * 90 +
              'px,' +
              Math.sin(angle) * 70 +
              'px)'
            : 'translateY(-58px)',
        },
      ],
      560,
    ).onfinish = () => el.remove()
  }
}
function next() {
  clearTimeout(timer)
  const left = end - performance.now()
  if (left <= 0) return
  segment = Math.floor((60000 - left) / 10000)
  level = Math.min(5, Math.floor(correct / 4))
  kind = mode === 5 ? order[segment] : mode
  const board = $('.board'),
    hint = $('#hint'),
    title = $('#prompt')
  let n = kind === 0 && level >= 2 ? 4 : 3,
    locked = false
  board.innerHTML = ''
  board.onclick = null
  board.style.background = ''
  board.style.borderRadius = '20px'
  title.textContent = [
    'Treff lynet',
    'Husk rekkefølgen',
    'Velg det minste tallet',
    'Finn neste tall',
    'Treff blinken',
  ][kind]
  hint.textContent = names[kind] + ' · Trinn ' + (level + 1)
  function answer(ok) {
    if (
      locked ||
      performance.now() >= end ||
      !board.isConnected ||
      (mode === 5 && end - performance.now() <= 50000 - segment * 10000)
    )
      return
    locked = true
    clearTimeout(timer)
    combo = ok ? combo + 1 : 0
    max = Math.max(max, combo)
    const tier = levels.filter((x) => combo >= x).length - 1
    const gain = ok
      ? Math.round([10, 50, 14, 24, 10][kind] * [1, 1.5, 2, 3, 4, 5][tier])
      : 0
    if (!ok) misses++
    if (ok) correct++
    score += gain
    tone(ok ? 520 + Math.min(combo, 16) * 32 : 135)
    $('#points').textContent = score + ' poeng'
    feedback(ok, gain, tier)
    hint.innerHTML = ok
      ? '<em>+' + gain + '</em>'
      : '<span style="color:#ff7187">Bom!</span>'
    timer = setTimeout(next, ok ? 115 : 390)
  }
  function grid(count, cols, fn) {
    board.style.gridTemplateColumns = 'repeat(' + cols + ',1fr)'
    return Array.from({ length: count }, (_, i) => {
      let b = document.createElement('button')
      board.append(b)
      b.onclick = () => fn(i)
      return b
    })
  }
  if (kind === 4) {
    board.style.background = '#171a20'
    board.onclick = (e) => {
      if (e.target === board) answer(false)
    }
    const b = grid(1, 1, () => answer(true))[0],
      s = 26 - level * 2
    b.className = 'hit target'
    b.setAttribute('aria-label', 'Blink')
    b.style.cssText =
      'width:' +
      s +
      '%;height:' +
      s +
      '%;left:' +
      rand(100 - s) +
      '%;top:' +
      rand(100 - s) +
      '%'
    const destination = { left: rand(100 - s) + '%', top: rand(100 - s) + '%' }
    if (level >= 2 && !reduced())
      b.animate([{}, destination], {
        duration: 2600 - level * 250,
        fill: 'forwards',
      })
    timer = setTimeout(() => answer(false), 2400 - level * 220)
  } else if (kind === 0) {
    let k = rand(n * n),
      hits = level >= 2 && rand(3) === 0 ? 2 : 1
    const cells = grid(n * n, n, (i) => {
      if (i !== k) return answer(false)
      if (--hits === 0) return answer(true)
      cells[k].innerHTML = icon(0)
      tone(400)
    })
    cells[k].className = 'hit'
    cells[k].innerHTML = icon(0).repeat(hits)
    if (hits === 2) title.textContent = 'Trykk to ganger'
    if (level) cells[(k + 1 + rand(n * n - 1)) % (n * n)].innerHTML = icon(4)
    timer = setTimeout(() => answer(false), 1900 - level * 215)
  } else if (kind === 1) {
    let seq = Array.from({ length: 3 + Math.floor(level / 2) }, () => rand(9)),
      pos = 0,
      show = true
    let cells = grid(9, 3, (i) => {
      if (show || locked) return
      if (i !== seq[pos++]) return answer(false)
      tone(300 + i * 55)
      cells[i].animate(
        [{ background: '#bcff35' }, { background: '#17191f' }],
        220,
      )
      if (pos === seq.length) answer(true)
    })
    function flash(i) {
      if (i === seq.length) {
        show = false
        title.textContent = 'Gjenta mønsteret'
        return
      }
      let b = cells[seq[i]]
      b.className = 'hit'
      tone(300 + seq[i] * 55)
      timer = setTimeout(
        () => {
          b.className = ''
          timer = setTimeout(() => flash(i + 1), 125)
        },
        430 - level * 40,
      )
    }
    timer = setTimeout(() => flash(0), 330)
  } else {
    const logic = kind === 3
    let size = logic || level < 2 ? 4 : 9,
      values = new Set(),
      key
    if (logic && rand(2)) {
      const symbols = shuffle(['◆', '▲', '●', '■'])
      const pattern =
        level === 0 ? [0, 1] : level < 3 ? [0, 1, 2] : [0, 1, 0, 2]
      const line = Array.from(
        { length: 7 },
        (_, i) => symbols[pattern[i % pattern.length]],
      )
      key = line.pop()
      values = new Set(symbols)
      title.textContent = line.join(' ') + ' ?'
      hint.textContent = 'Logic · Finn neste symbol'
    } else if (logic) {
      const a = rand(15) + 1,
        d = 1 + rand(4 + level * 3),
        inc = level >= 2 ? 1 + rand(level) : 0
      const seq = Array.from(
        { length: 5 },
        (_, i) => a + d * i + (inc * i * (i - 1)) / 2,
      )
      key = seq.pop()
      title.textContent = seq.join(' · ') + ' · ?'
      hint.textContent = 'Logic · Finn neste tall'
      values.add(key)
    } else if (level && rand(2)) {
      let a = rand(10 + level * 6) + 10,
        b = rand(10) + 1,
        minus = rand(2)
      title.textContent = a + (minus ? ' − ' : ' + ') + b + ' = ?'
      key = minus ? a - b : a + b
      values.add(key)
    } else if (rand(2)) title.textContent = 'Velg det største tallet'
    while (values.size < size)
      values.add(
        key !== undefined ? key + rand(13) - 6 : rand(15 + level * 180) + 1,
      )
    const v = shuffle([...values])
    if (key === undefined)
      key = title.textContent.includes('største')
        ? Math.max(...v)
        : Math.min(...v)
    grid(size, Math.sqrt(size), (i) => answer(v[i] === key)).forEach(
      (b, i) => (b.textContent = v[i]),
    )
  }
}
function finish() {
  clearTimeout(timer)
  main.className = ''
  const record = score > data.best[mode],
    bonus = daily && score >= goal() && data.day !== day
  const before = badges().map((x) => x[1]),
    oldRank = rank()
  if (bonus) {
    data.streak = dateId(day) - dateId(data.day) === 1 ? data.streak + 1 : 1
    data.day = day
    data.days++
  }
  if (weekly) {
    if (data.weekly.id !== weekly) data.weekly = { id: weekly, best: 0 }
    data.weekly.best = Math.max(data.weekly.best, score)
  }
  const prize = weekly && score >= 500 && !data.weekly.claimed
  if (prize) data.weekly.claimed = true
  const xp = Math.ceil(score / 10) + (bonus ? 100 : 0) + (prize ? 300 : 0)
  data.xp += xp
  data.rounds++
  if (record) data.best[mode] = score
  data.peak = Math.max(max, data.peak)
  data.history = [...data.history, { mode, score, max, correct, misses }].slice(
    -30,
  )
  save()
  const unlocked = badges()
    .filter((x, i) => x[1] && !before[i])
    .map((x) => x[0])
  if (oldRank < rank()) unlocked.push('Nivå ' + rank())
  const target = rival?.score ?? (weekly ? 500 : daily ? goal() : null)
  main.innerHTML = `<header><h2>${names[mode]}</h2>${closeBtn}</header>
 <p>${record ? 'Ny personlig rekord!' : 'Rekord · ' + data.best[mode]}</p>
 <h1 class="${record ? 'record' : ''}">${score}</h1>
 <section class=metrics>${[
   [correct, 'Riktige'],
   [max, 'På rad'],
   [Math.round((correct * 100) / (correct + misses || 1)) + '%', 'Treff'],
 ]
   .map(([value, label]) => `<div><b>${value}</b>${label}</div>`)
   .join('')}</section>
 <p>${target !== null ? (rival ? (score > target ? 'Du vant!' : score === target ? 'Uavgjort' : 'Prøv igjen') : score >= target ? 'Fullført' : 'Mål') + ' · ' + target + ' poeng<br>' : ''}<em>+${xp} XP</em> ${unlocked.join(' · ')}</p>
 ${progress()}<button class=play onclick="start()">${icon(10)}Spill igjen</button>
 <div class=pair><button onclick="share(this)">Utfordre en venn</button><button onclick="card()">Resultatkort</button><button onclick="home()">Velg modus</button></div>`
  tone(record ? 660 : 440)
  if (record) timer = setTimeout(() => tone(990), 150)
}
async function share(button) {
  const url =
    location.href.split('#')[0] + '#duell-' + mode + '-' + seed + '-' + score
  try {
    if (navigator.share)
      await navigator.share({
        title: '60 Seconds',
        text: 'Slår du ' + score + ' i ' + names[mode] + '?',
        url,
      })
    else {
      await navigator.clipboard.writeText(url)
      button.textContent = 'Lenke kopiert ✓'
    }
  } catch (e) {
    if (e.name !== 'AbortError') prompt('Kopier duell-lenken', url)
  }
}
function openLink() {
  const match = location.hash.match(/^#duell-([0-5])-(\d{1,10})-(\d{1,7})$/)
  home()
  if (!match) return
  mode = +match[1]
  rival = { seed: +match[2], score: +match[3] }
  history.replaceState(null, '', location.pathname + location.search)
  main.innerHTML = `<header><h2>Venneduell</h2>${closeBtn}</header><h1>${rival.score}</h1><p>Slå denne poengsummen i ${names[mode]} på 60 sekunder.</p><button class=play onclick="start()">Ta utfordringen</button>`
}
function weekPage() {
  weekly = week()
  mode = 5
  const w = data.weekly.id === weekly ? data.weekly : { best: 0 }
  main.innerHTML = `<header><h2>Ukas utfordring</h2>${closeBtn}</header><h1>Mixed</h1><p>Få 500 poeng i én runde før mandag.<br>Ukerekord · ${w.best}</p><p><em>${w.claimed ? 'Fullført ✓' : '+300 XP'}</em></p><button class=play onclick="start()">Start utfordring</button>`
}
function chart() {
  const a = data.history.slice(-12),
    top = Math.max(1, ...a.map((x) => x.score))
  return a.length
    ? `<small>Siste runder · Eldste først</small><div class=chart>${a.map((x) => `<div style="height:${Math.max(4, (x.score / top) * 100)}%;background:${colors[x.mode]}" title="${names[x.mode]} · ${x.score}"></div>`).join('')}</div>`
    : ''
}
function badges() {
  return [
    ['Første runde', data.rounds >= 1],
    ['10 på rad', data.peak >= 10],
    ['Fever · 50 på rad', data.peak >= 50],
    ['Poeng i alle moduser', data.best.every(Boolean)],
    ['Tre daglige på rad', data.streak >= 3],
    ['1000 poeng i én runde', Math.max(...data.best) >= 1000],
  ]
}
function profile() {
  main.innerHTML = `<header><h2>${title()}</h2>${closeBtn}</header>${progress()}<p>${streak()} dager på rad · Beste combo ${data.peak}</p>
 <div class=panel>${badges()
   .map(
     ([label, ok]) => `<div class=row>${label}<em>${ok ? '✓' : '–'}</em></div>`,
   )
   .join('')}</div>
 <small>Neontema · Låses opp med nivå</small><div class=pair>${themes
   .map((color, i) => {
     const min = [1, 2, 5, 10][i]
     return `<button style="color:${color}" ${rank() < min ? 'disabled' : ''} onclick="data.theme=${i};save();document.body.style.setProperty('--l',themes[data.theme]);profile()">${i === data.theme ? '✓' : rank() >= min ? '●' : 'Nivå ' + min}</button>`
   })
   .join('')}</div>`
}
function menu() {
  main.innerHTML = `<header><h2>Meny</h2><small>v${version}</small>${closeBtn}</header>
 <button class=play onclick="profile()">${title()} · Nivå ${rank()}</button>
 <button onclick="stats()">${icon(8)} Statistikk</button>
 <button onclick="weekPage()">${icon(11)} Ukas utfordring</button>
 ${navigator.vibrate ? '<button onclick="data.vibrate=!data.vibrate;save();menu()">Vibrasjon · ' + (data.vibrate ? 'På' : 'Av') + '</button>' : ''}
 <button onclick="news()">Nytt i spillet</button>
 <button onclick="updateGame(this)">↻ Update game</button>
 <p role=status>Hent siste versjon. Rekorder og XP beholdes.</p>`
}
function news() {
  main.innerHTML = `<header><h2>Nytt i v${version}</h2>${closeBtn}</header><div class=panel><b>Hold comboen i gang</b><p>5, 10, 20, 30 og 50 på rad gir henholdsvis ×1,5, ×2, ×3, ×4 og ×5. En bom nullstiller bonusen.</p><b>Spill mot venner</b><p>Del en duell etter runden. Mixed bytter modus hvert tiende sekund.</p><b>Lås opp farger</b><p>Finn temaer og medaljer under nivået ditt i menyen. 500 XP gir ett nivå, opp til nivå 100.</p></div><button class=play onclick="menu()">Meny</button>`
}
openLink()
addEventListener('hashchange', openLink)
function showUpdate() {
  if (!$('.hero') || $('#updateNotice')) return
  main.insertAdjacentHTML(
    'beforeend',
    '<button id=updateNotice onclick="location.reload()">Ny versjon klar · Last inn</button>',
  )
}
if ('serviceWorker' in navigator) {
  const previous = navigator.serviceWorker.controller
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (previous) {
      updateReady = true
      showUpdate()
    }
  })
  navigator.serviceWorker
    .register('./sw.js', { updateViaCache: 'none' })
    .then((reg) => {
      document.addEventListener('visibilitychange', () => {
        if (!document.hidden) reg.update().catch(() => {})
      })
    })
    .catch(() => {})
}
async function updateGame(button) {
  const status = $('[role=status]')
  button.disabled = true
  status.textContent = 'Henter siste versjon …'
  try {
    const registration = await Promise.race([
      navigator.serviceWorker.ready,
      new Promise((_, reject) => setTimeout(reject, 8000)),
    ])
    registration.update().catch(() => {})
    const channel = new MessageChannel()
    const success = await new Promise((resolve) => {
      const timeout = setTimeout(() => resolve(false), 15000)
      channel.port1.onmessage = (e) => {
        clearTimeout(timeout)
        resolve(e.data)
      }
      registration.active.postMessage('refresh', [channel.port2])
    })
    if (!success) throw Error()
    if (button.isConnected) location.reload()
  } catch {
    status.textContent = 'Kunne ikke oppdatere. Sjekk nettet og prøv igjen.'
    button.disabled = false
  }
}
function card() {
  const c = document.createElement('canvas')
  c.width = 1080
  c.height = 1350
  const ctx = c.getContext('2d'),
    accent = themes[data.theme]
  ctx.fillStyle = '#090a0e'
  ctx.fillRect(0, 0, c.width, c.height)
  ctx.textAlign = 'center'
  function line(str, y, size, color = '#fff') {
    ctx.font = 'italic bold ' + size + 'px Arial'
    ctx.fillStyle = color
    ctx.fillText(str, 540, y, 990)
  }
  line('/// 60 SECONDS', 145, 62, accent)
  for (let i = 0; i < 60; i++) {
    ctx.save()
    ctx.translate(540, 650)
    ctx.rotate((i * Math.PI) / 30)
    ctx.fillRect(-5, -410, 10, i % 5 ? 28 : 50)
    ctx.restore()
  }
  line(names[mode].toUpperCase(), 525, 54)
  line(score, 730, 185, accent)
  line('POENG', 825, 44)
  line(correct + ' riktige   /   ' + max + ' på rad', 1160, 48)
  line('tbsolli.github.io/60secondsgame', 1260, 36, accent)
  const link = document.createElement('a')
  link.download = '60-seconds-' + score + '.png'
  link.href = c.toDataURL()
  link.click()
}
