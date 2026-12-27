const STORAGE_KEY = "eisenhower-tasks";

const STATUSES = [
    { value: "not-started", label: "Not started" },
    { value: "in-progress", label: "In progress" },
    { value: "blocked", label: "Blocked" },
    { value: "waiting", label: "Waiting" },
    { value: "on-hold", label: "On hold" },
    { value: "done", label: "Done" }
];

// Each task: { id, quadrant, text, done, due }
let tasks = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
const openNotes = new Set();
tasks.forEach(t => { if (t.done) t.status = "done"; });

function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function render() {
    document.querySelectorAll(".quadrant").forEach(box => {
        const list = box.querySelector(".task-list");
        list.innerHTML = "";

        tasks
            .filter(t => t.quadrant === box.dataset.quadrant)
            .sort(byDue)
            .forEach(task => {
                const li = document.createElement("li");
                li.className = "task" + (task.done ? " done": "");

                const check = document.createElement("input");
                check.type = "checkbox";
                check.checked = task.done;
                check.addEventListener("change", () => {
                    task.done = check.checked;
                    task.status = check.checked ? "done" : "not-started";
                    save();
                    render();
                });

                const text = document.createElement("input");
                text.type = "text";
                text.value = task.text;
                text.placeholder = "New task...";
                text.addEventListener("input", () => {
                    task.text = text.value;
                    save();
                });

                text.dataset.id = task.id;
                text.addEventListener("keydown", e => {
                    if (e.key !== "Enter") return;
                    e.preventDefault();

                    const newTask = { id: Date.now(), quadrant: task.quadrant, text: "", done: false, due: "" };
                    tasks.splice(tasks.indexOf(task) + 1, 0, newTask);
                    save();
                    render();

                    document.querySelector('input[type="text"][data-id="' + newTask.id + '"]').focus();
                });

                const due = document.createElement("input");
                due.type = "datetime-local";
                due.value = task.due;
                due.className = "due-input";
                due.dataset.id = task.id;
                due.addEventListener("change", () => {
                    task.due = due.value;
                    task.notified = false;
                    task.snoozeUntil = 0;
                    save();
                    render();
                });

                const status = document.createElement("select");
                status.className = "status-select status-" + (task.status || "not-started");
                STATUSES.forEach(s => {
                    const opt = document.createElement("option");
                    opt.value = s.value;
                    opt.textContent = s.label;
                    status.appendChild(opt);
                });
                status.value = task.status || "not-started";
                status.addEventListener("change", () => {
                    task.status = status.value;
                    task.done = status.value === "done";
                    save();
                    render();
                });

                const del = document.createElement("button");
                del.textContent = "X";
                del.className = "del-btn";
                del.addEventListener("click", () => {
                    tasks = tasks.filter(t => t.id !== task.id);
                    save();
                    render();
                });

                const handle = document.createElement("span");
                handle.className = "drag-handle";
                handle.textContent = "⠿";
                handle.title = "Drag to move";
                handle.addEventListener("mousedown", () => { li.draggable = true; });
                handle.addEventListener("mouseup", () => { li.draggable = false; });

                li.addEventListener("dragstart", e => {
                    e.dataTransfer.setData("text/plain", String(task.id));
                    li.classList.add("dragging");
                });
                li.addEventListener("dragend", () => {
                    li.draggable = false;
                    li.classList.remove("dragging");
                });

                const notesBtn = document.createElement("button");
                notesBtn.className = "notes-btn" + (task.notes ? " has-notes" : "");
                notesBtn.textContent = "📝";
                notesBtn.title = "Notes";

                const notes = document.createElement("textarea");
                notes.className = "task-notes";
                notes.placeholder = "Notes, details, links...";
                notes.value = task.notes || "";
                notes.hidden = !openNotes.has(task.id);
                notes.addEventListener("input", () => {
                    task.notes = notes.value;
                    notesBtn.classList.toggle("has-notes", notes.value.trim() !== "");
                    save();
                });

                notesBtn.addEventListener("click", () => {
                    notes.hidden = !notes.hidden;
                    if (notes.hidden) {
                        openNotes.delete(task.id);
                    } else {
                        openNotes.add(task.id);
                        notes.focus();
                    }
                });

                li.append(handle, check, text, status, due, notesBtn, del, notes);
                list.appendChild(li);
            });
    });
    markOverdue();
}

document.querySelectorAll(".add-btn").forEach(btn => {
    btn.addEventListener("click", () => {
        const quadrant = btn.closest(".quadrant").dataset.quadrant;
        tasks.push({ id: Date.now(), quadrant, text: "", done: false, due: "" });
        save();
        render();
    });
});

render();

const notifyBtn = document.getElementById("notify-btn");

function updateNotifyBtn() {
    if (!("Notification" in window)) {
        notifyBtn.textContent = "Notifcations not supported";
        notifyBtn.disabled = true;
    } else if (Notification.permission === "granted") {
        notifyBtn.hidden = true;
    } else if (Notification.permission === "denied") {
        notifyBtn.textContent = "Notifications blocked: allow them in the browsers site settings";
    }
}

