const themeBtn = document.querySelector("#themeBtn");

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  const label = theme === "dark" ? "라이트 모드 전환" : "다크 모드 전환";
  themeBtn.setAttribute("aria-label", label);
}

try {
  applyTheme(localStorage.getItem(THEME_KEY) || "light");
} catch (error) {
  console.warn("화면 설정을 읽지 못했습니다.", error);
}

themeBtn.addEventListener("click", () => {
  const isDark = document.documentElement.dataset.theme === "dark";
  const theme = isDark ? "light" : "dark";
  applyTheme(theme);

  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch (error) {
    console.warn("화면 설정을 저장하지 못했습니다.", error);
  }
});
