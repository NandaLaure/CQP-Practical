// Task Management Application JavaScript

class TaskManager {
    constructor() {
        this.tasks = JSON.parse(localStorage.getItem('tasks')) || [];
        this.filteredTasks = [...this.tasks];
        this.init();
    }

    init() {
        this.renderTasks();
        this.updateStats();
        this.bindEvents();
    }

    bindEvents() {
        // Add task
        document.getElementById('addTaskBtn').addEventListener('click', () => this.addTask());

        // Search
        document.getElementById('searchInput').addEventListener('input', (e) => this.filterTasks());

        // Clear Search button
        document.getElementById('clearSearchBtn').addEventListener('click', () => this.clearSearch());

        // Filters
        document.getElementById('priorityFilter').addEventListener('change', () => this.filterTasks());
        document.getElementById('statusFilter').addEventListener('change', () => this.filterTasks());
        document.getElementById('dateFilter').addEventListener('change', () => this.filterTasks());



        // View Tasks button
        document.getElementById('viewTasksBtn').addEventListener('click', () => this.viewTasks());

        // Enter key for adding task
        document.getElementById('taskInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addTask();
        });
    }

    addTask() {
        const taskInput = document.getElementById('taskInput');
        const prioritySelect = document.getElementById('prioritySelect');
        const dueDateInput = document.getElementById('dueDateInput');

        const title = taskInput.value.trim();
        const priority = prioritySelect.value;
        const dueDate = dueDateInput.value;

        if (title === '') {
            alert('Please enter a task title');
            return;
        }

        const newTask = {
            id: Date.now(),
            title,
            priority,
            dueDate,
            completed: false,
            createdAt: new Date().toISOString()
        };

        this.tasks.push(newTask);
        this.saveTasks();
        this.renderTasks();
        this.updateStats();

        // Clear inputs
        taskInput.value = '';
        dueDateInput.value = '';

        // Show animation
        this.animateNewTask(newTask.id);
    }

    toggleComplete(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (task) {
            task.completed = !task.completed;
            this.saveTasks();
            this.renderTasks();
            this.updateStats();
        }
    }

    deleteTask(taskId) {
        const taskElement = document.querySelector(`[data-task-id="${taskId}"]`);
        taskElement.classList.add('removing');

        setTimeout(() => {
            // Remove the task element from DOM
            taskElement.remove();
            // Remove from tasks array
            this.tasks = this.tasks.filter(t => t.id !== taskId);
            this.saveTasks();
            this.updateStats();
        }, 600); // Match the animation duration
    }

    filterTasks() {
        const searchTerm = document.getElementById('searchInput').value.toLowerCase();
        const priorityFilter = document.getElementById('priorityFilter').value;
        const statusFilter = document.getElementById('statusFilter').value;
        const dateFilter = document.getElementById('dateFilter').value;

        this.filteredTasks = this.tasks.filter(task => {
            const matchesSearch = task.title.toLowerCase().includes(searchTerm);
            const matchesPriority = priorityFilter === 'all' || task.priority === priorityFilter;
            const matchesStatus = statusFilter === 'all' ||
                (statusFilter === 'completed' && task.completed) ||
                (statusFilter === 'pending' && !task.completed);

            let matchesDate = true;
            if (dateFilter) {
                const taskDate = new Date(task.dueDate);
                const filterDate = new Date(dateFilter);
                matchesDate = taskDate.toDateString() === filterDate.toDateString();
            }

            return matchesSearch && matchesPriority && matchesStatus && matchesDate;
        });

        this.renderTasks();
    }

    renderTasks() {
        const container = document.getElementById('tasksContainer');
        container.innerHTML = '';

        this.filteredTasks.forEach(task => {
            const taskElement = this.createTaskElement(task);
            container.appendChild(taskElement);
        });
    }

    createTaskElement(task) {
        const taskDiv = document.createElement('div');
        taskDiv.className = `task-card ${task.priority} ${task.completed ? 'completed' : ''}`;
        taskDiv.dataset.taskId = task.id;

        const formattedDate = task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No due date';

        taskDiv.innerHTML = `
            <div class="task-header">
                <div class="task-title">${task.title}</div>
                <div class="task-priority ${task.priority}">${task.priority.toUpperCase()}</div>
            </div>
            <div class="task-due-date">Due: ${formattedDate}</div>
            <div class="task-actions">
                <button class="complete" onclick="taskManager.toggleComplete(${task.id})">
                    ${task.completed ? 'Undo' : 'Complete'}
                </button>
                <button class="delete" onclick="taskManager.deleteTask(${task.id})">Delete</button>
            </div>
        `;

        return taskDiv;
    }

    animateNewTask(taskId) {
        const taskElement = document.querySelector(`[data-task-id="${taskId}"]`);
        if (taskElement) {
            taskElement.classList.add('adding');
        }
    }

    updateStats() {
        document.getElementById('totalTasks').textContent = this.tasks.length;
        document.getElementById('completedTasks').textContent = this.tasks.filter(t => t.completed).length;
        document.getElementById('pendingTasks').textContent = this.tasks.filter(t => !t.completed).length;
    }

    saveTasks() {
        localStorage.setItem('tasks', JSON.stringify(this.tasks));
    }



    clearSearch() {
        // Clear the search input and re-filter
        document.getElementById('searchInput').value = '';
        this.filterTasks();
    }

    viewTasks() {
        // Simply refresh and display all tasks
        this.filteredTasks = [...this.tasks];
        this.renderTasks();
    }
}

// Initialize the application
const taskManager = new TaskManager();
