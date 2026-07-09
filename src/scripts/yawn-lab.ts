/**
 * yawned.me — interactive yawn lab, quiz, and UI helpers
 */

declare global {
  interface Window {
    YAWNED_ME?: {
      triggerYawn: () => void;
      getStats: () => { global: number; session: number };
    };
    triggerGlobalYawn?: () => void;
    triggerHeroYawn?: (el: HTMLElement) => void;
    triggerLabYawn?: (el: HTMLElement) => void;
    yawnWithAnimal?: (el: HTMLElement, name: string) => void;
    highlightBrainRegion?: (el: SVGElement, region: string) => void;
    resetQuiz?: () => void;
    Chart?: new (ctx: CanvasRenderingContext2D | HTMLCanvasElement, config: unknown) => unknown;
  }
}

let globalYawnCount = 124_873;
let sessionYawnCount = 0;
let labYawnCount = 0;
let quizScore = 0;
let quizStep = 0;

const quizData = [
  {
    q: 'How often do you catch a yawn from someone nearby?',
    options: [
      { t: 'Almost every time', s: 5 },
      { t: 'Often, especially with people I know', s: 4 },
      { t: 'Sometimes', s: 3 },
      { t: 'Rarely', s: 1 },
    ],
  },
  {
    q: 'Does hearing a yawn (without seeing it) make you yawn?',
    options: [
      { t: 'Yes, frequently', s: 5 },
      { t: 'Occasionally', s: 3 },
      { t: 'Almost never', s: 1 },
      { t: 'Not sure', s: 2 },
    ],
  },
  {
    q: 'Are you more likely to yawn when a close friend or family member yawns?',
    options: [
      { t: 'Definitely — closeness matters', s: 5 },
      { t: 'Somewhat more likely', s: 4 },
      { t: 'No difference', s: 2 },
      { t: 'I rarely notice', s: 1 },
    ],
  },
  {
    q: 'When you see someone yawn, what happens first?',
    options: [
      { t: 'I feel an urge to yawn almost immediately', s: 5 },
      { t: 'I notice it, then sometimes yawn', s: 3 },
      { t: 'I just observe — no urge', s: 1 },
      { t: 'It depends on how tired I am', s: 3 },
    ],
  },
];

const brainCopy: Record<string, string> = {
  ifg: 'Inferior Frontal Gyrus — a core mirror-neuron hub. fMRI studies show strong right-IFG activation when viewing yawns (not neutral faces).',
  ipl: 'Inferior Parietal Lobule — helps map observed actions onto your own motor plans, supporting automatic “motor empathy.”',
};

function formatCount(n: number): string {
  return n.toLocaleString('en-US');
}

function incrementGlobalYawns(by = 1): void {
  globalYawnCount += by;
  const el = document.getElementById('global-yawns');
  if (el) el.textContent = formatCount(globalYawnCount);
}

function incrementSessionYawns(): void {
  sessionYawnCount += 1;
  const el = document.getElementById('session-yawns');
  if (el) el.textContent = String(sessionYawnCount);
}

function spawnParticles(origin: HTMLElement): void {
  const rect = origin.getBoundingClientRect();
  for (let i = 0; i < 8; i++) {
    const p = document.createElement('div');
    p.className = 'contagion-particle';
    p.style.cssText = `
      position:fixed;z-index:60;width:8px;height:8px;border-radius:9999px;
      background:#6366f1;pointer-events:none;left:${rect.left + rect.width / 2}px;top:${rect.top + rect.height / 2}px;
      animation:particle-float 1.1s ease-out forwards;
    `;
    document.body.appendChild(p);
    setTimeout(() => p.remove(), 1200);
  }
}

function animateMouth(
  mouth: SVGElement | null,
  openPath: string,
  closedPath: string,
  duration = 900,
): void {
  if (!mouth) return;
  mouth.setAttribute('d', openPath);
  setTimeout(() => mouth.setAttribute('d', closedPath), duration);
}

function triggerHeroYawn(container: HTMLElement): void {
  container.classList.add('yawning');
  const mouth = document.getElementById('hero-mouth') as unknown as SVGElement | null;
  animateMouth(
    mouth,
    'M110 175 Q160 230 210 175',
    'M115 185 Q160 195 205 185',
  );
  spawnParticles(container);
  incrementGlobalYawns(2);
  incrementSessionYawns();
  setTimeout(() => container.classList.remove('yawning'), 900);
}

