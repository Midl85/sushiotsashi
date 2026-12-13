const $ = (s) => document.querySelector(s)
const paths = {
  clock: 'M12 2a10 10 0 1 1 0 20 10 10 0 1 1 0-20ZM12 6v6l4 2',
  grid: 'M4 3h4q2 0 2 2v3q0 2-2 2H5q-2 0-2-2V5q0-2 1-2ZM15 3h4q2 0 2 2v3q0 2-2 2h-4q-1 0-1-2V5q0-2 1-2ZM5 14h3q2 0 2 2v3q0 2-2 2H5q-2 0-2-2v-3q0-2 2-2ZM16 14h3q2 0 2 2v3q0 2-2 2h-3q-2 0-2-2v-3q0-2 2-2Z',
  store:
    'M4 12v9h16v-9M5 3h14l3 6a3.3 3.3 0 0 1-6.6 0 3.4 3.4 0 0 1-6.8 0A3.3 3.3 0 0 1 2 9L5 3ZM9 9l1-6m5 6-1-6m-5 18v-6h6v6',
  calendar: 'M6 5h12q3 0 3 3v10q0 3-3 3H6q-3 0-3-3V8q0-3 3-3ZM8 3v4m8-4v4M3 10h18m-13 5 3 3 5-5',
  expand: 'M9 4H4v5m11-5h5v5M9 20H4v-5m11 5h5v-5',
  phone: 'M6 3H4Q2 3 3 8c1 6 7 12 13 13q5 1 5-1v-4l-5-2-2 2a14 14 0 0 1-6-6l2-2-2-5Z',

  die: 'M7 3h10q4 0 4 4v10q0 4-4 4H7q-4 0-4-4V7q0-4 4-4ZM8 8h.6v.6H8zM15.4 15.4h.6v.6h-.6zM11.7 11.7h.6v.6h-.6Z',
  right: 'M4 12h16M14 6l6 6-6 6',
  back: 'M20 12H4M10 6l-6 6 6 6',
  share: 'M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7L12 5M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7L12 19',
  swap: 'M3 7h3c5 0 7 10 12 10h3m-3-3 3 3-3 3M3 17h3c2 0 3-1 4-2.5m4-5C15 8 16 7 18 7h3m-3-3 3 3-3 3',
  chevron: 'M9 5l7 7-7 7',
  heart: 'M12 21 3 12C-3 5 7-1 12 6 17-1 27 5 21 12Z',
  bag: 'M4 7h16l1 14H3L4 7Zm4 2V6a4 4 0 0 1 8 0v3',
  pin: 'M12 22S4 14 4 9a8 8 0 1 1 16 0c0 5-8 13-8 13Zm3-13a3 3 0 1 0-6 0 3 3 0 0 0 6 0',
  down: 'M12 3v17m-7-7 7 7 7-7',
  bars: 'M2 6h20M2 12h20M2 18h20',
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6',
  Популярное: 'M13 2c1 6-7 7-5 12q-3-1-3-4c-6 14 17 17 15 3q-1-4-4-6l-1 4q2-6-2-9ZM12 21q-5-2 1-8 6 7-1 8Z',
  Сеты: 'M2 9h20v12H2zM2 14h20M9 10v10M15 10v10M4 6l16-4M7 6l14-1',
  Роллы: 'M3 8a9 5 0 1 1 18 0 9 5 0 1 1-18 0ZM3 8v8a9 5 0 0 0 18 0V8M9 8q3-4 6 0-3 3-6 0Z',
  'Горячие роллы': 'M3 13q0-6 9-6t9 6v4q0 5-9 5t-9-5ZM3 13q9 6 18 0M8 5q-2-2 0-4m5 4q-2-2 0-4m5 4q-2-2 0-4',
  Суши: 'M2 14q0-9 10-9t10 9ZM4 14v2q0 3 4 3h8q4 0 4-3v-2M11 5l-5 9m11-8-5 8m9-5-3 5',
  Супы: 'M2 11h20q-1 9-10 9T2 11ZM8 21h8M12 11l8-9m-4 9 6-5',
  Салаты: 'M2 13h20q-2 8-10 8T2 13ZM5 13Q0 3 8 7q4-9 7 0 8-2 4 6M9 10l2 3 4-4',
  Десерты: 'M3 11l14-6 4 6v9H3ZM3 11h18M3 16h18M12 6a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
  Допы: 'M3 10h18l-3 10H6ZM9 7a3 3 0 1 1 6 0M12 4l3-3',
}
const icon = (k) =>
  `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[k]}"/></svg>`
