(() => {
  const form = document.getElementById('task-form');
  const input = document.getElementById('task-input');
  const list = document.getElementById('task-list');
  const itemsLeft = document.getElementById('items-left');
  const filters = document.querySelectorAll('.filter-btn');
  const clearBtn = document.getElementById('clear-completed');

  let tasks = [];
  let filter = 'all';
  let draggedId = null; 

  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2,6);

  function save() {
    localStorage.setItem('todo.tasks.v2', JSON.stringify(tasks));
  }

  function load() {
    try {
      const raw = localStorage.getItem('todo.tasks.v2');
      tasks = raw ? JSON.parse(raw) : [];
    } catch(e) {
      tasks = [];
    }
  }

  function render() {
    list.innerHTML = '';
    const filtered = tasks.filter(t => {
      if(filter === 'active') return !t.completed;
      if(filter === 'completed') return t.completed;
      return true;
    });

    if(filtered.length === 0){
      const empty = document.createElement('li');
      empty.className = 'task-item';
      empty.style.justifyContent = 'center';
      empty.style.opacity = '0.6';
      empty.textContent = 'No tasks here — add a new one!';
      list.appendChild(empty);
    } else {
      filtered.forEach(task => list.appendChild(renderTaskItem(task)));
    }

    itemsLeft.textContent = tasks.filter(t => !t.completed).length;

    filters.forEach(btn => {
      const isActive = btn.dataset.filter === filter;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-selected', String(isActive));
    });

    save();
  }

  function renderTaskItem(task) {
    const li = document.createElement('li');
    li.className = 'task-item' + (task.completed ? ' completed' : '');
    li.dataset.id = task.id;
    li.draggable = true;

    li.addEventListener('dragstart', dragStart);
    li.addEventListener('dragover', dragOver);
    li.addEventListener('drop', drop);
    li.addEventListener('dragend', dragEnd);

    const check = document.createElement('div');
    check.className = 'checkbox' + (task.completed ? ' checked' : '');
    check.title = task.completed ? 'Mark as active' : 'Mark as completed';
    check.addEventListener('click', () => toggleComplete(task.id));
    li.appendChild(check);

    const textWrap = document.createElement('div');
    textWrap.className = 'task-text';
    textWrap.textContent = task.text;
    textWrap.tabIndex = 0;
    textWrap.addEventListener('dblclick', () => startEdit(task.id, li));
    li.appendChild(textWrap);

    const meta = document.createElement('div');
    meta.className = 'meta';

    const editBtn = document.createElement('button');
    editBtn.className = 'icon-btn';
    editBtn.innerHTML = '✏️';
    editBtn.title = 'Edit';
    editBtn.addEventListener('click', () => startEdit(task.id, li));

    const delBtn = document.createElement('button');
    delBtn.className = 'icon-btn';
    delBtn.innerHTML = '🗑️';
    delBtn.title = 'Delete';
    delBtn.addEventListener('click', () => deleteTask(task.id));

    meta.appendChild(editBtn);
    meta.appendChild(delBtn);
    li.appendChild(meta);

    return li;
  }

  function addTask(text) {
    const t = { id: uid(), text: text.trim(), completed: false };
    if(!t.text) return;
    tasks.unshift(t);
    render();
  }

  function toggleComplete(id) {
    tasks = tasks.map(t => t.id === id ? {...t, completed: !t.completed} : t);
    render();
  }

  function deleteTask(id) {
    tasks = tasks.filter(t => t.id !== id);
    render();
  }

  function clearCompleted() {
    tasks = tasks.filter(t => !t.completed);
    render();
  }

  function startEdit(id, li) {
    const task = tasks.find(t => t.id === id);
    if(!task) return;
    li.innerHTML = '';
    li.classList.remove('completed');

    const editInput = document.createElement('input');
    editInput.className = 'task-edit';
    editInput.value = task.text;
    li.appendChild(editInput);

    const saveBtn = document.createElement('button');
    saveBtn.className = 'btn';
    saveBtn.style.marginLeft = '10px';
    saveBtn.textContent = 'Save';
    li.appendChild(saveBtn);

    const cancelBtn = document.createElement('button');
    cancelBtn.className = 'btn ghost';
    cancelBtn.style.marginLeft = '6px';
    cancelBtn.textContent = 'Cancel';
    li.appendChild(cancelBtn);

    editInput.focus();
    editInput.select();

    function commit() {
      const val = editInput.value.trim();
      if(val) task.text = val;
      else tasks = tasks.filter(t => t.id !== id);
      render();
    }

    saveBtn.addEventListener('click', commit);
    cancelBtn.addEventListener('click', render);
    editInput.addEventListener('keydown', e => {
      if(e.key === 'Enter') commit();
      if(e.key === 'Escape') render();
    });
  }

  function dragStart(e) {
    draggedId = e.target.dataset.id;
    e.target.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
  }

  function dragOver(e) {
    e.preventDefault();
    const draggingEl = document.querySelector('.dragging');
    const target = e.currentTarget;
    if (!draggingEl || target === draggingEl) return;

    const rect = target.getBoundingClientRect();
    const offset = e.clientY - rect.top;
    const mid = rect.height / 2;
    if (offset > mid) {
      target.after(draggingEl);
    } else {
      target.before(draggingEl);
    }
  }

  function drop(e) {
    e.preventDefault();
    const order = Array.from(list.querySelectorAll('.task-item')).map(li => li.dataset.id);
    tasks.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
    render();
  }

  function dragEnd(e) {
    e.target.classList.remove('dragging');
  }

  form.addEventListener('submit', e => {
    e.preventDefault();
    const text = input.value.trim();
    if(!text) return;
    addTask(text);
    input.value = '';
    input.focus();
  });

  filters.forEach(btn => btn.addEventListener('click', () => {
    filter = btn.dataset.filter;
    render();
  }));

  clearBtn.addEventListener('click', clearCompleted);

  load();
  render();
  input.focus();
})();
