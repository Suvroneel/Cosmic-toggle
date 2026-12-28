
const toggle = document.getElementById("toggle");
const body = document.body;
const canvas = document.getElementById("stars");
const ctx = canvas.getContext("2d");

let isDark = true;
let particles = [];
let stars = [];
let retracting = false;

// Create an individual star
function createStar() {
  return {
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    size: Math.random() * 1.5 + 0.3,
    opacity: Math.random() * 0.65 + 0.25,
    twinkle: Math.random() * Math.PI * 2
  };
}

// Initialize stars according to viewport size
function initStars() {
  stars = [];

  const count = Math.floor(
    (canvas.width * canvas.height) / 6500
  );

  for (let i = 0; i < count; i++) {
    stars.push(createStar());
  }
}

// Resize canvas and maintain starfield coverage
function resize() {
  const previousWidth = canvas.width;
  const previousHeight = canvas.height;

  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  if (!stars.length || !previousWidth || !previousHeight) {
    initStars();
    return;
  }

  // Preserve relative star positions
  const scaleX = canvas.width / previousWidth;
  const scaleY = canvas.height / previousHeight;

  stars.forEach(star => {
    star.x *= scaleX;
    star.y *= scaleY;
  });

  // Maintain consistent star density
  const targetCount = Math.floor(
    (canvas.width * canvas.height) / 6500
  );

  if (stars.length > targetCount) {
    stars.length = targetCount;
  }

  while (stars.length < targetCount) {
    stars.push(createStar());
  }
}

window.addEventListener("resize", resize);
resize();

function getToggleCenter() {
  const rect = toggle.getBoundingClientRect();

  return {
    x: rect.left + rect.width / 2,
    y: rect.top + rect.height / 2
  };
}

// Create spreading burst (Light → Dark)
function createExpandBurst() {
  const center = getToggleCenter();

  particles = [];
  retracting = false;

  for (let i = 0; i < 110; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 2.5 + Math.random() * 4.5;

    particles.push({
      x: center.x,
      y: center.y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 1,
      decay: 0.004 + Math.random() * 0.006,
      size: 1.2 + Math.random() * 2.2,
      length: 10 + Math.random() * 16
    });
  }
}

// Start retracting (Dark → Light)
function startRetract() {
  retracting = true;

  const center = getToggleCenter();

  particles.forEach(p => {
    const dx = center.x - p.x;
    const dy = center.y - p.y;

    const dist = Math.sqrt(dx * dx + dy * dy) || 1;
    const speed = 4 + Math.random() * 3;

    p.vx = (dx / dist) * speed;
    p.vy = (dy / dist) * speed;
    p.decay = 0.012 + Math.random() * 0.01;
  });
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Background stars
  stars.forEach(s => {
    s.twinkle += 0.028;

    const alpha = s.opacity *
      (0.5 + 0.5 * Math.sin(s.twinkle));

    ctx.beginPath();
    ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);

    ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
    ctx.fill();
  });

  // Particles
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];

    p.x += p.vx;
    p.y += p.vy;
    p.life -= p.decay;

    // Slow down a little while expanding
    if (!retracting) {
      p.vx *= 0.985;
      p.vy *= 0.985;
    }

    if (p.life <= 0) {
      particles.splice(i, 1);
      continue;
    }

    // Draw as short streak
    const angle = Math.atan2(p.vy, p.vx);

    const tailX = p.x -
      Math.cos(angle) * p.length * p.life;

    const tailY = p.y -
      Math.sin(angle) * p.length * p.life;

    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(tailX, tailY);

    ctx.strokeStyle =
      `rgba(255, 255, 255, ${p.life * 0.9})`;

    ctx.lineWidth = p.size * p.life;
    ctx.lineCap = "round";
    ctx.stroke();
  }

  requestAnimationFrame(draw);
}

draw();

// Toggle click
toggle.addEventListener("click", () => {
  isDark = !isDark;

  toggle.classList.toggle("active", !isDark);
  body.classList.toggle("light", !isDark);

  if (isDark) {
    // Going to Dark → expand / spread out
    createExpandBurst();
  } else {
    // Going to Light → pull everything back
    startRetract();
  }
});
