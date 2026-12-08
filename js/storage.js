// 다른 탭의 변경을 덮어쓰지 않도록 마지막으로 읽은 원문 보관
let lastSavedTasks;

function loadTasks() {
  const saved = localStorage.getItem(TASKS_KEY);
  const tasks = saved === null ? [] : JSON.parse(saved);

  if (!Array.isArray(tasks)) {
    throw new Error("할 일 목록이 배열이 아닙니다.");
  }

  for (const task of tasks) {
    if (!task || typeof task.title !== "string") {
      throw new Error("할 일 제목을 확인해 주세요.");
    }

    // 저장된 원본은 그대로 두고 예전 카드에 빠진 값만채우기
    if (!task.id) task.id = createId();
    task.id = String(task.id);
    if (!task.category) task.category = DEFAULT_CATEGORY;
    if (!task.priority) task.priority = DEFAULT_PRIORITY;
    if (!task.status) task.status = DEFAULT_STATUS;
    if (!task.date) task.date = "";
    if (!task.checklist) task.checklist = [];

    if (!Array.isArray(task.checklist) || typeof task.date !== "string") {
      throw new Error("체크리스트나 날짜 형식을 확인해 주세요.");
    }
    for (const item of task.checklist) {
      if (!item || typeof item.text !== "string") {
        throw new Error("체크리스트 내용을 확인해 주세요.");
      }
    }
  }

  lastSavedTasks = saved;
  return tasks;
}

function saveTasks(tasks) {
  if (localStorage.getItem(TASKS_KEY) !== lastSavedTasks) {
    throw new Error("저장된 목록이 변경되었습니다.");
  }

  const saved = JSON.stringify(tasks);
  localStorage.setItem(TASKS_KEY, saved);
  lastSavedTasks = saved;
}

// 환율 코드에서 저장한 국가를 공통으로 불러오기
function loadTravelCountry() {
  try {
    const country = localStorage.getItem(TRAVEL_COUNTRY_KEY);

    return Object.keys(WEATHER_COUNTRIES).includes(country)
      ? country
      : DEFAULT_COUNTRY;
  } catch (error) {
    console.warn("여행 국가를 읽지 못했습니다.", error);
    return DEFAULT_COUNTRY;
  }
}
