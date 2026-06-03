import { projectsArray } from "./project";
import { formatDate } from "./barrel";

let currentEditSubTask = null;

// Create edit + delete buttons for a sub-task
function createSubTaskButtons(subTaskId) {
  const editBtn = document.createElement("button");
  editBtn.classList.add("edit-btn");
  editBtn.innerHTML = `<i class="fa-solid fa-pen"></i>`;

  editBtn.addEventListener("click", () => {
    const subDiv = editBtn.closest(".sub-div");
    if (!subDiv) return;

    const parentContainer = subDiv.closest(".sub-container");
    if (!parentContainer) return;

    const parentProjectId = Number(parentContainer.dataset.projectId);
    const parentProject = projectsArray.find(p => p.id === parentProjectId);
    if (!parentProject) return;

    const subTaskId = Number(subDiv.id);
    const subTaskObject = parentProject.subTasks.find(s => s.id === subTaskId);
    if (!subTaskObject) return;

    currentEditSubTask = subTaskObject;
    openSubTaskDialog(parentProjectId, subTaskObject);
  });

  const deleteBtn = document.createElement("button");
  deleteBtn.classList.add("delete-btn");
  deleteBtn.innerHTML = `<i class="fa-solid fa-trash"></i>`;

  deleteBtn.addEventListener("click", () => {
    const confirmDelete = confirm("This will delete the sub-task. Continue?");
    if (!confirmDelete) return;

    const subDiv = document.getElementById(subTaskId);
    if (!subDiv) return;

    // ✅ GET DATA FIRST
    const parentContainer = subDiv.closest(".sub-container");
    if (!parentContainer) return;

    const parentProjectId = Number(parentContainer.dataset.projectId);
    const parentProject = projectsArray.find(p => p.id === parentProjectId);
    if (!parentProject) return;

    // ✅ UPDATE DATA
    parentProject.subTasks = parentProject.subTasks.filter(
      st => st.id !== Number(subTaskId)
    );

    // ✅ REMOVE DOM LAST
    subDiv.remove();

    localStorage.setItem("projects", JSON.stringify(projectsArray));
  });

  const buttonContainer = document.createElement("div");
  buttonContainer.classList.add("sub-button-container");
  buttonContainer.append(editBtn, deleteBtn);

  // ✅ IMPORTANT: append LAST (fixes hover issues)
  return buttonContainer;
}

// Open dialog for creating or editing a sub-task
export function openSubTaskDialog(projectID, subTaskObject = null) {
  const mainContainer = document.querySelector(".main-container");

  const subTaskDialog = document.createElement("dialog");
  subTaskDialog.id = "sub-dialog";

  const subTaskForm = document.createElement("form");
  subTaskForm.id = "sub-form";

  // --- Create inputs with labels ---
  const subTitleLabel = document.createElement("label");
  subTitleLabel.textContent = "Title:";
  subTitleLabel.htmlFor = "sub-title-input";
  subTitleLabel.classList.add("sub-title-label");

  const subTitleInput = document.createElement("input");
  subTitleInput.id = "sub-title-input";
  subTitleInput.placeholder = "Add a sub-task";

  const subDescLabel = document.createElement("label");
  subDescLabel.textContent = "Description:";
  subDescLabel.htmlFor = "sub-desc";
  subDescLabel.classList.add("sub-desc-label");

  const subDescInput = document.createElement("input");
  subDescInput.id = "sub-desc";

  const subDateLabel = document.createElement("label");
  subDateLabel.textContent = "Date:";
  subDateLabel.htmlFor = "sub-date";
  subDateLabel.classList.add("sub-date-label");

  const subDateInput = document.createElement("input");
  subDateInput.type = "date";
  subDateInput.id = "sub-date";

  const subTimeLabel = document.createElement("label");
  subTimeLabel.textContent = "Time:";
  subTimeLabel.htmlFor = "sub-time";
  subTimeLabel.classList.add("sub-time-label");

  const subTimeInput = document.createElement("input");
  subTimeInput.type = "time";
  subTimeInput.id = "sub-time";

  const priorityDiv = document.createElement("div");
  priorityDiv.classList.add("priority-div");

  const priorityLabel = document.createElement("label");
  priorityLabel.textContent = "Priority:";
  priorityLabel.htmlFor = "priority-select";
  priorityLabel.classList.add("priority-label");

  const prioritySelect = document.createElement("select");
  prioritySelect.id = "priority-select";
  ["P0", "P1", "P2", "P3"].forEach(opt => {
    const option = document.createElement("option");
    option.value = opt;
    option.textContent = opt;
    prioritySelect.appendChild(option);
  });

  priorityDiv.append(priorityLabel, prioritySelect);

  const submitButton = document.createElement("button");
  submitButton.type = "submit";
  submitButton.textContent = "Submit";
  submitButton.classList.add("sub-submit");

  const cancelSubmit = document.createElement("button");
  cancelSubmit.type = "button";
  cancelSubmit.textContent = "Cancel";
  cancelSubmit.classList.add("cancel-submit");
  
  cancelSubmit.addEventListener("click", () => {
    subTaskDialog.close();
  })

  // --- Fill form if editing ---
  if (subTaskObject) {
    subTitleInput.value = subTaskObject.title;
    subDescInput.value = subTaskObject.description;
    subDateInput.value = subTaskObject.date;
    subTimeInput.value = subTaskObject.time;
    prioritySelect.value = subTaskObject.priority;
  }

  // --- Submit handler ---
  subTaskForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const projectDiv = document.getElementById(
      typeof projectID === "string" ? projectID : `project-${projectID}`
    );
    const projectIdNumber = Number(projectDiv.id.replace("project-", ""));
    const project = projectsArray.find(p => p.id === projectIdNumber);
    projectDiv.dataset.projectId = projectIdNumber;

    if (currentEditSubTask) {
      // update data
      currentEditSubTask.title = subTitleInput.value;
      currentEditSubTask.description = subDescInput.value;
      currentEditSubTask.date = subDateInput.value;
      currentEditSubTask.time = subTimeInput.value;
      currentEditSubTask.priority = prioritySelect.value;

      // 🔥 update DOM directly
      const subDiv = document.getElementById(String(currentEditSubTask.id));

    if (subDiv) {
      subDiv.querySelector(".sub-title").textContent = subTitleInput.value;
      subDiv.querySelector(".sub-description").textContent = subDescInput.value;
      subDiv.querySelector(".sub-date").textContent = formatDate(
        subDateInput.value,
        subTimeInput.value
    );

    const checkmark = subDiv.querySelector(".checkmark");
    checkmark.classList.remove("P0","P1","P2","P3");
    checkmark.classList.add(prioritySelect.value);
  }

  currentEditSubTask = null;
} else {
      // Create new
      const subTask = {
        id: Date.now(),
        title: subTitleInput.value,
        description: subDescInput.value,
        date: subDateInput.value,
        time: subTimeInput.value,
        priority: prioritySelect.value
      };
      project.subTasks.push(subTask);
    }

    renderSubTasks(projectID, project.subTasks, projectIdNumber);
    localStorage.setItem("projects", JSON.stringify(projectsArray));
    subTaskDialog.close();
    subTaskDialog.remove();
  });
  subTaskForm.append(
    subTitleLabel, subTitleInput,
    subDescLabel, subDescInput,
    subDateLabel, subDateInput,
    subTimeLabel, subTimeInput,
    priorityDiv,
    submitButton, cancelSubmit
  );

  subTaskDialog.appendChild(subTaskForm);
  mainContainer.appendChild(subTaskDialog);
  subTaskDialog.showModal();
}

