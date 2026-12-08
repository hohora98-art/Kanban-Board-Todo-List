// render.js
// ==========================================
// 화면 출력 및 렌더링
// ==========================================

window.TriplyRender = (() => {
  const lists = {
    pending: document.querySelector("#pendingList"),
    progress: document.querySelector("#progressList"),
    done: document.querySelector("#completedList"),
  };

  const progressPercent = document.querySelector(".progress-percent");
  const barDone = document.querySelector(".bar-done");

  const circumference = 2 * Math.PI * 42;

  if (barDone) {
    barDone.style.strokeDasharray = circumference;
    barDone.style.strokeDashoffset = circumference;
  }

  // HTML 이스케이프
  function escapeHTML(value = "") {
    return String(value).replace(/[&<>"']/g, (char) => {
      const entities = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;",
      };

      return entities[char];
    });
  }

  // 날짜 변환
  function formatDate(dateString) {
    if (!dateString) return "";

    const date = new Date(`${dateString}T00:00:00`);

    if (Number.isNaN(date.getTime())) return "";

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}.${month}.${day}`;
  }

  // D-day 계산
  function getDday(dateString) {
    if (!dateString) return null;

    const match = dateString.match(/^(\d{4})-(\d{2})-(\d{2})$/);

    if (!match) return null;

    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);

    const target = new Date(year, month - 1, day);

    if (
      target.getFullYear() !== year ||
      target.getMonth() !== month - 1 ||
      target.getDate() !== day
    ) {
      return null;
    }

    const today = new Date();

    const todayDate = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate(),
    );

    const difference = Math.round(
      (target.getTime() - todayDate.getTime()) / 86400000,
    );

    if (difference < 0 || difference > 7) {
      return null;
    }

    return {
      number: difference,
      text: difference === 0 ? "D-Day" : `D-${difference}`,
      className: `dday_${difference}`,
    };
  }

  // select 옵션 생성
  function createOptions(names, selectedValue) {
    let html = "";

    for (const value of Object.keys(names)) {
      const selected = value === selectedValue ? "selected" : "";

      html += `<option value="${value}" ${selected}>${names[value]}</option>`;
    }

    return html;
  }

  // 카드 HTML 생성
  function createCardHTML(task) {
    const categoryName = CATEGORY_NAMES[task.category] || "준비물";
    const priorityName = PRIORITY_NAMES[task.priority] || "보통";
    const dday = getDday(task.date);

    const checklistItems = Array.isArray(task.checklist) ? task.checklist : [];

    const checklistHTML = checklistItems.length
      ? checklistItems
          .map(
            (item, index) => `
              <label>
                <input
                  type="checkbox"
                  class="checklist_checkbox"
                  data-index="${index}"
                  ${item.checked ? "checked" : ""}
                />
                <span>${escapeHTML(item.text)}</span>
              </label>
            `,
          )
          .join("")
      : "";

    return `
      <div class="task_card" data-id="${escapeHTML(task.id)}">

        <div class="task_top">

          <div class="task_tags">
            <span class="category_tag category_${escapeHTML(task.category)}">
              ${escapeHTML(categoryName)}
            </span>

            <span class="priority_tag priority_${escapeHTML(task.priority)}">
              ${escapeHTML(priorityName)}
            </span>
          </div>

          <div class="task_actions">

            <button
              type="button"
              class="edit_button"
              aria-label="할 일 수정"
              title="수정"
            >
              <svg width="15" height="15" viewBox="0 0 10 10" fill="none"
                xmlns="http://www.w3.org/2000/svg">
                <path
                  d="M6.32353 1.5L8.97059 4M0.5 9.5L3.14706 9L9.5 3L6.85294 0.5L0.5 6.5V9.5Z"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke="#526D86"
                />
              </svg>
            </button>

            <button
              type="button"
              class="delete_button"
              aria-label="할 일 삭제"
              title="삭제"
            >
              <svg width="15" height="15" viewBox="0 0 10 10" fill="none"
                xmlns="http://www.w3.org/2000/svg">
                <path
                  d="M0.5 2H9.5M3.5 2V0.5H6.5V2M2 2L2.5 9.5H7.5L8 2M4 4V7.5M6 4V7.5"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke="#526D86"
                />
              </svg>
            </button>

          </div>
        </div>

        <div class="task_content">

          <h3 class="task_title">
            ${escapeHTML(task.title)}
          </h3>

          <div class="task_checklist">
            ${checklistHTML}
          </div>

        </div>

        <div class="task_bottom">

          <span class="deadline_tag ${dday ? dday.className : ""}">
            ${
              dday
                ? `<span class="dday_text ${dday.className}">${dday.text}</span>`
                : ""
            }

            <span class="task_date">
              ${escapeHTML(formatDate(task.date))}
            </span>
          </span>

          <select class="task_status" aria-label="할 일 상태 변경">
            ${createOptions(STATUS_NAMES, task.status)}
          </select>

        </div>

      </div>
    `;
  }

  // 검색 및 필터 결과의 카드 개수 갱신
  function updateCounts(tasks) {
    const total = tasks.length;

    const pending = tasks.filter((task) => task.status === "pending").length;

    const progress = tasks.filter((task) => task.status === "progress").length;

    const done = tasks.filter((task) => task.status === "done").length;

    const pendingCount = document.querySelector(".pending_count");
    const progressCount = document.querySelector(".progress_count");
    const completedCount = document.querySelector(".completed_count");

    if (pendingCount) pendingCount.textContent = pending;
    if (progressCount) progressCount.textContent = progress;
    if (completedCount) completedCount.textContent = done;

    document
      .querySelectorAll('.progress-todo-status [data-count="total"]')
      .forEach((element) => {
        element.textContent = total;
      });

    document
      .querySelectorAll('.progress-todo-status [data-count="todo"]')
      .forEach((element) => {
        element.textContent = pending;
      });

    document
      .querySelectorAll('.progress-todo-status [data-count="doing"]')
      .forEach((element) => {
        element.textContent = progress;
      });

    document
      .querySelectorAll('.progress-todo-status [data-count="done"]')
      .forEach((element) => {
        element.textContent = done;
      });
  }

  // 전체 진행률 갱신
  function updateProgress(tasks) {
    const totalTasks = tasks.length;

    const completedTasks = tasks.filter(
      (task) => task.status === "done",
    ).length;

    const progress =
      totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

    if (barDone) {
      barDone.style.strokeDashoffset = circumference * (1 - progress / 100);
    }

    if (progressPercent) {
      progressPercent.textContent = `${progress}%`;
    }

    // 진행률 옆 요약 문구는 전체 데이터 기준
    const total = document.querySelector('.progress-info [data-count="total"]');

    const done = document.querySelector('.progress-info [data-count="done"]');

    if (total) total.textContent = totalTasks;
    if (done) done.textContent = completedTasks;
  }

  // 목록 화면 출력
  function renderTasks(filteredTasks, allTasks) {
    Object.values(lists).forEach((list) => {
      if (list) list.innerHTML = "";
    });

    Object.entries(lists).forEach(([status, list]) => {
      if (!list) return;

      const statusTasks = filteredTasks.filter(
        (task) => task.status === status,
      );

      if (statusTasks.length === 0) {
        const messages = {
          pending: "작성된 할 일이 없습니다.",
          progress: "진행 중인 할 일이 없습니다.",
          done: "완료된 할 일이 없습니다.",
        };

        list.innerHTML = `
          <p class="empty_message">
            ${messages[status]}
          </p>
        `;
      } else {
        list.innerHTML = statusTasks.map(createCardHTML).join("");
      }
    });

    // 카드 개수는 검색 및 필터 결과 기준
    updateCounts(filteredTasks);

    // 진행률은 전체 데이터 기준
    updateProgress(allTasks);
  }

  return {
    renderTasks,
  };
})();
