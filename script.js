const dateTime = document.querySelector(".datetime");
const greeting = document.querySelector("#greeting");

function updateDateTime() {
    const now = new Date();

    const options = {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    };

    dateTime.textContent = now.toLocaleString("en-IN", options);

    const hour = now.getHours();

    if (hour < 12) {
        greeting.textContent = "Good Morning";
    } else if (hour < 17) {
        greeting.textContent = "Good Afternoon";
    } else {
        greeting.textContent = "Good Evening";
    }
}

updateDateTime();
setInterval(updateDateTime, 1000);

const sun = document.querySelector(".sun");
const moon = document.querySelector(".moon");

sun.addEventListener("click", () => {
    document.body.classList.add("dark-mode");
    sun.classList.add("hidden");
    moon.classList.remove("hidden");
});

moon.addEventListener("click", () => {
    document.body.classList.remove("dark-mode");
    moon.classList.add("hidden");
    sun.classList.remove("hidden");
});

let tasks = [];

const taskInput = document.getElementById("task-field");
const priorityInput = document.getElementById("priority");
const dateInput = document.getElementById("date");
const addBtn = document.getElementById("add-task");

const taskList = document.getElementById("taskList");

const searchTask = document.getElementById("searchTask");
const statusFilter = document.getElementById("statusFilter");
const priorityFilter = document.getElementById("priorityFilter");

const totalTasks = document.getElementById("total");
const pendingTasks = document.getElementById("pending");
const completedTasks = document.getElementById("complete");
const progress = document.getElementById("progress");

addBtn.addEventListener("click", addTask);

function addTask() {
    const title = taskInput.value.trim();

    if (title === "") {
        alert("Please enter a task.");
        return;
    }

    if (dateInput.value === "") {
        alert("Please enter a date.");
        return;
    }

    const date = new Date(dateInput.value);

    const options = {
        day: "numeric",
        month: "long",
        year: "numeric"
    };

    const task = {
        title: title,
        priority: priorityInput.value,
        date: date.toLocaleDateString("en-IN", options),
        completed: false
    };

    tasks.push(task);

    saveTasks();
    renderTasks();

    taskInput.value = "";
    priorityInput.selectedIndex = 0;
    dateInput.value = "";
}

function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

function loadTasks() {
    const savedTasks = localStorage.getItem("tasks");

    if (savedTasks) {
        tasks = JSON.parse(savedTasks);
    }

    renderTasks();
}

function renderTasks() {
    taskList.innerHTML = "";

    const filteredTasks = tasks.filter(task => {

        const searchMatch = task.title
            .toLowerCase()
            .includes(searchTask.value.toLowerCase());

        let statusMatch = true;

        if (statusFilter.value === "Active") {
            statusMatch = !task.completed;
        }

        if (statusFilter.value === "Completed") {
            statusMatch = task.completed;
        }

        const priorityMatch =
            priorityFilter.value === "All" ||
            task.priority === priorityFilter.value;

        return searchMatch && statusMatch && priorityMatch;
    });

    filteredTasks.forEach(task => {

        const index = tasks.indexOf(task);

        const li = document.createElement("li");

        li.innerHTML = `
            <input type="checkbox">
            <span>${task.title}</span>
            <p>${task.priority}</p>
            <p>${task.date}</p>
            <i class="fa-solid fa-xmark remove-task"></i>
        `;

        const checkbox = li.querySelector("input");
        const removeBtn = li.querySelector(".remove-task");

        checkbox.checked = task.completed;

        if (task.completed) {
            li.classList.add("completed");
        }

        checkbox.addEventListener("change", () => {
            task.completed = checkbox.checked;

            if (task.completed) {
                li.classList.add("completed");
            } else {
                li.classList.remove("completed");
            }

            saveTasks();
            updateStats();
        });

        removeBtn.addEventListener("click", () => {
            tasks.splice(index, 1);

            saveTasks();
            renderTasks();
        });

        taskList.appendChild(li);
    });

    updateStats();
}

function updateStats() {
    const total = tasks.length;

    const completed = tasks.filter(task => task.completed).length;

    const pending = total - completed;

    const progressPercent =
        total === 0
            ? 0
            : Math.round((completed / total) * 100);

    totalTasks.textContent = total;
    pendingTasks.textContent = pending;
    completedTasks.textContent = completed;
    progress.textContent = progressPercent + "%";
}

searchTask.addEventListener("input", () => {
    renderTasks();
});

statusFilter.addEventListener("change", () => {
    renderTasks();
});

priorityFilter.addEventListener("change", () => {
    renderTasks();
});

loadTasks();