function triggerLabYawn(container: HTMLElement): void {
  container.classList.add('yawning');
  labYawnCount += 1;
  const mouth = document.getElementById('lab-mouth') as unknown as SVGElement | null;
  animateMouth(mouth, 'M70 120 Q112 175 154 120', 'M72 132 Q112 142 152 132');
  const status = document.getElementById('lab-status');
  const count = document.getElementById('lab-yawn-count');
  if (status) {
    const messages = [
      'Mirror neurons firing…',
      'Motor empathy engaged.',
      'Contagion cascade detected.',
      'Your brain just simulated a yawn.',
    ];
    status.textContent = messages[labYawnCount % messages.length] ?? messages[0];
  }
  if (count) {
    count.innerHTML = `Yawns triggered: <span class="font-semibold">${labYawnCount}</span>`;
  }
  spawnParticles(container);
  incrementGlobalYawns(1);
  incrementSessionYawns();
  setTimeout(() => container.classList.remove('yawning'), 850);
}

function triggerGlobalYawn(): void {
  const hero = document.querySelector('#hero-yawn-svg')?.parentElement as HTMLElement | null;
  if (hero) {
    triggerHeroYawn(hero);
    return;
  }
  incrementGlobalYawns(2);
  incrementSessionYawns();
}

function yawnWithAnimal(card: HTMLElement, name: string): void {
  card.classList.add('yawning');
  incrementGlobalYawns(1);
  incrementSessionYawns();
  const toast = document.createElement('div');
  toast.className =
    'fixed bottom-6 left-1/2 -translate-x-1/2 z-[70] px-5 py-3 bg-slate-900 border border-slate-700 shadow-xl rounded-2xl text-sm text-slate-200';
  toast.textContent = `Yawn shared with ${name}. Social contagion +1.`;
  document.body.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transition = 'opacity 250ms ease';
    setTimeout(() => toast.remove(), 250);
  }, 1800);
  setTimeout(() => card.classList.remove('yawning'), 600);
}

function highlightBrainRegion(el: SVGElement, region: string): void {
  document.querySelectorAll('.brain-region').forEach((n) => n.classList.remove('active'));
  el.classList.add('active');
  const info = document.getElementById('brain-info');
  if (info) {
    info.innerHTML = `<span class="text-indigo-400 font-medium">${region.toUpperCase()}</span> — ${brainCopy[region] ?? ''}`;
  }
}

function renderQuiz(): void {
  const root = document.getElementById('quiz-questions');
  const result = document.getElementById('quiz-result');
  if (!root || !result) return;

  if (quizStep >= quizData.length) {
    root.classList.add('hidden');
    result.classList.remove('hidden');
    const max = quizData.length * 5;
    const pct = Math.round((quizScore / max) * 100);
    let label = 'Average Response';
    let description =
      'Your results fall within the typical range. Susceptibility often varies with fatigue and social closeness.';
    let color = 'text-amber-400';
    if (pct >= 82) {
      label = 'Highly Susceptible';
      description =
        'Your yawn reflex is strong — often linked with high empathic sensitivity and social attunement.';
      color = 'text-emerald-400';
    } else if (pct >= 65) {
      label = 'Moderately Susceptible';
      description =
        'A healthy contagious-yawning response, consistent with an active mirror-neuron system.';
      color = 'text-teal-400';
    } else if (pct < 45) {
      label = 'Lower Susceptibility';
      description =
        'You may be less prone to catching yawns. Many factors influence this — it does not equal low empathy.';
      color = 'text-orange-400';
    }
    const scoreEl = document.getElementById('result-score');
    const labelEl = document.getElementById('result-label');
    const descEl = document.getElementById('result-description');
    if (scoreEl) {
      scoreEl.innerHTML = `${pct}<span class="text-3xl align-super font-normal">%</span>`;
      scoreEl.className = `text-6xl font-display font-bold mb-1 ${color}`;
    }
    if (labelEl) labelEl.textContent = label;
    if (descEl) descEl.textContent = description;
    incrementGlobalYawns(3);
    return;
  }

  const item = quizData[quizStep];
  if (!item) return;
  root.classList.remove('hidden');
  result.classList.add('hidden');
  root.innerHTML = `
    <div class="mb-2 text-xs tracking-widest text-indigo-400 font-semibold uppercase">Question ${quizStep + 1} of ${quizData.length}</div>
    <h3 class="text-xl sm:text-2xl font-semibold tracking-tight text-white mb-6">${item.q}</h3>
    <div class="space-y-3" role="list">
      ${item.options
        .map(
          (o, i) => `
        <button type="button" data-score="${o.s}" class="quiz-option w-full text-left px-5 py-4 rounded-2xl border border-slate-700 bg-slate-950/60 text-slate-200" role="listitem">
          <span class="font-mono text-indigo-400 text-xs mr-3">${String.fromCharCode(65 + i)}</span>${o.t}
        </button>`,
        )
        .join('')}
    </div>
  `;
  root.querySelectorAll<HTMLButtonElement>('.quiz-option').forEach((btn) => {
    btn.addEventListener('click', () => {
      quizScore += Number(btn.dataset.score ?? 0);
      quizStep += 1;
      renderQuiz();
    });
  });
}

