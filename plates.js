// Clip the original photo at render time. Some sauce cups overlap the plate,
// so continue the rim behind the clipped edge on those shots.
const rims = {
  5: 'M284 153Q331 129 338 117L321 112L281 137Z',
  20: 'M285 145Q324 125 327 114L318 109L281 134Z',
  22: 'M282 155Q343 128 345 118L336 110L281 134Z',
  23: 'M279 152Q333 128 336 119L325 107L275 133Z',
  25: 'M279 156Q332 130 339 116L323 112L275 137Z',
  26: 'M281 151Q326 130 332 114L319 105L280 135Z',
  31: 'M282 153Q325 129 327 116L310 108L278 134Z',
}
let clipSequence = 0
function dishImage(id, variant = '') {
  const [x, y, w, h, path] = dishFrames[id]
  const clip = 'dish-' + ++clipSequence
  const rotate = [0, 2, 4].includes(id)
  const view = rotate ? [y, 375 - x - w, h, w] : [x, y, w, h]
  const compact = (id >= 67 && id <= 79) || (id >= 17 && id <= 19)
  const rim = rims[id] ? `<path d="${rims[id]}" fill="#e1dcd6"/>` : ''
  return `<svg class="dish-image ${variant} ${compact ? 'compact' : ''}" viewBox="${view.join(' ')}" aria-hidden="true">
 <defs><clipPath id="${clip}"><path d="${path}"/></clipPath></defs>
 <g transform="${rotate ? 'translate(0 375) rotate(-90)' : ''}">${rim}
 <image href="img/${id}.webp" width="375" height="250" clip-path="url(#${clip})"/>
 </g></svg>`
}