document.querySelectorAll('[data-icon]').forEach((el) => (el.innerHTML = icon(el.dataset.icon)))
const cats = ['Популярное', 'Сеты', 'Роллы', 'Горячие роллы', 'Суши', 'Супы', 'Салаты', 'Десерты', 'Допы']
const popular = [22, 0, 39, 29, 13, 41, 2, 80, 61, 76, 8, 82]
const search = $('#dishes input'),
  modal = $('dialog'),
  content = $('#content')
const money = (v) => v.toLocaleString('ru-RU') + ' ₽'
const normalize = (s) => s.toLowerCase().replaceAll('ё', 'е').trim()
const matches = (p, q) => normalize(p.title + ' ' + p.desc).includes(normalize(q))

// Keep existing carts and favourites when updating the site.
function readState(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback
  } catch {
    return fallback
  }
}
function persist(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* Browsers with storage disabled keep this tab's state. */
  }
}
const cart = readState('cart', {})
let fav = readState('fav', []).filter((id) => menu[id])
let cat = cats[0]
const selectedSize = new Map()
function cartEntry(key) {
  const [id, n] = key.split('-').map(Number)
  const product = menu[id]
  const [count, price] = product.options[n]
  return { key, product, n, count, price, num: cart[key] }
}
function cartRows() {
  return Object.keys(cart).map(cartEntry)
}
for (const { product, n } of cartRows()) selectedSize.set(product.id, n)
const step = (k) =>
  `<div class="step"><button aria-label="Убрать одну порцию" data-minus="${k}">−</button>${cart[k]}<button aria-label="Добавить порцию" data-plus="${k}">+</button></div>`

let headerVisible = true
function updateCart() {
  const entries = cartRows()
  const num = entries.reduce((a, item) => a + item.num, 0)
  const total = entries.reduce((a, item) => a + item.num * item.price, 0)
  const badge = $('[data-tab="cart"] b')
  badge.hidden = !num
  badge.textContent = num
  $('[data-tab="cart"] span').textContent = num ? money(total) : 'Корзина'
  $('[data-tab="cart"]').setAttribute('aria-label', `Корзина, позиций: ${num}, ${money(total)}`)
  $('#bag b').textContent = num
  $('#bag').setAttribute('aria-label', `Корзина, позиций: ${num}, ${money(total)}`)
  $('#dock strong').textContent = money(total)
  $('#dock').hidden = !num || headerVisible
  document.body.classList.toggle('has-cart', num > 0)
}
new IntersectionObserver(([entry]) => {
  headerVisible = entry.isIntersecting
  updateCart()
}).observe($('header'))

