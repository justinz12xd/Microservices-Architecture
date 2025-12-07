// API Configuration
const API_URL = 'http://localhost:8000/api';

// State
let token = localStorage.getItem('token');
let currentUser = JSON.parse(localStorage.getItem('user') || 'null');
let tasks = [];
let projects = [];
let notifications = [];
let currentTaskFilter = 'all';

// DOM Elements
const navItems = document.querySelectorAll('.nav-item');
const sections = document.querySelectorAll('.section');
const authTabs = document.querySelectorAll('.auth-tab');
const authForms = document.querySelectorAll('.auth-form');
const userInfo = document.getElementById('user-info');
const userName = document.getElementById('user-name');
const userEmail = document.getElementById('user-email');
const logoutBtn = document.getElementById('logout-btn');
const toastContainer = document.getElementById('toast-container');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  initializeApp();
  setupEventListeners();
});

function initializeApp() {
  if (token && currentUser) {
    enableAuthenticatedUI();
    loadAllData();
  }
}

function setupEventListeners() {
  // Navigation
  navItems.forEach(item => {
    item.addEventListener('click', () => {
      if (!item.disabled) {
        switchSection(item.dataset.section);
      }
    });
  });

  // Auth tabs
  authTabs.forEach(tab => {
    tab.addEventListener('click', () => switchAuthTab(tab.dataset.tab));
  });

  // Auth forms
  document.getElementById('login-form').addEventListener('submit', handleLogin);
  document.getElementById('register-form').addEventListener('submit', handleRegister);
  
  // Logout
  logoutBtn.addEventListener('click', handleLogout);

  // Tasks
  document.getElementById('new-task-btn').addEventListener('click', () => openTaskModal());
  document.getElementById('task-form').addEventListener('submit', handleTaskSubmit);
  document.getElementById('task-modal-close').addEventListener('click', closeTaskModal);
  document.getElementById('task-cancel').addEventListener('click', closeTaskModal);
  
  // Task filters
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => filterTasks(btn.dataset.status));
  });

  // Projects
  document.getElementById('new-project-btn').addEventListener('click', () => openProjectModal());
  document.getElementById('project-form').addEventListener('submit', handleProjectSubmit);
  document.getElementById('project-modal-close').addEventListener('click', closeProjectModal);
  document.getElementById('project-cancel').addEventListener('click', closeProjectModal);

  // Notifications
  document.getElementById('new-notification-btn').addEventListener('click', () => openNotificationModal());
  document.getElementById('notification-form').addEventListener('submit', handleNotificationSubmit);
  document.getElementById('notification-modal-close').addEventListener('click', closeNotificationModal);
  document.getElementById('notification-cancel').addEventListener('click', closeNotificationModal);

  // Close modals on outside click
  document.querySelectorAll('.modal').forEach(modal => {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.classList.remove('active');
      }
    });
  });
}

