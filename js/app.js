const todoList = document.getElementById("todoList");
const form = document.getElementById("todoForm");
const STORAGE_KEY = "activities";

// Bootstrap 5 modal instance
const modalEl = document.getElementById("todoModal");
const modal = new bootstrap.Modal(modalEl);

// Disable future dates for DOB + load data
document.addEventListener("DOMContentLoaded", () => {
  const dobInput = document.getElementById("dob");
  dobInput.max = new Date().toISOString().split("T")[0];
  loadActivities();
});

// Handle form submit
form.addEventListener("submit", function (e) {
  e.preventDefault();

  // Bootstrap validation
  if (!form.checkValidity()) {
    form.classList.add("was-validated");
    return;
  }

  const name = document.getElementById("fullName").value.trim();
  const nick = document.getElementById("nickName").value.trim();
  const date = document.getElementById("dob").value;

  // DOB validation
  const selectedDate = new Date(date);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  let age = today.getFullYear() - selectedDate.getFullYear();
  const monthDiff = today.getMonth() - selectedDate.getMonth();

  if (
    monthDiff < 0 ||
    (monthDiff === 0 && today.getDate() < selectedDate.getDate())
  ) {
    age--;
  }

  const activity = {
    id: Date.now(),
    name,
    nick,
    date,
    done: false,
  };

  const activities = getActivities();
  activities.push(activity);
  saveActivities(activities);

  renderActivity(activity);

  // Reset
  form.reset();
  form.classList.remove("was-validated");
  modal.hide();
});

// Render one activity
function renderActivity(activity) {
  const li = document.createElement("li");
  li.className = `list-group-item activity-item ${activity.done ? "done" : ""}`;
  li.dataset.id = activity.id;

  li.innerHTML = `
    <div>
      <div class="activity-title">${activity.name}</div>
      <div class="activity-sub">${activity.date} | ${activity.nick}</div>
    </div>
    <div class="actions dropdown">
      <i class="fa fa-check done-icon ${activity.done ? "" : "d-none"}"></i>
      <i class="fa fa-ellipsis-v dropdown-toggle" data-bs-toggle="dropdown"></i>
      <div class="dropdown-menu dropdown-menu-end">
        <a href="#" class="dropdown-item mark-done">Mark as Done</a>
        <a href="#" class="dropdown-item delete">Delete</a>
      </div>
    </div>
  `;

  todoList.appendChild(li);
}

// Load saved activities
function loadActivities() {
  const activities = getActivities();
  activities.forEach(renderActivity);
}

// Mark done & delete
document.addEventListener("click", function (e) {
  const li = e.target.closest("li");
  if (!li) return;

  let activities = getActivities();
  const id = Number(li.dataset.id);

  if (e.target.classList.contains("mark-done")) {
    activities = activities.map((item) =>
      item.id === id ? { ...item, done: true } : item,
    );
    saveActivities(activities);

    li.classList.add("done");
    li.querySelector(".done-icon").classList.remove("d-none");
  }

  if (e.target.classList.contains("delete")) {
    activities = activities.filter((item) => item.id !== id);
    saveActivities(activities);
    li.remove();
  }
});

// LocalStorage helpers
function getActivities() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
}

function saveActivities(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}
