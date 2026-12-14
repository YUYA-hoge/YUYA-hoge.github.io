const $ = (selector) => document.querySelector(selector)
const root = document.documentElement
const scene = $('.scene')
const seal = [...document.querySelectorAll('.seal img')]
const links = [...document.querySelectorAll('.app')]
const buttons = [...document.querySelectorAll('[data-app]')]
const stories = [
  [
    '前回から何日たったか、ひと目でわかります。',
    '最後はいつ？',
    'let days\n = today\n - last\n\nsave()',
  ],
  [
    '着きたい時刻から逆算する目覚まし。',
    '何時に起きる？',
    'let wake\n = goal\n - trip\n - prep\n - extra',
  ],
  [
    '作った料理を写真で残せる献立カレンダー。',
    '今夜、何つくる？',
    'let meal\n = menu\n .pick()\n\nlog(meal)',
  ],
]
const motion = matchMedia('(prefers-reduced-motion: reduce)')
// The explicit replay link works even with reduced motion enabled.
let still = motion.matches && new URLSearchParams(location.search).get('play') !== '1'
let selected = 0
const discovered = new Set()
let rewarded = false
let sound
let timers = []
const later = (ms, callback) => timers.push(setTimeout(callback, ms))
function pose(n) {
  seal.forEach((image, i) => (image.hidden = i !== n))
}
function chime(...notes) {
  if (!sound || $('#audio').ariaPressed !== 'true') return
  notes.forEach((note, i) => {
    const osc = sound.createOscillator()
    const gain = sound.createGain()
    const start = sound.currentTime + i * 0.08
    osc.type = 'square'
    osc.frequency.value = note
    gain.gain.setValueAtTime(0.024, start)
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.16)
    osc.connect(gain).connect(sound.destination)
    osc.start(start)
    osc.stop(start + 0.18)
  })
}
$('#audio').onclick = async (event) => {
  const target = event.currentTarget
  const enable = target.ariaPressed !== 'true'
  if (enable) {
    sound ??= new AudioContext()
    await sound.resume()
  }
  target.ariaPressed = String(enable)
  target.title = enable ? '効果音をオフ' : '効果音をオン'
  target.querySelector('img').src = enable ? 'assets/volume-2.svg' : 'assets/volume-x.svg'
  chime(523, 659, 784)
}
function reset() {
  timers.forEach(clearTimeout)
  timers = []
  scene.classList.remove('opening', 'building', 'celebrate')
  pose(2)
  $('.bubble').textContent = 'テスト成功！'
  $('.display code').textContent = stories[selected][2]
}
function build(intro = false) {
  reset()
  if (still) return
  const [, question, code] = stories[selected]
  const delay = intro ? 720 : 0
  if (intro) {
    scene.classList.add('opening')
    pose(0)
    later(410, () => {
      pose(1)
      scene.classList.remove('opening')
      $('.bubble').textContent = 'おはよう！'
    })
    $('h1').animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], {
      duration: 820,
      easing: 'steps(16)',
    })
  }
  scene.classList.add('building')
  later(delay, () => {
    pose(2)
    $('.bubble').textContent = question
    $('.display code').textContent = ''
    chime(440, 554)
  })
  later(delay + 600, () => ($('.bubble').textContent = 'AIと実装中…'))
  for (let i = 1; i <= code.length; i++) {
    later(delay + 600 + 30 * i, () => ($('.display code').textContent = code.slice(0, i)))
  }
  later(delay + 1660, () => ($('.bubble').textContent = 'テスト中…'))
  later(delay + 2220, () => {
    scene.classList.remove('building')
    $('.bubble').textContent = 'テスト成功！'
    scene.classList.add('celebrate')
    pose(3)
    if (discovered.size === 3 && !rewarded) {
      rewarded = true
      later(850, () => {
        $('.bubble').textContent = '全アプリ発見！'
        chime(784, 988, 1175, 1568)
        pose(3)
      })
      later(2950, () => {
        $('.bubble').textContent = 'テスト成功！'
        pose(2)
      })
    }
    chime(523, 659, 784, 1046)
    $('.preview').animate([{ scale: 0.3 }, { scale: 1.1 }, { scale: 1 }], { duration: 360 })
  })
  later(delay + 3300, () => {
    pose(2)
    scene.classList.remove('celebrate')
  })
}
function choose(index, opening = false) {
  selected = index
  const link = links[index]
  links.forEach((app, i) => (app.hidden = i !== index))
  buttons.forEach((button) =>
    button.setAttribute('aria-pressed', String(+button.dataset.app === index)),
  )
  $('.caption span').textContent = stories[index][0]
  const store = $('.caption a')
  store.href = link.href
  store.setAttribute('aria-label', link.querySelector('h3').textContent + 'をApp Storeで見る')
  $('.preview').src = link.querySelector('.app-image img').src
  build(opening)
  if (!still && !opening) {
    discovered.add(index)
    const prop = document.querySelectorAll('.object')[index]
    const actions = [
      ['rotateX(0deg)', 'rotateX(66deg)', 'rotateX(0deg)'],
      ['rotate(-11deg)', 'rotate(11deg)', 'rotate(-11deg)'],
      ['translateY(0)', 'translateY(-46%) rotate(6deg)', 'translateY(0)'],
    ]
    prop.animate(
      {
        transform: actions[index],
        opacity: [0.95, 1, 0.95],
        filter: ['brightness(1)', 'brightness(1.35)', 'brightness(1)'],
      },
      { iterations: [2, 5, 3][index], duration: [420, 132, 350][index] },
    )
    const arrow = document.querySelector('.hot[data-app="' + index + '"] img')
    arrow.animate([{ scale: 1 }, { scale: 1.6 }, { scale: 1 }], { duration: 420 })
  }
}
buttons.forEach(
  (button) =>
    (button.onclick = () => {
      if (current && current !== 'apps') closePage(false)
      choose(+button.dataset.app)
    }),
)
$('.choices').onkeydown = (e) => {
  if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return
  e.preventDefault()
  choose((selected + (e.key === 'ArrowLeft' ? 2 : 1)) % 3)
  document.querySelector('.choices [aria-pressed=true]').focus({ preventScroll: true })
}
for (const el of document.querySelectorAll('.seal,.ai,.display')) {
  el.onclick = () => {
    if (still) setMotion(false)
    build(el.classList.contains('seal'))
  }
}
function setMotion(disabled) {
  still = disabled
  root.classList.toggle('still', still)
  environment.setPaused(still)
  root.classList.toggle('animate', !still)
  $('#toggle img').src = still ? 'assets/play.svg' : 'assets/pause.svg'
  $('#toggle').title = still ? 'アニメーションを再生' : '動きを止める'
  $('#toggle').setAttribute('aria-label', $('#toggle').title)
  if (still) {
    document.getAnimations().forEach((anim) => anim.cancel())
    reset()
  }
}
motion.onchange = (e) => setMotion(e.matches)
$('#toggle').onclick = () => {
  setMotion(!still)
  if (!still) build(true)
}
setMotion(still)
const atHome = !location.hash || location.hash === '#top'
if (atHome && !still) {
  // Queue the first sequence only after the room and opening frame are decoded.
  const ready = [$('.landscape'), ...seal].map((img) => img.decode())
  scene.classList.add('opening')
  pose(0)
  Promise.allSettled(ready).then(() => {
    if (!scene.classList.contains('opening')) return
    choose(selected, true)
  })
} else {
  reset()
}

