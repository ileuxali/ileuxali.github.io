const [first, second] = document.querySelectorAll('.opening')
const comic = document.querySelector('.comic')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const slide = { duration: 725, easing: 'cubic-bezier(.12, .72, .22, 1)' }

const toggles = comic.querySelectorAll('.party')
const partyUrl = toggles[0].querySelector('source').srcset

// Canvas draws the initial frame of an animated GIF. Keep the reduced-motion
// version still even when all eight panels show Party Parrot.
async function partyStill() {
  const image = new Image()
  image.src = partyUrl
  await image.decode()
  const canvas = document.createElement('canvas')
  canvas.width = image.naturalWidth
  canvas.height = image.naturalHeight
  canvas.getContext('2d').drawImage(image, 0, 0)
  return canvas.toDataURL()
}

let still
function setParty(enabled) {
  comic.classList.toggle('all-party', enabled)
  for (const button of toggles) button.setAttribute('aria-pressed', String(enabled))
}

async function toggleParty() {
  if (comic.classList.contains('all-party')) return setParty(false)
  const useStill = reduced.matches
  try {
    const url = useStill ? await (still ??= partyStill()) : partyUrl
    if (useStill !== reduced.matches) return
    comic.style.setProperty('--party-image', `url("${url}")`)
    setParty(true)
  } catch {
    // Keep the original artwork visible if the still could not be decoded.
    still = undefined
  }
}

for (const button of toggles) button.addEventListener('click', toggleParty)

async function play() {
  if (reduced.matches) {
    comic.classList.add('visible')
    return
  }
  const ready = image => image.decode().then(() => true, () => false)
  const secondReady = ready(second)
  if (!await ready(first) || reduced.matches) return comic.classList.add('visible')

  await first.animate([
    { transform: 'translateX(19%) scale(1.4)' },
    { transform: 'none' }
  ], slide).finished

  if (!await secondReady || reduced.matches) return comic.classList.add('visible')
  second.hidden = false
  await second.animate([
    { transform: 'translateX(-100%)' },
    { transform: 'none' }
  ], slide).finished

  if (reduced.matches) return
  // Fade the comic over the opaque zoom so the background never shows through.
  comic.classList.add('visible')
  const transition = { duration: 300, easing: 'ease-in' }
  second.animate([{ transform: 'none' }, { transform: 'scale(2)' }], transition)
  await comic.animate([{ opacity: 0 }, { opacity: 1 }], transition).finished
  first.hidden = second.hidden = true
}

reduced.addEventListener('change', () => {
  setParty(false)
  if (reduced.matches) {
    first.hidden = second.hidden = true
    comic.classList.add('visible')
    for (const animation of document.getAnimations()) animation.finish()
  }
})
play()
