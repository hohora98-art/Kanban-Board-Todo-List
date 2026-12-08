// 할일 한건의 구성 항목은 id, title, category, priority, date, status, checklist
// 체크리스트 항목 예시 { text: "여권 챙기기", checked: false }
function createId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

// 카드와 모달 공통 규칙 - 진행 중일 때는 기존 체크상태 유지
function setTaskStatus(task, status) {
  task.status = status;

  if (status === "pending" || status === "done") {
    for (const item of task.checklist) {
      item.checked = status === "done";
    }
  }
}

// 체크리스트 항목 변경
function setChecklistItem(task, index, checked) {
  task.checklist[index].checked = checked;
  updateStatusFromChecklist(task);
}

// 체크한 개수에 따라 진행상태 변경
function updateStatusFromChecklist(task) {
  if (task.checklist.length === 0) return;

  const count = task.checklist.filter((item) => item.checked).length;

  if (count === 0) {
    task.status = "pending";
  } else if (count === task.checklist.length) {
    task.status = "done";
  } else {
    task.status = "progress";
  }
}

// 새할일은 맨 뒤에 추가하고 수정한 할 일은 원래 위치 유지
function addOrUpdateTask(tasks, task) {
  const index = tasks.findIndex((item) => item.id === task.id);

  if (index === -1) {
    tasks.push(task);
  } else {
    tasks[index] = task;
  }
}