// API Helper
async function apiRequest(endpoint, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` })
  };

  try {
    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers: { ...headers, ...options.headers }
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Error en la petición');
    }

    return data;
  } catch (error) {
    if (error.message.includes('Failed to fetch')) {
      throw new Error('No se puede conectar con el servidor. Asegúrate de que los microservicios estén corriendo.');
    }
    throw error;
  }
}

// Toast Notifications
function showToast(message, type = 'info') {
  const icons = {
    success: '✓',
    error: '✕',
    warning: '⚠',
    info: 'ℹ'
  };

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `
    <span class="toast-icon">${icons[type]}</span>
    <span class="toast-message">${message}</span>
  `;

  toastContainer.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('hiding');
    setTimeout(() => toast.remove(), 300);
  }, 4000);
}

// Navigation
function switchSection(sectionId) {
  navItems.forEach(item => {
    item.classList.toggle('active', item.dataset.section === sectionId);
  });

  sections.forEach(section => {
    section.classList.toggle('active', section.id === `section-${sectionId}`);
  });
}

function switchAuthTab(tabId) {
  authTabs.forEach(tab => {
    tab.classList.toggle('active', tab.dataset.tab === tabId);
  });

  authForms.forEach(form => {
    form.classList.toggle('active', form.id === `${tabId}-form`);
  });
}

// Auth
async function handleLogin(e) {
  e.preventDefault();
  
  const email = document.getElementById('login-email').value;
  const password = document.getElementById('login-password').value;

  try {
    const data = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });

    token = data.data.token;
    currentUser = data.data.user;
    
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(currentUser));

    showToast('Inicio de sesión exitoso', 'success');
    enableAuthenticatedUI();
    loadAllData();
    
    e.target.reset();
  } catch (error) {
    showToast(error.message, 'error');
  }
}

async function handleRegister(e) {
  e.preventDefault();
  
  const name = document.getElementById('register-name').value;
  const email = document.getElementById('register-email').value;
  const password = document.getElementById('register-password').value;

  try {
    const data = await apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password })
    });

    token = data.data.token;
    currentUser = data.data.user;
    
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(currentUser));

    showToast('Registro exitoso', 'success');
    enableAuthenticatedUI();
    loadAllData();
    
    e.target.reset();
  } catch (error) {
    showToast(error.message, 'error');
  }
}

function handleLogout() {
  token = null;
  currentUser = null;
  tasks = [];
  projects = [];
  notifications = [];
  
  localStorage.removeItem('token');
  localStorage.removeItem('user');

  disableAuthenticatedUI();
  switchSection('auth');
  showToast('Sesión cerrada', 'info');
}

function enableAuthenticatedUI() {
  document.getElementById('nav-tasks').disabled = false;
  document.getElementById('nav-projects').disabled = false;
  document.getElementById('nav-notifications').disabled = false;
  
  userInfo.style.display = 'flex';
  userName.textContent = currentUser.name;
  userEmail.textContent = currentUser.email;
  
  switchSection('tasks');
}

function disableAuthenticatedUI() {
  document.getElementById('nav-tasks').disabled = true;
  document.getElementById('nav-projects').disabled = true;
  document.getElementById('nav-notifications').disabled = true;
  
  userInfo.style.display = 'none';
}

// Load Data
async function loadAllData() {
  await Promise.all([
    loadTasks(),
    loadProjects(),
    loadNotifications()
  ]);
}

// Tasks
async function loadTasks() {
  const container = document.getElementById('tasks-container');
  container.innerHTML = '<div class="loading"><div class="spinner"></div></div>';

  try {
    const data = await apiRequest('/tasks');
    tasks = data.data || [];
    renderTasks();
  } catch (error) {
    container.innerHTML = `<div class="empty-state"><div class="empty-state-icon">⚠️</div><p class="empty-state-text">${error.message}</p></div>`;
  }
}

function renderTasks() {
  const container = document.getElementById('tasks-container');
  
  let filteredTasks = tasks;
  if (currentTaskFilter !== 'all') {
    filteredTasks = tasks.filter(task => task.status === currentTaskFilter);
  }

  if (filteredTasks.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">📋</div>
        <p class="empty-state-text">No hay tareas ${currentTaskFilter !== 'all' ? 'con este estado' : ''}</p>
      </div>
    `;
    return;
  }

  container.innerHTML = filteredTasks.map(task => {
    const statusLabels = {
      pending: 'Pendiente',
      in_progress: 'En Progreso',
      done: 'Completada'
    };
    
    const project = projects.find(p => p._id === task.projectId);
    
    return `
      <div class="task-card" data-id="${task._id}">
        <div class="card-header">
          <h3 class="card-title">${escapeHtml(task.title)}</h3>
          <span class="status-badge ${task.status}">
            <span class="status-dot"></span>
            ${statusLabels[task.status]}
          </span>
        </div>
        ${task.description ? `<p class="card-description">${escapeHtml(task.description)}</p>` : ''}
        ${project ? `<span class="project-tag">📁 ${escapeHtml(project.name)}</span>` : ''}
        <div class="card-footer">
          <span class="card-date">${formatDate(task.createdAt)}</span>
          <div class="card-actions">
            <button class="card-action" onclick="editTask('${task._id}')" title="Editar">✏️</button>
            <button class="card-action delete" onclick="deleteTask('${task._id}')" title="Eliminar">🗑️</button>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

function filterTasks(status) {
  currentTaskFilter = status;
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.status === status);
  });
  renderTasks();
}

function openTaskModal(task = null) {
  const modal = document.getElementById('task-modal');
  const title = document.getElementById('task-modal-title');
  const form = document.getElementById('task-form');
  
  // Populate project select
  const projectSelect = document.getElementById('task-project');
  projectSelect.innerHTML = '<option value="">Sin proyecto</option>' +
    projects.map(p => `<option value="${p._id}">${escapeHtml(p.name)}</option>`).join('');

  if (task) {
    title.textContent = 'Editar Tarea';
    document.getElementById('task-id').value = task._id;
    document.getElementById('task-title').value = task.title;
    document.getElementById('task-description').value = task.description || '';
    document.getElementById('task-status').value = task.status;
    document.getElementById('task-project').value = task.projectId || '';
  } else {
    title.textContent = 'Nueva Tarea';
    form.reset();
    document.getElementById('task-id').value = '';
  }

  modal.classList.add('active');
}

function closeTaskModal() {
  document.getElementById('task-modal').classList.remove('active');
}

async function handleTaskSubmit(e) {
  e.preventDefault();
  
  const id = document.getElementById('task-id').value;
  const taskData = {
    title: document.getElementById('task-title').value,
    description: document.getElementById('task-description').value,
    status: document.getElementById('task-status').value,
    projectId: document.getElementById('task-project').value || null
  };

  try {
    if (id) {
      await apiRequest(`/tasks/${id}`, {
        method: 'PUT',
        body: JSON.stringify(taskData)
      });
      showToast('Tarea actualizada', 'success');
    } else {
      await apiRequest('/tasks', {
        method: 'POST',
        body: JSON.stringify(taskData)
      });
      showToast('Tarea creada', 'success');
    }

    closeTaskModal();
    loadTasks();
  } catch (error) {
    showToast(error.message, 'error');
  }
}

async function editTask(id) {
  const task = tasks.find(t => t._id === id);
  if (task) {
    openTaskModal(task);
  }
}

async function deleteTask(id) {
  if (!confirm('¿Estás seguro de eliminar esta tarea?')) return;

  try {
    await apiRequest(`/tasks/${id}`, { method: 'DELETE' });
    showToast('Tarea eliminada', 'success');
    loadTasks();
  } catch (error) {
    showToast(error.message, 'error');
  }
}

// Projects
async function loadProjects() {
  const container = document.getElementById('projects-container');
  container.innerHTML = '<div class="loading"><div class="spinner"></div></div>';

  try {
    const data = await apiRequest('/projects');
    projects = data.data || [];
    renderProjects();
  } catch (error) {
    container.innerHTML = `<div class="empty-state"><div class="empty-state-icon">⚠️</div><p class="empty-state-text">${error.message}</p></div>`;
  }
}

function renderProjects() {
  const container = document.getElementById('projects-container');

  if (projects.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">📁</div>
        <p class="empty-state-text">No hay proyectos</p>
      </div>
    `;
    return;
  }

  container.innerHTML = projects.map(project => {
    const taskCount = tasks.filter(t => t.projectId === project._id).length;
    
    return `
      <div class="project-card" data-id="${project._id}">
        <div class="card-header">
          <h3 class="card-title">${escapeHtml(project.name)}</h3>
          <span class="status-badge info">${taskCount} tareas</span>
        </div>
        ${project.description ? `<p class="card-description">${escapeHtml(project.description)}</p>` : ''}
        <div class="card-footer">
          <span class="card-date">${formatDate(project.createdAt)}</span>
          <div class="card-actions">
            <button class="card-action" onclick="editProject('${project._id}')" title="Editar">✏️</button>
            <button class="card-action delete" onclick="deleteProject('${project._id}')" title="Eliminar">🗑️</button>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

function openProjectModal(project = null) {
  const modal = document.getElementById('project-modal');
  const title = document.getElementById('project-modal-title');
  const form = document.getElementById('project-form');

  if (project) {
    title.textContent = 'Editar Proyecto';
    document.getElementById('project-id').value = project._id;
    document.getElementById('project-name').value = project.name;
    document.getElementById('project-description').value = project.description || '';
  } else {
    title.textContent = 'Nuevo Proyecto';
    form.reset();
    document.getElementById('project-id').value = '';
  }

  modal.classList.add('active');
}

function closeProjectModal() {
  document.getElementById('project-modal').classList.remove('active');
}

async function handleProjectSubmit(e) {
  e.preventDefault();
  
  const id = document.getElementById('project-id').value;
  const projectData = {
    name: document.getElementById('project-name').value,
    description: document.getElementById('project-description').value
  };

  try {
    if (id) {
      await apiRequest(`/projects/${id}`, {
        method: 'PUT',
        body: JSON.stringify(projectData)
      });
      showToast('Proyecto actualizado', 'success');
    } else {
      await apiRequest('/projects', {
        method: 'POST',
        body: JSON.stringify(projectData)
      });
      showToast('Proyecto creado', 'success');
    }

    closeProjectModal();
    loadProjects();
  } catch (error) {
    showToast(error.message, 'error');
  }
}

async function editProject(id) {
  const project = projects.find(p => p._id === id);
  if (project) {
    openProjectModal(project);
  }
}

async function deleteProject(id) {
  if (!confirm('¿Estás seguro de eliminar este proyecto?')) return;

  try {
    await apiRequest(`/projects/${id}`, { method: 'DELETE' });
    showToast('Proyecto eliminado', 'success');
    loadProjects();
    loadTasks(); // Refresh tasks as they might reference this project
  } catch (error) {
    showToast(error.message, 'error');
  }
}

// Notifications
async function loadNotifications() {
  const container = document.getElementById('notifications-container');
  container.innerHTML = '<div class="loading"><div class="spinner"></div></div>';

  try {
    const data = await apiRequest('/notifications');
    notifications = data.data || [];
    renderNotifications();
  } catch (error) {
    container.innerHTML = `<div class="empty-state"><div class="empty-state-icon">⚠️</div><p class="empty-state-text">${error.message}</p></div>`;
  }
}

function renderNotifications() {
  const container = document.getElementById('notifications-container');

  if (notifications.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">🔔</div>
        <p class="empty-state-text">No hay notificaciones</p>
      </div>
    `;
    return;
  }

  const icons = {
    info: 'ℹ️',
    success: '✅',
    warning: '⚠️',
    error: '❌',
    TASK_CREATED: '📋',
    TASK_COMPLETED: '✅',
    PROJECT_CREATED: '📁'
  };

  container.innerHTML = notifications.map(notif => `
    <div class="notification-item ${!notif.read ? 'unread' : ''}" data-id="${notif.id}">
      <div class="notification-icon ${notif.type}">
        ${icons[notif.type] || 'ℹ️'}
      </div>
      <div class="notification-content">
        <p class="notification-message">${escapeHtml(notif.message)}</p>
        <span class="notification-time">${formatDate(notif.createdAt)}</span>
      </div>
      <div class="notification-actions">
        ${!notif.read ? `<button class="card-action" onclick="markNotificationRead('${notif.id}')" title="Marcar como leída">✓</button>` : ''}
        <button class="card-action delete" onclick="deleteNotification('${notif.id}')" title="Eliminar">🗑️</button>
      </div>
    </div>
  `).join('');
}

function openNotificationModal() {
  document.getElementById('notification-modal').classList.add('active');
  document.getElementById('notification-form').reset();
}

function closeNotificationModal() {
  document.getElementById('notification-modal').classList.remove('active');
}

async function handleNotificationSubmit(e) {
  e.preventDefault();
  
  const notificationData = {
    type: document.getElementById('notification-type').value,
    message: document.getElementById('notification-message').value
  };

  try {
    await apiRequest('/notifications', {
      method: 'POST',
      body: JSON.stringify(notificationData)
    });
    showToast('Notificación enviada', 'success');
    closeNotificationModal();
    loadNotifications();
  } catch (error) {
    showToast(error.message, 'error');
  }
}

async function markNotificationRead(id) {
  try {
    await apiRequest(`/notifications/${id}/read`, { method: 'PUT' });
    loadNotifications();
  } catch (error) {
    showToast(error.message, 'error');
  }
}

async function deleteNotification(id) {
  try {
    await apiRequest(`/notifications/${id}`, { method: 'DELETE' });
    showToast('Notificación eliminada', 'success');
    loadNotifications();
  } catch (error) {
    showToast(error.message, 'error');
  }
}

// Utility Functions
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function formatDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString('es-ES', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