function sizes({ id, options }, n) {
  if (options.length === 1) return ''
  return `<div class="options" role="group" aria-label="Размер порции">${options
    .map(
      ([count], i) =>
        `<button data-size="${id}-${i}" aria-pressed="${n === i}" class="${i === n ? 'selected' : ''}">${count} шт.${cart[id + '-' + i] ? '<span class="dot" aria-label="есть в корзине"></span>' : ''}</button>`,
    )
    .join('')}</div>`
}
function cardOrder(p) {
  const n = selectedSize.get(p.id) ?? p.options.length - 1
  const key = p.id + '-' + n
  const [count, price] = p.options[n]
  return `${sizes(p, n)}<div class="line"><span>${money(price)}</span>${cart[key] ? step(key) : `<button class="round plus pink" aria-label="Добавить ${p.title}${count ? ' ' + count + ' шт.' : ''}" data-plus="${key}">+</button>`}</div>`
}
function card(p) {
  const { id, title, desc } = p
  const badge = id === 22 ? 'Классика' : id === 0 ? '24 шт.' : ''
  return `<article data-product="${id}"><button class="photo" data-id="${id}" aria-label="${title}">${dishImage(id)}</button>
 ${badge ? '<span class="tag">' + badge + '</span>' : ''}
 <button aria-pressed="${fav.includes(id)}" aria-label="${title} в избранном" class="round fav ${fav.includes(id) ? 'on' : ''}" data-fav="${id}">${icon('heart')}</button>
 <div class="copy"><h3><button data-id="${id}">${title}</button></h3>
 ${desc ? '<p>' + desc + '</p>' : ''}
 <div class="card-order">${cardOrder(p)}</div></div></article>`
}
$('nav').innerHTML = cats.map((c) => `<button data-cat="${c}">${icon(c)}${c}</button>`).join('')
function render() {
  const q = normalize(search.value)
  const items = q
    ? menu.filter((p) => matches(p, q))
    : cat === 'Избранное'
      ? fav.map((i) => menu[i])
      : cat === cats[0]
        ? popular.map((i) => menu[i])
        : menu.filter((p) => p.cat === cat)
  document.querySelectorAll('nav button').forEach((button) => {
    const active = button.dataset.cat === cat && !q
    button.classList.toggle('active', active)
    button.setAttribute('aria-pressed', active)
  })
  $('.title').classList.toggle('searching', !!q)
  $('.title h2').textContent = q ? 'Результаты поиска' : cat
  $('#favorites').classList.toggle('on', fav.length > 0)
  const builder =
    cat === 'Сеты' && !q
      ? '<button class="set-invite" data-build>' +
        icon('die') +
        'Собрать свой сет' +
        icon('right') +
        '</button>'
      : ''
  $('.grid').innerHTML =
    builder +
    (items.map(card).join('') ||
      `<div class="empty">${q ? 'Ничего не нашли. Попробуйте другое название.' : 'Нажмите на сердечко, чтобы сохранить блюдо.'}<br><button class="black" data-cat="Популярное">К меню</button></div>`)
  updateCart()
}
function select(c) {
  if ($('#store').hidden || location.hash === '#favorites' || c === 'Избранное') {
    history.replaceState(null, '', c === 'Избранное' ? '#favorites' : '#catalog')
    showStore()
  }
  cat = c
  highlightTab(c === 'Избранное' ? 'favorites' : 'menu')
  search.value = ''
  render()
  $('#catalog').scrollIntoView()
  const active = $('nav .active')
  $('nav').scrollLeft = active ? active.offsetLeft - 16 : 0
}
function show(html, view = '', keepPosition = false) {
  const scroll = keepPosition ? modal.scrollTop : 0
  modal.dataset.view = view
  content.innerHTML = html
  content.querySelector('h2').id = 'modal-heading'
  if (!modal.open) modal.showModal()
  modal.scrollTop = scroll
}
function product(id, n = selectedSize.get(id) ?? menu[id].options.length - 1) {
  const p = menu[id],
    key = id + '-' + n
  show(
    `<div class="dish-stage">${dishImage(id)}</div><h2>${p.title}</h2>${p.desc ? '<p>' + p.desc + '</p>' : ''}
 ${sizes(p, n)}
 <div class="line">${money(p.options[n][1])}<button class="black" data-add="${key}">В корзину</button></div>`,
    'dish',
    modal.open,
  )
}
function updateCard(id) {
  const order = $(`[data-product="${id}"] .card-order`)
  if (order) order.innerHTML = cardOrder(menu[id])
}
function changeCart(keys, amount = 1) {
  for (const key of keys) {
    const { product, n, num } = cartEntry(key)
    cart[key] = (num || 0) + amount
    if (cart[key] <= 0) delete cart[key]
    selectedSize.set(product.id, n)
    updateCard(product.id)
  }
  persist('cart', cart)
  updateCart()
  if (amount > 0 && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const target = window.matchMedia('(max-width:760px)').matches
      ? $('[data-tab="cart"] i')
      : headerVisible
        ? $('#bag b')
        : $('#dock strong')
    target.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.17)' }, { transform: 'scale(1)' }], {
      duration: 280,
    })
  }
}
const tel = '<a class="black" href="tel:+79671607000">+7 (967) 160-70-00</a>'
const address = 'г. Ступино, Приокский переулок, 9, корп. 1'
const delivery = 'Уточните зону, стоимость и время доставки по телефону кафе.'
const wa =
  '<a class="black" target="_blank" rel="noopener" href="https://wa.me/qr/PGR4CUCDCUDGK1">Открыть WhatsApp ↗</a>'
