const categories = [
    "Work",
    "Personal",
    "Health",
    "Finance",
    "Shopping",
    "Learning",
    "Projects",
    "Ideas",
    "Misc"
];

const categoryColors = {
    Work: "var(--primary)",
    Personal: "var(--info)",
    Health: "var(--red)",
    Finance: "var(--success)",
    Shopping: "var(--magenta)",
    Learning: "var(--green)",
    Projects: "var(--secondary)",
    Ideas: "var(--warning)",
    Misc: "var(--white)"
};

const priorityValues = {
    Low: 1,
    Medium: 1.25,
    High: 1.5
};

const etaValues = {
    min: [[1, 5], [5, 15], [15, 30], [30, 60]],
    hrs: [[1, 3], [3, 6], [6, 12], [12, 24]],
    days: [[1, 4], [5, 10], [10, 20], [20, 30]]
};

const todoList = document.querySelector("#todo-list");
const popup = document.querySelector(".popup");
const form = document.querySelector("#todo-form");
const todoIdInput = document.querySelector("#todo-id");
const formTitle = document.querySelector("#form-title");
const submitButton = document.querySelector("#todo-submit");
const checkedSnapshots = new Map();
let cachedTodos = [];

function dueLeft(dueDate) {
    const due = new Date(dueDate);
    const milliseconds = due - new Date();

    if (milliseconds < 0) {
        return { days: 0, hours: 0 };
    }

    const totalHours = Math.floor(milliseconds / 3600000);
    return {
        days: Math.floor(totalHours / 24),
        hours: totalHours % 24
    };
}

function readableDate(dueDate) {
    return new Date(dueDate).toLocaleString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    });
}

function urgency(todo) {
    const now = new Date();
    const due = new Date(todo["Due Date"]);

    if (now >= due) return 100;

    const upperEta = todo.Eta[0][1];
    const unit = todo.Eta[1];
    const unitMilliseconds = unit === "min"
        ? 60000
        : unit === "hrs"
            ? 3600000
            : 86400000;
    const estimatedTime = upperEta * unitMilliseconds;
    const timeRemaining = due - now;
    const ratio = estimatedTime / timeRemaining;

    return Math.min(100, Math.round(ratio * 100 * priorityValues[todo.Priority]));
}

function priorityIcon(priority) {
    if (priority === "Low") return "";
    const color = priority === "High" ? "var(--danger)" : "var(--warning)";
    return `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="${color}">
            <path d="M12 22C6.47715 22 2 17.5228 2 12C2 6.47715 6.47715 2 12 2C17.5228 2 22 6.47715 22 12C22 17.5228 17.5228 22 12 22ZM12 20C16.4183 20 20 16.4183 20 12C20 7.58172 16.4183 4 12 4C7.58172 4 4 7.58172 4 12C4 16.4183 7.58172 20 12 20ZM11 15H13V17H11V15ZM11 7H13V13H11V7Z"></path>
        </svg>
    `;
}

function urgencyBarOpacity(urgencyValue, barIndex) {
    const segmentStart = barIndex * 25;
    const segmentProgress = urgencyValue - segmentStart;

    if (segmentProgress <= 0) return 0;
    if (segmentProgress >= 25) return 1;

    return segmentProgress / 25;
}

function urgencyBars(urgencyValue) {
    return [0, 1, 2, 3]
        .map((barIndex) => {
            const opacity = urgencyBarOpacity(urgencyValue, barIndex);
            const greyPercent = (1 - opacity) * 100;
            const textPercent = opacity * 100;
            return `<div class="bar" style="background: color-mix(in srgb, var(--grey) ${greyPercent}%, var(--text) ${textPercent}%);"></div>`;
        })
        .join("");
}

function checkIcon() {
    return `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" id="Check--Streamline-Sharp-Remix">
            <path d="M23.76 3.6009 10.0667 20.8454l-0.8622 1.0858 -0.9768 -0.9841L0.24 12.8997l1.7486 -1.7356 7.011 7.0633L21.8305 2.0688 23.76 3.6009Z" stroke-width="1"></path>
        </svg>
    `;
}

