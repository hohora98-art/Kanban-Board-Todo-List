const themeBtn = document.querySelector("#themeBtn");
themeBtn.addEventListener("click", () => {
  const currentTheme = document.documentElement.dataset.theme;
  console.log(currentTheme);
  if (currentTheme === "dark") {
    document.documentElement.removeAttribute("data-theme");
  } else {
    document.documentElement.dataset.theme = "dark";
  }
});
