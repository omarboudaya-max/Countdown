// --- Particle System ---
const canvas = document.getElementById('particleCanvas');
const ctx = canvas.getContext('2d');

let particles = [];
const particleCount = 500;
const mouse = { x: -100, y: -100, radius: 150 };

window.addEventListener('mousemove', (e) => {
    mouse.x = e.x;
    mouse.y = e.y;
});

window.addEventListener('resize', () => {
    initCanvas();
});

function initCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    initParticles();
}

class Particle {
    constructor() {
        this.reset();
    }

    reset() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = Math.random() * 2 + 1;
        this.baseX = this.x;
        this.baseY = this.y;
        this.density = (Math.random() * 30) + 1;
        this.color = '#a855f7';
        this.opacity = Math.random() * 0.5 + 0.2;
    }

    draw() {
        ctx.fillStyle = this.color;
        ctx.globalAlpha = this.opacity;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.closePath();
        ctx.fill();
    }

    update() {
        let dx = mouse.x - this.x;
        let dy = mouse.y - this.y;
        let distance = Math.sqrt(dx * dx + dy * dy);
        let forceDirectionX = dx / distance;
        let forceDirectionY = dy / distance;
        let maxDistance = mouse.radius;
        let force = (maxDistance - distance) / maxDistance;
        let directionX = forceDirectionX * force * this.density;
        let directionY = forceDirectionY * force * this.density;

        if (distance < mouse.radius) {
            this.x -= directionX;
            this.y -= directionY;
        } else {
            if (this.x !== this.baseX) {
                let dx = this.x - this.baseX;
                this.x -= dx / 15;
            }
            if (this.y !== this.baseY) {
                let dy = this.y - this.baseY;
                this.y -= dy / 15;
            }
        }
    }
}

function initParticles() {
    particles = [];
    for (let i = 0; i < particleCount; i++) {
        particles.push(new Particle());
    }
}

function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < particles.length; i++) {
        particles[i].draw();
        particles[i].update();
    }
    requestAnimationFrame(animate);
}

initCanvas();
animate();

// --- Countdown Logic ---
const targetDate = new Date('2026-02-12T17:00:00').getTime();

const units = ['days', 'hours', 'minutes', 'seconds'];
let previousValues = {
    days: "00",
    hours: "00",
    minutes: "00",
    seconds: "00"
};

function updateDigitContainer(id, newValue) {
    const container = document.getElementById(id);
    if (!container) return;

    const currentDigit = container.querySelector('.digit:not(.exit)');
    if (currentDigit && currentDigit.textContent === newValue) return;

    // 1. Mark existing digit for exit
    if (currentDigit) {
        currentDigit.classList.add('exit');
        setTimeout(() => currentDigit.remove(), 700);
    }

    // 2. Create new digit
    const nextDigit = document.createElement('span');
    nextDigit.className = 'digit enter';
    nextDigit.textContent = newValue;
    container.appendChild(nextDigit);

    // 3. Trigger enter animation after a tiny delay for reflow
    requestAnimationFrame(() => {
        requestAnimationFrame(() => {
            nextDigit.classList.remove('enter');
        });
    });
}

function updateCountdown() {
    const now = new Date().getTime();
    const distance = targetDate - now;

    if (distance < 0) {
        units.forEach(unit => {
            updateDigitContainer(`${unit}-1`, "0");
            updateDigitContainer(`${unit}-2`, "0");
        });
        if (window.countdownInterval) clearInterval(window.countdownInterval);
        return;
    }

    const d = Math.floor(distance / (1000 * 60 * 60 * 24));
    const h = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const m = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    const s = Math.floor((distance % (1000 * 60)) / 1000);

    const values = {
        days: d.toString().padStart(2, '0'),
        hours: h.toString().padStart(2, '0'),
        minutes: m.toString().padStart(2, '0'),
        seconds: s.toString().padStart(2, '0')
    };

    units.forEach(unit => {
        const val = values[unit];
        const prev = previousValues[unit];

        if (val[0] !== prev[0]) {
            updateDigitContainer(`${unit}-1`, val[0]);
        }
        if (val[1] !== prev[1]) {
            updateDigitContainer(`${unit}-2`, val[1]);
        }
    });

    previousValues = values;
}

// Ensure clean start
if (window.countdownInterval) clearInterval(window.countdownInterval);

// Initial set
const initialNow = new Date().getTime();
const initDist = targetDate - initialNow;
const d0 = Math.max(0, Math.floor(initDist / (1000 * 60 * 60 * 24)));
const h0 = Math.max(0, Math.floor((initDist % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)));
const m0 = Math.max(0, Math.floor((initDist % (1000 * 60 * 60)) / (1000 * 60)));
const s0 = Math.max(0, Math.floor((initDist % (1000 * 60)) / 1000));

previousValues = {
    days: d0.toString().padStart(2, '0'),
    hours: h0.toString().padStart(2, '0'),
    minutes: m0.toString().padStart(2, '0'),
    seconds: s0.toString().padStart(2, '0')
};

units.forEach(unit => {
    const val = previousValues[unit];
    const c1 = document.getElementById(`${unit}-1`);
    const c2 = document.getElementById(`${unit}-2`);
    c1.innerHTML = `<span class="digit">${val[0]}</span>`;
    c2.innerHTML = `<span class="digit">${val[1]}</span>`;
});

window.countdownInterval = setInterval(updateCountdown, 1000);
