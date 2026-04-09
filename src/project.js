import "./styles.css";
import { themeButton, themeStorage, themeSelect, openSubTaskDialog, renderSubTasks } from "./barrel.js";
import {format} from "date-fns";

class Project {
  constructor (title, description, date, time, priority, id){
    this.title = title;
    this.description = description;
    this.date = date;
    this.time = time;
    this.priority = priority;
    this.id = id || Date.now();
    this.subTasks = [];
  }
}

export let projectsArray = [];
let currentEditProject = null; // global or in the module scope

document.addEventListener("DOMContentLoaded", () => {
  const savedProjects = JSON.parse(localStorage.getItem("projects")) || [];
  projectsArray = savedProjects.filter(p => p); // removes nulls
  renderSavedProjects(projectsArray);
  themeStorage();
})

function taskButton() {
  const mainContainer = document.querySelector(".main-container");
  const headerContainer = document.querySelector(".header-container");

  const formButton = document.createElement("button");
  formButton.textContent = "Create Task";
  formButton.classList.add("task-button");

  const clearProjects = document.createElement("button");
  clearProjects.classList.add("clear-projects");
  clearProjects.textContent = "Clear Projects";

  clearProjects.addEventListener("click", () => {
    const confirmClear = confirm("Continuing will delete ALL to-do's. This cannot be undone! Continue?");
    if(!confirmClear) return;

    localStorage.removeItem("projects");
    projectsArray = [];

    const mainContainer = document.querySelector(".main-container");
    mainContainer.querySelectorAll(".submit-div").forEach(div => div.remove());

    console.log("All projects have been deleted");
  })

  const taskDialog = document.createElement("dialog");
  taskDialog.classList.add("task-dialog");

  const taskForm = document.createElement("form");
  taskForm.classList.add("task-form");

  const titleLabel = document.createElement("label");
  titleLabel.htmlFor = "title-input";
  titleLabel.textContent = "Title: ";
  titleLabel.classList.add("title-label")

  const titleInput = document.createElement("input");
  titleInput.type = "text";
  titleInput.maxLength = 100;
  titleInput.id = "title-input";
  titleInput.placeHolder = "Task Title";

  const descriptionLabel = document.createElement("label");
  descriptionLabel.htmlFor = "description-input"
  descriptionLabel.textContent = "Description: ";
  descriptionLabel.classList.add("description-label");

  const descriptionInput = document.createElement("textarea");
  descriptionInput.id = "description-input";
  descriptionInput.placeholder = "Description";

  const dateLabel = document.createElement("label");
  dateLabel.htmlFor = "date-input";
  dateLabel.textContent = "Date: "
  dateLabel.classList.add("date-label");

  const dateInput = document.createElement("input");
  dateInput.type = "date";
  dateInput.id = "date-input";

  const timeLabel = document.createElement("label");
  timeLabel.htmlFor = "time-input";
  timeLabel.textContent = "Time: ";
  timeLabel.classList.add("time-label");

  const timeInput = document.createElement("input");  
  timeInput.type = "time";
  timeInput.id = "time-input";

  const priorityLabel = document.createElement("label");
  priorityLabel.htmlFor = "priority-select";
  priorityLabel.classList.add("priority-label");
  priorityLabel.textContent = "Priority: "

  const priorityDiv = document.createElement("div");
  priorityDiv.classList.add("priority-div");

  const prioritySelect = document.createElement("select");
  prioritySelect.id = "priority-select";

  const priorityOptions = ["P0", "P1", "P2", "P3"];
  priorityOptions.forEach(opt => {
    const option = document.createElement("option");
    option.value = opt;
    option.textContent = opt;
    prioritySelect.appendChild(option);
  });

  priorityDiv.append(priorityLabel, prioritySelect);

  const submitForm = document.createElement("button");
  submitForm.type = "submit";
  submitForm.textContent = "Submit";
  submitForm.classList.add("submit-btn");

  const cancelSubmit = document.createElement("button");
  cancelSubmit.type = "button";
  cancelSubmit.textContent = "Cancel";
  cancelSubmit.classList.add("cancel-submit");
  
  cancelSubmit.addEventListener("click", () => {
    taskDialog.close();
  })

  taskForm.append(titleLabel, titleInput, descriptionLabel, descriptionInput, dateLabel, dateInput, timeLabel, timeInput, priorityDiv, submitForm, cancelSubmit);
  taskDialog.append(taskForm);

  formButton.addEventListener("click", () => {
    taskDialog.showModal();
  })

  taskForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const title = document.getElementById("title-input").value;
  const description = document.getElementById("description-input").value;
  const date = document.getElementById("date-input").value;
  const time = document.getElementById("time-input").value;

  let selectedPriority = document.getElementById("priority-select");
  selectedPriority = prioritySelect.value;
  console.log(selectedPriority);

  if (currentEditProject) {
    // update existing project
    currentEditProject.title = title;
    currentEditProject.description = description;
    currentEditProject.date = date;
    currentEditProject.time = time;
    currentEditProject.priority = selectedPriority;

    const projectDiv = document.getElementById(`project-${currentEditProject.id}`);
    const checkmarkSpan = projectDiv.querySelector(".checkmark");

    // REMOVE old priority classes and ADD new one
    checkmarkSpan.classList.remove("P0","P1","P2","P3");
    checkmarkSpan.classList.add(selectedPriority);

    projectDiv.querySelector(".task-title").textContent = title;
    projectDiv.querySelector(".task-description").textContent = description;
    projectDiv.querySelector(".date-display").textContent = formatDate(date, time);

    currentEditProject = null;
  } else {
      // create new project
      renderFormSubmit(title, description, date, time, null, false, selectedPriority);

      const projectDiv = document.getElementById(`project-${projectsArray[projectsArray.length-1].id}`);
      const checkmarkSpan = projectDiv.querySelector(".checkmark");

      prioritySelect.addEventListener("change", () => {
        checkmarkSpan.classList.remove("P0","P1","P2","P3");
        checkmarkSpan.classList.add(prioritySelect.value);
      });
    }

  localStorage.setItem("projects", JSON.stringify(projectsArray));
  taskForm.reset();
  document.querySelector(".task-dialog").close();
});

  mainContainer.append(taskDialog);
  headerContainer.append(formButton, clearProjects);
  const themeButton = themeSelect();
}

