/* Analytic X: kod penjejak (bawah 2 KB). Pasang dalam app:
   <script defer src="https://ekwanbiz.github.io/analyticx/t.js" data-app="id-app"></script>
   Hanya simpan: halaman, sumber, jenis peranti, nombor rawak pelawat. Tiada nama/emel/IP. */
(function () {
  var s = document.currentScript
  var app = s && s.getAttribute('data-app')
  if (!app) return
  var h = location.hostname
  if (h === 'localhost' || h === '127.0.0.1' || h.endsWith('.local') || location.protocol === 'file:') return
  var URL_ = 'https://maziitohyxmwyvsiishh.supabase.co/rest/v1/ax_pageviews'
  var KEY = 'sb_publishable_WS7ygm4-2_3oUZVTcKToMw_COys7Leb'

  function visitor() {
    try {
      var v = localStorage.getItem('ax_v')
      if (!v) { v = Math.random().toString(36).slice(2, 12) + Date.now().toString(36); localStorage.setItem('ax_v', v) }
      return v
    } catch (e) { return 'anon-' + Math.random().toString(36).slice(2, 10) }
  }
  function source() {
    var q = new URLSearchParams(location.search).get('utm_source') || ''
    var r = (document.referrer || '').toLowerCase()
    var x = (q + ' ' + r).toLowerCase()
    if (/whatsapp|wa\.me/.test(x)) return 'WhatsApp'
    if (/tiktok/.test(x)) return 'TikTok'
    if (/threads/.test(x)) return 'Threads'
    if (/facebook|fb\.|m\.facebook/.test(x)) return 'Facebook'
    if (/instagram/.test(x)) return 'Instagram'
    if (/telegram|t\.me/.test(x)) return 'Telegram'
    if (/google\./.test(x)) return 'Google'
    if (q) return q.slice(0, 40)
    if (!r) return 'Terus'
    try { var rh = new URL(r).hostname; return rh === h ? null : rh.replace(/^www\./, '').slice(0, 40) } catch (e) { return 'Lain' }
  }
  function device() {
    var w = Math.min(screen.width, screen.height)
    if (/ipad|tablet/i.test(navigator.userAgent) || (w >= 600 && 'ontouchstart' in window)) return 'Tablet'
    return /mobi|android|iphone/i.test(navigator.userAgent) || w < 600 ? 'Telefon' : 'Komputer'
  }
  var first = source() || 'Terus', last = ''
  function send() {
    // Hanya segmen pertama hash (cth. #/nota), supaya kod kuiz/link kongsi tidak dihantar
    var p = location.pathname.replace(/index\.html$/, '')
    var seg = (location.hash.match(/^#\/([a-z0-9-]+)/i) || [])[1]
    var path = (p + (seg ? (p.slice(-1) === '/' ? '' : '/') + seg : '')).slice(0, 300) || '/'
    if (path === last) return
    last = path
    var body = JSON.stringify({ app_id: app, path: path, source: first, device: device(), visitor: visitor() })
    try {
      fetch(URL_, { method: 'POST', keepalive: true, headers: { apikey: KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: body }).catch(function () {})
    } catch (e) {}
  }
  // Kira semula bila app React tukar halaman tanpa muat semula
  var push = history.pushState
  history.pushState = function () { push.apply(this, arguments); setTimeout(send, 0) }
  addEventListener('popstate', send)
  addEventListener('hashchange', send)
  send()
})()
