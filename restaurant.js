const restaurant = $('#restaurant')
const storePage = $('#store')
const booking = $('#booking')
const gallery = [...document.querySelectorAll('[data-room] img')]
$('#directions').href += '?text=' + encodeURIComponent(address)

function highlightTab(active) {
  const visit = $('header .visit')
  if (active === 'restaurant') visit.setAttribute('aria-current', 'page')
  else visit.removeAttribute('aria-current')
  document.querySelectorAll('[data-tab]').forEach((button) => {
    if (button.dataset.tab === active) button.setAttribute('aria-current', 'page')
    else button.removeAttribute('aria-current')
  })
}
function showStore() {
  storePage.hidden = false
  restaurant.hidden = true
  document.title = 'Мастерская Суши от Саши — доставка суши и роллов в Ступино'
}
function route() {
  const hash = location.hash
  if (hash.startsWith('#set=')) {
    showStore()
    highlightTab('menu')
    return
  }
  if (modal.open) modal.close()
  if (hash === '#restaurant' || hash === '#booking') {
    storePage.hidden = true
    restaurant.hidden = false
    document.title = 'Ресторан в Ступино — Мастерская Суши от Саши'
    highlightTab('restaurant')
    if (hash === '#booking') booking.scrollIntoView()
    else window.scrollTo({ top: 0, behavior: 'instant' })
    return
  }
  showStore()
  if (hash === '#favorites') select('Избранное')
  else if (hash === '#catalog') {
    if (cat === 'Избранное' || search.value) select(cats[0])
    else {
      highlightTab('menu')
      $('#catalog').scrollIntoView()
    }
  } else {
    if (cat === 'Избранное') {
      cat = cats[0]
      search.value = ''
      render()
    }
    highlightTab('menu')
    window.scrollTo({ top: 0, behavior: 'instant' })
  }
}
window.addEventListener('hashchange', route)
document.querySelectorAll('.tabbar a,.visit,.return,.hero-actions a,.room-top a').forEach((link) => {
  link.addEventListener('click', (e) => {
    if (link.hash === location.hash) {
      e.preventDefault()
      route()
    }
  })
})
route()

function openPhoto(index) {
  const position = (index + gallery.length) % gallery.length
  const photo = gallery[position]
  modal.dataset.photo = position
  if (modal.open && modal.dataset.view === 'gallery') {
    const image = $('.expanded')
    image.src = photo.getAttribute('src')
    image.alt = photo.alt
    $('.gallery-controls span').textContent = position + 1 + ' / ' + gallery.length
    return
  }
  show(
    `<h2 class="sr-only">Фото ресторана</h2>
 <img class="expanded" src="${photo.getAttribute('src')}" alt="${photo.alt}">
 <div class="gallery-controls">
 <button class="round" data-direction="-1" aria-label="Предыдущее фото">${icon('back')}</button>
 <span aria-live="polite">${position + 1} / ${gallery.length}</span>
 <button class="round" data-direction="1" aria-label="Следующее фото">${icon('right')}</button>
 </div>`,
    'gallery',
  )
}
function movePhoto(direction) {
  openPhoto(Number(modal.dataset.photo) + direction)
}
document
  .querySelectorAll('[data-room]')
  .forEach((button) => (button.onclick = () => openPhoto(+button.dataset.room)))
content.addEventListener('click', (event) => {
  const button = event.target.closest('[data-direction]')
  if (button) movePhoto(+button.dataset.direction)
})
modal.addEventListener('keydown', (event) => {
  if (modal.dataset.view !== 'gallery') return
  if (event.key === 'ArrowRight') movePhoto(1)
  if (event.key === 'ArrowLeft') movePhoto(-1)
})
let touchStart
modal.addEventListener(
  'touchstart',
  (event) => {
    touchStart = event.touches[0].clientX
  },
  { passive: true },
)
modal.addEventListener('touchend', (event) => {
  if (modal.dataset.view !== 'gallery') return
  const distance = touchStart - event.changedTouches[0].clientX
  if (Math.abs(distance) > 60) movePhoto(Math.sign(distance))
})

// All booking details stay in the page until the guest chooses a handoff.
const localTime = () =>
  new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Europe/Moscow',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(new Date())
const dateField = $('#date')
const today = localTime()
dateField.min = today.slice(0, 10)
const firstVisit = new Date(dateField.min + 'T00:00:00Z')
if (today.slice(11) >= '22:59') firstVisit.setUTCDate(firstVisit.getUTCDate() + 1)
dateField.value = firstVisit.toISOString().slice(0, 10)
dateField.addEventListener('focus', () => {
  dateField.min = localTime().slice(0, 10)
})
booking.addEventListener('input', () => {
  for (const field of booking.querySelectorAll('input')) field.setCustomValidity('')
})
booking.addEventListener('submit', (e) => {
  e.preventDefault()
  const guest = $('#guest').value.trim(),
    phone = $('#tel').value.trim(),
    party = Number($('#guests').value)
  const notes = $('#notes').value.trim()
  const date = dateField.value,
    time = $('#time').value
  const now = localTime()
  dateField.min = now.slice(0, 10)
  if (date + ' ' + time <= now) $('#time').setCustomValidity('Выберите будущее время по Москве.')
  else if (time < '11:00' || time >= '23:00')
    $('#time').setCustomValidity('Ресторан открыт с 11:00 до 23:00. Выберите время в этом промежутке.')
  if (!guest) $('#guest').setCustomValidity('Укажите ваше имя.')
  if (!/^\+?[\d\s()-]+$/.test(phone) || !/^\d{10,15}$/.test(phone.replace(/\D/g, '')))
    $('#tel').setCustomValidity('Укажите номер с кодом города или страны.')
  if (!booking.reportValidity()) return
  const message = [
    'Здравствуйте! Хочу забронировать столик.',
    date.split('-').reverse().join('.') + ', ' + time + ' мск',
    'Гостей: ' + party,
    guest + ', ' + phone,
    notes,
    'Подтвердите, пожалуйста, бронь.',
  ]
    .filter(Boolean)
    .join('\n')
  show(
    `<h2>Заявка на столик</h2><p class="message"></p>
 <p class="muted">Для WhatsApp скопируйте заявку и вставьте её в чат кафе. В SMS проверьте текст перед отправкой.</p>
 <button class="step" id="copy-booking">Скопировать заявку</button>
 ${wa}
 <a class="sms" id="sms-link">Открыть SMS с заявкой ↗</a>
 <p class="muted">Отправьте сообщение и дождитесь подтверждения ресторана.</p>
 <button class="edit-request">Изменить данные</button>`,
    'reservation',
  )
  $('.message').textContent = message
  $('#copy-booking').onclick = () => copyText($('#copy-booking'), message, 'Скопировано ✓')
  const ios =
    /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  $('#sms-link').href = 'sms:+79671607000' + (ios ? '&' : '?') + 'body=' + encodeURIComponent(message)
  $('.edit-request').onclick = () => modal.close()
})
