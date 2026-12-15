import { openGame } from './game.js?v=2'

const hero = document.querySelector('#store .hero')
const image = hero.querySelector('.food')
const rig = document.createElement('div')
rig.className = 'food roll-rig'
rig.innerHTML = '<div class="roll-arm"></div>'
image.replaceWith(rig)
const arm = rig.firstChild
image.className = 'roll-picture'

// The photograph includes a loose drop of soy sauce. Give it its own gravity.
const drop = image.cloneNode()
drop.className = 'soy-drop'
drop.alt = ''
arm.append(image, drop)
const play = document.createElement('button')
play.className = 'roll-play'
play.setAttribute('aria-haspopup', 'dialog')
play.setAttribute('aria-label', 'Играть в Роллопад')
play.innerHTML = `<svg viewBox="0 0 42 32" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
<path fill="#fffdf5" d="M10 5Q15 3 21 5Q27 3 32 5C38 7 42 25 38 28Q35 31 30 25L27 22H15L11 26C6 32 1 29 2 22C3 15 4 7 10 5Z"/>
<path d="M13 10v8M9 14h8"/>
<circle cx="26" cy="16" r="2.1" fill="#fd654b" stroke-width="1.6"/>
<circle cx="32" cy="12" r="2.1" fill="#fd654b" stroke-width="1.6"/></svg>Играть`
hero.append(play)
play.onclick = arm.onclick = () => openGame()

const motion = matchMedia('(prefers-reduced-motion: reduce)')
hero.addEventListener('pointermove', (event) => {
  if (motion.matches || event.pointerType !== 'mouse') return
  const rect = hero.getBoundingClientRect()
  arm.style.setProperty('--tilt', (0.5 - (event.clientY - rect.top) / rect.height) * 5 + 'deg')
  arm.style.setProperty('--reach', (1 - (event.clientX - rect.left) / rect.width) * 2.8 + '%')
})
hero.addEventListener('pointerleave', () => {
  arm.style.removeProperty('--tilt')
  arm.style.removeProperty('--reach')
})
if ('IntersectionObserver' in window) {
  new IntersectionObserver(([entry]) => hero.classList.toggle('roll-away', !entry.isIntersecting)).observe(hero)
}
function routeGame() {
  const match = location.hash.match(/^#game(?:\/(sasha|kristina))?$/)
  if (match) openGame(match[1])
  else document.querySelector('#roll-game[open]')?.close()
}
routeGame()
window.addEventListener('hashchange', routeGame)
