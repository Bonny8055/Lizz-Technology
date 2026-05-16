// ─── Cursor ──────────────────────────────────────────────
const cursor = document.getElementById('cursor');
document.addEventListener('mousemove', e => {
  cursor.style.left = e.clientX + 'px';
  cursor.style.top = e.clientY + 'px';
});

// ─── Stars ───────────────────────────────────────────────
const starsEl = document.getElementById('stars');
for (let i = 0; i < 120; i++) {
  const s = document.createElement('div');
  s.className = 'star';
  const sz = Math.random() * 2 + 0.5;
  s.style.cssText = `
    left:${Math.random()*100}%;
    top:${Math.random()*100}%;
    width:${sz}px; height:${sz}px;
    --dur:${(Math.random()*4+2).toFixed(1)}s;
    --max-op:${(Math.random()*0.6+0.1).toFixed(2)};
    animation-delay:${(Math.random()*5).toFixed(1)}s;
  `;
  starsEl.appendChild(s);
}

// ─── Rings ───────────────────────────────────────────────
const ringsContainer = document.getElementById('rings-container');
for (let i = 0; i < 8; i++) {
  const r = document.createElement('div');
  r.className = 'tunnel-ring';
  const size = 80 + i * 120;
  r.style.cssText = `
    width:${size}px; height:${size}px;
    animation-delay:${(i * 0.4).toFixed(1)}s;
  `;
  ringsContainer.appendChild(r);
}

