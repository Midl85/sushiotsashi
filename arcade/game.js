import { chef, singer, pieceArt, icon, pieceIcon } from './art.js?v=2'

const seconds = 30
const heroKey = 'sushiotsashi:roll-rain:hero'
const heroes = {
  sasha: {
    name: 'Саша',
    label: 'Ловит роллы',
    play: 'Играть за Сашу',
    art: chef,
    pieces: ['salmon-roll', 'maki-roll', 'gold-roll'],
    result: 'Съедено роллов',
    record: 'sushiotsashi:roll-rain:best',
  },
  kristina: {
    name: 'Кристина',
    label: 'Ловит ноты',
    play: 'Играть за Кристину',
    art: singer,
    pieces: ['pink-note', 'blue-note', 'gold-note'],
    result: 'Поймано нот',
    record: 'sushiotsashi:note-rain:best',
  },
}
// Each catch advances one step. Gold notes add a second, higher voice.
const melody = [0, 4, 7, 9, 7, 12, 9, 7, 4, 2, 4, 7, 9, 4, 2, 0]
const pitch = (step) => 392 * Math.pow(2, step / 12)

function heroCard([id, hero]) {
  return `<button class="hero-card" data-choice="${id}" type="button" aria-pressed="false">
    <span class="hero-portrait">${hero.art}</span>
    <span class="hero-caption"><b>${hero.name}</b><span>${pieceIcon(hero.pieces[0])}${hero.label}</span></span>
    <span class="hero-check">${icon('check')}</span>
  </button>`
}
const clamp = (x, min, max) => Math.min(max, Math.max(min, x))
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
let game

export function openGame(hero) {
  game ??= createGame()
  game.open(hero)
}

