const $ = s => document.querySelector(s), $$ = s => document.querySelectorAll(s);
const el = (tag, text, attrs = {}) => { const e = document.createElement(tag); e.textContent = text ?? ''; Object.entries(attrs).forEach(([k, v]) => e.setAttribute(k, v)); return e; };
const box = $('#enquiry');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const wa = text => `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}`;

// Menu
const menu = $('#menu'), menuBtn = $('#menuBtn');
const setMenu = open => { menu.classList.toggle('open', open); menuBtn.setAttribute('aria-expanded', open); };
menuBtn.onclick = () => setMenu(!menu.classList.contains('open'));
menu.onclick = e => { if (e.target.closest('a')) setMenu(false); };
addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

// Contact details
$$('.info').forEach(box => {
  if (SITE.phone) box.append(el('a', SITE.phone, { href: 'tel:' + SITE.phone.replace(/\s/g, '') }));
  if (SITE.email) box.append(el('a', SITE.email, { href: 'mailto:' + SITE.email }));
  box.append(el('p', SITE.address));
});
if (SITE.whatsapp) $$('[data-wa]').forEach(a => { a.href = wa('Hello Ecomindore. ' + a.dataset.wa); a.target = '_blank'; a.rel = 'noopener'; a.hidden = false; });

const icons = {
  Instagram: '<rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.700"/><path d="M16.500 7.500v.01"/>',
  Facebook: '<path d="M13.500 20v-7h2.500l.5-3h-3V8.500c0-1 .5-1.500 1.500-1.500H17V4.200h-2.500c-2.500 0-4 1.500-4 4V10H8v3h2.500v7"/>',
  WhatsApp: '<path d="M4 20l1.300-4A8 8 0 118.500 19z"/><path d="M9 9c0 3.500 2.500 6 6 6"/>'
};
const social = { ...SITE.social, WhatsApp: SITE.whatsapp && wa('Hello Ecomindore. I want to know about your services.') };
for (const [name, url] of Object.entries(social)) if (url && icons[name]) $$('.social').forEach(b => {
  const a = el('a', '', { href: url, target: '_blank', rel: 'noopener', class: name.toLowerCase(), 'aria-label': name });
  a.innerHTML = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`;
  b.append(a);
});

// Run something once an element scrolls into view
const onView = (items, fn) => {
  const io = new IntersectionObserver(list => list.forEach(x => { if (x.isIntersecting) { io.unobserve(x.target); fn(x.target); } }), { threshold: 0.12 });
  items.forEach(i => io.observe(i));
};
if (!still) { document.documentElement.classList.add('motion'); onView($$('.reveal'), e => e.classList.add('seen')); }

// Numbers
if ($('#stats')) {
  $('#stats').append(...SITE.stats.map(([n, unit, label]) => {
    const d = el('div'), b = el('b', n);
    b.dataset.n = n; d.append(b, el('i', unit), el('span', label)); return d;
  }));
  if (!still) onView($$('#stats b'), b => {
    const end = Number(b.dataset.n), start = performance.now();
    const step = t => { const p = Math.min(1, (t - start) / 1200); b.textContent = Math.round(end * (1 - (1 - p) ** 3)); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  });
}

// Changing service name in the heading
const names = ['Amazon Management', 'Flipkart Management', 'Meesho Management', 'Digital Marketing'];
let turn = 0;
if ($('#rotate') && !still) setInterval(() => {
  const r = $('#rotate'); r.classList.add('out');
  setTimeout(() => { r.textContent = names[++turn % names.length]; r.classList.remove('out'); }, 300);
}, 2600);

// Highlight the current section in the menu
const links = [...$$('#menu a:not(.btn)')], targets = links.map(a => document.getElementById(a.hash.slice(1)));
if ($('#services')) {
  const mark = () => {
    let now = 0, best = -1;
    targets.forEach((t, i) => { const y = i ? t.offsetTop : 0; if (scrollY + 160 >= y && y > best) { best = y; now = i; } });
    links.forEach((a, i) => a.classList.toggle('on', i === now));
  };
  addEventListener('scroll', mark, { passive: true }); mark();
}

// Reviews
if (SITE.reviews.length && $('#reviews')) {
  $('#reviewHead').textContent = 'What Our Clients Say';
  $('#reviewList').replaceChildren(...SITE.reviews.map(r => { const c = el('article', '', { class: 'card' }); c.append(el('p', r.text), el('h3', r.name), el('small', r.business)); return c; }));
}

// Sliding cards with dots
const track = $('#reviewList');
if (track) {
  const cards = [...track.children], left = c => c.offsetLeft - track.firstElementChild.offsetLeft;
  const dots = cards.map((c, n) => { const d = el('button', '', { type: 'button', 'aria-label': `Show card ${n + 1}` }); d.onclick = () => track.scrollTo({ left: left(c), behavior: still ? 'auto' : 'smooth' }); return d; });
  $('#dots').append(...dots);
  const end = () => track.scrollLeft >= track.scrollWidth - track.clientWidth - 4;
  const at = () => { let n = 0; cards.forEach((c, i) => { if (left(c) <= track.scrollLeft + 10) n = i; }); return n; };
  const draw = () => {
    const steps = cards.filter(c => left(c) <= track.scrollWidth - track.clientWidth + 10).length;
    dots.forEach((d, i) => { d.hidden = i >= steps || steps < 2; d.classList.toggle('on', i === (end() ? steps - 1 : at())); });
  };
  track.addEventListener('scroll', draw, { passive: true }); addEventListener('resize', draw); draw();
  let hold = false;
  for (const [on, off] of [['pointerenter', 'pointerleave'], ['focusin', 'focusout'], ['touchstart', 'touchend']]) { track.addEventListener(on, () => hold = true, { passive: true }); track.addEventListener(off, () => hold = false); }
  if (!still) setInterval(() => { if (!hold && !box.open) track.scrollTo({ left: end() ? 0 : left(cards[Math.min(at() + 1, cards.length - 1)]), behavior: 'smooth' }); }, 3800);
}

// Enquiry form
$$('[data-open]').forEach(a => a.addEventListener('click', e => {
  e.preventDefault(); setMenu(false);
  if (a.dataset.service) $('#lead').elements.service.value = a.dataset.service;
  $('#note').textContent = ''; box.showModal();
}));
box.addEventListener('click', e => { if (e.target === box || e.target.closest('.x')) box.close(); });
$('#lead').onsubmit = e => {
  e.preventDefault();
  const v = Object.fromEntries(new FormData(e.target)), note = $('#note');
  const msg = `Hello Ecomindore,\nName: ${v.name}\nMobile: ${v.phone}${v.email ? '\nEmail: ' + v.email : ''}\nService: ${v.service}${v.message ? '\nMessage: ' + v.message : ''}`;
  if (SITE.whatsapp) { window.open(wa(msg), '_blank', 'noopener'); note.textContent = 'WhatsApp is opening. Press send there to reach us.'; }
  else if (SITE.email) { location.href = `mailto:${SITE.email}?subject=${encodeURIComponent('Website enquiry')}&body=${encodeURIComponent(msg)}`; note.textContent = 'Your email app is opening. Press send there to reach us.'; }
  else note.textContent = 'Not sent: this website has no contact number or email yet.';
};