function renderTodos(todos) {
    cachedTodos = todos;
    todoList.innerHTML = "";

    todos.forEach((todo) => {
        const item = document.createElement("li");
        item.dataset.todoId = todo.id;
        item.style.opacity = todo.Checked ? "0.2" : "1";

        const snapshot = checkedSnapshots.get(todo.id);
        const remaining = todo.Checked ? snapshot?.remaining : dueLeft(todo["Due Date"]);
        const urgencyValue = todo.Checked ? snapshot?.urgency : urgency(todo);
        const dueDateValue = todo.Checked
            ? snapshot?.dueDate
            : readableDate(todo["Due Date"]);

        item.innerHTML = `
            
    <div class="task">
    <div class="task-frame">
                <div class="tick-box">
                    <div class="tickbox" role="checkbox" aria-checked="${todo.Checked}" tabindex="0">
                        ${todo.Checked ? checkIcon() : ""}
                    </div>
                    <p class="task-name">${escapeHtml(todo.Task)}</p>
                </div>
                ${priorityIcon(todo.Priority)}
            </div>
            <div class="solve">Solve</div>
            <div class="time-left">
                <p>Time left</p>
                <p class="due-time">${
                    todo.Checked
                        ? (remaining ? `${remaining.days} days ${remaining.hours} hrs` : "")
                        : `${remaining.days} days ${remaining.hours} hrs`
                }</p>
            </div>
            <div class="due-date">
                <p class="cat" style="color: ${todo.Checked ? "var(--white)" : categoryColors[todo.Category]}">${todo.Category}</p>
                <p>${dueDateValue || ""}</p>
            </div>
            <div class="urgency">
                <p>${
                    urgencyValue !== undefined
                        ? `Urgency ${urgencyValue !== 0 ? `${urgencyValue}%` : ""}`
                        : "Urgency"
                }</p>
                <div class="bars">
                    ${urgencyBars(urgencyValue ?? 0)}
                </div>
            </div>
            <div class="actions">
            <button type="button" class="edit-btn" aria-label="Edit ${escapeHtml(todo.Task)}">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="var(--primary)">
                    <path d="M5 18.89H6.41421L15.7279 9.57627L14.3137 8.16206L5 17.4758V18.89ZM21 20.89H3V16.6473L16.435 3.21231C16.8256 2.82179 17.4587 2.82179 17.8492 3.21231L20.6777 6.04074C21.0682 6.43126 21.0682 7.06443 20.6777 7.45495L9.24264 18.89H21V20.89ZM15.7279 6.74785L17.1421 8.16206L18.5563 6.74785L17.1421 5.33363L15.7279 6.74785Z"></path>
                </svg>
            </button>
            <button type="button" class="delete-btn" aria-label="Delete ${escapeHtml(todo.Task)}">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="var(--danger)">
                    <path d="M10.5859 12L2.79297 4.20706L4.20718 2.79285L12.0001 10.5857L19.793 2.79285L21.2072 4.20706L13.4143 12L21.2072 19.7928L19.793 21.2071L12.0001 13.4142L4.20718 21.2071L2.79297 19.7928L10.5859 12Z"></path>
                </svg>
            </button>
            </div>
            </div>
            <div class="urgency out-urgency">
                <p>${
                    urgencyValue !== undefined
                        ? `Urgency ${urgencyValue !== 0 ? `${urgencyValue}%` : ""}`
                        : "Urgency"
                }</p>
                <div class="bars">
                    ${urgencyBars(urgencyValue ?? 0)}
                </div>
            </div>
            <div class="dates">
                <p class="due-time">${
                    todo.Checked
                        ? (remaining ? `${remaining.days} days ${remaining.hours} hrs` : "Task ended")
                        : `${remaining.days} days ${remaining.hours} hrs`
                }</p>
                <p class="cat" style="color: ${todo.Checked ? "var(--white)" : categoryColors[todo.Category]}">${dueDateValue || todo.Category}</p>
            </div>
        `;

        todoList.appendChild(item);

        const tickbox = item.querySelector(".tickbox");
        tickbox.addEventListener("click", () => toggleTodo(todo.id));
        tickbox.addEventListener("keydown", (event) => {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                toggleTodo(todo.id);
            }
        });

        item.querySelector(".edit-btn").addEventListener("click", () => openEdit(todo));
        item.querySelector(".delete-btn").addEventListener("click", () => deleteTodo(todo.id));
    });
}

