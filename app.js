const API_URL = 'http://127.0.0.1:8001';
let isLogin = true;

// Elements
const authForm = document.getElementById('auth-form');
const authTitle = document.getElementById('auth-title');
const authBtn = document.getElementById('auth-btn');
const switchLink = document.getElementById('switch-link');
const switchText = document.getElementById('switch-text');
const authSection = document.getElementById('auth');
const dashboardSection = document.getElementById('dashboard');
const taskList = document.getElementById('task-list');
const userDisplay = document.getElementById('user-display');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    const token = localStorage.getItem('token');
    if (token) {
        showDashboard();
    }
});

// Switch between Login and Register
switchLink.addEventListener('click', (e) => {
    e.preventDefault();
    isLogin = !isLogin;
    authTitle.innerText = isLogin ? 'Welcome Back' : 'Create Account';
    authBtn.innerText = isLogin ? 'Sign In' : 'Sign Up';
    switchText.innerText = isLogin ? "Don't have an account?" : "Already have an account?";
    switchLink.innerText = isLogin ? 'Sign up' : 'Sign in';
});

// Handle Auth
authForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    
    const endpoint = isLogin ? '/login' : '/register';
    
    try {
        const response = await fetch(`${API_URL}${endpoint}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });
        
        const data = await response.json();
        
        if (!response.ok) throw new Error(data.detail || 'Authentication failed');
        
        if (isLogin) {
            localStorage.setItem('token', data.access_token);
            localStorage.setItem('username', username);
            showDashboard();
        } else {
            alert('Registration successful! Please login.');
            switchLink.click();
        }
    } catch (err) {
        alert(err.message);
    }
});

function showDashboard() {
    authSection.style.display = 'none';
    dashboardSection.style.display = 'block';
    userDisplay.innerText = localStorage.getItem('username');
    fetchTasks();
}

function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    location.reload();
}

// Fetch Tasks
async function fetchTasks() {
    const token = localStorage.getItem('token');
    try {
        const response = await fetch(`${API_URL}/tasks`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const tasks = await response.json();
        renderTasks(tasks);
    } catch (err) {
        console.error('Failed to fetch tasks:', err);
    }
}

// Render Tasks
function renderTasks(tasks) {
    taskList.innerHTML = tasks.length ? '' : '<p style="text-align: center; color: var(--text-dim)">No tasks found. Create one above!</p>';
    tasks.forEach(task => {
        const div = document.createElement('div');
        div.className = 'task-item';
        div.innerHTML = `
            <div class="task-info">
                <h3>${task.task_name}</h3>
                <span class="status-badge status-${task.status}">${task.status}</span>
            </div>
            <div class="task-actions">
                <button class="action-btn" onclick="editTask(${task.task_id}, '${task.task_name}', '${task.status}')" title="Edit Task">
                    <i data-lucide="pencil"></i>
                </button>
                <button class="action-btn complete-btn" onclick="toggleTask(${task.task_id}, '${task.task_name}', '${task.status}')" title="Toggle Status">
                    <i data-lucide="${task.status === 'completed' ? 'rotate-ccw' : 'check'}"></i>
                </button>
                <button class="action-btn delete-btn" onclick="deleteTask(${task.task_id})" title="Delete Task">
                    <i data-lucide="trash-2"></i>
                </button>
            </div>
        `;
        taskList.appendChild(div);
    });
    lucide.createIcons();
}

// Create Task
async function createTask() {
    const name = document.getElementById('task-name').value;
    const status = document.getElementById('task-status').value;
    const token = localStorage.getItem('token');
    
    if (!name) return alert('Please enter a task name');
    
    try {
        const response = await fetch(`${API_URL}/tasks`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ task_name: name, status: status })
        });
        
        if (response.ok) {
            document.getElementById('task-name').value = '';
            fetchTasks();
        }
    } catch (err) {
        alert('Failed to create task');
    }
}

// Edit Task Name
async function editTask(id, currentName, currentStatus) {
    const newName = prompt('Enter new task name:', currentName);
    if (!newName || newName === currentName) return;

    const token = localStorage.getItem('token');
    try {
        await fetch(`${API_URL}/tasks/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ task_name: newName, status: currentStatus })
        });
        fetchTasks();
    } catch (err) {
        alert('Failed to update task');
    }
}

// Toggle Task Status
async function toggleTask(id, name, currentStatus) {
    const token = localStorage.getItem('token');
    const newStatus = currentStatus === 'pending' ? 'completed' : 'pending';
    
    try {
        await fetch(`${API_URL}/tasks/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ task_name: name, status: newStatus })
        });
        fetchTasks();
    } catch (err) {
        alert('Failed to update task');
    }
}

// Delete Task
async function deleteTask(id) {
    if (!confirm('Are you sure you want to delete this task?')) return;
    const token = localStorage.getItem('token');
    
    try {
        await fetch(`${API_URL}/tasks/${id}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        fetchTasks();
    } catch (err) {
        alert('Failed to delete task');
    }
}