// The room stays interactive while a dialogue is open.
const box = $('.dialogue')
const tabs = [...document.querySelectorAll('[data-page]')]
const pages = [...document.querySelectorAll('.sheet section')]
let current = ''
let opener
function markTabs() {
  for (const tab of tabs) tab.setAttribute('aria-expanded', String(tab.dataset.page === current))
}
function closePage(restore = true) {
  current = ''
  box.hidden = true
  $('.dock').hidden = false
  markTabs()
  if (restore) opener?.focus({ preventScroll: true })
}
function showPage(key, source) {
  if (source) opener = source
  current = key
  pages.forEach((section) => (section.hidden = section.id !== key))
  $('.dock').hidden = true
  box.hidden = false
  $('#page-title').textContent = document.getElementById(key).querySelector('h3').textContent
  $('.sheet').scrollTop = 0
  const label = key === 'apps' ? 'アプリ' : '項目'
  $('.previous').setAttribute('aria-label', '前の' + label)
  $('.next').setAttribute('aria-label', '次の' + label)
  markTabs()
  chime(587, 784)
  if (!still) {
    $('.sheet').animate(
      [
        { opacity: 0, translate: '0 6px' },
        { opacity: 1, translate: '0 0' },
      ],
      { duration: 160 },
    )
    if (source)
      box.animate(
        [
          { scale: '.98', opacity: 0.4 },
          { scale: '1', opacity: 1 },
        ],
        { duration: 130, easing: 'steps(4)' },
      )
  }
  if (source) $('#page-title').focus({ preventScroll: true })
}
function step(direction) {
  if (current === 'apps') {
    choose((selected + direction + links.length) % links.length)
    return
  }
  const ids = ['about', 'skills', 'career']
  showPage(ids[(ids.indexOf(current) + direction + ids.length) % ids.length])
}
tabs.forEach(
  (tab) =>
    (tab.onclick = () =>
      current === tab.dataset.page ? closePage(false) : showPage(tab.dataset.page, tab)),
)
$('.previous').onclick = () => step(-1)
$('.next').onclick = () => step(1)
$('.close').onclick = () => closePage()
$('.wordmark').onclick = (event) => {
  event.preventDefault()
  closePage(false)
}
document.addEventListener('keydown', (e) => {
  if (!current || e.ctrlKey || e.metaKey || e.altKey) return
  if (e.key === 'Escape') closePage()
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
    e.preventDefault()
    step(e.key === 'ArrowRight' ? 1 : -1)
  }
})
markTabs()
function readFragment() {
  const key = location.hash === '#social' ? 'about' : location.hash.slice(1)
  const tab = tabs.find((t) => t.dataset.page === key)
  if (tab) showPage(key, tab)
  else closePage(false)
}
window.addEventListener('hashchange', readFragment)
if (!atHome) readFragment()
