const playground = document.getElementById('playground');
const cursorRing = document.getElementById('cursorRing');
const mouthTarget = document.getElementById('mouthTarget');
const cat = document.getElementById('cat');
const caughtCount = document.getElementById('caughtCount');
const missedCount = document.getElementById('missedCount');
const message = document.getElementById('message');

let caught = 0;
let missed = 0;
let lastPointer = { x: window.innerWidth / 2, y: window.innerHeight / 3 };
const donuts = new Set();

const messages = [
  'Котёнок ждёт когда Чубака и Герман убедятся что они победили',
  'Пончик доставлен. Кот доволен, а ты не очень.',
  'Гитлер не делал ничего плохого.',
  'Я просто заперт в клетке из мяса и пончиков',
  'Промах. Пончик считается пропавшим безвести, что бы не портить статистику смертности.'
];

function setMessage(text) {
  message.textContent = text;
}

function updateCursor(x, y) {
  lastPointer = { x, y };
  cursorRing.style.left = `${x}px`;
  cursorRing.style.top = `${y}px`;
}

window.addEventListener('mousemove', (event) => {
  updateCursor(event.clientX, event.clientY);
});

window.addEventListener('touchmove', (event) => {
  if (event.touches[0]) {
    const touch = event.touches[0];
    updateCursor(touch.clientX, touch.clientY);
  }
}, { passive: true });

function getMouthCenter() {
  const rect = mouthTarget.getBoundingClientRect();
  return {
    x: rect.left + rect.width / 2,
    y: rect.top + rect.height / 2
  };
}

function createSparkles(x, y) {
  for (let i = 0; i < 6; i += 1) {
    const sparkle = document.createElement('div');
    sparkle.className = 'sparkle';
    sparkle.style.left = `${x + (Math.random() - 0.5) * 34}px`;
    sparkle.style.top = `${y + (Math.random() - 0.5) * 26}px`;
    playground.appendChild(sparkle);
    setTimeout(() => sparkle.remove(), 450);
  }
}

function exciteCat() {
  cat.classList.remove('excited');
  void cat.offsetWidth;
  cat.classList.add('excited');
}

function throwDonut(x, y) {
  const donut = document.createElement('div');
  donut.className = 'donut';
  donut.style.left = `${x}px`;
  donut.style.top = `${y}px`;
  playground.appendChild(donut);

  const target = getMouthCenter();
  const dx = target.x - x;
  const dy = target.y - y;
  const distance = Math.hypot(dx, dy) || 1;
  const speed = 8.5;

  const state = {
    el: donut,
    x,
    y,
    vx: (dx / distance) * speed,
    vy: (dy / distance) * speed,
    rotation: 0,
    target,
    alive: true
  };

  donuts.add(state);
}

function updateDonuts() {
  donuts.forEach((donut) => {
    if (!donut.alive) {
      donuts.delete(donut);
      return;
    }

    donut.x += donut.vx;
    donut.y += donut.vy;
    donut.rotation += 10;

    donut.el.style.left = `${donut.x}px`;
    donut.el.style.top = `${donut.y}px`;
    donut.el.style.transform = `translate(-50%, -50%) rotate(${donut.rotation}deg)`;

    const dx = donut.target.x - donut.x;
    const dy = donut.target.y - donut.y;
    const distance = Math.hypot(dx, dy);

    if (distance < 26) {
      donut.alive = false;
      donut.el.remove();
      donuts.delete(donut);
      caught += 1;
      caughtCount.textContent = String(caught);
      setMessage(messages[(caught % 3) + 1]);
      createSparkles(donut.target.x, donut.target.y);
      exciteCat();
      return;
    }

    if (
      donut.x < -60 ||
      donut.x > window.innerWidth + 60 ||
      donut.y < -60 ||
      donut.y > window.innerHeight + 60
    ) {
      donut.alive = false;
      donut.el.remove();
      donuts.delete(donut);
      missed += 1;
      missedCount.textContent = String(missed);
      setMessage(messages[4]);
    }
  });

  requestAnimationFrame(updateDonuts);
}

playground.addEventListener('click', (event) => {
  throwDonut(event.clientX, event.clientY);
});

playground.addEventListener('touchstart', (event) => {
  const touch = event.touches[0];
  if (touch) {
    throwDonut(touch.clientX, touch.clientY);
  }
}, { passive: true });

updateCursor(lastPointer.x, lastPointer.y);
requestAnimationFrame(updateDonuts);