taskButton();

function renderFormSubmit(titleInput, descriptionInput, dateInput, timeInput, id = null, isFromSaved = false, priority = "P0") {
  const mainContainer = document.querySelector(".main-container");

  const newProject = new Project(titleInput, descriptionInput, dateInput, timeInput, priority, id);
  if(!isFromSaved) {
    projectsArray.push(newProject);
    localStorage.setItem("projects", JSON.stringify(projectsArray));
  }

  console.log(projectsArray.map(project => project.title));

  const projectDiv = document.createElement("div");
  projectDiv.id = `project-${newProject.id}`;
  console.log(newProject);
  projectDiv.classList.add("submit-div");

  const completeLabel = document.createElement("label");
  completeLabel.classList.add("circle-checkbox")

  const completionBtn = document.createElement("input");
  completionBtn.type = "checkbox";
  completionBtn.checked = false;
  completionBtn.classList.add("complete-button");

  completionBtn.addEventListener("change", () => {
  if (!completionBtn.checked) return;

  const projectDiv = completionBtn.closest(".submit-div");
  const projectIdString = projectDiv.id; // "project-12345"
  const projectId = Number(projectIdString.replace("project-", ""));

  // Remove from DOM
  projectDiv.remove();

  // Remove from array
  projectsArray = projectsArray.filter(p => p.id !== projectId);

  // Update storage
  localStorage.setItem("projects", JSON.stringify(projectsArray));
});

  const checkmarkSpan = document.createElement("span");
  checkmarkSpan.classList.add("checkmark");

  completeLabel.append(completionBtn, checkmarkSpan);

  if(priority) {
    checkmarkSpan.classList.add(newProject.priority);
  }

  const taskHeader = document.createElement("div");
  taskHeader.classList.add("task-header");

  const taskTitle = document.createElement("h2");
  taskTitle.classList.add("task-title");
  taskTitle.textContent = newProject.title

  const taskDescription = document.createElement("p");
  taskDescription.classList.add("task-description");
  taskDescription.textContent = newProject.description;

  const dateDisplay = document.createElement("p");
  dateDisplay.classList.add("date-display");
  dateDisplay.textContent = formatDate(newProject.date, newProject.time) || "";

  const editBtn = document.createElement("button");
  editBtn.classList.add("edit-btn");
  editBtn.innerHTML = `<i class="fa-solid fa-pen"></i>`;

  // EDIT BUTTON LOGIC
  editBtn.addEventListener("click", () => {
    const projectDiv = editBtn.closest(".submit-div");
    const projectIDNumber = Number(projectDiv.id.replace("project-", ""));
    
    const project = projectsArray.find(p => p.id === projectIDNumber);
    if (!project) return;

    currentEditProject = project; // flag for submission logic
  
    // Fill the form inputs
    document.getElementById("title-input").value = project.title;
    document.getElementById("description-input").value = project.description;
    document.getElementById("date-input").value = project.date;
    document.getElementById("time-input").value = project.time;

    const taskDialog = document.querySelector(".task-dialog");
    taskDialog.showModal();
  });

  const deleteBtn = document.createElement("button");
  deleteBtn.classList.add("delete-btn");
  deleteBtn.innerHTML = '<i class="fa-solid fa-trash"></i>';

  deleteBtn.addEventListener("click", () => {
    const projectId = projectDiv.id;
    console.log(projectId);

    const confirmDelete = confirm("This will permanently delete the project. Continue?");
    if(confirmDelete){
      deleteProject(projectId, projectDiv);
    } else {
      console.log("Deletion canceled");
    }
  })

  const headerCenter = document.createElement("div");
  headerCenter.classList.add("header-center");

  const buttonContainer = document.createElement("div");
  buttonContainer.classList.add("button-container");

  const subContainer = document.createElement("div");
  subContainer.classList.add("sub-container");

  const addSubTaskButton = document.createElement("button");
  addSubTaskButton.textContent = "Add Sub Task";
  addSubTaskButton.classList = "add-sub-task";

  addSubTaskButton.addEventListener("click", (e) => {
  const projectDiv = e.currentTarget.closest(".submit-div");
  if (!projectDiv) return;

  const projectID = projectDiv.id;
  console.log("Opening sub-task dialog for project:", projectID);

  openSubTaskDialog(projectID);
});

  buttonContainer.append(editBtn, deleteBtn);
  headerCenter.append(completeLabel, taskTitle)
  taskHeader.append(headerCenter, buttonContainer);
  projectDiv.append(taskHeader, taskDescription, dateDisplay, subContainer, addSubTaskButton);
  mainContainer.appendChild(projectDiv);
}