// Render all sub-tasks for a project
export function renderSubTasks(projectID, subTasks, parentProjectId) {
  subTasks = subTasks || [];

  const projectContainer = document.getElementById(projectID);
  if (!projectContainer) return;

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
  // ---------- Create main sub-task container ----------
  const subDiv = document.createElement("div");
  subDiv.classList.add("sub-div");
  subDiv.id = String(sub.id);

  // ---------- Top header of sub-task ----------
  const subTop = document.createElement("div");
  subTop.classList.add("sub-top");

  // Center part: checkbox + title
  const subTopCenter = document.createElement("div");
  subTopCenter.classList.add("sub-head-center");

  const subCompleteLabel = document.createElement("label");
  subCompleteLabel.classList.add("circle-checkbox");

  const subCompletionBtn = document.createElement("input");
  subCompletionBtn.type = "checkbox";
  subCompletionBtn.checked = false;

  const checkmarkSpan = document.createElement("span");
  checkmarkSpan.classList.add("checkmark");

  // Apply priority class if exists
  if (sub.priority) {
    checkmarkSpan.classList.remove("P0", "P1", "P2", "P3");
    checkmarkSpan.classList.add(sub.priority);
  }

  subCompleteLabel.append(subCompletionBtn, checkmarkSpan);

  // Sub-task title
  const subTitleText = document.createElement("h3");
  subTitleText.textContent = sub.title;
  subTitleText.classList.add("sub-title");

  subTopCenter.append(subCompleteLabel, subTitleText);

  // ---------- Right-side buttons ----------
  const buttonContainer = createSubTaskButtons(subDiv.id); // returns container div
  subTop.append(subTopCenter, buttonContainer);

  // ---------- Checkbox behavior ----------
  subCompletionBtn.addEventListener("change", () => {
    if (!subCompletionBtn.checked) return;

    const currentSubDiv = subCompletionBtn.closest(".sub-div");
    const subTaskId = parseInt(subDiv.id, 10);
    currentSubDiv.remove();

    const projectId = parentProjectId;
    const project = projectsArray.find(p => p.id === projectId);
    project.subTasks = project.subTasks.filter(st => st.id !== subTaskId);
    localStorage.setItem("projects", JSON.stringify(projectsArray));
  });

  // ---------- Description and date ----------
  const subDescText = document.createElement("p");
  subDescText.textContent = sub.description;
  subDescText.classList.add("sub-description");

  const subDateDisplay = document.createElement("p");
  subDateDisplay.classList.add("sub-date");
  subDateDisplay.textContent = formatDate(sub.date, sub.time);

  // ---------- Append everything ----------
  subDiv.append(subTop, subDescText, subDateDisplay);
  subContainer.append(subDiv);

  // ---------- Keep the "Add Sub-Task" button at the bottom ----------
  const addSubTaskButton = projectContainer.querySelector(".add-sub-task");
  if (addSubTaskButton) {
    addSubTaskButton.remove();
    subContainer.appendChild(addSubTaskButton);
  }
})};