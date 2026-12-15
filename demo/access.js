const form = document.querySelector('#enter')
const codeInput = document.querySelector('#key')
const button = form.querySelector('[type=submit]')
const issue = document.querySelector('#issue')
const storeKey = 'sushi-workshop:session'
const stateKey = 'sushi-workshop:records:v1'
const view = location.hash.slice(1).split('/')[0]
const tools = { admin: 'Управление рестораном', checkout: 'Оформление заказа', account: 'Мой кабинет' }
if (Object.hasOwn(tools, view)) document.querySelector('#gate-title').textContent = tools[view]
const encode = (t) => new TextEncoder().encode(t)
const from64 = (value) => Uint8Array.from(atob(value), (v) => v.charCodeAt(0))
function to64(bytes) {
  let text = ''
  for (let i = 0; i < bytes.length; i += 8192) text += String.fromCharCode(...bytes.subarray(i, i + 8192))
  return btoa(text)
}
function remember(data) {
  try {
    if (data) sessionStorage.setItem(storeKey, JSON.stringify(data))
    else sessionStorage.removeItem(storeKey)
  } catch {}
}
function leave() {
  remember(null)
  location.replace('./')
}
window.addEventListener('pageshow', (event) => {
  if (event.persisted) location.reload()
})
async function derive(master, salt) {
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: 600000, hash: 'SHA-256' },
    master,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  )
}
async function openFile(master, file) {
  const result = await fetch('demo/' + file + '.enc?v=4')
  if (!result.ok) throw Error('Файл недоступен. Обновите страницу через минуту.')
  const bytes = new Uint8Array(await result.arrayBuffer())
  return crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: bytes.slice(16, 28) },
    await derive(master, bytes.slice(0, 16)),
    bytes.slice(28),
  )
}
// The store is local to this browser. The demo never sends an order or identity to Sites.
async function setup(master, payload) {
  const SQL = await initSqlJs({ locateFile: () => new URL('demo/vendor/sql-wasm.wasm', location.href).href })
  const dbKey = await derive(master, encode('sushiotsashi-browser-data-v1'))
  async function readDatabase() {
    const raw = localStorage.getItem(stateKey)
    if (!raw) {
      const db = new SQL.Database()
      db.run(payload.schema)
      db.run(payload.crm)
      return db
    }
    const bytes = from64(raw)
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes.slice(0, 12) }, dbKey, bytes.slice(12))
    const db = new SQL.Database(new Uint8Array(plain))
    // Preserve orders and contacts from the previous encrypted Pages release.
    if (!db.exec("SELECT name FROM sqlite_master WHERE type='table' AND name='loyalty'").length) {
      db.run(payload.crm)
      await save(db)
    }
    return db
  }
  async function save(db) {
    const iv = crypto.getRandomValues(new Uint8Array(12))
    const bytes = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, dbKey, db.export())
    const packed = new Uint8Array(12 + bytes.byteLength)
    packed.set(iv)
    packed.set(new Uint8Array(bytes), 12)
    localStorage.setItem(stateKey, to64(packed))
  }
  function dbAdapter(db) {
    return {
      prepare(sql) {
        let args = []
        const read = () => {
          const s = db.prepare(sql)
          try {
            s.bind(args)
            const results = []
            while (s.step()) results.push(s.getAsObject())
            return results
          } finally {
            s.free()
          }
        }
        return {
          bind(...values) {
            args = values
            return this
          },
          all() {
            return { results: read() }
          },
          first() {
            return read()[0] || null
          },
          run() {
            db.run(sql, args)
            return { meta: { changes: db.getRowsModified() } }
          },
          execute() {
            return /^\s*SELECT/i.test(sql) ? this.all() : this.run()
          },
        }
      },
      batch: (statements) => statements.map((s) => s.execute()),
    }
  }
  let queue = Promise.resolve()
  function transact(operation) {
    if (navigator.locks) return navigator.locks.request(stateKey, operation)
    const next = queue.then(operation)
    queue = next.catch(() => {})
    return next
  }
  const handle = (
    await import(URL.createObjectURL(new Blob([payload.api, '\nexport {handle}'], { type: 'text/javascript' })))
  ).handle
  const origin = location.origin
  window.demoRequest = (path, options = {}) =>
    transact(async () => {
      const db = await readDatabase()
      try {
        // One fictional owner in an isolated offline training database.
        const headers = new Headers(options.headers)
        headers.set('origin', origin)
        headers.set('oai-authenticated-user-id', 'demo-owner')
        headers.set('oai-authenticated-user-email', 'test@example.invalid')
        const req = {
          url: new URL(path, origin).href,
          method: options.method ?? 'GET',
          headers,
          text: async () => options.body ?? '',
        }
        const response = await handle(
          req,
          { DB: dbAdapter(db), RESTAURANT_OWNER_EMAIL: 'test@example.invalid' },
          menu,
        )
        if (response.ok && options.method === 'POST') await save(db)
        if (response.ok && path === '/api/me') {
          const data = await response.json()
          data.firstVisit = !db.exec("SELECT id FROM orders WHERE token='demo0' AND uid='demo-0' LIMIT 1").length
          return Response.json(data)
        }
        return response
      } finally {
        db.close()
      }
    })
  await transact(async () => {
    const db = await readDatabase()
    db.close()
  })
  const params = new URLSearchParams(location.search)
  if (params.has('cart')) {
    const cart = JSON.parse(localStorage.getItem('cart') || '{}')
    if (Object.keys(cart).length) localStorage.setItem('sushi-demo:cart', JSON.stringify(cart))
    history.replaceState(null, '', location.pathname + location.hash)
  }
  if (!localStorage.getItem('sushi-demo:fav'))
    localStorage.setItem('sushi-demo:fav', localStorage.getItem('fav') || '[]')
  const style = document.createElement('style')
  style.textContent = payload.style
  document.head.insertBefore(style, document.querySelector('link[href^="demo/access.css"]'))
  const template = document.createElement('template')
  template.innerHTML = payload.html
  document.body.replaceChildren(template.content)
  const line = document.querySelector('#testline')
  const nav = document.createElement('div')
  nav.id = 'private-tools'
  nav.append(line.querySelector('[data-staff]'))
  const download = document.createElement('button')
  download.textContent = 'Исходники'
  download.onclick = async () => {
    download.disabled = true
    try {
      const url = URL.createObjectURL(new Blob([await openFile(master, 'source')], { type: 'application/zip' }))
      const a = document.createElement('a')
      a.href = url
      a.download = 'sushiotsashi-fullstack.zip'
      a.click()
      setTimeout(() => URL.revokeObjectURL(url), 20000)
    } catch {
      toast('Не удалось скачать архив. Попробуйте ещё раз.')
    } finally {
      download.disabled = false
    }
  }
  const exit = document.createElement('button')
  exit.className = 'leave'
  exit.textContent = 'Выйти'
  exit.onclick = leave
  nav.append(download, exit)
  line.append(nav)
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-leave]')) {
      e.preventDefault()
      leave()
    }
  })
  for (const code of payload.scripts) {
    const script = document.createElement('script')
    script.textContent = code
    document.body.append(script)
  }
  import('../arcade/banner.js?v=2').catch(() => console.warn('Не удалось загрузить игру'))
}
async function enter(code, until = Date.now() + 8 * 3600000) {
  if (button.disabled) return
  button.disabled = true
  button.textContent = 'Открываем…'
  issue.hidden = true
  try {
    if (!crypto.subtle) throw Error('Для входа нужен браузер с поддержкой HTTPS.')
    const master = await crypto.subtle.importKey('raw', encode(code), 'PBKDF2', false, ['deriveKey'])
    const bytes = await openFile(master, 'office')
    const payload = JSON.parse(new TextDecoder().decode(bytes))
    await setup(master, payload)
    codeInput.value = ''
    remember({ value: code, until })
    setTimeout(leave, Math.max(0, until - Date.now()))
  } catch (e) {
    remember(null)
    button.disabled = false
    button.textContent = 'Войти'
    issue.hidden = false
    issue.textContent =
      e.name === 'OperationError'
        ? 'Код не подошёл. Скопируйте его целиком.'
        : e.name === 'QuotaExceededError'
          ? 'Освободите место в хранилище браузера.'
          : 'Не удалось открыть кабинет. Проверьте соединение и разрешите хранение данных.'
    codeInput.select()
    console.warn('Ошибка при открытии кабинета', e.name)
  }
}
form.onsubmit = (e) => {
  e.preventDefault()
  enter(codeInput.value.trim())
}
document.querySelector('#reveal').onclick = (e) => {
  codeInput.type = codeInput.type === 'text' ? 'password' : 'text'
  e.currentTarget.textContent = codeInput.type === 'text' ? 'Скрыть' : 'Показать'
}
try {
  button.textContent = 'Войти'
  button.disabled = false
  document.querySelector('#reveal').disabled = false
  const saved = JSON.parse(sessionStorage.getItem(storeKey))
  if (saved?.until > Date.now()) enter(saved.value, saved.until)
  else remember(null)
} catch {
  remember(null)
}
