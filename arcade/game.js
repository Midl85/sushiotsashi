import { chef, foodArt, icon, roll } from './art.js'

const seconds = 30
const recordKey = 'sushiotsashi:roll-rain:best'
const clamp = (x, min, max) => Math.min(max, Math.max(min, x))
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
let game

export function openGame() {
  game ??= createGame()
  game.open()
}

function createGame() {
  const box = document.createElement('dialog')
  box.id = 'roll-game'
  box.setAttribute('aria-label', 'Роллопад')
  box.innerHTML = `
    <div class="roll-world">
      ${foodArt}
      <div class="roll-clouds"></div>
      <div class="roll-field" tabindex="-1" aria-label="Лови роллы. Двигайся пальцем, мышью или стрелками.">
        <div class="roll-player">${chef}</div>
        <div class="falling" aria-hidden="true"></div>
      </div>
      <div class="roll-panel">
        <h2>Роллопад</h2>
        <p class="roll-help"></p>
        <div class="roll-values" aria-live="polite">
          <span>${roll('salmon')}+10</span>
          <span>${roll('gold')}+30</span>
        </div>
        <div class="roll-controls">
          <button class="roll-start"></button>
          <a class="roll-menu" href="#catalog">К меню</a>
        </div>
        <p class="roll-guide">${icon('steer')} <span></span></p>
      </div>
      <div class="roll-hud">
        <span class="roll-best">${icon('crown')} Рекорд <b></b></span>
        <span class="roll-score">${roll('salmon')}<b aria-label="Очки"></b></span>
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
  const eyes = find('.chef-gaze')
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
  let width, height, size, mouthY, radius, pieceSize
  let frame, lastTime, elapsed, nextDrop, score, eaten, remainingBite
  let x, target, previousLane, count
  let best = 0
  const readBest = () => Math.max(best, Number(readState(recordKey, 0)) || 0)
  let sound,
    enabled = false

  function chime(hz, delay = 0) {
    if (!enabled) return
    const tone = sound.createOscillator()
    const envelope = sound.createGain()
    const at = sound.currentTime + delay
    tone.frequency.setValueAtTime(hz, at)
    tone.frequency.exponentialRampToValueAtTime(hz * 1.32, at + 0.085)
    envelope.gain.setValueAtTime(0, at)
    envelope.gain.linearRampToValueAtTime(0.08, at + 0.008)
    envelope.gain.exponentialRampToValueAtTime(0.0001, at + 0.19)
    tone.connect(envelope).connect(sound.destination)
    tone.start(at)
    tone.stop(at + 0.2)
  }
  audio.hidden = !(window.AudioContext || window.webkitAudioContext)
  audio.onclick = () => {
    sound ??= new (window.AudioContext || window.webkitAudioContext)()
    enabled = !enabled
    audio.setAttribute('aria-pressed', String(enabled))
    audio.innerHTML = icon(enabled ? 'sound' : 'silent')
    if (enabled) {
      sound.resume()
      chime(700)
    }
  }

  function showState(state) {
    cancelAnimationFrame(frame)
    keys.clear()
    box.dataset.state = state
    const playing = state === 'play'
    const paused = state === 'pause'
    const result = state === 'end'
    find('.roll-panel').hidden = playing
    pause.hidden = !playing
    find('.roll-score').hidden = !playing
    find('.roll-time').hidden = !playing
    find('.roll-best').hidden = playing
    find('.roll-best b').textContent = best
    start.innerHTML = result ? icon('again') + 'Ещё раз' : icon('play') + (paused ? 'Продолжить' : 'Начать игру')
    menu.hidden = !result
    if (!playing) {
      find('.roll-guide span').textContent = matchMedia('(pointer:coarse)').matches
        ? 'Води пальцем по экрану'
        : 'Управляй мышью или стрелками'
      layer.replaceChildren()
      player.classList.remove('chewing', 'hungry')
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

  function open() {
    if (box.open) return
    best = readBest()
    find('h2').textContent = 'Роллопад'
    find('.roll-help').textContent = 'Накорми Сашу роллами за 30 секунд'
    box.showModal()
    showState('intro')
  }

  function measure() {
    width = field.clientWidth
    height = field.clientHeight
    size = player.offsetWidth
    // SVG mouth centre (100,139) in the 200 x 200 chef drawing.
    mouthY = height - size * 0.305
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
    const kind = ++count % 6 === 0 ? 'gold' : count % 2 ? 'salmon' : 'maki'
    const node = document.createElement('div')
    node.className = 'roll-piece ' + kind
    node.innerHTML = roll(kind)
    layer.append(node)
    const speed = elapsed / seconds
    pieces.push({ lane, node, gold: kind === 'gold', born: elapsed, travel, spin: Math.random() > 0.5 ? 1 : -1 })
    nextDrop = elapsed + 0.84 - speed * 0.39
  }

  function bite(piece) {
    const value = piece.gold ? 30 : 10
    score += value
    eaten++
    scoreLabel.textContent = score
    remainingBite = 0.2
    chime(piece.gold ? 880 : 420 + (eaten % 3) * 78)
    if (piece.gold) chime(1180, 0.075)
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
    remainingBite -= dt
    const left = keys.has('ArrowLeft') || keys.has('KeyA')
    const right = keys.has('ArrowRight') || keys.has('KeyD')
    if (left || right) target = limit(x + (Number(right) - Number(left)) * dt * 1.13)
    x = limit(x + clamp(target - x, -dt * 2.7, dt * 2.7))
    drawPlayer()
    const travel = 2.05 - (elapsed / seconds) * 0.88
    if (elapsed >= nextDrop && elapsed + travel < seconds) spawn(travel)
    let hungry = false
    for (let i = pieces.length - 1; i >= 0; i--) {
      const item = pieces[i]
      const t = (elapsed - item.born) / item.travel
      const px = limit(item.lane) * width
      // Constant downward acceleration, with travel normalised to the mouth.
      const py = (mouthY + pieceSize * 0.5) * (0.38 * t + 0.62 * t * t) - pieceSize * 0.5
      const near = Math.abs(px - x * width) <= radius
      const dy = mouthY - py
      if (near && dy < size * 0.65 && dy > 0) hungry = true
      if (t >= 1 && t - dt / item.travel < 1 && near) {
        bite(item)
      } else if (py < height + pieceSize) {
        const pull = near && dy > 0 ? clamp(1 - dy / (pieceSize * 0.8), 0, 1) : 0
        const tilt = reduced.matches ? 0 : (t * 155 - 25) * item.spin
        item.node.style.transform = `translate3d(${px + (x * width - px) * pull}px,${py}px,0) translate(-50%,-50%) rotate(${tilt}deg) scale(${1 - 0.52 * pull})`
        continue
      }
      item.node.remove()
      pieces.splice(i, 1)
    }
    const look = pieces[0]?.lane ?? x
    eyes.style.transform = 'translateX(' + clamp((look - x) * 24, -4, 4) + 'px)'
    player.classList.toggle('hungry', hungry)
    player.classList.toggle('chewing', remainingBite > 0)
    progress.style.transform = 'scaleX(' + (1 - elapsed / seconds) + ')'
    const timeLabel = Math.ceil(seconds - elapsed) + ' с'
    if (timer.textContent !== timeLabel) timer.textContent = timeLabel
    frame = requestAnimationFrame(tick)
  }

  function startRound() {
    if (box.dataset.state !== 'pause') {
      x = target = 0.5
      elapsed = eaten = score = count = nextDrop = remainingBite = 0
      scoreLabel.textContent = '0'
      timer.textContent = seconds + ' с'
    } else {
      for (const piece of pieces) layer.append(piece.node)
      target = x
    }
    showState('play')
    measure()
    drawPlayer()
    chime(560)
  }

  function pauseRound() {
    if (!box.open || box.dataset.state !== 'play') return
    find('h2').textContent = 'Пауза'
    find('.roll-help').textContent = 'Очки · ' + score + '    /    Осталось ' + Math.ceil(seconds - elapsed) + ' с'
    showState('pause')
  }
  function finish() {
    best = readBest()
    const high = score > best
    if (high) {
      best = score
      persist(recordKey, score)
    }
    find('h2').textContent = high ? 'Рекорд!' : 'Время!'
    find('.roll-help').textContent = 'Съедено роллов — ' + eaten
    showState('end')
    find('.roll-values').innerHTML = icon('crown') + '<strong>' + score + '</strong> очков'
    chime(523)
    chime(659, 0.1)
    chime(784, 0.2)
  }
  const values = find('.roll-values').innerHTML
  start.onclick = () => {
    find('.roll-values').innerHTML = values
    startRound()
  }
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
    find('.roll-values').innerHTML = values
    if (location.hash === '#game') history.replaceState(null, '', location.pathname + location.search)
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
