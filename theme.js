// Apply the saved palette before the browser paints the header.
;(() => {
  const key = 'sushiotsashi:theme'
  const root = document.documentElement
  const bar = document.querySelector('meta[name="theme-color"]')
  const themeParam = new URL(location.href).searchParams.get('theme')
  const valid = (value) => value === 'dark' || value === 'light'

  function apply(theme) {
    root.dataset.theme = theme
    if (bar) bar.content = theme === 'dark' ? '#190f12' : '#fff9f1'
    document.querySelectorAll('sushi-theme').forEach((control) => control.refresh?.())
  }

  function choose(theme) {
    apply(theme)
    try {
      localStorage.setItem(key, theme)
    } catch {}
  }

  let saved
  try {
    saved = localStorage.getItem(key)
  } catch {}
  if (valid(themeParam)) {
    choose(themeParam)
    // Keep the cart and section, but don't override a later switch on reload.
    const url = new URL(location.href)
    url.searchParams.delete('theme')
    history.replaceState(history.state, '', url.href)
  } else apply(valid(saved) ? saved : 'dark')
  window.addEventListener('storage', (e) => {
    if (e.key === key || e.key === null) apply(valid(e.newValue) ? e.newValue : 'dark')
  })

  class ThemeSwitch extends HTMLElement {
    connectedCallback() {
      if (!this.button) {
        this.button = document.createElement('button')
        this.button.type = 'button'
        this.button.innerHTML = `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">
          <g class="day-icon"><circle cx="12" cy="12" r="4.3"/><path d="M12 1.5V4m0 16v2.5M1.5 12H4m16 0h2.5M4.6 4.6l1.8 1.8m11.2 11.2 1.8 1.8m0-14.8-1.8 1.8M6.4 17.6l-1.8 1.8"/></g>
          <g class="night-icon"><path d="M20.9 14.2A9.2 9.2 0 0 1 9.8 3.1a9.2 9.2 0 1 0 11.1 11.1Z"/><path d="M17 2.8v5.6m-2.8-2.8h5.6"/></g>
        </svg>`
        this.button.onclick = () => choose(root.dataset.theme === 'dark' ? 'light' : 'dark')
        this.append(this.button)
      }
      this.refresh()
    }
    refresh() {
      if (!this.button) return
      const next = root.dataset.theme === 'dark' ? 'Включить светлую тему' : 'Включить тёмную тему'
      this.button.setAttribute('aria-label', next)
      this.button.title = next
    }
  }
  customElements.define('sushi-theme', ThemeSwitch)
})()