function escapeHtml(value) {
    const element = document.createElement("span");
    element.textContent = value;
    return element.innerHTML;
}

async function loadTodos() {
    const response = await fetch("/api/todos");
    if (!response.ok) return;
    renderTodos(await response.json());
}

async function toggleTodo(todoId) {
    const todo = cachedTodos.find((item) => item.id === todoId);

    if (todo && !todo.Checked) {
        checkedSnapshots.set(todoId, {
            remaining: dueLeft(todo["Due Date"]),
            urgency: urgency(todo),
            dueDate: readableDate(todo["Due Date"])
        });
    } else {
        checkedSnapshots.delete(todoId);
    }

    const response = await fetch(`/api/todos/${todoId}/toggle`, { method: "PATCH" });
    if (!response.ok) return;
    renderTodos(await response.json());
}

async function deleteTodo(todoId) {
    const response = await fetch(`/api/todos/${todoId}`, { method: "DELETE" });
    if (!response.ok) return;
    renderTodos(await response.json());
}

function setRadioValue(name, value) {
    const radio = form.querySelector(`input[name="${name}"][value="${value}"]`);
    if (radio) radio.checked = true;
}

function openAdd() {
    form.reset();
    todoIdInput.value = "";
    formTitle.textContent = "Add task";
    submitButton.textContent = "Add";
    setRadioValue("cat", "1");
    setRadioValue("time", "hrs");
    setRadioValue("eta", "1");
    setRadioValue("prp", "2");

    const defaultDate = new Date();
    defaultDate.setHours(defaultDate.getHours() + 24);
    document.querySelector("#due-date").value = toLocalDateTimeValue(defaultDate);
    updateDateDisplay();
    popup.style.display = "flex";
}

function openEdit(todo) {
    todoIdInput.value = todo.id;
    formTitle.textContent = "Edit task";
    submitButton.textContent = "Save";
    document.querySelector("#tsk").value = todo.Task;
    setRadioValue("cat", String(categories.indexOf(todo.Category) + 1));
    setRadioValue("time", todo.Eta[1]);

    const etaIndex = etaValues[todo.Eta[1]].findIndex(
        (range) => range[0] === todo.Eta[0][0] && range[1] === todo.Eta[0][1]
    );
    setRadioValue("eta", String(etaIndex));
    setRadioValue("prp", String(["Low", "Medium", "High"].indexOf(todo.Priority) + 1));
    document.querySelector("#due-date").value = todo["Due Date"];
    updateDateDisplay();
    popup.style.display = "flex";
}

function closePopup() {
    popup.style.display = "none";
}

function toLocalDateTimeValue(date) {
    const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
    return local.toISOString().slice(0, 16);
}

function updateDateDisplay() {
    const dateInput = document.querySelector("#due-date");
    if (!dateInput.value) return;

    const date = new Date(dateInput.value);
    document.querySelector("#date-text").textContent = date.toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
        year: "numeric"
    });
    document.querySelector("#time-text").textContent = date.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit"
    });
}

document.querySelector("#open-add-dialog").addEventListener("click", openAdd);
document.querySelector("#close-add-dialog").addEventListener("click", closePopup);

const dateInput = document.querySelector("#due-date");
const dateDisplay = document.querySelector("#date-display");

dateDisplay.addEventListener("click", () => {
    if (typeof dateInput.showPicker === "function") {
        dateInput.showPicker();
    } else {
        dateInput.click();
    }
});

dateInput.addEventListener("change", updateDateDisplay);

form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const todoId = todoIdInput.value;
    const data = Object.fromEntries(new FormData(form).entries());
    const response = await fetch(
        todoId ? `/api/todos/${todoId}` : "/api/todos",
        {
            method: todoId ? "PUT" : "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data)
        }
    );

    if (!response.ok) return;
    renderTodos(await response.json());
    closePopup();
});

loadTodos();
