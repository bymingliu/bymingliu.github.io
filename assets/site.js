const filters = document.querySelector('.filters');
filters.hidden = false;
filters.addEventListener('click', event => {
  const topic = event.target.dataset.filter;
  if (!topic) return;
  for (const button of filters.children) {
    button.setAttribute('aria-pressed', button === event.target);
  }
  for (const article of document.querySelectorAll('article')) {
    article.hidden = topic !== 'all' && topic !== article.dataset.topic;
  }
});

const navigation = [...document.querySelectorAll('nav a')];
const header = document.querySelector('header');
function markSection() {
  const threshold = header.offsetHeight + 60;
  const atEnd = window.scrollY > 0 && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
  const current = atEnd ? navigation.at(-1) : navigation.findLast(link =>
    document.querySelector(link.hash).getBoundingClientRect().top <= threshold);
  for (const link of navigation) {
    if (link === current) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
window.addEventListener('scroll', markSection, { passive: true });
window.addEventListener('resize', markSection);
markSection();

// Project a sampled surface and connect a few observation points across its ridges.
function drawTerrain(dark) {
  const canvas = document.getElementById('terrain');
  const ctx = canvas.getContext('2d');
  ctx.setTransform(2, 0, 0, 2, 0, 0);
  ctx.clearRect(0, 0, 560, 360);
  const blue = dark ? '#89baff' : '#265aea';
  const gradient = ctx.createLinearGradient(90, 60, 470, 280);
  gradient.addColorStop(0, dark ? '#afbfff' : '#6786fa');
  gradient.addColorStop(.5, blue);
  gradient.addColorStop(1, dark ? '#5fe0ed' : '#00a4ca');
  const line = ([x,y],[u,v]) => {
    ctx.beginPath();
    ctx.moveTo(x,y);
    ctx.lineTo(u,v);
    ctx.stroke();
  };
  const dot = ([x,y],r) => {
    ctx.beginPath();
    ctx.arc(x,y,r,0,Math.PI * 2);
    ctx.fill();
  };
  ctx.strokeStyle = blue;
  ctx.lineWidth = .7;
  ctx.globalAlpha = .15;
  ctx.setLineDash([2,5]);
  for (let i=0; i<7; i++) line([70+i*70,38],[70+i*70,322]);
  for (let i=0; i<5; i++) line([28,66+i*57],[535,66+i*57]);
  ctx.setLineDash([]);
  ctx.fillStyle = gradient;
  function project(x, z) {
    const hill = (cx, cz, w, d) => Math.exp(-(((x-cx)/w)**2 + ((z-cz)/d)**2));
    const h = 145*hill(318,32,82,22) + 84*hill(145,59,79,21)
      + 73*hill(450,56,79,22) + 50*hill(265,83,83,14);
    return [x, 164 + z*1.84 - h + 11*Math.sin(x/42 + z/15)];
  }
  for (let z=0; z<=96; z++) {
    for (let col=0; col<138; col++) {
      const x = col*4.15 + z*.8 - 42;
      const fade = Math.max(0, 1-((x-280)/277)**2 - ((z-48)/52)**2);
      if (!fade) continue;
      ctx.globalAlpha = Math.min(1, fade*1.6);
      dot(project(x,z),.62 + .54*fade);
    }
  }
  const points = [[63,45],[144,58],[197,26],[248,65],[316,31],[368,62],[452,54],[490,32],[307,86],[127,80]];
  const nodes = points.map(([x,z])=>project(x,z));
  ctx.lineWidth = 1;
  ctx.globalAlpha = .6;
  ctx.strokeStyle = gradient;
  for (const [a,b] of [[0,1],[1,2],[1,3],[2,4],[2,3],[3,4],[4,5],[4,7],[5,6],[6,7],[3,8],[5,8],[1,9],[9,8]]) {
    line(nodes[a],nodes[b]);
  }
  for (const p of nodes) {
    ctx.fillStyle = gradient;
    ctx.globalAlpha = .14;
    dot(p,11);
    ctx.globalAlpha = 1;
    ctx.fillStyle = dark ? '#101826' : '#fff';
    dot(p,6);
    ctx.fillStyle = gradient;
    dot(p,4.3);
  }
}
const theme = document.querySelector('.theme');
function setTheme(dark) {
  document.documentElement.classList.toggle('dark', dark);
  theme.setAttribute('aria-pressed', dark);
  theme.querySelector('use').setAttribute('href', dark ? '#sun' : '#moon');
  drawTerrain(dark);
}
let dark = false;
try { dark = localStorage.getItem('theme') === 'dark'; } catch {}
setTheme(dark);
theme.hidden = false;
theme.addEventListener('click', () => {
  dark = !dark;
  setTheme(dark);
  try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch {}
});
