// Glassmorphism Task Tracker - Enhanced with new features

// Store tasks in memory with enhanced data structure
let tasks = [];

// DOM Elements
const taskInput = document.getElementById('taskInput');
const addBtn = document.getElementById('addBtn');
const taskList = document.getElementById('taskList');
const prioritySelect = document.getElementById('prioritySelect');

// Priority colors mapping
const priorityColors = {
    urgent: '#ef4444',
    high: '#f59e0b',
    medium: '#3b82f6',
    low: '#10b981'
};

// Event listener for Add button click (FIXED: correct button ID)
addBtn.addEventListener('click', addTask);

// Also handle Enter key to add tasks (NEW FEATURE)
taskInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        e.preventDefault();
        addTask();
    }
});

// NEW: Priority level change listener
prioritySelect.addEventListener('change', () => {
    // When changing priority, move all incomplete tasks to current priority
    tasks.forEach(task => {
        if (!task.completed) {
            task.priority = prioritySelect.value;
        }
    });
    renderTasks();
});

// Add new task function (FIXED: using .value instead of .innerHTML)
function addTask() {
    const newTask = taskInput.value.trim();

    if (newTask !== "") {
        const priority = prioritySelect.value;
        
        const task = {
            id: Date.now(),
            text: newTask,
            completed: false,
            priority: priority
        };
        
        tasks.push(task);
        taskInput.value = ''; // Clear input after adding
        renderTasks();
    } else {
        alert("Please enter a task!");
    }
}

// Toggle task completion status (NEW FEATURE)
function toggleComplete(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        renderTasks();
    }
}

// Delete task by ID (FIXED: Correct delete logic using filter with !==)
function deleteTask(id) {
    tasks = tasks.filter(task => task.id !== id);
    renderTasks();
}

// NEW: Clear all completed tasks
function clearCompleted() {
    const count = tasks.filter(t => t.completed).length;
    if (count > 0) {
        tasks = tasks.filter(t => !t.completed);
        renderTasks();
        alert(`Cleared ${count} completed task(s)!`);
    } else {
        alert('No completed tasks to clear.');
    }
}

// Escape HTML to prevent XSS attacks (SECURITY FEATURE)
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Render all tasks to DOM
function renderTasks() {
    taskList.innerHTML = ''; // Clear existing list items
    
    if (tasks.length === 0) {
        const li = document.createElement('li');
        li.className = "text-center text-gray-400 py-4";
        li.textContent = "No tasks yet. Add one above!";
        taskList.appendChild(li);
        return;
    }

    // Sort tasks: incomplete first, then by priority (urgent > high > medium > low)
    const sortedTasks = [...tasks].sort((a, b) => {
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        
        const priorityOrder = { urgent: 4, high: 3, medium: 2, low: 1 };
        return priorityOrder[b.priority] - priorityOrder[a.priority];
    });

    sortedTasks.forEach(task => {
        const li = document.createElement('li');
        
        li.className = 'flex justify-between items-center bg-white/5 border-l-4 rounded-lg p-3 text-gray-200 hover:bg-white/10 transition group ' + (task.completed ? 'bg-gray-800/50 opacity-60' : '') + ' ' + 
            ('priority-' + task.priority);
        
        const checkboxSvg = task.completed 
            ? '<svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-white" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/></svg>'
            : '';

        const taskContent = '<div class="flex items-center gap-3 flex-1 min-w-0">' +
            '<button onclick="toggleComplete(' + escapeHtml(task.id) + ')" ' +
            'class="' + (task.completed ? 'bg-red-500' : 'bg-gray-600 hover:bg-gray-500') + 
            ' text-white rounded-full w-5 h-5 flex items-center justify-center transition cursor-pointer border border-gray-400"' +
            'aria-label="' + (task.completed ? 'Mark as incomplete' : 'Mark as complete') + '">' +
            checkboxSvg + '</button>' +
            '<span class="' + (task.completed ? 'line-through text-gray-500' : '') + 
            ' truncate flex-1">' + escapeHtml(task.text) + '</span></div>';

        const deleteButton = '<button onclick="deleteTask(' + escapeHtml(task.id) + ')" ' +
            'class="text-gray-400 hover:text-red-400 transition p-1 opacity-0 group-hover:opacity-100 focus:opacity-100" ' +
            'aria-label="Delete task">' +
            '<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">' +
            '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg></button>';

        li.innerHTML = taskContent + deleteButton;
        taskList.appendChild(li);
    });
}

// Initialize with empty list and render
renderTasks();