// Bundle the owner-only demo and source snapshot for static hosting.
// Read a random access code from stdin. Never put it in the checkout.
import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { randomBytes, webcrypto } from 'node:crypto'
import { execFileSync } from 'node:child_process'
const [mode, source] = process.argv.slice(2)
const code = (await readFile('/dev/stdin', 'utf8')).trim()
if (!/^[A-Za-z0-9_-]{24,64}$/.test(code)) throw Error('Expected an access code on stdin')
const secret = await webcrypto.subtle.importKey('raw', new TextEncoder().encode(code), 'PBKDF2', false, [
  'deriveKey',
])
const getKey = (salt) =>
  webcrypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: 600000, hash: 'SHA-256' },
    secret,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  )
async function seal(path, value) {
  const salt = randomBytes(16),
    iv = randomBytes(12)
  const encrypted = await webcrypto.subtle.encrypt({ name: 'AES-GCM', iv }, await getKey(salt), value)
  await writeFile(path, Buffer.concat([salt, iv, Buffer.from(encrypted)]))
}
if (mode === 'restore') {
  const encrypted = await readFile('demo/source.enc')
  const key = await getKey(encrypted.subarray(0, 16))
  const plain = await webcrypto.subtle.decrypt(
    { name: 'AES-GCM', iv: encrypted.subarray(16, 28) },
    key,
    encrypted.subarray(28),
  )
  await writeFile(source, Buffer.from(plain), { flag: 'wx', mode: 0o600 })
} else if (mode === 'build') {
  const read = (path) => readFile(join(source, path), 'utf8')
  const pub = (file) => read('public/' + file)
  const html = (await pub('index.html'))
    .split('<body>')[1]
    .split('<script')[0]
    .replaceAll('href="./"', 'href="cabinet.html"')
  const names = ['menu', 'frames', 'plates', 'app', 'restaurant', 'builder', 'orders', 'crm', 'admin']
  const scripts = await Promise.all(
    names.map(async (n) => {
      let js = await pub(n + '.js')
      if (n === 'app')
        js = js
          .replace('localStorage.getItem(key)', "localStorage.getItem('sushi-demo:'+key)")
          .replace('localStorage.setItem(key,', "localStorage.setItem('sushi-demo:'+key,")
      if (n === 'orders') {
        js = js
          .replace('await fetch(', 'await demoRequest(')
          .replace('href="/signout-with-chatgpt?return_to=/"', 'href="./" data-leave')
          .replace('h(session.email)', "'Тестовый профиль'")
          .replace("if (!readState('examples-crm', false))", 'if (session.firstVisit)')
      }
      return js
    }),
  )
  const api = (await read('server/api.js')).replace('export async function handle', 'async function handle')
  const schema = await read('drizzle/0000_restaurant.sql')
  const crm = await read('drizzle/0001_customers.sql')
  const style = (await Promise.all(['order.css', 'crm.css', 'office-theme.css'].map(pub))).join('\n')
  const app = { html, style, schema, crm, api, scripts }
  await seal('demo/office.enc', Buffer.from(JSON.stringify(app)))
  const zip = execFileSync('git', ['-C', source, 'archive', '--format=zip', 'HEAD'], {
    maxBuffer: 60 * 1024 * 1024,
  })
  await seal('demo/source.enc', zip)
} else throw Error('Expected build or restore')