notifyBtn.addEventListener("click", () => {
    Notification.requestPermission().then(updateNotifyBtn);
});

updateNotifyBtn();

function checkReminders() {
    markOverdue();
    const now = new Date();
    tasks.forEach(task => {
        if (!task.due || task.done || task.notified) return;
        if (task.snoozeUntil && Date.now() < task.snoozeUntil) return;
        if (new Date(task.due) <= now) {
            task.notified = true;
            save();
            showAlert(task);
        }
    });
}

let titleTimer = null;
const originalTitle = document.title;

function stopAlert() {
    document.getElementById("alert-banner").hidden = true;
    document.body.classList.remove("flashing");
    clearInterval(titleTimer);
    titleTimer = null;
    document.title = originalTitle;
}

function showAlert(task) {
    const name = task.text || "Untitled task";
    const banner = document.getElementById("alert-banner");
    banner.innerHTML = "";

    const message = document.createElement("span");
    message.textContent = "Due now: " + name;

    const snoozeBtn = document.createElement("button");
    snoozeBtn.className = "banner-btn";
    snoozeBtn.textContent = "Snooze 10 min";
    snoozeBtn.addEventListener("click", () => {
        task.notified = false;
        task.snoozeUntil = Date.now() + 10 * 60 * 1000;
        save();
        stopAlert();
    });

    const dismissBtn = document.createElement("button");
    dismissBtn.className = "banner-btn";
    dismissBtn.textContent = "Dismiss";
    dismissBtn.addEventListener("click", stopAlert);

    banner.append(message, snoozeBtn, dismissBtn);
    banner.hidden = false;
    document.body.classList.add("flashing");

    // Flash the tab title
    if (!titleTimer) {
        let on = false;
        titleTimer = setInterval(() => {
            on = !on;
            document.title = on ? "⏰ DUE: " + name : originalTitle;
        }, 1000);
    }

    // Pop-up notification
    if ("Notification" in window && Notification.permission === "granted") {
        const n = new Notification("Task due: " + name, {
            body: "Due " + new Date(task.due).toLocaleString(),
            requireInteraction: true
        });
        n.onclick = () => { window.focus(); n.close(); };
    }
}

setInterval (checkReminders, 10000);
checkReminders();

document.getElementById("export-btn").addEventListener("click", () => {
    const data = JSON.stringify(tasks, null, 2);
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "tasko-backup-" + new Date().toISOString().slice(0, 10) + ".json";
    link.click();

    URL.revokeObjectURL(url);
});

const importFile = document.getElementById("import-file");

document.getElementById("import-btn").addEventListener("click", () => {
    importFile.click();
});

importFile.addEventListener("change", () => {
    const file = importFile.files[0];
    if (!file) return;

    file.text().then(text => {
        let data;
        try {
            data = JSON.parse(text);
        } catch {
            alert("That file isn't a valid Tasko backup.");
            return;
        }

        const quadrants = ["do", "schedule", "delegate", "eliminate"];
        const valid = Array.isArray(data) && data.every(t =>
            t && typeof t.text === "string" && quadrants.includes(t.quadrant)
        );
        if (!valid) {
            alert("That file isn't a valid Tasko backup.");
            return;
        }

        if (!confirm("Replace your current " + tasks.length + " tasks with " + data.length + " tasks from the backup?")) return;

        tasks = data;
        save();
        render();
    }).finally(() => {
        importFile.value = "";
    });
});

document.querySelectorAll(".quadrant").forEach(box => {
    box.addEventListener("dragover", e => {
        e.preventDefault();
        box.classList.add("drop-target");
    });

    box.addEventListener("dragleave", e => {
        if (!box.contains(e.relatedTarget)) box.classList.remove("drop-target");
    });

    box.addEventListener("drop", e => {
        e.preventDefault();
        box.classList.remove("drop-target");

        const id = Number(e.dataTransfer.getData("text/plain"));
        const task = tasks.find(t => t.id === id);
        if (!task) return;

        tasks = tasks.filter(t => t.id !== id);
        task.quadrant = box.dataset.quadrant;
        tasks.push(task);
        save();
        render();
    });
});

function markOverdue() {
    const now = new Date();
    document.querySelectorAll(".due-input").forEach(input => {
        const task = tasks.find(t => t.id === Number(input.dataset.id));
        const overdue = task && task.due && !task.done && new Date(task.due) <= now;
        input.classList.toggle("overdue", Boolean(overdue));
    });
}

function byDue(a, b) {
    if (a.done !== b.done) return a.done ? 1 : -1;
    if (a.due && b.due) return new Date(a.due) - new Date(b.due);
    if (a.due) return -1;
    if (b.due) return 1;
    return 0;
}

document.getElementById("clear-done-btn").addEventListener("click", () => {
    const count = tasks.filter(t => t.done).length;
    if (count === 0) {
        alert("There are no completed tasks to clear.");
        return;
    }

    const label = count === 1 ? "task" : "tasks";
    if (!confirm("Permanently delete " + count + " completed " + label + "? Export first if you want a backup.")) return;

    tasks = tasks.filter(t => !t.done);
    save();
    render();
});