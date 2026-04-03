import "./styles.css";
import { themeButton, themeStorage, themeSelect, openSubTaskDialog } from "./barrel.js";

class Project {
  constructor (title, description, date, time, author, id){
    this.title = title;
    this.description = description;
    this.date = date;
    this.time = time;
    this.author = author;
    this.id = id || Date.now();
  }
}

let projectsArray = [];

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

  const dateInput = document.createElement("input");
  dateInput.type = "date";
  dateInput.id = "date-input";

  const timeLabel = document.createElement("label");
  timeLabel.htmlFor = "time-input";
  timeLabel.textContent = "Time: ";

  const timeInput = document.createElement("input");  
  timeInput.type = "time";
  timeInput.id = "time-input";

  const authorLabel = document.createElement("label");
  authorLabel.htmlFor = "author-input";
  authorLabel.textContent = "Author: ";

  const authorInput = document.createElement("input");
  authorInput.id = "author-input";
  authorInput.placeholder = "Author Name Here";

  const submitForm = document.createElement("button");
  submitForm.type = "submit";
  submitForm.textContent = "Submit";
  submitForm.classList.add("submit-btn");

  taskForm.append(titleLabel, titleInput, descriptionLabel, descriptionInput, authorLabel, authorInput, submitForm);
  taskDialog.append(taskForm);

  formButton.addEventListener("click", () => {
    taskDialog.showModal();
  })

  taskForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const titleInputValue = titleInput.value;
    const descriptionInputValue = descriptionInput.value;
    const authorInputValue = authorInput.value;

    renderFormSubmit(titleInputValue, descriptionInputValue, authorInputValue);

    titleInput.value = "";
    descriptionInput.value = "";
    authorInput.value = "";

    taskDialog.close();
  })

  mainContainer.append(taskDialog);
  headerContainer.append(formButton, clearProjects);
  const themeButton = themeSelect();
}

taskButton();

function renderFormSubmit(titleInput, descriptionInput, authorInput, id = null, isFromSaved = false) {
  const mainContainer = document.querySelector(".main-container");

  const newProject = new Project(titleInput, descriptionInput, authorInput, id);
  if(!isFromSaved) {
    projectsArray.push(newProject);
    localStorage.setItem("projects", JSON.stringify(projectsArray));
  }

  console.log(projectsArray.map(project => project.title));

  const projectDiv = document.createElement("div");
  projectDiv.id = newProject.id;
  projectDiv.classList.add("submit-div");

  const taskHeader = document.createElement("div");
  taskHeader.classList.add("task-header");

  const taskTitle = document.createElement("h1");
  taskTitle.classList.add("task-title");
  taskTitle.textContent = newProject.title

  const taskDescription = document.createElement("h2");
  taskDescription.classList.add("task-description");
  taskDescription.textContent = newProject.description

  const authorText = document.createElement("p");
  authorText.classList.add("author-text");
  authorText.textContent = newProject.author;

  const editBtn = document.createElement("button");
  editBtn.classList.add("edit-btn");
  editBtn.innerHTML = `<i class="fa-solid fa-pen"></i>`;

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

  const addSubTaskButton = document.createElement("button");
  addSubTaskButton.textContent = "Add Sub Task";
  addSubTaskButton.classList = "add-sub-task";

  addSubTaskButton.addEventListener("click", (e) => {
    const projectDiv = e.target.closest(".submit-div");
    const projectID = projectDiv.id;
    console.log("Task ID is: ", projectID);
    openSubTaskDialog(projectID);
  })

  taskHeader.append(taskTitle, editBtn, deleteBtn)
  projectDiv.append(taskHeader, taskDescription, authorText, addSubTaskButton);
  mainContainer.appendChild(projectDiv);
}

function renderSavedProjects(projects) {
  const mainContainer = document.querySelector(".main-container");

  // Remove only project divs
  const projectDivs = mainContainer.querySelectorAll(".submit-div");
  projectDivs.forEach(div => div.remove());

  projects.forEach(project => {
    renderFormSubmit(project.title, project.description, project.author, project.id, true);
  });
}



function deleteProject(projectId, divToRemove){
  let savedProjects = JSON.parse(localStorage.getItem("projects")) || [];
  savedProjects = savedProjects.filter(project => project.id !== Number(projectId));
  localStorage.setItem("projects", JSON.stringify(savedProjects));

  const index = projectsArray.findIndex(project => project.id === Number(projectId));
  if(index !== -1){
    projectsArray.splice(index, 1);
  }

  divToRemove.remove();
}