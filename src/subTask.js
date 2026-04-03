import { projectsArray } from "./project";
import { formatDate } from "./barrel";

let currentEditSubTask = null;

function createSubTaskButtons(subTop, subTaskId) {
  const editBtn = document.createElement("button");
  editBtn.classList.add("edit-btn");
  editBtn.innerHTML = `<i class="fa-solid fa-pen"></i>`;
  editBtn.addEventListener("click", () => {
  // 1️⃣ Get the specific sub-task div
  const subDiv = editBtn.closest(".sub-div"); 
  console.log(subDiv)
  if (!subDiv) return;

  // 2️⃣ Get the parent project container
  const parentContainer = subDiv.closest(".sub-container");
  console.log(parentContainer); 
  if (!parentContainer) return;

  // Make sure the parent project has a data attribute with its ID
  const parentProjectId = Number(parentContainer.dataset.projectId); 
  console.log("parentContainer.dataset.projectId:", parentContainer.dataset.projectId);

  const parentProject = projectsArray.find(p => p.id === parentProjectId);
  if (!parentProject) return;

  // 3️⃣ Get the sub-task object from the parent project's subTasks array
  const subTaskId = Number(subDiv.id.replace("sub-", ""));
  const subTaskObject = parentProject.subTasks.find(s => s.id === subTaskId);
  if (!subTaskObject) return;

  // 4️⃣ Flag for submission logic (so you know which object to update)
  currentEditSubTask = subTaskObject;
  openSubTaskDialog(parentProjectId, subTaskObject);

  // 5️⃣ Fill the sub-task form inputs
  subTitleInput.value = subTaskObject.title;
  subDescInput.value = subTaskObject.description;

  // 6️⃣ Open the sub-task dialog/modal
  document.querySelector(".sub-dialog").showModal();
  console.log("button clicked");
});

  const deleteBtn = document.createElement("button");
  deleteBtn.classList.add("delete-btn");
  deleteBtn.innerHTML = `<i class="fa-solid fa-trash"></i>`;
  deleteBtn.addEventListener("click", () => {
    const confirmDelete = confirm("This will delete the sub-task. Continue?");
    if (!confirmDelete) return;

    // Remove from DOM
    const subTaskDiv = document.getElementById(subTaskId);
    subTaskDiv.remove();

    // Remove from array or localStorage if needed
    console.log("Deleted sub-task:", subTaskId);
  });

  const buttonContainer = document.createElement("div");
  buttonContainer.classList.add("sub-button-container");
  buttonContainer.append(editBtn, deleteBtn);

  subTop.appendChild(buttonContainer);
}

export function openSubTaskDialog(projectID, subTaskObject = null) {
  const mainContainer = document.querySelector(".main-container");

  const subTaskDialog = document.createElement("dialog");
  subTaskDialog.id = "sub-dialog"

  const subTaskForm = document.createElement("form");
  subTaskForm.id = "sub-form";

  const subTitleLabel = document.createElement("label");
  subTitleLabel.textContent = "Title: ";
  subTitleLabel.htmlFor = "sub-input";
  subTitleLabel.classList.add("sub-heading");

  const subTitleInput = document.createElement("input");
  subTitleInput.id = "sub-input"
  subTitleInput.placeholder = "Add a sub task";

  const subDescriptionLabel = document.createElement("label");
  subDescriptionLabel.textContent = "Description: "
  subDescriptionLabel.htmlFor = "sub-desc";
  subDescriptionLabel.classList.add("sub-desc-label");

  const subDescInput = document.createElement("input");
  subDescInput.id = "sub-desc";

  const subDateLabel = document.createElement("label");
  subDateLabel.htmlFor = "sub-date";
  subDateLabel.classList.add("sub-date-label");
  subDateLabel.textContent = "Date: "

  const subDateInput = document.createElement("input");
  subDateInput.type = "date";
  subDateInput.id = "sub-date";

  const subTimeLabel = document.createElement("label");
  subTimeLabel.htmlFor = "sub-time";
  subTimeLabel.classList.add("sub-time-label");
  subTimeLabel.textContent = "Time: ";

  const subTimeInput = document.createElement("input");
  subTimeInput.type = "time";
  subTimeInput.id = "sub-time";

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

  const submitButton = document.createElement("button");
    submitButton.type = "submit";
    submitButton.textContent = "Submit";

    subTaskForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const projectDiv = document.getElementById(projectID);
    const projectIdNumber = Number(projectDiv.id.replace("project-", ""));
    const project = projectsArray.find(p => p.id === projectIdNumber);
    projectDiv.dataset.projectId = projectIdNumber// store numeric ID

    if (currentEditSubTask) {
    // Update the existing sub-task
    currentEditSubTask.title = subTitleInput.value;
    currentEditSubTask.description = subDescInput.value;
    currentEditSubTask.date = subDateInput.value;
    currentEditSubTask.time = subTimeInput.value;
    currentEditSubTask.priority = prioritySelect.value;

    console.log("Edited sub-task:", currentEditSubTask);

    currentEditSubTask = null; // reset after editing
  } else {
    // Create new sub-task
    const subTask = {
      id: Date.now(),
      title: subTitleInput.value,
      description: subDescInput.value,
      date: subDateInput.value,
      time: subTimeInput.value,
      priority: prioritySelect.value
    };
    project.subTasks.push(subTask);
    console.log("Created new sub-task:", subTask);
  }

  renderSubTasks(projectID, project.subTasks, projectIdNumber);
  console.log(project.subTasks);

  localStorage.setItem("projects", JSON.stringify(projectsArray));

  subTaskDialog.close();
  subTaskDialog.remove();
});

  subTaskForm.append(subTitleLabel, subTitleInput, subDescriptionLabel, subDescInput, subDateLabel, subDateInput, subTimeLabel, subTimeInput, priorityDiv, submitButton);
  subTaskDialog.appendChild(subTaskForm);
  mainContainer.appendChild(subTaskDialog);

  subTaskDialog.showModal();
}

