const $ = s => document.querySelector(s);
const $$ = s => document.querySelectorAll(s);
const rand = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];

/* typing effect */
function typeIn(page) {
  const el = page.querySelector('.type');
  const chars = Array.from(el.dataset.text);
  let i = 0;
  clearInterval(el.timer);
  el.textContent = '';
  el.timer = setInterval(() => {
    el.textContent += chars[i++];
    if (i >= chars.length) clearInterval(el.timer);
  }, 30);
}

/* messages slide in as she scrolls */
const watcher = new IntersectionObserver(list => list.forEach(e => e.target.classList.toggle('seen', e.isIntersecting)), { threshold: 0.2 });
$$('.msg').forEach(m => watcher.observe(m));

/* hearts, butterflies and flowers */
function floater() {
  if (document.hidden) return;
  const kind = pick(['heart', 'heart', 'fly', 'fall']);
  const icons = { heart: ['💖', '💕', '💗', '🎈', '✨'], fly: ['🦋'], fall: ['🌸', '🌺', '🌷', '🌼'] };
  const s = document.createElement('span');
  s.className = 'float ' + kind;
  s.style.left = rand(0, 92) + 'vw';
  s.style.fontSize = rand(16, 38) + 'px';
  s.style.animationDuration = rand(6, 12) + 's';
  s.innerHTML = `<b>${pick(icons[kind])}</b>`;
  s.addEventListener('animationend', e => { if (e.target === s) s.remove(); });
  $('#floaters').appendChild(s);
}
setInterval(floater, 260);

/* fireworks and sparkles */
const canvas = $('#sky'), ctx = canvas.getContext('2d');
let parts = [];
function resize() { canvas.width = innerWidth; canvas.height = innerHeight; }
resize();
addEventListener('resize', resize);
function burst(x, y, n = 60, speed = 6) {
  const hue = rand(0, 360);
  for (let i = 0; i < n; i++) {
    const a = rand(0, Math.PI * 2), v = rand(1, speed);
    parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, size: rand(1.5, 3.5), color: `hsl(${hue + rand(-30, 30)},100%,70%)` });
  }
}
(function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  parts = parts.filter(p => p.life > 0);
  for (const p of parts) {
    p.x += p.vx; p.y += p.vy; p.vy += 0.05; p.life -= 0.015;
    ctx.globalAlpha = Math.max(p.life, 0);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, 7); ctx.fill();
  }
  requestAnimationFrame(draw);
})();
function fireworks(count = 12, fullScreen = false) {
  for (let i = 0; i < count; i++)
    setTimeout(() => burst(
      rand(fullScreen ? 0.06 : 0.1, fullScreen ? 0.94 : 0.9) * canvas.width,
      rand(0.08, fullScreen ? 0.88 : 0.6) * canvas.height,
      fullScreen ? 100 : 80,
      fullScreen ? 9 : 7
    ), i * 280);
}
fireworks(18, true);
setInterval(() => { if (!document.hidden) fireworks(1); }, 2600);
addEventListener('pointerdown', e => burst(e.clientX, e.clientY, 16, 4));
addEventListener('pointermove', e => {
  if (Math.random() < 0.35) parts.push({ x: e.clientX, y: e.clientY, vx: rand(-1, 1), vy: rand(-1, 1), life: 0.7, size: 2.5, color: '#fff6a8' });
});

/* Play the audio file served from the music directory, with a soft fallback melody. */
let audio, song, muted = false;
function startMusic() {
  if (song) return;
  $('#mute').classList.remove('hidden');
  song = new Audio('/music/WhatsApp%20Audio%202026-12-31%20at%209.47.51%20PM.mpeg');
  song.loop = true;
  audio = new (window.AudioContext || window.webkitAudioContext)();
  song.play().catch(playMelody);
}
function playMelody() {
  const notes = [523, 659, 784, 1047, 784, 659, 587, 740, 880, 740, 440, 523, 659, 880, 659, 523, 349, 440, 523, 698, 523, 440];
  let i = 0;
  setInterval(() => {
    if (muted || audio.state !== 'running') return;
    const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime;
    o.type = 'triangle';
    o.frequency.value = notes[i++ % notes.length];
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.14, t + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.2);
    o.connect(g).connect(audio.destination);
    o.start(t); o.stop(t + 1.3);
  }, 380);
}
$('#mute').onclick = () => {
  muted = !muted;
  song.muted = muted;
  $('#mute').textContent = muted ? '🔇' : '🔊';
};

/* pages */
function show(id) {
  $$('.page').forEach(p => p.classList.toggle('active', p.id === id));
  document.body.classList.toggle('night', id === 'page3');
  scrollTo(0, 0);
  typeIn($('#' + id));
  fireworks(id === 'page3' ? 14 : 4);
  if (id === 'page3') for (let i = 0; i < 25; i++) setTimeout(floater, i * 80);
}
function go(id) { history.pushState({ id }, ''); show(id); }
history.replaceState({ id: 'page1' }, '');
addEventListener('popstate', e => show(e.state?.id || 'page1'));

$$('[data-go]').forEach(b => b.onclick = () => { startMusic(); go(b.dataset.go); });
$$('.note').forEach(n => n.onclick = () => { n.classList.add('open'); n.textContent = n.dataset.msg; });

$('#unlock').onclick = async () => {
  const btn = $('#unlock');
  const emailStatus = $('#email-status');
  btn.disabled = true;
  btn.textContent = 'Unlocking... ✨';
  startMusic();
  emailStatus.textContent = 'Sending your friend a little email... 💌';
  const emailRequest = fetch('/api/unlock', { method: 'POST' })
    .then(async response => {
      if (!response.ok) throw new Error(`Email request failed (${response.status})`);
      return response.json();
    })
    .then(result => {
      emailStatus.textContent = result.sent
        ? 'Your friend has been notified! 💌'
        : 'Your friend was notified recently, so no duplicate email was sent. 💌';
    })
    .catch(error => {
      console.error('Could not send the unlock email:', error);
      emailStatus.textContent = 'The surprise opened, but the email could not be sent. Please check the email settings.';
    });
  await new Promise(r => setTimeout(r, 1200));
  btn.disabled = false;
  btn.textContent = 'Unlock Your Surprise 🎁';
  go('page3');
  await emailRequest;
};

const REASONS = ['Someone out here is really glad you exist 💖', 'Your laugh is contagious 😂', 'A whole new year of chances is yours 🌅', 'Somewhere, a puppy is wagging its tail 🐶', 'You made it through every hard day so far 💪', 'There is chocolate in this world 🍫'];
let r = 0;
$('#smile').onclick = () => {
  const el = $('#reason');
  el.textContent = REASONS[r++ % REASONS.length];
  el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop');
};
$('#again').onclick = () => fireworks(10);

setTimeout(() => {
  $('#loader').classList.add('done');
  typeIn($('#page1'));
  setTimeout(() => document.body.classList.remove('loading'), 800);
}, 2500);
