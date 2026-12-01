// ---------- data (from the paper's Tables I and II) ----------
const SR = {
  seen:   [['Ours', 72.3], ['IDP3 (Euler)', 29.1], ['DP3 (Euler)', 27.7], ['Simple DP3 (Euler)', 22.3],
           ['Simple DP3 (6D)', 2.0], ['IDP3 (6D)', 2.0], ['DP3 (6D)', 1.4]],
  unseen: [['Ours', 56.3], ['Simple DP3 (Euler)', 6.3], ['IDP3 (6D)', 4.3], ['Simple DP3 (6D)', 3.7],
           ['IDP3 (Euler)', 3.7], ['DP3 (Euler)', 0.3], ['DP3 (6D)', 0.0]],
};

// ---------- bar chart ----------
const bars = document.getElementById('bars');
function renderBars(split) {
  const rows = SR[split];
  if (!bars.children.length) {
    bars.innerHTML = rows.map(() => `<div class="bar"><span class="name"></span><span class="track"><span class="fill"></span></span><span class="val"></span></div>`).join('');
  }
  [...bars.children].forEach((el, i) => {
    const [name, v] = rows[i];
    el.classList.toggle('ours', name === 'Ours');
    el.querySelector('.name').textContent = name;
    el.querySelector('.name').title = name;
    el.querySelector('.val').textContent = v.toFixed(1);
    requestAnimationFrame(() => { el.querySelector('.fill').style.width = v + '%'; });
  });
}
renderBars('seen');

// ---------- segmented controls ----------
function wireSeg(attr, onPick) {
  document.querySelectorAll(`[data-${attr}]`).forEach(btn => {
    if (btn.tagName !== 'BUTTON') return;
    btn.addEventListener('click', () => {
      btn.parentElement.querySelectorAll('button').forEach(b => { b.classList.toggle('on', b === btn); b.setAttribute('aria-selected', b === btn); });
      onPick(btn.dataset[attr]);
    });
  });
}
wireSeg('split', renderBars);
wireSeg('tab', v => {
  document.querySelectorAll('[data-panel]').forEach(p => {
    const on = p.dataset.panel === v;
    p.hidden = !on; p.classList.toggle('on', on);
    p.querySelectorAll('video').forEach(vid => { if (on) { vid.preload = 'metadata'; vid.play().catch(() => {}); } else vid.pause(); });
  });
});


// ---------- reveal + count-up + play videos only when visible ----------
const io = new IntersectionObserver(entries => {
  entries.forEach(e => {
    const el = e.target;
    if (el.classList.contains('reveal') && e.isIntersecting) {
      el.classList.add('in');
      el.querySelectorAll('[data-count]').forEach(countUp);
    }
    if (el.tagName === 'VIDEO') {
      if (e.isIntersecting && !el.closest('[hidden]')) el.play().catch(() => {});
      else el.pause();
    }
  });
}, { threshold: 0.2 });
document.querySelectorAll('.reveal, video[data-autoplay]').forEach(el => io.observe(el));

function countUp(el) {
  if (el.dataset.done) return; el.dataset.done = 1;
  const target = parseFloat(el.dataset.count), dec = +el.dataset.dec, t0 = performance.now(), dur = 1200;
  const step = now => {
    const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
    el.textContent = (target * e).toFixed(dec);
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// ---------- lightbox ----------
const lb = document.getElementById('lightbox');
document.querySelectorAll('.zoomable').forEach(f => f.addEventListener('click', () => {
  lb.querySelector('img').src = f.dataset.full; lb.querySelector('img').alt = f.querySelector('img').alt; lb.hidden = false;
}));
lb.addEventListener('click', () => { lb.hidden = true; });
document.addEventListener('keydown', e => { if (e.key === 'Escape') lb.hidden = true; });
