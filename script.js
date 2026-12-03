const CONFIG = {
  uid: '3546665132755503',
  videoCount: 8,
};

const API = {
  relation: `https://api.bilibili.com/x/relation/stat?vmid=${CONFIG.uid}`,
  navnum: `https://api.bilibili.com/x/space/navnum?mid=${CONFIG.uid}`,
  nav: 'https://api.bilibili.com/x/web-interface/nav',
  videosWbi: 'https://api.bilibili.com/x/space/wbi/arc/search',
  videosSeries: `https://api.bilibili.com/x/series/recArchivesByKeywords?mid=${CONFIG.uid}&keywords=&ps=${CONFIG.videoCount}&pn=1`,
};

const FALLBACK_VIDEOS = [
  { bvid: 'BV1jw1dzEEN4', title: '免费LXC小鸡与虚拟主机获取', pic: 'https://i2.hdslb.com/bfs/archive/95cc6a71950aa8b13cf45e86f67ccbcbe3f970f9.jpg', created: 1796047906, duration: 109, stat: { view: 206 } },
  { bvid: 'BV1cP1TzXEd5', title: '云电脑连接教程', pic: 'https://i1.hdslb.com/bfs/archive/6e98e46b62239c3d9761b9fb3b3a56017613f358.jpg', created: 1795865860, duration: 103, stat: { view: 452 } },
  { bvid: 'BV1x6y5z7Eq5', title: '免费云电脑3.0-独立账号', pic: 'https://i0.hdslb.com/bfs/archive/7a331af8adacf5e9d4a9f5696508b69caec37c93.jpg', created: 1795350718, duration: 163, stat: { view: 932 } },
  { bvid: 'BV1G7yhzMEb5', title: '免费cn2线路香港虚拟主机', pic: 'https://i2.hdslb.com/bfs/archive/e289f81b70d90a93d48d67020c44bdece20ea8e5.jpg', created: 1795231497, duration: 139, stat: { view: 537 } },
  { bvid: 'BV1YNsY6LEWr', title: '免费抽奖最高可中枸杞一包', pic: 'https://i1.hdslb.com/bfs/archive/89f72be6058ac0e994436e3d50569a1f17c1efe1.jpg', created: 1795103251, duration: 165, stat: { view: 118 } },
  { bvid: 'BV1yLsQ6nExL', title: '还有人类吗？', pic: 'https://i1.hdslb.com/bfs/archive/43f3b2b8ce7bc6116196621438beba1933ac0c22.jpg', created: 1795016778, duration: 157, stat: { view: 135 } },
  { bvid: 'BV1HFsE6pE8R', title: '真正的免费云电脑2.0', pic: 'https://i1.hdslb.com/bfs/archive/6cb410a672a1f03a963ae5758ca00540473d420d.jpg', created: 1794715775, duration: 183, stat: { view: 8105 } },
  { bvid: 'BV11vsE6tEEz', title: '新网站上线多种免费福利等你获取', pic: 'https://i2.hdslb.com/bfs/archive/240fff3e4343f8acb0b44298353efd6225436069.jpg', created: 1794714007, duration: 139, stat: { view: 217 } },
];

const ICON_PLAY = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8.5 6.5l9 5.5-9 5.5z"/></svg>';
const ICON_DATE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>';