let summary
function basket(order = false) {
  let total = 0
  summary = 'Здравствуйте! Хочу заказать:\n'
  const rows = cartRows()
    .map(({ key, num, product, count, price }) => {
      const sum = num * price
      total += sum
      const name = product.title + (count ? ' (' + count + ' шт.)' : '')
      summary += name + ' × ' + num + ' — ' + money(sum) + '\n'
      return `<div class="item">${dishImage(product.id, 'thumb')}<div>${name}<br><small>${order ? num + ' × ' + money(price) : money(sum)}</small></div>${order ? '' : step(key)}</div>`
    })
    .join('')
  summary += 'Итого без доставки: ' + money(total)
  const next = order
    ? `<p>Скопируйте заказ и отправьте его кафе в WhatsApp или позвоните. Адрес и стоимость доставки согласуйте с оператором.</p><button class="step" id="copy">Скопировать заказ</button>${wa}${tel}<button data-basket>Вернуться в корзину</button>`
    : '<button class="black" id="order">К оформлению</button><a class="try-order" href="cabinet.html?cart=1#checkout">Тестовый заказ в кабинете</a>'
  show(
    `<h2>${order ? 'Ваш заказ' : 'Корзина'}</h2>${rows ? rows + '<div class="line">Итого <span>' + money(total) + '</span></div><p class="muted">Без учёта доставки</p>' + next : '<p>Здесь пока пусто</p><button class="black" data-cat="Популярное">Выбрать блюда</button>'}`,
    order ? 'checkout' : 'basket',
    modal.open && !order && modal.dataset.view === 'basket',
  )
}
async function copyText(button, text, success) {
  try {
    await navigator.clipboard.writeText(text)
    const before = button.innerHTML
    button.textContent = success
    button.disabled = true
    setTimeout(() => {
      button.innerHTML = before
      button.disabled = false
    }, 2200)
  } catch {
    const field = document.createElement('textarea')
    field.value = text
    field.rows = text.includes('\n') ? 7 : 2
    field.readOnly = true
    field.setAttribute('aria-label', 'Скопируйте текст')
    button.replaceWith(field)
    field.select()
  }
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('button')
  if (!b) return
  const d = b.dataset
  if (b.matches('.close')) modal.close()
  if (d.cat) {
    modal.close()
    select(d.cat)
  }
  if (b.id === 'favorites') select('Избранное')
  if (d.fav) {
    const id = +d.fav
    fav = fav.includes(id) ? fav.filter((x) => x !== id) : [id, ...fav]
    persist('fav', fav)
    if (cat === 'Избранное' && !search.value) render()
    else {
      b.classList.toggle('on', fav.includes(id))
      b.setAttribute('aria-pressed', fav.includes(id))
      $('#favorites').classList.toggle('on', fav.length > 0)
    }
  }
  if (d.id) product(+d.id)
  if (d.size) {
    const [id, n] = d.size.split('-').map(Number)
    if (modal.open) product(id, n)
    else {
      selectedSize.set(id, n)
      updateCard(id)
    }
  }
  if (d.add) {
    changeCart([d.add])
    modal.close()
  }
  if (d.plus || d.minus) {
    changeCart([d.plus || d.minus], d.plus ? 1 : -1)
    if (modal.open) basket()
  }
  if (b.id === 'bag' || b.id === 'dock' || b.hasAttribute('data-basket')) basket()
  if (b.id === 'order') basket(true)
  if (b.id === 'copy') copyText(b, summary, 'Заказ скопирован ✓')
  if (d.info)
    show(
      d.info === 'delivery'
        ? '<h2>Доставка</h2>' + delivery + tel
        : `<h2>${d.info === 'address' ? 'Наш адрес' : 'Контакты'}</h2><p>${address}</p><a target="_blank" rel="noopener" href="https://yandex.ru/maps/?text=${encodeURIComponent(address)}">Показать на карте ↗</a><p>${delivery}</p>${tel}${wa}<a href="https://t.me/sushiotsashi">Telegram ↗</a>`,
    )
})
modal.addEventListener('click', (e) => {
  if (e.target === modal) modal.close()
})
search.oninput = render
render()