function resetQuiz(): void {
  quizScore = 0;
  quizStep = 0;
  renderQuiz();
}

function initNavbar(): void {
  const nav = document.getElementById('navbar');
  const btn = document.getElementById('mobile-menu-btn');
  const menu = document.getElementById('mobile-menu');
  const onScroll = () => {
    if (!nav) return;
    nav.classList.toggle('bg-slate-950/95', window.scrollY > 12);
    nav.classList.toggle('shadow-lg', window.scrollY > 12);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  btn?.addEventListener('click', () => {
    menu?.classList.toggle('hidden');
  });
  menu?.querySelectorAll('a').forEach((a) =>
    a.addEventListener('click', () => menu.classList.add('hidden')),
  );
}

function initScrollAnimations(): void {
  const sections = document.querySelectorAll('section');
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
  );
  sections.forEach((section) => {
    section.classList.add('fade-in-section');
    observer.observe(section);
  });
}

function initChart(attempt = 0): void {
  const canvas = document.getElementById('yawnChart') as HTMLCanvasElement | null;
  if (!canvas) return;
  if (typeof window.Chart !== 'function') {
    if (attempt < 40) setTimeout(() => initChart(attempt + 1), 50);
    return;
  }
  new window.Chart(canvas, {
    type: 'bar',
    data: {
      labels: ['Neurotypical Children', 'ASD (High Oxytocin)', 'ASD (Lower Oxytocin)', 'Adults (General)'],
      datasets: [
        {
          label: 'Contagious Yawn Rate (%)',
          data: [78, 71, 34, 62],
          backgroundColor: ['#6366f1', '#14b8a6', '#f43f5e', '#64748b'],
          borderRadius: 6,
          barThickness: 28,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        y: {
          beginAtZero: true,
          max: 100,
          grid: { color: '#334155' },
          ticks: { color: '#64748b' },
        },
        x: {
          grid: { display: false },
          ticks: { color: '#64748b', maxRotation: 0, autoSkip: true, font: { size: 10 } },
        },
      },
    },
  });
}

function startLiveCounter(): void {
  setInterval(() => {
    if (Math.random() < 0.28 && document.visibilityState === 'visible') {
      incrementGlobalYawns(Math.ceil(Math.random() * 2) + 1);
    }
  }, 16_500);
}

function initKeyboard(): void {
  document.addEventListener('keydown', (e) => {
    if (document.activeElement !== document.body) return;
    if (e.key.toLowerCase() === 'y') {
      e.preventDefault();
      const lab = document.getElementById('lab-yawn-container');
      if (lab) triggerLabYawn(lab);
      else triggerGlobalYawn();
    }
  });
}

function boot(): void {
  const globalEl = document.getElementById('global-yawns');
  if (globalEl) globalEl.textContent = formatCount(globalYawnCount);
  initNavbar();
  renderQuiz();
  initScrollAnimations();
  initChart();
  startLiveCounter();
  initKeyboard();

  window.triggerGlobalYawn = triggerGlobalYawn;
  window.triggerHeroYawn = triggerHeroYawn;
  window.triggerLabYawn = triggerLabYawn;
  window.yawnWithAnimal = yawnWithAnimal;
  window.highlightBrainRegion = highlightBrainRegion;
  window.resetQuiz = resetQuiz;
  window.YAWNED_ME = {
    triggerYawn: triggerGlobalYawn,
    getStats: () => ({ global: globalYawnCount, session: sessionYawnCount }),
  };
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}

export {};
