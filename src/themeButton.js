export function themeSelect() {
  const bodyContainer = document.body;
  const headerContainer = document.querySelector(".header-container");

  const themeButton = document.createElement("select");
  themeButton.name = "theme-select";
  themeButton.classList.add("theme-button");

  const lightTheme = document.createElement('option');
  lightTheme.value = "Light";
  lightTheme.textContent = "Light";

  const darkTheme = document.createElement("option");
  darkTheme.value = "Dark";
  darkTheme.textContent = "Dark";

  themeButton.append(lightTheme, darkTheme);
  headerContainer.appendChild(themeButton); 

  themeButton.addEventListener("change", () => {
    const theme = themeButton.value;
    bodyContainer.classList.remove("body-light", "body-dark");
    bodyContainer.classList.add(`body-${theme.toLowerCase()}`);
    localStorage.setItem("theme", theme);
  });
}

export function themeStorage() {
  const bodyContainer = document.body;
  const themeButton = document.querySelector(".theme-button");
  const savedTheme = localStorage.getItem("theme") || "Light";

  themeButton.value = savedTheme;

  // Remove both classes first, then add the saved theme
  bodyContainer.classList.remove("body-light", "body-dark");
  bodyContainer.classList.add(`body-${savedTheme.toLowerCase()}`);
}
