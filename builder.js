// Each guest gets two real half portions. No new menu items or discounts.
;(() => {
  const eligible = menu.filter(
    (p) => ['Роллы', 'Горячие роллы'].includes(p.cat) && p.options.length === 2 && p.options[0][0] > 0,
  )
  const pools = {
    mix: eligible,
    cold: eligible.filter((p) => p.cat === 'Роллы'),
    hot: eligible.filter((p) => p.cat === 'Горячие роллы'),
  }
  const modes = { mix: 'Микс', cold: 'Классика', hot: 'Горячие' }
  let mode = 'mix'
  let ids = [22, 13, 39, 29]
  let editing = 0
  let previousPosition = 0

  function pick(list, excluded) {
    const choices = list.filter((p) => !excluded.includes(p.id))
    return choices[Math.floor(Math.random() * choices.length)].id
  }
  function fill(size, shuffle = false) {
    const previous = ids
    ids = shuffle ? [] : ids.slice(0, size)
    while (ids.length < size) {
      const index = ids.length
      const pool = mode === 'mix' ? (index % 2 ? pools.hot : pools.cold) : pools[mode]
      const exclude = shuffle ? [...ids, previous[index]] : ids
      ids.push(pick(pool, exclude))
    }
  }
  function renderBuilder(keep = false) {
    let pieces = 0,
      total = 0
    const rows = ids
      .map((id, index) => {
        const { title, options } = menu[id]
        const [count, price] = options[0]
        pieces += count
        total += price
        return `<button class="pick" data-edit="${index}" aria-label="Заменить ${title}, ${count} шт., ${money(price)}">
       <img src="img/${id}.webp" alt="">
       <span>${title}<small>${count} шт.</small></span><b>${money(price)}</b>${icon('chevron')}
     </button>`
      })
      .join('')
    const people = ids.length / 2
    show(
      `<div class="build-title"><img src="cat.svg" alt=""><h2>Свой сет</h2></div>
     <div class="builder-body">
      <div class="guests"><strong>Сколько вас?</strong>
       <div class="options" role="group" aria-label="Число гостей">${[1, 2, 3, 4].map((n) => `<button data-guests="${n}" aria-pressed="${people === n}" class="${people === n ? 'selected' : ''}">${n}</button>`).join('')}</div>
      </div>
      <div class="options modes" role="group" aria-label="Виды роллов">${Object.entries(modes)
        .map(
          ([k, name]) =>
            `<button data-kind="${k}" aria-pressed="${k === mode}" class="${k === mode ? 'selected' : ''}">${name}</button>`,
        )
        .join('')}</div>
      <p class="muted">По 8–10 шт. на человека. Нажмите на ролл, чтобы заменить его.</p>
      <div class="choices">${rows}</div>
      <div class="builder-tools"><button data-shuffle>${icon('swap')}Перемешать</button><button data-share aria-live="polite" title="Скопировать ссылку на сет">${icon('share')}Ссылка на сет</button></div>
     </div>
     <div class="builder-bottom">
       <div aria-live="polite"><strong>${pieces} шт.</strong><small>≈ ${money(Math.round(total / people))} на чел.</small></div>
       <button class="black" data-add-set>В корзину · ${money(total)}</button>
     </div>`,
      'builder',
      keep,
    )
  }
  function listOptions(query = '') {
    const options = pools[mode].filter((p) => !ids.includes(p.id) && matches(p, query))
    $('.replacements').innerHTML =
      options
        .map(
          ({ id, title, options, desc }) => `
      <button class="pick" data-replace="${id}"><img loading="lazy" src="img/${id}.webp" alt="">
       <span>${title}<small>${options[0][0]} шт.${desc ? ' · ' + desc : ''}</small></span><b>${money(options[0][1])}</b>
      </button>`,
        )
        .join('') ||
      '<p class="muted">В этой подборке нет такого ролла. Попробуйте другое название или ингредиент.</p>'
  }
  function replacements(index) {
    editing = index
    previousPosition = modal.scrollTop
    show(
      `<div class="picker-top"><button data-back>${icon('back')}К сету</button>
     <h2>Заменить ролл</h2>
     <p class="muted">Вместо «${menu[ids[index]].title}»</p>
     <label>${icon('search')}<input type="search" placeholder="Название или ингредиент" aria-label="Поиск замены"></label></div>
     <div class="replacements"></div>`,
      'picker',
    )
    listOptions()
    $('.picker-top input').oninput = (e) => {
      listOptions(e.target.value)
      modal.scrollTop = 0
    }
  }
  function back() {
    renderBuilder()
    modal.scrollTop = previousPosition
    $(`[data-edit="${editing}"]`).focus({ preventScroll: true })
  }
  function share(button) {
    const link = new URL(location.href)
    link.hash = 'set=' + mode + '-' + ids.join('-')
    copyText(button, link.href, 'Скопировано ✓')
  }
  function openLink() {
    const match = location.hash.match(/^#set=(cold|hot|mix)-([0-9]{1,2}(?:-[0-9]{1,2}){1,7})$/)
    if (!match) return
    const list = match[2].split('-').map(Number)
    if (
      list.length % 2 ||
      new Set(list).size !== list.length ||
      !list.every((id) => pools[match[1]].some((p) => p.id === id))
    )
      return
    mode = match[1]
    ids = list
    // Preview only. A shared link must never change the recipient's cart.
    renderBuilder()
    history.replaceState(null, '', location.pathname + location.search)
  }
  modal.addEventListener('cancel', (e) => {
    if (modal.dataset.view === 'picker') {
      e.preventDefault()
      back()
    }
  })
  document.addEventListener('click', (e) => {
    const button = e.target.closest('button')
    if (!button) return
    const d = button.dataset
    if ('build' in d) renderBuilder()
    if (d.guests) {
      fill(Number(d.guests) * 2)
      renderBuilder()
    }
    if (d.kind && d.kind !== mode) {
      mode = d.kind
      fill(ids.length, true)
      renderBuilder()
    }
    if ('shuffle' in d) {
      fill(ids.length, true)
      renderBuilder(true)
    }
    if ('edit' in d) replacements(Number(d.edit))
    if ('replace' in d) {
      ids[editing] = Number(d.replace)
      back()
    }
    if ('back' in d) back()
    if ('share' in d) share(button)
    if ('addSet' in d) {
      changeCart(ids.map((id) => id + '-0'))
      basket()
    }
  })
  window.addEventListener('hashchange', openLink)
  openLink()
})()