function createGame() {
  const box = document.createElement('dialog')
  box.id = 'roll-game'
  box.setAttribute('aria-label', 'Роллопад')
  box.innerHTML = `
    <div class="roll-world">
      ${pieceArt}
      <div class="roll-clouds"></div>
      <div class="stage-lights" aria-hidden="true"></div>
      <div class="roll-field" tabindex="-1">
        <div class="roll-player"></div>
        <div class="falling" aria-hidden="true"></div>
      </div>
      <div class="roll-panel">
        <h2>Роллопад</h2>
        <p class="roll-help" id="roll-help"></p>
        <div class="hero-picker" role="group" aria-labelledby="roll-help">
          ${Object.entries(heroes).map(heroCard).join('')}
        </div>
        <div class="roll-values" aria-live="polite"></div>
        <div class="roll-controls">
          <button class="roll-start"></button>
          <a class="roll-menu" href="#catalog">К меню</a>
        </div>
        <button class="roll-switch">Сменить героя</button>
        <p class="roll-guide">${icon('steer')} <span></span></p>
      </div>
      <div class="roll-hud">
        <span class="roll-best" aria-live="polite">${icon('crown')} Рекорд <b></b></span>
        <span class="roll-score"><b aria-label="Очки"></b></span>
        <span class="roll-time">${icon('clock')}<b></b></span>
        <button class="roll-audio" aria-label="Звук" aria-pressed="false">${icon('silent')}</button>
        <button class="roll-pause" aria-label="Пауза">${icon('pause')}</button>
        <button class="roll-exit" aria-label="Закрыть игру">${icon('close')}</button>
      </div>
      <div class="roll-progress"></div>
    </div>`
  document.body.append(box)
  const find = (selector) => box.querySelector(selector)
  const field = find('.roll-field')
  const player = find('.roll-player')
  const picker = find('.hero-picker')
  const changeHero = find('.roll-switch')
  const values = find('.roll-values')
  const cards = [...picker.querySelectorAll('button')]
  let hero, eyes
  const isSinger = () => hero === heroes.kristina
  const layer = find('.falling')
  const scoreLabel = find('.roll-score b')
  const timer = find('.roll-time b')
  const progress = find('.roll-progress')
  const start = find('.roll-start')
  const pause = find('.roll-pause')
  const audio = find('.roll-audio')
  const menu = find('.roll-menu')

  const keys = new Set()
  const pieces = []
  let width, height, size, catchY, radius, pieceSize
  let frame, lastTime, elapsed, nextDrop, score, caught, reaction
  let x, target, previousLane, count
  // Keep the two records separate even when local storage is unavailable.
  const records = new Map()
  const readBest = () => Math.max(records.get(hero) || 0, Number(readState(hero.record, 0)) || 0)
  let sound,
    enabled = false

  function chime(hz, delay = 0, musical = false) {
    if (!enabled) return
    const tone = sound.createOscillator()
    const envelope = sound.createGain()
    const at = sound.currentTime + delay
    tone.frequency.setValueAtTime(hz, at)
    const duration = musical ? 0.58 : 0.19
    if (!musical) tone.frequency.exponentialRampToValueAtTime(hz * 1.32, at + 0.085)
    envelope.gain.setValueAtTime(0, at)
    envelope.gain.linearRampToValueAtTime(0.08, at + 0.008)
    envelope.gain.exponentialRampToValueAtTime(0.0001, at + duration)
    tone.connect(envelope).connect(sound.destination)
    tone.start(at)
    tone.stop(at + duration + 0.01)
  }
  audio.hidden = !(window.AudioContext || window.webkitAudioContext)
  audio.onclick = () => {
    sound ??= new (window.AudioContext || window.webkitAudioContext)()
    enabled = !enabled
    audio.setAttribute('aria-pressed', String(enabled))
    audio.innerHTML = icon(enabled ? 'sound' : 'silent')
    if (enabled) {
      sound.resume()
      if (isSinger()) chime(pitch(7), 0, true)
      else chime(700)
    }
  }

  function selectHero(id) {
    hero = heroes[id]
    box.dataset.hero = id
    for (const card of cards) card.setAttribute('aria-pressed', String(card.dataset.choice === id))
    player.innerHTML = hero.art
    eyes = player.querySelector('.avatar-gaze')
    field.setAttribute(
      'aria-label',
      hero.name + ' ' + hero.label.toLowerCase() + '. Управляй пальцем, мышью или стрелками.',
    )
    const [regular, , bonus] = hero.pieces
    find('.roll-score svg')?.remove()
    scoreLabel.insertAdjacentHTML('beforebegin', pieceIcon(regular))
    find('.roll-best b').textContent = readBest()
    values.innerHTML = `<span>${pieceIcon(regular)}+10</span>
      <span>${pieceIcon(bonus)}+30</span>
      <span>${icon('clock')}${seconds} с</span>`
    start.innerHTML = icon('play') + hero.play
  }

  for (const card of cards) {
    card.onclick = () => {
      const id = card.dataset.choice
      if (box.dataset.hero === id) return
      selectHero(id)
      persist(heroKey, id)
      if (location.hash.startsWith('#game/')) history.replaceState(null, '', '#game/' + id)
      if (isSinger()) chime(pitch(4), 0, true)
      else chime(540)
    }
  }
  box.addEventListener('keydown', (e) => {
    if (box.dataset.state !== 'intro') return
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
    e.preventDefault()
    const next = cards.find((card) => card.dataset.choice !== box.dataset.hero)
    next.focus({ preventScroll: true })
    next.click()
  })

  function showState(state) {
    cancelAnimationFrame(frame)
    keys.clear()
    box.dataset.state = state
    const playing = state === 'play'
    const paused = state === 'pause'
    const result = state === 'end'
    picker.hidden = state !== 'intro'
    changeHero.hidden = !paused && !result
    field.hidden = state === 'intro'
    find('.roll-panel').hidden = playing
    pause.hidden = !playing
    find('.roll-score').hidden = !playing
    find('.roll-time').hidden = !playing
    find('.roll-best').hidden = playing
    find('.roll-best b').textContent = readBest()
    if (result) start.innerHTML = icon('again') + 'Ещё раз'
    if (paused) start.innerHTML = icon('play') + 'Продолжить'
    menu.hidden = !result
    if (!playing) {
      find('.roll-guide span').textContent = matchMedia('(pointer:coarse)').matches
        ? 'Води пальцем по экрану'
        : 'Управляй мышью или стрелками'
      layer.replaceChildren()
      player.classList.remove('roll-caught', 'roll-ready')
      eyes.style.transform = ''
      if (!paused) pieces.length = 0
      player.style.transform = ''
      start.focus({ preventScroll: true })
    } else {
      field.focus({ preventScroll: true })
      lastTime = performance.now()
      frame = requestAnimationFrame(tick)
    }
  }

  function intro(id) {
    find('h2').textContent = 'Роллопад'
    find('.roll-help').textContent = 'Выбери героя'
    selectHero(id === 'kristina' ? 'kristina' : 'sasha')
    showState('intro')
  }

  function open(id) {
    if (box.open) {
      if (id && box.dataset.state === 'intro') intro(id)
      return
    }
    box.showModal()
    intro(id ?? readState(heroKey, 'sasha'))
  }

  function measure() {
    width = field.clientWidth
    height = field.clientHeight
    size = player.offsetWidth
    // Anchor collisions to the chef's mouth or the singer's raised microphone.
    catchY = height - size * (isSinger() ? 0.265 : 0.305)
    pieceSize = size * 0.51
    radius = size * 0.27
    field.style.setProperty('--maki', pieceSize + 'px')
  }
  const limit = (pos) => clamp(pos, (size * 0.39) / width, 1 - (size * 0.39) / width)
  function steer(e) {
    if (!e.isPrimary || box.dataset.state !== 'play') return
    target = limit((e.clientX - field.getBoundingClientRect().left) / width)
  }
  field.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary) return
    field.setPointerCapture(e.pointerId)
    steer(e)
  })
  field.addEventListener('pointermove', steer)
  const movement = ['ArrowLeft', 'ArrowRight', 'KeyA', 'KeyD']
  box.addEventListener('keydown', (e) => {
    if (movement.includes(e.code) && box.dataset.state === 'play') {
      e.preventDefault()
      keys.add(e.code)
    }
    if (e.code === 'KeyP' || (e.code === 'Space' && e.target === field)) {
      e.preventDefault()
      if (e.repeat) return
      if (box.dataset.state === 'play') pauseRound()
      else if (box.dataset.state === 'pause') startRound()
    }
  })
  box.addEventListener('keyup', (e) => keys.delete(e.code))

  function spawn(travel) {
    // Limit horizontal jumps so the next piece is reachable even by keyboard.
    const inset = (size * 0.46) / width
    let lane = 0.5
    if (count) {
      lane = inset + Math.random() * (1 - inset * 2)
      if (Math.abs(lane - previousLane) < 0.17) lane = previousLane + (previousLane > 0.5 ? -0.23 : 0.23)
      lane = clamp(lane, previousLane - 0.52, previousLane + 0.52)
    }
    previousLane = lane
    const gold = ++count % 6 === 0
    const kind = hero.pieces[gold ? 2 : count % 2 ? 0 : 1]
    const node = document.createElement('div')
    node.className = 'roll-piece ' + (gold ? 'gold' : kind)
    node.innerHTML = pieceIcon(kind)
    layer.append(node)
    const speed = elapsed / seconds
    pieces.push({ lane, node, gold, born: elapsed, travel, spin: Math.random() > 0.5 ? 1 : -1 })
    nextDrop = elapsed + 0.84 - speed * 0.39
  }

  function collect(piece) {
    const value = piece.gold ? 30 : 10
    score += value
    caught++
    scoreLabel.textContent = score
    reaction = isSinger() ? 0.31 : 0.2
    if (isSinger()) {
      const step = melody[(caught - 1) % melody.length]
      chime(pitch(step), 0, true)
      if (piece.gold) chime(pitch(step + 7), 0.075, true)
    } else {
      chime(piece.gold ? 880 : 420 + (caught % 3) * 78)
      if (piece.gold) chime(1180, 0.075)
    }
    const bubble = document.createElement('span')
    bubble.className = 'roll-pop'
    bubble.textContent = '+' + value
    bubble.style.left = clamp(x * width, 38, width - 38) + 'px'
    bubble.style.top = height - size + 'px'
    layer.append(bubble)
    bubble.addEventListener('animationend', () => bubble.remove(), { once: true })
  }

  function drawPlayer() {
    player.style.transform = `translateX(${x * width - size / 2}px)`
  }

  function tick(now) {
    const dt = Math.max(0, (now - lastTime) / 1000)
    elapsed += dt
    lastTime = now
    if (elapsed >= seconds) return finish()
    reaction -= dt
    const left = keys.has('ArrowLeft') || keys.has('KeyA')
    const right = keys.has('ArrowRight') || keys.has('KeyD')
    if (left || right) target = limit(x + (Number(right) - Number(left)) * dt * 1.13)
    x = limit(x + clamp(target - x, -dt * 2.7, dt * 2.7))
    drawPlayer()
    const travel = 2.05 - (elapsed / seconds) * 0.88
    if (elapsed >= nextDrop && elapsed + travel < seconds) spawn(travel)
    let ready = false
    for (let i = pieces.length - 1; i >= 0; i--) {
      const item = pieces[i]
      const t = (elapsed - item.born) / item.travel
      const px = limit(item.lane) * width
      // Constant downward acceleration, with travel normalised to the catch point.
      const py = (catchY + pieceSize * 0.5) * (0.38 * t + 0.62 * t * t) - pieceSize * 0.5
      const near = Math.abs(px - x * width) <= radius
      const dy = catchY - py
      if (near && dy < size * 0.65 && dy > 0) ready = true
      if (t >= 1 && t - dt / item.travel < 1 && near) {
        collect(item)
      } else if (py < height + pieceSize) {
        const pull = near && dy > 0 ? clamp(1 - dy / (pieceSize * 0.8), 0, 1) : 0
        const tilt = reduced.matches ? 0 : (isSinger() ? 14 * Math.sin(t * 7) : t * 155 - 25) * item.spin
        item.node.style.transform = `translate3d(${px + (x * width - px) * pull}px,${py}px,0) translate(-50%,-50%) rotate(${tilt}deg) scale(${1 - 0.52 * pull})`
        continue
      }
      item.node.remove()
      pieces.splice(i, 1)
    }
    const look = pieces[0]?.lane ?? x
    eyes.style.transform = 'translateX(' + clamp((look - x) * 24, -4, 4) + 'px)'
    player.classList.toggle('roll-ready', ready)
    player.classList.toggle('roll-caught', reaction > 0)
    progress.style.transform = 'scaleX(' + (1 - elapsed / seconds) + ')'
    const timeLabel = Math.ceil(seconds - elapsed) + ' с'
    if (timer.textContent !== timeLabel) timer.textContent = timeLabel
    frame = requestAnimationFrame(tick)
  }

  function startRound() {
    if (box.dataset.state !== 'pause') {
      persist(heroKey, box.dataset.hero)
      x = target = 0.5
      elapsed = caught = score = count = nextDrop = reaction = 0
      scoreLabel.textContent = '0'
      timer.textContent = seconds + ' с'
    } else {
      for (const piece of pieces) layer.append(piece.node)
      target = x
    }
    showState('play')
    measure()
    drawPlayer()
    if (isSinger()) chime(pitch(7) / 2, 0, true)
    else chime(560)
  }

  function pauseRound() {
    if (!box.open || box.dataset.state !== 'play') return
    find('h2').textContent = 'Пауза'
    find('.roll-help').textContent = 'Очки · ' + score + '    /    Осталось ' + Math.ceil(seconds - elapsed) + ' с'
    showState('pause')
  }
  function finish() {
    const high = score > readBest()
    if (high) {
      records.set(hero, score)
      persist(hero.record, score)
    }
    find('h2').textContent = high ? 'Рекорд!' : 'Время!'
    find('.roll-help').textContent = hero.result + ' — ' + caught
    showState('end')
    values.innerHTML = icon('crown') + '<strong>' + score + '</strong> очков'
    chime(523)
    chime(659, 0.1)
    chime(784, 0.2)
  }
  start.onclick = startRound
  changeHero.onclick = () => intro(box.dataset.hero)
  pause.onclick = pauseRound
  find('.roll-exit').onclick = () => box.close()
  menu.onclick = () => box.close()
  box.addEventListener('click', (e) => {
    if (e.target === box) box.close()
  })
  box.addEventListener('close', () => {
    cancelAnimationFrame(frame)
    pieces.length = 0
    layer.replaceChildren()
    if (/^#game(?:\/(?:sasha|kristina))?$/.test(location.hash))
      history.replaceState(null, '', location.pathname + location.search)
  })
  window.addEventListener('blur', pauseRound)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pauseRound()
  })
  new ResizeObserver(() => {
    if (box.open && box.dataset.state === 'play') measure()
  }).observe(field)
  return { open }
}