export function renderSubTasks(projectID, subTasks, parentProjectId) {
  subTasks = subTasks || [];

  const projectContainer = document.getElementById(projectID);
  if (!projectContainer) {
    console.warn("No project container found for ID:", projectID);
    return;
  }

  let subContainer = projectContainer.querySelector(".sub-container");
  if (!subContainer) {
    subContainer = document.createElement("div");
    subContainer.classList.add("sub-container");
    const addButton = projectContainer.querySelector(".add-sub-task");
    projectContainer.insertBefore(subContainer, addButton);
  }

  subContainer.dataset.projectId = parentProjectId;
  subContainer.innerHTML = "";

  subTasks.forEach(sub => {
    const subDiv = document.createElement("div");
    subDiv.classList.add("sub-div");
    subDiv.id = String(sub.id);
    console.log("Rendering sub:", sub);
    console.log("Rendering subDiv with id:", subDiv.id);

    const subTop = document.createElement("div");
    subTop.classList.add("sub-top");

    const subCompleteLabel = document.createElement("label");
    subCompleteLabel.classList.add("circle-checkbox");

    const subCompletionBtn = document.createElement("input");
    subCompletionBtn.type = "checkbox";
    subCompletionBtn.checked = false;
    subCompletionBtn.classList.add("complete-button");

    const checkmarkSpan = document.createElement("span");
    checkmarkSpan.classList.add("checkmark");

    subCompleteLabel.append(subCompletionBtn, checkmarkSpan);

    if(sub.priority) {
      subCompletionBtn.classList.add(sub.priority);
    }

    subCompletionBtn.addEventListener("change", () => {
      if (!subCompletionBtn.checked) return;

      const projectDiv = subCompletionBtn.closest(".submit-div");
      const projectId = Number(projectDiv.id.replace("project-", ""));

      const currentSubDiv = subCompletionBtn.closest(".sub-div");
      const subTaskId = parseInt(subDiv.id, 10);
      console.log(subTaskId);

      currentSubDiv.remove();

      const project = projectsArray.find(p => p.id === projectId);
      project.subTasks = project.subTasks.filter(st => st.id !== subTaskId);

      localStorage.setItem("projects", JSON.stringify(projectsArray));
    });

    const subTitleText = document.createElement("h3");
    subTitleText.textContent = sub.title;
    subTitleText.classList.add("sub-title");

    createSubTaskButtons(subTop, `sub-${subDiv.id}`);

    subTop.append(subCompleteLabel, subTitleText);

    const subDescText = document.createElement("p");
    subDescText.textContent = sub.description;
    subDescText.classList.add("sub-description");

    const subDateDisplay = document.createElement("p");
    subDateDisplay.classList.add("sub-date");
    subDateDisplay.textContent = formatDate(sub.date, sub.time);

    subDiv.append(subTop, subDescText, subDateDisplay);
    subContainer.append(subDiv);

    const addSubTaskButton = projectContainer.querySelector(".add-sub-task");
    if (addSubTaskButton) {
      addSubTaskButton.remove();
      subContainer.appendChild(addSubTaskButton);
    }
  });
}