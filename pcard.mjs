// Printed QArt fragments shape the pattern. Keep the share URL clean
// without another request, history entry or restart of the opening.
const cardPath = document.body.dataset.cardPath
if (cardPath && /^#\d+$/.test(location.hash)) {
  history.replaceState(history.state, '', cardPath + location.search)
}

const [first, second] = document.querySelectorAll('.opening')
const comic = document.querySelector('.comic')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const slide = { duration: 725, easing: 'cubic-bezier(.12, .72, .22, 1)' }

const toggle = comic.querySelector('.party')
const still = toggle.querySelector('img')
const loop = new Image()
loop.alt = ''
loop.fetchPriority = 'low'

function setPartyImage(image) {
  if (!toggle.contains(image)) toggle.replaceChildren(image)
  comic.style.setProperty('--party-image', `url("${image.src}")`)
}

toggle.addEventListener('click', () => {
  const active = comic.classList.toggle('all-party')
  toggle.setAttribute('aria-pressed', String(active))
})

const ready = image => image.decode().then(() => true, () => false)
let collageReady
function loadCollage() {
  if (collageReady) return collageReady
  const images = [...comic.querySelectorAll('img[data-src]')]
  for (const image of images) image.src = image.dataset.src
  setPartyImage(still)
  collageReady = Promise.all(images.map(ready))
  collageReady.then(loadLoop)
  return collageReady
}

async function loadLoop() {
  if (reduced.matches) return
  if (!loop.src) loop.src = still.dataset.animation
  if (await ready(loop) && !reduced.matches) setPartyImage(loop)
}

function reveal() {
  loadCollage()
  first.hidden = second.hidden = true
  comic.classList.add('visible')
}

async function play() {
  if (reduced.matches) return reveal()

  // Only the two opening images compete for bandwidth on entry. A stalled
  // opening must never leave the name and return link unreachable.
  const fallback = setTimeout(reveal, 4500)
  try {
    const secondReady = ready(second)
    if (!await ready(first) || first.hidden) return reveal()
    const panels = loadCollage()
    await first.animate([
      { transform: 'translateX(19%) scale(1.4)' },
      { transform: 'none' }
    ], slide).finished

    if (!await secondReady || first.hidden) return reveal()
    second.hidden = false
    await second.animate([
      { transform: 'translateX(-100%)' },
      { transform: 'none' }
    ], slide).finished

    // Briefly hold the close-up on slow connections. The loop is optional.
    await Promise.race([panels, new Promise(resolve => setTimeout(resolve, 750))])
    if (first.hidden) return
    clearTimeout(fallback)
    comic.classList.add('visible')
    const transition = { duration: 300, easing: 'ease-in' }
    second.animate([{ transform: 'none' }, { transform: 'scale(2)' }], transition)
    await comic.animate([{ opacity: 0 }, { opacity: 1 }], transition).finished
    first.hidden = second.hidden = true
  } finally {
    clearTimeout(fallback)
  }
}

reduced.addEventListener('change', () => {
  if (reduced.matches) {
    document.getAnimations().forEach(animation => animation.finish())
    reveal()
    setPartyImage(still)
  } else {
    loadCollage().then(loadLoop)
  }
})
play()