export function formatDate(date, time) {
  if (!date) return "";

  const fullDate = new Date(date + (time ? "T" + time : ""));

  // Check if the date is valid
  if (isNaN(fullDate)) return "";

  if (time) {
    return format(fullDate, "MMMM d, yyyy: h:mm a");
  } else {
    return format(fullDate, "MMMM d, yyyy");
  }
}

function renderSavedProjects(projects) {
  const mainContainer = document.querySelector(".main-container");

  // Remove only project divs
  const projectDivs = mainContainer.querySelectorAll(".submit-div");
  projectDivs.forEach(div => div.remove());

  projects.forEach(project => {
    renderFormSubmit(project.title, project.description, project.date, project.time, project.id, true, project.priority);

    if(project.subTasks.length) {
    const projectDiv = document.getElementById(`project-${project.id}`);
    renderSubTasks(`project-${project.id}`, project.subTasks, project.id);
  }
  });
}

function deleteProject(projectId, divToRemove){
  const projectIdNumber = Number(projectId.replace("project-", ""));

  let savedProjects = JSON.parse(localStorage.getItem("projects")) || [];
  savedProjects = savedProjects.filter(project => project.id !== projectIdNumber);
  localStorage.setItem("projects", JSON.stringify(savedProjects));

  const index = projectsArray.findIndex(project => project.id === projectIdNumber);
  if(index !== -1){
    projectsArray.splice(index, 1);
  }

  divToRemove.remove();
}

let lastParent = null;
let lastSibling = null;

function openFocus(projectID) {
  const overlay = document.getElementById("focus-overlay");
  const content = document.getElementById("focus-content");
  const projectElement = document.getElementById(projectID);

  // Save original position
  lastParent = projectElement.parentElement;
  lastSibling = projectElement.nextElementSibling;

  // Move project into overlay
  content.innerHTML = "";
  content.appendChild(projectElement);

  overlay.classList.add("active");
}

function closeFocus() {
  const overlay = document.getElementById("focus-overlay");
  const content = document.getElementById("focus-content");

  if (!lastParent) return;

  const projectElement = content.firstElementChild;
  if (!projectElement) return;

  // Restore to original location
  if (lastSibling) {
    lastParent.insertBefore(projectElement, lastSibling);
  } else {
    lastParent.appendChild(projectElement);
  }

  overlay.classList.remove("active");

  // Reset temp storage
  lastParent = null;
  lastSibling = null;
}

// Open focus on click
document.addEventListener("click", (e) => {
  // Ignore clicks inside the overlay
  if (e.target.closest("#focus-overlay")) return;

  // Ignore button clicks
  if (e.target.closest("button")) return;

  const projectDiv = e.target.closest(".submit-div");
  if (!projectDiv) return;

  openFocus(projectDiv.id);
});

// Close focus when clicking overlay background
document.getElementById("focus-overlay").addEventListener("click", (e) => {
  if (e.target.id === "focus-overlay") {
    closeFocus();
  }
});

// Close focus on ESC key
document.addEventListener("keydown", (e) => {
  const overlay = document.getElementById("focus-overlay");

  // Only close if overlay is active
  if (e.key === "Escape" && overlay.classList.contains("active")) {
    closeFocus();
  }
});

// prioritySelect.addEventListener("change", () => {
//   // Remove previous priority classes
//   checkmarkSpan.classList.remove("P0", "P1", "P2", "P3");

//   // Add the newly selected class
//   checkmarkSpan.classList.add(prioritySelect.value);
// });

