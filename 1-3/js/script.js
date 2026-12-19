const STORAGE_KEY = 'todo-items';

const form = document.getElementById('todo-form');
const input = document.getElementById('todo-input');
const list = document.getElementById('todo-list');
const count = document.getElementById('todo-count');
const hideDone = document.getElementById('hide-done');
const filterButtons = document.querySelectorAll('.todo-filter__button');

// 시안의 예시 항목 (저장된 목록이 없을 때만 사용)
const sample = [
  { id: 1, text: '장보기', done: false },
  { id: 2, text: '강의 4-2 녹화하기', done: false },
  { id: 3, text: '수강생 질문 답변', done: true },
  { id: 4, text: '운동 30분', done: false },
];

let todos = load();
let filter = 'all';

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : sample;
  } catch {
    return sample;
  }
}

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

function isVisible(todo) {
  if (hideDone.checked && todo.done) return false;
  if (filter === 'active') return !todo.done;
  if (filter === 'done') return todo.done;
  return true;
}

function createItem(todo) {
  const li = document.createElement('li');
  li.className = 'todo-item' + (todo.done ? ' todo-item--done' : '');
  li.dataset.id = todo.id;

  const label = document.createElement('label');
  label.className = 'todo-item__label';

  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.className = 'todo-item__checkbox';
  checkbox.checked = todo.done;

  const text = document.createElement('span');
  text.className = 'todo-item__text';
  text.textContent = todo.text;

  const del = document.createElement('button');
  del.type = 'button';
  del.className = 'todo-item__delete';
  del.textContent = '삭제';
  del.setAttribute('aria-label', `${todo.text} 삭제`);

  label.append(checkbox, text);
  li.append(label, del);
  return li;
}

function render() {
  list.replaceChildren(...todos.filter(isVisible).map(createItem));
  const left = todos.filter((t) => !t.done).length;
  count.textContent = `남은 할 일 ${left}개`;
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text) return;
  todos.push({ id: Date.now(), text, done: false });
  input.value = '';
  input.focus();
  save();
  render();
});

// 체크·삭제는 목록에 이벤트 위임
list.addEventListener('change', (e) => {
  if (!e.target.matches('.todo-item__checkbox')) return;
  const id = Number(e.target.closest('.todo-item').dataset.id);
  todos = todos.map((t) => (t.id === id ? { ...t, done: e.target.checked } : t));
  save();
  render();
});

list.addEventListener('click', (e) => {
  if (!e.target.matches('.todo-item__delete')) return;
  const id = Number(e.target.closest('.todo-item').dataset.id);
  todos = todos.filter((t) => t.id !== id);
  save();
  render();
});

filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    filter = button.dataset.filter;
    filterButtons.forEach((b) => {
      const active = b === button;
      b.classList.toggle('todo-filter__button--active', active);
      b.setAttribute('aria-pressed', String(active));
    });
    render();
  });
});

hideDone.addEventListener('change', render);

render();
