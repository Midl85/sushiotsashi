// Original artwork, all in local coordinates so it stays sharp on high-DPI phones.
export const chef = `<svg class="chef" viewBox="0 0 200 200" aria-hidden="true" fill="#ffcc96" stroke="#201e19" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round">
 <path fill="#244939" d="M37 206q3-52 63-53t63 53"/>
 <path fill="#fffcf0" d="m60 166 48 44 14-13-41-42z"/>
 <path fill="#fffcf0" d="m139 166-44 44-12-10 38-45z"/>
 <path fill="#f35f42" d="M160 66Q166 33 195 42Q191 65 160 66M163 62Q193 49 197 84Q163 88 163 62"/>
 <path fill="#28251f" d="M29 107Q16 80 28 54Q31 42 21 29Q39 27 47 35Q51 16 42 10Q66 6 79 21Q100 0 142 6Q132 11 130 21Q178 20 176 78L165 103Z"/>
 <path d="M37 108C8 88 8 139 40 136M163 108C192 88 192 139 160 136"/>
 <path d="M36 72Q24 103 34 136C40 158 63 172 100 172S160 157 166 136Q176 93 161 67Z"/>
 <path d="M32 87Q42 121 60 81M140 80Q158 114 168 84" fill="#28251f"/>
 <path fill="#fffdf3" d="M28 52Q92 39 171 51Q176 67 172 87Q110 74 28 88Q22 66 28 52Z"/>
 <path fill="#ff6449" d="M27 58Q100 45 172 57L173 63Q102 51 27 64Z" stroke="none"/>
 <circle cx="100" cy="63" r="13" fill="#ff5438" stroke="#fffdf3" stroke-width="5"/>
 <g fill="#fa8a6c" stroke="none">
   <ellipse cx="52" cy="129" rx="14" ry="8"/><ellipse cx="148" cy="129" rx="14" ry="8"/>
 </g>
 <path d="M58 98Q63 93 73 95M142 98Q137 93 127 95" stroke-width="5" fill="none"/>
 <g class="chef-gaze" fill="#201e19" stroke="none">
  <ellipse cx="68" cy="110" rx="6" ry="9"/><ellipse cx="132" cy="110" rx="6" ry="9"/>
  <g fill="#fff"><circle cx="70" cy="107" r="2"/><circle cx="134" cy="107" r="2"/></g>
 </g>
 <path class="chef-squint" d="m57 104 17 6-16 5m85-11-17 6 16 5" fill="none"/>
 <g class="chef-mouth">
  <path fill="#512822" d="M70 130Q73 120 100 120T130 130Q130 158 100 158T70 130"/>
  <path fill="#ff7068" d="M80 149Q100 132 120 149Q115 158 100 158T80 149Z" stroke-width="3"/>
  <path fill="white" d="M78 123Q100 117 122 123Q120 129 100 129T78 123" stroke="none"/>
 </g>
 <path class="chef-smile" fill="none" d="M84 136Q100 151 116 136"/>
 <g class="chef-hands"><path d="M26 201Q14 183 30 178Q33 162 47 169Q65 167 60 190L57 201M174 201Q186 183 170 178Q167 162 153 169Q135 167 140 190L143 201"/></g>
</svg>`

export const foodArt = `<svg width="0" height="0" aria-hidden="true" style="position:absolute">
 <defs>
  <g id="rice">
   <rect x="11" y="21" width="57" height="53" rx="22" fill="#fffdf4" stroke="#252018" stroke-width="3.7"/>
   <path d="m20 43 2-4m10 24 6 2m13-36 3 2" stroke="#f4d5a5" stroke-width="4" fill="none" stroke-linecap="round"/>
   <path d="M26 48C26 30 51 30 53 44Q56 62 39 61Q26 60 26 48" stroke="#28342c" stroke-width="5" fill="#ff7449"/>
   <path d="M29 45Q45 57 50 42Q53 58 39 59Q28 56 29 45" fill="#aacf4b"/>
   <path d="m39 49 6 9" stroke="#334531" stroke-width="2.5"/>
  </g>
  <path id="back" d="M11 45Q11 35 20 25L33 13Q39 7 52 7H60Q83 8 83 30V42Q83 52 77 58L62 70Q55 74 42 74Z"/>
  <path id="glint" d="M0-10Q1-1 8 0Q1 1 0 10Q-1 1-8 0Q-1-1 0-10Z" fill="#fffca7" stroke="#c27b05" stroke-width="1.7"/>
  <symbol id="salmon-roll" viewBox="0 0 94 82">
    <use href="#back" fill="#ff7049" stroke="#252018" stroke-width="4"/>
    <path d="M57 9Q73 24 62 58M36 14Q80 13 78 53" stroke="#ffb17c" stroke-width="4" fill="none"/>
    <use href="#rice"/>
  </symbol>
  <symbol id="maki-roll" viewBox="0 0 94 82">
    <use href="#back" fill="#2f5044" stroke="#252018" stroke-width="4"/>
    <path d="M43 14Q79 7 76 41" fill="none" stroke="#618671" stroke-width="5" stroke-linecap="round"/>
    <use href="#rice"/>
    <rect x="12" y="22" width="55" height="51" rx="21" fill="none" stroke="#22251f" stroke-width="5"/>
  </symbol>
  <symbol id="gold-roll" viewBox="0 0 94 82">
    <use href="#back" fill="#ffb326" stroke="#332217" stroke-width="4"/>
    <path d="m42 25 15-16h10L48 31m7 4L73 13l4 4-22 26" fill="#ffed70"/>
    <use href="#rice"/>
    <rect x="12" y="22" width="55" height="51" rx="21" stroke="#ffdf4a" stroke-width="4" fill="#ffe57d"/>
    <path d="m39 28 6 12 13 2-10 9 2 13-11-6-12 6 3-13-10-9 13-2Z" fill="#ffb120" stroke="#6b4117" stroke-width="3.3" stroke-linejoin="round"/>
    <use href="#glint" x="14" y="17"/><use href="#glint" x="80" y="58"/>
  </symbol>
 </defs>
</svg>`

export function roll(kind) {
  return `<svg viewBox="0 0 94 82" aria-hidden="true"><use href="#${kind}-roll"/></svg>`
}

const icons = {
  crown: '<path fill="#ffca40" d="m2 6 5 4 5-7 5 7 5-4-3 13H5Z"/><path d="M6 16h12"/>',
  pause: '<path stroke-width="4" d="M8 5v14m8-14v14"/>',
  play: '<path d="M6 4v16l14-8Z" fill="currentColor"/>',
  close: '<path d="m5 5 14 14m0-14L5 19"/>',
  clock: '<circle cx="12" cy="13" r="9" fill="#fff"/><path d="M12 8v5l3 2M10 2h4"/>',
  sound: '<path d="M3 9h4l5-4v14l-5-4H3Z"/><path d="M16 9q3 3 0 6m3-9q6 6 0 12"/>',
  silent: '<path d="M3 9h4l5-4v14l-5-4H3Z"/><path d="m16 9 6 6m-6 0 6-6"/>',
  again: '<path d="M4 10a8.5 8.5 0 1 1 1 7M4 4v6h6"/>',
  steer: '<path d="M2 12h20m-5-5 5 5-5 5M7 7l-5 5 5 5"/>',
}
export function icon(name) {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`
}