// ─── Photo Data ──────────────────────────────────────────
// Using high-quality Unsplash photos (nature, architecture, abstract)
const photos = [
  { url: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600&q=80', label: 'MOUNTAINS' },
  { url: 'https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?w=600&q=80', label: 'COSMOS' },
  { url: 'https://images.unsplash.com/photo-1518020382113-a7e8fc38eac9?w=600&q=80', label: 'DEPTH' },
  { url: 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=600&q=80', label: 'HORIZON' },
  { url: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=600&q=80', label: 'PEAKS' },
  { url: 'https://images.unsplash.com/photo-1505118380757-91f5f5632de0?w=600&q=80', label: 'DUNES' },
  { url: 'https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?w=600&q=80', label: 'FOREST' },
  { url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&q=80', label: 'OCEAN' },
  { url: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=600&q=80', label: 'BLIZZARD' },
  { url: 'https://images.unsplash.com/photo-1532274402911-5a369e4c4bb5?w=600&q=80', label: 'LAKE' },
  { url: 'https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=600&q=80', label: 'VALLEY' },
  { url: 'https://images.unsplash.com/photo-1444927714506-8492d94b4e3d?w=600&q=80', label: 'ISLANDS' },
  { url: 'https://images.unsplash.com/photo-1501436513145-30f24e19fcc8?w=600&q=80', label: 'ARCTIC' },
  { url: 'https://images.unsplash.com/photo-1508739773434-c26b3d09e071?w=600&q=80', label: 'STORM' },
  { url: 'https://images.unsplash.com/photo-1493246507139-91e8fad9978e?w=600&q=80', label: 'CANYON' },
  { url: 'https://images.unsplash.com/photo-1445262102387-5fbb30a5e59d?w=600&q=80', label: 'WILDERNESS' },
];

// ─── Build 3D photo cards ─────────────────────────────────
const scene = document.getElementById('scene');
const vw = window.innerWidth;
const vh = window.innerHeight;

// Place cards in a spiral tunnel pattern
// Each card has an initial Z position (far away) and angular position
const cards = photos.map((photo, i) => {
  const card = document.createElement('div');
  card.className = 'photo-card';

  // Vary sizes
  const sizes = [
    [260, 180], [200, 260], [320, 210], [180, 240],
    [280, 190], [220, 280], [300, 200], [170, 220],
    [250, 170], [190, 250], [310, 200], [160, 210],
    [270, 180], [200, 260], [290, 195], [185, 235],
  ];
  const [w, h] = sizes[i % sizes.length];
  card.style.width = w + 'px';
  card.style.height = h + 'px';

  // Spiral placement
  const angle = (i / photos.length) * Math.PI * 4; // two full rotations
  const radius = 180 + (i % 3) * 60; // vary ring radius
  const cx = Math.cos(angle) * radius;
  const cy = Math.sin(angle) * radius;

  card.style.left = (vw / 2 + cx - w / 2) + 'px';
  card.style.top = (vh / 2 + cy - h / 2) + 'px';

  // Z depth: cards start FAR and we'll scroll them closer
  const baseZ = -(i * 350) - 800;

  card.innerHTML = `
    <img src="${photo.url}" alt="${photo.label}" loading="lazy">
    <div class="overlay"></div>
    <div class="label">${photo.label}</div>
  `;

  card.dataset.baseZ = baseZ;
  card.dataset.cx = cx;
  card.dataset.cy = cy;
  card.dataset.w = w;
  card.dataset.h = h;
  card.dataset.angle = angle;
  card.dataset.index = i;

  // Initial transform
  card.style.transform = `translateZ(${baseZ}px) rotateY(${cx * 0.05}deg) rotateX(${-cy * 0.05}deg)`;

  scene.appendChild(card);
  return card;
});

// ─── Progress dots ───────────────────────────────────────
const dots = document.querySelectorAll('.progress-dot');

// ─── Scroll animation ────────────────────────────────────
let ticking = false;

function updateScene() {
  const tunnelSection = document.getElementById('tunnel-section');
  const rect = tunnelSection.getBoundingClientRect();
  const sectionHeight = tunnelSection.offsetHeight - window.innerHeight;
  const scrolled = -rect.top;
  const progress = Math.max(0, Math.min(1, scrolled / sectionHeight));

  // Update progress dots
  const dotIndex = Math.floor(progress * (dots.length - 0.01));
  dots.forEach((d, i) => d.classList.toggle('active', i === dotIndex));

  // Total Z travel — we push "into" the scene as we scroll
  const totalTravel = photos.length * 350 + 1200;
  const zOffset = progress * totalTravel;

  // Slight camera sway
  const swayX = Math.sin(progress * Math.PI * 3) * 20;
  const swayY = Math.cos(progress * Math.PI * 2) * 15;

  cards.forEach((card, i) => {
    const baseZ = parseFloat(card.dataset.baseZ);
    const cx = parseFloat(card.dataset.cx);
    const cy = parseFloat(card.dataset.cy);
    const w = parseFloat(card.dataset.w);
    const h = parseFloat(card.dataset.h);
    const angle = parseFloat(card.dataset.angle);

    const newZ = baseZ + zOffset;

    // When card is very close (passing through), scale it up slightly
    const proximity = Math.max(0, 1 - Math.abs(newZ) / 600);
    const extraScale = 1 + proximity * 0.15;

    // Cards that have passed (positive Z) fade out
    const opacity = newZ > 200 ? Math.max(0, 1 - (newZ - 200) / 300) : 1;

    // Add slight wobble per card
    const wobble = Math.sin(progress * Math.PI * 8 + i * 0.7) * 3;

    const x = vw / 2 + cx - w / 2 + swayX + wobble;
    const y = vh / 2 + cy - h / 2 + swayY + wobble * 0.5;

    card.style.left = x + 'px';
    card.style.top = y + 'px';
    card.style.transform = `
      translateZ(${newZ}px)
      rotateY(${cx * 0.03}deg)
      rotateX(${-cy * 0.03}deg)
      scale(${extraScale})
    `;
    card.style.opacity = opacity;

    // Glow on close cards
    if (proximity > 0.5) {
      card.style.boxShadow = `
        0 0 0 1px rgba(232,255,0,${proximity * 0.3}),
        0 20px 80px rgba(0,0,0,0.8),
        0 0 ${proximity * 60}px rgba(232,255,0,${proximity * 0.15})
      `;
    } else {
      card.style.boxShadow = `
        0 0 0 1px rgba(255,255,255,0.06),
        0 20px 80px rgba(0,0,0,0.8)
      `;
    }
  });

  // Background shift
  document.getElementById('tunnel-bg').style.background =
    `radial-gradient(ellipse ${50 + progress * 20}% ${50 + progress * 20}% at 50% 50%,
      rgba(${10 + progress * 5},${10 + progress * 8},${30 + progress * 10},1) 0%,
      var(--bg) 100%)`;

  ticking = false;
}

window.addEventListener('scroll', () => {
  if (!ticking) {
    requestAnimationFrame(updateScene);
    ticking = true;
  }
});

// Initial render
updateScene();

// ─── Hover sparkle on cards ──────────────────────────────
cards.forEach(card => {
  card.addEventListener('mouseenter', () => {
    cursor.style.width = '40px';
    cursor.style.height = '40px';
  });
  card.addEventListener('mouseleave', () => {
    cursor.style.width = '12px';
    cursor.style.height = '12px';
  });
});
