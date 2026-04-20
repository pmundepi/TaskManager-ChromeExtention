let tasks = [];

function updateCounter() {
  let titleHeader = document.querySelector("header h1");
  let incompleteCount = tasks.filter(t => !t.completed).length;
  titleHeader.innerText = incompleteCount > 0 ? `My Tasks (${incompleteCount})` : "My Tasks";
}

function renderTasks() {
  let taskList = document.getElementById("tasks");
  let clearBtn = document.getElementById("clear-completed");
  taskList.innerHTML = "";

  updateCounter();

  // Show/Hide Clear button
  if (clearBtn) {
    let hasCompleted = tasks.some(t => t.completed);
    clearBtn.style.display = hasCompleted ? "block" : "none";
  }

  if (tasks.length === 0) {
    let emptyMsg = document.createElement("div");
    emptyMsg.className = "empty-state";
    emptyMsg.innerText = "No tasks yet. Add one to get started!";
    taskList.appendChild(emptyMsg);
    return;
  }

  tasks.forEach((task, index) => {
    let listItem = document.createElement("li");
    listItem.className = "task-item";
    if (task.completed) {
      listItem.classList.add("completed");
    }

    // Checkbox
    let checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "task-checkbox";
    checkbox.checked = task.completed;
    checkbox.addEventListener("change", function () {
      task.completed = checkbox.checked;
      saveTasks();
      renderTasks(); // Re-render to update classes and clear button
    });
    listItem.appendChild(checkbox);

    // Task Text
    let span = document.createElement("span");
    span.className = "task-text";
    span.innerText = task.title;
    listItem.appendChild(span);

    // Delete Button
    let deleteButton = document.createElement("button");
    deleteButton.className = "delete-btn";
    deleteButton.innerHTML = `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <line x1="18" y1="6" x2="6" y2="18"></line>
        <line x1="6" y1="6" x2="18" y2="18"></line>
      </svg>
    `;
    deleteButton.addEventListener("click", function () {
      listItem.style.opacity = "0";
      listItem.style.transform = "translateX(20px)";
      setTimeout(() => {
        tasks.splice(index, 1);
        saveTasks();
        renderTasks();
      }, 200);
    });
    listItem.appendChild(deleteButton);

    taskList.appendChild(listItem);
  });
}

function saveTasks() {
  chrome.storage.sync.set({ tasks: tasks });
}

function loadTasks() {
  chrome.storage.sync.get(["tasks"], function (result) {
    if (result.tasks) {
      tasks = result.tasks;
      renderTasks();
    }
  });
}

document.addEventListener("DOMContentLoaded", function () {
  loadTasks();

  let form = document.getElementById("task-form");
  let clearBtn = document.getElementById("clear-completed");

  if (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();

      let input = document.getElementById("task-input");
      let title = input.value.trim();

      if (title) {
        tasks.push({ title: title, completed: false });
        saveTasks();
        renderTasks();
        input.value = "";
        input.focus();
      }
    });
  }

  if (clearBtn) {
    clearBtn.addEventListener("click", function () {
      tasks = tasks.filter(t => !t.completed);
      saveTasks();
      renderTasks();
    });
  }
});
