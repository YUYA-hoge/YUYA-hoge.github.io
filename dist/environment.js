// Coordinates use half the artwork resolution, with extra sky and sea on tall screens.
;(() => {
  const canvas = document.querySelector('#weather')
  const ctx = canvas.getContext('2d')
  const room = canvas.parentElement
  const landscape = room.querySelector('.landscape')
  const select = document.querySelector('.time select')
  const icons = { dawn: 'sun', day: 'sun-alt', night: 'moon' }
  const { sin, cos, round, PI } = Math
  let period,
    sky = 0,
    bottom = 529,
    shallow = false,
    t = 0,
    edge = 0,
    frame,
    previous = 0

  function localPeriod(hour) {
    if (hour < 5 || hour >= 18) return 'night'
    return hour < 10 ? 'dawn' : 'day'
  }
  function sync() {
    const next = select.value === 'auto' ? localPeriod(new Date().getHours()) : select.value
    if (next === period) return
    period = next
    const file = 'assets/' + period + '.webp'
    landscape.src = file
    document.documentElement.dataset.period = period
    room.style.setProperty('--view', 'url(' + file + ')')
    document.querySelector('.time img').src = 'assets/' + icons[period] + '.svg'
    select.title = '時間帯を変更（' + { night: '夜', day: '昼', dawn: '朝' }[period] + '）'
    draw()
  }
  function resize() {
    const scale = 744 / room.getBoundingClientRect().width
    if (!Number.isFinite(scale)) return
    sky = Math.max(0, Math.ceil(room.offsetTop * scale))
    bottom = Math.max(529, Math.ceil((room.parentElement.offsetHeight - room.offsetTop) * scale))
    shallow = (room.parentElement.offsetHeight - room.offsetTop) * scale < 450
    edge = Math.max(0, Math.ceil((room.parentElement.clientWidth * scale - 744) / 2))
    canvas.width = 744 + 2 * edge
    canvas.style.width = canvas.width / scale + 'px'
    canvas.style.left = -edge / scale + 'px'
    canvas.height = sky + bottom
    canvas.style.top = -sky / scale + 'px'
    ctx.translate(edge, sky)
    draw()
  }
  function pixel(x, y, w, h, color, opacity = 1) {
    ctx.fillStyle = color
    ctx.globalAlpha = opacity
    ctx.fillRect(round(x), round(y), round(w), h)
  }
  function sparkle(x, y, v) {
    pixel(x, y, 2, 2, '#fff', v)
    if (v > 0.72) {
      pixel(x - 2, y, 6, 1, '#b8fdff', v * 0.84)
      pixel(x, y - 3, 1, 7, '#fff', v)
    }
  }
  function polarLights() {
    ctx.globalCompositeOperation = 'lighter'
    for (let x = -edge; x < 744 + edge; x += 2) {
      const fold = sin(x * 0.023 + t * 0.58) + 0.34 * sin(x * 0.057 - t * 0.81)
      const y = round(65 + 23 * cos(x * 0.015 - t * 0.46) + 12 * fold)
      const glow =
        (0.64 + 0.32 * cos(x * 0.018 + t * 0.39)) * (0.8 + 0.16 * sin(x * 0.26 + fold * 4))
      const height = 75 + 18 * fold
      const ribbon = ctx.createLinearGradient(0, y - height, 0, y + 12)
      ribbon.addColorStop(0, '#4917ff00')
      ribbon.addColorStop(0.37, '#7318df66')
      ribbon.addColorStop(0.74, '#13c6d68a')
      ribbon.addColorStop(0.86, '#27ffcde0')
      ribbon.addColorStop(1, '#0affaf00')
      pixel(x, y - height, 2, Math.ceil(height + 12), ribbon, glow)
    }
    ctx.globalCompositeOperation = 'source-over'
    for (let i = 0; i < 115; i++) {
      sparkle(
        ((i * 397) % canvas.width) - edge,
        ((i * 157.6) % (104 + sky)) - sky,
        (0.5 + 0.5 * sin(t * 2 + i * 34)) ** 5,
      )
    }
    const pass = Math.floor(t / 6.7),
      progress = ((t % 6.7) - 1.7) / 1.1
    if (progress > 0 && progress < 1) {
      const start = pass % 2 ? 285 : 704
      for (let i = 0; i < 50; i++) {
        const u = progress - i * 0.005
        if (u < 0) break
        pixel(
          start - 201 * u,
          9 - sky * 0.55 + u * 89,
          3,
          i < 4 ? 2 : 1,
          i < 6 ? '#fff' : '#8bffff',
          (1 - i / 50) * sin(PI * progress),
        )
      }
    }
  }
  function gulls() {
    for (let i = 0; i < 3; i++) {
      const x = ((t * 19 + 180 + i * 17) % (canvas.width + 76)) - 40 - edge,
        y = 54 - sky * 0.44 + sin(t + x * 0.01) * 6 + [0, -11, 4][i]
      for (let a = -5; a <= 5; a++) {
        pixel(x + a, y - Math.abs(a) * sin(t * 4 + i) * 0.58, 1, 2, '#142c55', 0.82)
      }
    }
  }
  function sea() {
    const warm = period === 'dawn'
    for (let i = 0; i < 460; i++) {
      const side = i < 90
      const y = side ? 232 + ((i * 11) % 26) : 403 + ((i * 53.72) % (bottom - 403))
      const x = side ? (i % 2 ? 670 : 2 - edge) + ((i * 37.78) % (66 + edge)) : (i * 437.89) % 744
      if (!side && x > 540 && y < 423) continue
      const phase = t * 2.3 + x * 0.06 + y * 0.25
      const shimmer = (0.5 + 0.5 * sin(phase + sin(y * 0.88 + t))) ** 3
      const color = warm ? '#ffb38a' : '#55f6ff'
      pixel(
        x + 6 * sin(phase * 0.6),
        y + 1.8 * cos(phase),
        3 + shimmer * (side ? 6 : 18),
        1,
        color,
        0.06 + shimmer * 0.49,
      )
      if (i % 6 === 0) sparkle(x, y, shimmer)
    }
  }
  // Draw the tail independently so each fish beats its fins as it swims.
  function fish(x, y, size, direction, phase) {
    ctx.save()
    ctx.translate(round(x), round(y))
    ctx.scale(direction * size, size)
    const back = period === 'dawn' ? '#ee796c' : '#0da8cf'
    const light = period === 'dawn' ? '#ffd390' : '#6ef6e4'
    const tail = round(1.3 * sin(phase))
    pixel(-10 + tail, -3, 2, 7, back)
    pixel(-9 + tail, -2, 3, 5, light)
    pixel(-7 + tail, -1, 5, 3, back)
    pixel(-5, -2, 10, 5, back)
    pixel(-3, -3, 7, 2, light)
    pixel(-2, 2, 6, 2, light)
    pixel(4, -1, 3, 3, light)
    pixel(3, -1, 1, 1, '#09294d')
    pixel(-2, 1, 2, 1, '#1872a7')
    ctx.restore()
  }
  function schools() {
    // In widescreen only a narrow strip left of the boat is visible.
    if (shallow) {
      for (let i = 0; i < 3; i++) {
        const angle = t * 0.29 - i * 0.37
        const x = 110 + 87 * sin(angle)
        const y = 412 + 4 * cos(angle) + 2 * sin(t * 2 + i)
        fish(x, y, 1.55 - i * 0.14, Math.sign(cos(angle)), t * 8 + i)
      }
      return
    }
    for (const [origin, depth, speed, size] of [
      [148, 429, 24, 1.75],
      [622, 458, -32, 2.2],
      [325, 501, 17, 1.3],
    ]) {
      const direction = Math.sign(speed)
      for (let i = 0; i < 3; i++) {
        const x = ((((origin + t * speed - i * direction * 37) % 844) + 844) % 844) - 50
        const y = depth + sin(t * 1.6 + i + x * 0.03) * 4 + [0, 10, -1][i]
        fish(x, y, size * (1 - i * 0.18), direction, t * 8 + i)
        if (!i) {
          const rise = (t * 14) % 24
          pixel(x + direction * 16, y - 3 - rise, 2, 2, '#adfaff', 1 - rise / 24)
        }
      }
    }
  }
  function draw() {
    ctx.clearRect(-edge, -sky, canvas.width, canvas.height)
    if (period === 'night') polarLights()
    else gulls()
    sea()
    schools()
  }
  function loop(now) {
    if (now - previous >= 45) {
      t += Math.min(100, now - previous) / 1000
      previous = now
      draw()
    }
    frame = requestAnimationFrame(loop)
  }
  function restart() {
    cancelAnimationFrame(frame)
    if (!document.hidden) frame = requestAnimationFrame(loop)
  }
  landscape.addEventListener('load', () => landscape.parentElement.classList.add('ready'), {
    once: true,
  })
  select.value = 'auto'
  select.onchange = sync
  sync()
  new ResizeObserver(resize).observe(room.parentElement)
  window.addEventListener('pageshow', sync)
  document.addEventListener('visibilitychange', () => {
    sync()
    restart()
  })
  setInterval(sync, 15000)
  restart()
})()
