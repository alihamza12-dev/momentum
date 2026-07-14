// Momentum — focus timer + task list
// Plain JS, no dependencies. State persists in localStorage.

// ---- Timer ----
const CIRC = 2 * Math.PI * 104;
const clock = document.getElementById('clock');
const label = document.getElementById('label');
const progress = document.getElementById('progress');
const startBtn = document.getElementById('startBtn');
const resetBtn = document.getElementById('resetBtn');
const sessionsEl = document.getElementById('sessions');

let total = 25 * 60, left = total, running = false, tick = null;
let sessions = +(localStorage.getItem('mo_sessions') || 0);
sessionsEl.textContent = sessions;

function render(){
  const m = String(Math.floor(left / 60)).padStart(2, '0');
  const s = String(left % 60).padStart(2, '0');
  clock.textContent = `${m}:${s}`;
  document.title = running ? `${m}:${s} · Momentum` : 'Momentum — Focus Timer';
  progress.style.strokeDashoffset = CIRC * (1 - left / total);
}

function start(){
  if (running) { pause(); return; }
  running = true;
  startBtn.textContent = 'Pause';
  tick = setInterval(() => {
    left--;
    if (left <= 0) {
      clearInterval(tick);
      running = false;
      startBtn.textContent = 'Start';
      sessions++;
      sessionsEl.textContent = sessions;
      localStorage.setItem('mo_sessions', sessions);
      left = total;
    }
    render();
  }, 1000);
}

function pause(){
  running = false;
  startBtn.textContent = 'Start';
  clearInterval(tick);
}

function reset(){
  pause();
  left = total;
  render();
}

startBtn.onclick = start;
resetBtn.onclick = reset;

document.getElementById('modes').addEventListener('click', (e) => {
  if (e.target.tagName !== 'BUTTON') return;
  [...e.target.parentNode.children].forEach(b => b.classList.remove('active'));
  e.target.classList.add('active');
  total = left = (+e.target.dataset.min) * 60;
  label.textContent = e.target.textContent;
  pause();
  render();
});

// ---- Tasks ----
const list = document.getElementById('list');
const input = document.getElementById('taskInput');
const empty = document.getElementById('empty');
let tasks = JSON.parse(localStorage.getItem('mo_tasks') || '[]');

function save(){ localStorage.setItem('mo_tasks', JSON.stringify(tasks)); }

function draw(){
  list.innerHTML = '';
  empty.style.display = tasks.length ? 'none' : 'block';
  tasks.forEach((t, i) => {
    const li = document.createElement('li');
    if (t.done) li.classList.add('done');
    li.innerHTML = `<div class="check"></div><span></span><button class="del">×</button>`;
    li.querySelector('span').textContent = t.text;
    li.querySelector('.check').onclick = () => { tasks[i].done = !tasks[i].done; save(); draw(); };
    li.querySelector('.del').onclick = () => { tasks.splice(i, 1); save(); draw(); };
    list.appendChild(li);
  });
}

function add(){
  const v = input.value.trim();
  if (!v) return;
  tasks.push({ text: v, done: false });
  input.value = '';
  save();
  draw();
}

document.getElementById('addBtn').onclick = add;
input.addEventListener('keydown', (e) => { if (e.key === 'Enter') add(); });

render();
draw();