async function fetchJson(url) {
  const res = await fetch(url, { cache: 'no-store' });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  if (data.code !== 0) throw new Error(data.message || `code ${data.code}`);
  return data.data;
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function formatDuration(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function formatDate(ts) {
  const d = new Date(ts * 1000);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function formatViews(n) {
  const num = Number(n) || 0;
  if (num >= 10000) return `${(num / 10000).toFixed(1).replace(/\.0$/, '')}万`;
  return String(num);
}

function md5(str) {
  const safeAdd = (x, y) => {
    const lsw = (x & 0xffff) + (y & 0xffff);
    const msw = (x >> 16) + (y >> 16) + (lsw >> 16);
    return (msw << 16) | (lsw & 0xffff);
  };
  const bitRol = (num, cnt) => (num << cnt) | (num >>> (32 - cnt));
  const cmn = (q, a, b, x, s, t) => safeAdd(bitRol(safeAdd(safeAdd(a, q), safeAdd(x, t)), s), b);
  const ff = (a, b, c, d, x, s, t) => cmn((b & c) | (~b & d), a, b, x, s, t);
  const gg = (a, b, c, d, x, s, t) => cmn((b & d) | (c & ~d), a, b, x, s, t);
  const hh = (a, b, c, d, x, s, t) => cmn(b ^ c ^ d, a, b, x, s, t);
  const ii = (a, b, c, d, x, s, t) => cmn(c ^ (b | ~d), a, b, x, s, t);

  const bytes = new TextEncoder().encode(str);
  const len = bytes.length * 8;
  const nblk = ((len + 64) >>> 9) + 1;
  const x = new Array(nblk * 16).fill(0);
  for (let i = 0; i < bytes.length; i++) x[i >> 2] |= bytes[i] << ((i % 4) * 8);
  x[len >> 5] |= 0x80 << (len % 32);
  x[nblk * 16 - 2] = len;

  let a = 1732584193, b = -271733879, c = -1732584194, d = 271733878;
  for (let i = 0; i < x.length; i += 16) {
    const oa = a, ob = b, oc = c, od = d;
    a = ff(a, b, c, d, x[i], 7, -680876936); d = ff(d, a, b, c, x[i + 1], 12, -389564586);
    c = ff(c, d, a, b, x[i + 2], 17, 606105819); b = ff(b, c, d, a, x[i + 3], 22, -1044525330);
    a = ff(a, b, c, d, x[i + 4], 7, -176418897); d = ff(d, a, b, c, x[i + 5], 12, 1200080426);
    c = ff(c, d, a, b, x[i + 6], 17, -1473231341); b = ff(b, c, d, a, x[i + 7], 22, -45705983);
    a = ff(a, b, c, d, x[i + 8], 7, 1770035416); d = ff(d, a, b, c, x[i + 9], 12, -1958414417);
    c = ff(c, d, a, b, x[i + 10], 17, -42063); b = ff(b, c, d, a, x[i + 11], 22, -1990404162);
    a = ff(a, b, c, d, x[i + 12], 7, 1804603682); d = ff(d, a, b, c, x[i + 13], 12, -40341101);
    c = ff(c, d, a, b, x[i + 14], 17, -1502002290); b = ff(b, c, d, a, x[i + 15], 22, 1236535329);
    a = gg(a, b, c, d, x[i + 1], 5, -165796510); d = gg(d, a, b, c, x[i + 6], 9, -1069501632);
    c = gg(c, d, a, b, x[i + 11], 14, 643717713); b = gg(b, c, d, a, x[i], 20, -373897302);
    a = gg(a, b, c, d, x[i + 5], 5, -701558691); d = gg(d, a, b, c, x[i + 10], 9, 38016083);
    c = gg(c, d, a, b, x[i + 15], 14, -660478335); b = gg(b, c, d, a, x[i + 4], 20, -405537848);
    a = gg(a, b, c, d, x[i + 9], 5, 568446438); d = gg(d, a, b, c, x[i + 14], 9, -1019803690);
    c = gg(c, d, a, b, x[i + 3], 14, -187363961); b = gg(b, c, d, a, x[i + 8], 20, 1163531501);
    a = gg(a, b, c, d, x[i + 13], 5, -1444681467); d = gg(d, a, b, c, x[i + 2], 9, -51403784);
    c = gg(c, d, a, b, x[i + 7], 14, 1735328473); b = gg(b, c, d, a, x[i + 12], 20, -1926607734);
    a = hh(a, b, c, d, x[i + 5], 4, -378558); d = hh(d, a, b, c, x[i + 8], 11, -2022574463);
    c = hh(c, d, a, b, x[i + 11], 16, 1839030562); b = hh(b, c, d, a, x[i + 14], 23, -35309556);
    a = hh(a, b, c, d, x[i + 1], 4, -1530992060); d = hh(d, a, b, c, x[i + 4], 11, 1272893353);
    c = hh(c, d, a, b, x[i + 7], 16, -155497632); b = hh(b, c, d, a, x[i + 10], 23, -1094730640);
    a = hh(a, b, c, d, x[i + 13], 4, 681279174); d = hh(d, a, b, c, x[i], 11, -358537222);
    c = hh(c, d, a, b, x[i + 3], 16, -722521979); b = hh(b, c, d, a, x[i + 6], 23, 76029189);
    a = hh(a, b, c, d, x[i + 9], 4, -640364487); d = hh(d, a, b, c, x[i + 12], 11, -421815835);
    c = hh(c, d, a, b, x[i + 15], 16, 530742520); b = hh(b, c, d, a, x[i + 2], 23, -995338651);
    a = ii(a, b, c, d, x[i], 6, -198630844); d = ii(d, a, b, c, x[i + 7], 10, 1126891415);
    c = ii(c, d, a, b, x[i + 14], 15, -1416354905); b = ii(b, c, d, a, x[i + 5], 21, -57434055);
    a = ii(a, b, c, d, x[i + 12], 6, 1700485571); d = ii(d, a, b, c, x[i + 3], 10, -1894986606);
    c = ii(c, d, a, b, x[i + 10], 15, -1051523); b = ii(b, c, d, a, x[i + 1], 21, -2054922799);
    a = ii(a, b, c, d, x[i + 8], 6, 1873313359); d = ii(d, a, b, c, x[i + 15], 10, -30611744);
    c = ii(c, d, a, b, x[i + 6], 15, -1560198380); b = ii(b, c, d, a, x[i + 13], 21, 1309151649);
    a = ii(a, b, c, d, x[i + 4], 6, -145523070); d = ii(d, a, b, c, x[i + 11], 10, -1120210379);
    c = ii(c, d, a, b, x[i + 2], 15, 718787259); b = ii(b, c, d, a, x[i + 9], 21, -343485551);
    a = safeAdd(a, oa); b = safeAdd(b, ob); c = safeAdd(c, oc); d = safeAdd(d, od);
  }
  let hex = '';
  for (const n of [a, b, c, d]) {
    for (let i = 0; i < 4; i++) hex += ((n >>> (i * 8)) & 255).toString(16).padStart(2, '0');
  }
  return hex;
}

const MIXIN_TAB = [46, 47, 18, 2, 53, 8, 23, 32, 15, 50, 10, 31, 58, 3, 45, 35, 27, 43, 5, 49,
  33, 9, 42, 19, 29, 28, 14, 39, 12, 38, 41, 13, 37, 48, 7, 16, 24, 55, 40, 61, 26, 17, 0, 1, 60,
  51, 30, 4, 22, 25, 54, 21, 56, 59, 6, 63, 57, 62, 11, 36, 20, 34, 44, 52];

function signWbi(params, imgKey, subKey) {
  const mixinKey = MIXIN_TAB.map((n) => (imgKey + subKey)[n]).join('').slice(0, 32);
  params.wts = Math.floor(Date.now() / 1000);
  const query = Object.keys(params).sort()
    .map((k) => `${encodeURIComponent(k)}=${encodeURIComponent(String(params[k]).replace(/[!'()*]/g, ''))}`)
    .join('&');
  return `${query}&w_rid=${md5(query + mixinKey)}`;
}

async function fetchVideosWbi() {
  const nav = await fetchJson(API.nav);
  const key = (url) => url.split('/').pop().split('.')[0];
  const query = signWbi(
    { mid: CONFIG.uid, order: 'pubdate', pn: 1, ps: CONFIG.videoCount, tid: 0 },
    key(nav.wbi_img.img_url),
    key(nav.wbi_img.sub_url),
  );
  const data = await fetchJson(`${API.videosWbi}?${query}`);
  return data.list.vlist;
}

async function loadStats() {
  try {
    const r = await fetchJson(API.relation);
    document.getElementById('stat-fans').textContent = r.follower;
    document.getElementById('stat-following').textContent = r.following;
  } catch (e) {
    console.warn('粉丝数据获取失败', e);
  }
  try {
    const n = await fetchJson(API.navnum);
    document.getElementById('stat-videos').textContent = n.video;
  } catch (e) {
    console.warn('投稿数获取失败', e);
  }
}

async function loadVideos() {
  const grid = document.getElementById('video-grid');
  const status = document.getElementById('video-status');
  let list = [];
  try {
    list = await fetchVideosWbi();
  } catch (e) {
    console.warn('WBI 投稿接口失败，尝试回退接口', e);
    try {
      const data = await fetchJson(API.videosSeries);
      list = data.archives || [];
    } catch (e2) {
      console.warn('回退投稿接口失败，使用缓存列表', e2);
      list = FALLBACK_VIDEOS;
      status.hidden = false;
      status.textContent = '当前显示的是缓存投稿，最新内容请前往B站主页查看。';
    }
  }
  list = list.slice(0, CONFIG.videoCount);
  if (!list.length) {
    grid.innerHTML = '';
    status.hidden = false;
    status.innerHTML = `暂时无法加载投稿列表，请前往 <a href="https://space.bilibili.com/${CONFIG.uid}/video" target="_blank" rel="noopener">B站主页</a> 查看。`;
    return;
  }
  grid.innerHTML = list.map((v) => `
    <a class="card video" href="https://www.bilibili.com/video/${v.bvid}" target="_blank" rel="noopener">
      <div class="video-thumb">
        <img src="${escapeHtml(v.pic)}" alt="${escapeHtml(v.title)}" loading="lazy" referrerpolicy="no-referrer">
        <span class="video-duration">${formatDuration(v.duration)}</span>
      </div>
      <div class="video-body">
        <div class="video-title">${escapeHtml(v.title)}</div>
        <div class="video-meta">
          <span>${ICON_DATE}${formatDate(v.created)}</span>
          <span>${ICON_PLAY}${formatViews(v.stat?.view)}</span>
        </div>
      </div>
    </a>
  `).join('');
}

/* ============ 界面交互 ============ */
(function initUI() {
  const nav = document.getElementById('nav');
  const menu = document.getElementById('navMenu');
  const toggle = document.getElementById('navToggle');
  const drop = document.getElementById('navDrop');
  const dropBtn = document.getElementById('dropBtn');

  // 滚动后导航加深
  const onScroll = () => nav.classList.toggle('is-scrolled', window.scrollY > 6);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // 移动端菜单
  const setMenu = (open) => {
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? '关闭菜单' : '打开菜单');
    document.body.style.overflow = open && window.innerWidth <= 900 ? 'hidden' : '';
  };

  toggle.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));

  // 服务导航下拉
  const setDrop = (open) => {
    drop.classList.toggle('is-open', open);
    dropBtn.setAttribute('aria-expanded', String(open));
  };

  dropBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    setDrop(!drop.classList.contains('is-open'));
  });

  // 桌面端 hover 展开
  const hoverable = window.matchMedia('(hover: hover) and (min-width: 901px)');
  drop.addEventListener('pointerenter', () => { if (hoverable.matches) setDrop(true); });
  drop.addEventListener('pointerleave', () => { if (hoverable.matches) setDrop(false); });

  document.addEventListener('click', (e) => {
    if (!drop.contains(e.target)) setDrop(false);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    setDrop(false);
    setMenu(false);
  });

  // 点击链接后收起菜单
  menu.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', () => setMenu(false));
  });

  // 视口变化时复位
  window.addEventListener('resize', () => {
    if (window.innerWidth > 900 && nav.classList.contains('is-open')) setMenu(false);
    if (window.innerWidth > 900) setDrop(false);
  });

  // 滚动高亮当前区块
  const links = [...document.querySelectorAll('.nav-menu > .nav-link[href^="#"]')];
  const targets = links
    .map((l) => document.querySelector(l.getAttribute('href')))
    .filter(Boolean);

  const spy = () => {
    const line = window.scrollY + 150;
    let active = 0;
    targets.forEach((el, i) => { if (el.offsetTop <= line) active = i; });
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 8) {
      active = targets.length - 1;
    }
    links.forEach((l, i) => l.classList.toggle('is-active', i === active));
  };

  spy();
  window.addEventListener('scroll', spy, { passive: true });
  window.addEventListener('resize', spy);

  // 入场动画
  const items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

    items.forEach((el, i) => {
      el.style.transitionDelay = `${Math.min(i % 4, 3) * 70}ms`;
      io.observe(el);
    });
  } else {
    items.forEach((el) => el.classList.add('is-in'));
  }
})();

document.getElementById('year').textContent = new Date().getFullYear();
loadStats();
loadVideos();
