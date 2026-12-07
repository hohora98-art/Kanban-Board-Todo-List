document.addEventListener("DOMContentLoaded", () => {
  // ==========================================
  // 1. 기본 설정 및 요소 가져오기
  // ==========================================

  const pendingList = document.querySelector("#pendingList");
  const progressList = document.querySelector("#progressList");
  const completedList = document.querySelector("#completedList");
  const addButton = document.querySelector(".add-todo-btn");

  const lists = {
    pending: pendingList,
    progress: progressList,
    done: completedList,
  };

  const columns = {
    pending: document.querySelector(".pending_column"),
    progress: document.querySelector(".progress_column"),
    done: document.querySelector(".completed_column"),
  };

  let tasks = [];
  let selectedCategory = "all";
  let selectedPriority = "all";
  let searchKeyword = "";
  let activeTab = "pending";

  // ==========================================
  // 2. 공통 함수
  // ==========================================

  // HTML에 안전하게 표시하기 위한 문자열 처리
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

  // 날짜를 YYYY.MM.DD 형식으로 변환
  function formatDate(dateString) {
    if (!dateString) return "";

    const date = new Date(`${dateString}T00:00:00`);

    if (Number.isNaN(date.getTime())) return "";

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}.${month}.${day}`;
  }

  // 날짜로부터 D-day 계산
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

    // 7일 전부터 D-Day까지만 표시
    if (difference < 0 || difference > 7) {
      return null;
    }

    return {
      number: difference,
      text: difference === 0 ? "D-Day" : `D-${difference}`,
      className: `dday_${difference}`,
    };
  }

  // ==========================================
  // 3. 저장한 목록과 화면 동기화
  // ==========================================

  function refreshTasks() {
    try {
      tasks = loadTasks();
      if (addButton) addButton.disabled = false;
    } catch (error) {
      console.error(error);
      tasks = [];
      if (addButton) addButton.disabled = true;
      alert("목록을 읽을 수 없습니다. 기존 저장 데이터는 그대로 두었습니다.");
    }
    renderTasks();
  }

  function saveAndRender() {
    try {
      saveTasks(tasks);
    } catch (error) {
      // 저장 실패시 마지막으로 저장한 목록으로 화면 복구
      console.error(error);
      refreshTasks();
      alert(
        "저장하지 못했습니다. 최신 목록과 브라우저 저장 공간을 확인해 주세요.",
      );
      return false;
    }
    renderTasks();
    return true;
  }

  // 다른 탭에서 목록을 저장하거나 저장소를 비운 경우
  window.addEventListener("storage", (event) => {
    if (event.key === TASKS_KEY || event.key === null) refreshTasks();
  });

  // ==========================================
  // 4. 카드 HTML 생성
  // ==========================================

  // constants.js의 값으로 카드의 선택지 만들기
  function createOptions(names, selectedValue) {
    let html = "";
    for (const value of Object.keys(names)) {
      const selected = value === selectedValue ? "selected" : "";
      html += `<option value="${value}" ${selected}>${names[value]}</option>`;
    }
    return html;
  }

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

  // ==========================================
  // 5. 카드 화면 출력 및 필터링
  // ==========================================

  function renderTasks() {
    Object.values(lists).forEach((list) => {
      if (list) list.innerHTML = "";
    });

    const filteredTasks = tasks.filter((task) => {
      const matchesCategory =
        selectedCategory === "all" || task.category === selectedCategory;

      const matchesPriority =
        selectedPriority === "all" || task.priority === selectedPriority;

      const matchesSearch =
        task.title.toLowerCase().includes(searchKeyword) ||
        String(task.detail || "")
          .toLowerCase()
          .includes(searchKeyword) ||
        (Array.isArray(task.checklist) ? task.checklist : []).some((item) =>
          String(item.text || "")
            .toLowerCase()
            .includes(searchKeyword),
        );

      return matchesCategory && matchesPriority && matchesSearch;
    });

    Object.entries(lists).forEach(([status, list]) => {
      if (!list) return;

      const statusTasks = filteredTasks.filter(
        (task) => task.status === status,
      );

      if (statusTasks.length === 0) {
        const messages = {
          pending: "할 일이 없습니다.",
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

    updateCounts(filteredTasks);
    updateProgress();
  }

  // ==========================================
  // 6. 카드 개수 계산
  // ==========================================

  function updateCounts(filteredTasks) {
    // 현재 화면에 표시되는 필터링된 목록 기준으로 개수 계산
    const countTasks = filteredTasks;

    const total = countTasks.length;

    const pending = countTasks.filter(
      (task) => task.status === "pending",
    ).length;

    const progress = countTasks.filter(
      (task) => task.status === "progress",
    ).length;

    const done = countTasks.filter((task) => task.status === "done").length;

    // 각 구역 헤더 숫자 업데이트
    document.querySelector(".pending_count").textContent = pending;
    document.querySelector(".progress_count").textContent = progress;
    document.querySelector(".completed_count").textContent = done;

    // 상단 요약 배지 숫자 업데이트
    document.querySelectorAll('[data-count="total"]').forEach((element) => {
      element.textContent = total;
    });

    document.querySelectorAll('[data-count="todo"]').forEach((element) => {
      element.textContent = pending;
    });

    document.querySelectorAll('[data-count="doing"]').forEach((element) => {
      element.textContent = progress;
    });

    document.querySelectorAll('[data-count="done"]').forEach((element) => {
      element.textContent = done;
    });
  }

  // ==========================================
  // 7. 전체 진행률 계산
  // ==========================================

  const progressPercent = document.querySelector(".progress-percent");
  const barDone = document.querySelector(".bar-done");

  const circumference = 2 * Math.PI * 42;

  // 원형 프로그레스 바 초기 설정
  if (barDone) {
    barDone.style.strokeDasharray = circumference;
    barDone.style.strokeDashoffset = circumference;
  }

  function updateProgress() {
    // 전체 할 일 개수
    const totalTasks = tasks.length;

    // 완료된 할 일 개수
    const completedTasks = tasks.filter(
      (task) => task.status === "done",
    ).length;

    // 완료율 계산
    const progress =
      totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

    // 원형 프로그레스 바 변경
    if (barDone) {
      barDone.style.strokeDashoffset = circumference * (1 - progress / 100);
    }

    // 진행률 숫자 변경
    if (progressPercent) progressPercent.textContent = `${progress}%`;
  }

  // ==========================================
  // 8. modal.js와 데이터 연결
  // ==========================================
  // 모달 UI와 모달 이벤트는 별도 modal.js가 전담합니다.
  // 여기서는 modal.js가 사용하는 데이터 API만 제공합니다.

  function getTodayString() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  // 체크리스트 추가
  modal.querySelector(".checklist_add_button").addEventListener("click", () => {
    const text = checklistNewInput.value.trim();

    if (!text) {
      alert("체크리스트 내용을 입력해주세요.");
      return;
    }

    modalChecklist.push({
      text,
      checked: false,
    });

    checklistNewInput.value = "";
    renderModalChecklist();
    checklistNewInput.focus();
  });

  // 체크리스트 입력창에서 Enter
  checklistNewInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      modal.querySelector(".checklist_add_button").click();
    }
  });

  // 체크리스트 삭제
  checklistInputList.addEventListener("click", (event) => {
    const button = event.target.closest(".checklist_remove_button");

    if (!button) return;

    const index = Number(button.dataset.index);

    modalChecklist.splice(index, 1);
    renderModalChecklist();
  });

  // 모달 열기
  function openModal(task = null) {
    editingTask = task;

    form.reset();

    modalChecklist = task ? task.checklist.map((item) => ({ ...item })) : [];

    form.elements.title.value = task?.title || "";
    form.elements.category.value = task?.category || DEFAULT_CATEGORY;
    form.elements.priority.value = task?.priority || DEFAULT_PRIORITY;
    form.elements.date.value = task?.date || "";
    form.elements.status.value = task?.status || DEFAULT_STATUS;

    modal.querySelector(".modal_title").textContent = task
      ? "할 일 수정"
      : "새 할 일 추가";

    modal.querySelector(".modal_submit").textContent = task ? "적용" : "저장";

    renderModalChecklist();

    modal.showModal();
  }

  // 모달 닫기
  function closeModal() {
    modal.close();
    editingTask = null;
  }

  modal.querySelector(".modal_close").addEventListener("click", closeModal);
  modal.querySelector(".modal_cancel").addEventListener("click", closeModal);

  // 바깥 영역 클릭 시 닫기
  modal.addEventListener("click", (event) => {
    if (event.target === modal) {
      closeModal();
    }
  });

  // 모달 저장
  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const title = form.elements.title.value.trim();

    if (!title) {
      alert("할 일 제목을 입력해주세요.");
      return;
    }

    if (addButton?.disabled) return;

    if (editingTask) {
      const current = tasks.find((task) => task.id === editingTask.id);
      if (JSON.stringify(current) !== JSON.stringify(editingTask)) {
        alert(
          "다른 탭에서 이 할 일을 수정하거나 삭제했습니다. 목록을 다시 확인해주세요.",
        );
        return;
      }
    }

    const task = {
      id: editingTask ? editingTask.id : createId(),
      title,
      category: form.elements.category.value,
      priority: form.elements.priority.value,
      date: form.elements.date.value,
      checklist: modalChecklist.map((item) => ({ ...item })),
  function normalizeTask(task) {
    return {
      ...task,
      checklist: Array.isArray(task.checklist)
        ? task.checklist.map((item) => ({
            text: String(item.text || ""),
            checked: Boolean(item.checked),
          }))
        : [],
      detail: String(task.detail || ""),
      updated: task.updated || getTodayString(),
    };
  }

  // modal.js에서 사용하는 데이터 API
  window.TriplyTasks = {
    // ID로 할 일 가져오기
    getById(id) {
      const task = tasks.find((item) => String(item.id) === String(id));
      return task ? normalizeTask(task) : null;
    },

    // 새 할 일 추가
    add(data) {
      if (!data || !String(data.title || "").trim()) return null;

      const task = normalizeTask({
        id: createId(),
        title: String(data.title).trim(),
        detail: data.detail || "",
        category:
          data.category ||
          (typeof DEFAULT_CATEGORY !== "undefined"
            ? DEFAULT_CATEGORY
            : "supplies"),
        priority:
          data.priority ||
          (typeof DEFAULT_PRIORITY !== "undefined"
            ? DEFAULT_PRIORITY
            : "medium"),
        date: data.date || "",
        checklist: data.checklist || [],
        status:
          typeof DEFAULT_STATUS !== "undefined" ? DEFAULT_STATUS : "pending",
        updated: getTodayString(),
      });

      if (typeof setTaskStatus === "function") {
        setTaskStatus(task, task.status);
      }

      tasks.push(task);

      return saveAndRender() ? task : null;
    },

    // 기존 할 일 수정
    update(id, changes) {
      const index = tasks.findIndex((item) => String(item.id) === String(id));

      if (index < 0) return null;

      const current = tasks[index];

      const updatedTask = normalizeTask({
        ...current,
        ...changes,
        id: current.id,
        checklist: changes.checklist ?? current.checklist,
        status: changes.status ?? current.status,
        updated: getTodayString(),
      });

      if (typeof setTaskStatus === "function") {
        setTaskStatus(updatedTask, updatedTask.status);
      }

      tasks[index] = updatedTask;

      return saveAndRender() ? updatedTask : null;
    },

    // 할 일 삭제
    remove(id) {
      const nextTasks = tasks.filter((item) => String(item.id) !== String(id));

      if (nextTasks.length === tasks.length) return false;

      const previousTasks = tasks;
      tasks = nextTasks;

      if (!saveAndRender()) {
        tasks = previousTasks;
        renderTasks();
        return false;
      }

      return true;
    },
  };

  // ==========================================
  // 9. 상태 변경 및 체크리스트 처리
  // ==========================================

  const todoContainer = document.querySelector(".todo_container");

  todoContainer?.addEventListener("change", (event) => {
    const card = event.target.closest(".task_card");

    if (!card) return;

    const id = card.dataset.id;
    const task = tasks.find((item) => item.id === id);

    if (!task) return;

    if (event.target.matches(".task_status")) {
      setTaskStatus(task, event.target.value);
      saveAndRender();
    }

    if (event.target.matches(".checklist_checkbox")) {
      const index = Number(event.target.dataset.index);
      setChecklistItem(task, index, event.target.checked);
      saveAndRender();
    }
  });

  // ==========================================
  // 10. 검색 기능
  // ==========================================

  const searchInput = document.querySelector(".search-message");
  const searchBtn = document.querySelector("#searchBtn");

  // 실시간 검색 이벤트
  searchInput.addEventListener("input", () => {
    searchKeyword = searchInput.value.trim().toLowerCase();

    // 검색 결과 및 개수 실시간 갱신
    renderTasks();

    // 검색어 유무에 따라 아이콘 변경
    searchBtn.classList.toggle("active", searchKeyword !== "");
  });

  // 검색 실행 함수
  function searchDestination() {
    if (!searchInput || !searchBtn) return;

    const keyword = searchInput.value.trim();

    if (keyword === "") {
      searchInput.focus();
      return;
    }

    searchKeyword = keyword.toLowerCase();

    // 검색 결과 출력
    renderTasks();

    // 돋보기 -> X 아이콘 변경
    searchBtn.classList.add("active");
  }

  // 검색 초기화 함수
  function resetSearch() {
    if (!searchInput || !searchBtn) return;

    // 검색어 초기화
    searchInput.value = "";

    // 검색 조건 초기화
    searchKeyword = "";

    // 전체 목록 다시 출력
    renderTasks();

    // X -> 돋보기 아이콘 변경
    searchBtn.classList.remove("active");

    // 검색창에 포커스
    searchInput.focus();
  }

  // 검색 버튼 클릭
  searchBtn?.addEventListener("click", () => {
    if (searchBtn.classList.contains("active")) {
      resetSearch();
    } else {
      searchDestination();
    }
  });

  // Enter 키 입력
  searchInput?.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      searchDestination();
    }
  });

  // ==========================================
  // 11. 카테고리 필터
  // ==========================================

  const categoryFilter = document.querySelector(".category-filter");

  if (categoryFilter) {
    const buttons = categoryFilter.querySelectorAll("button");

    buttons.forEach((button) => {
      button.addEventListener("click", () => {
        selectedCategory = button.dataset.category;

        buttons.forEach((item) => {
          item.setAttribute("aria-pressed", "false");
        });

        button.setAttribute("aria-pressed", "true");

        // 선택 상태 표시
        buttons.forEach((item) => {
          item.classList.remove("is-active");
        });

        button.classList.add("is-active");

        renderTasks();
      });
    });

    const initialButton =
      categoryFilter.querySelector('[data-category="all"]') || buttons[0];

    initialButton?.classList.add("is-active");

    if (initialButton) {
      selectedCategory = initialButton.dataset.category || "all";
      initialButton.setAttribute("aria-pressed", "true");
    }
  }

  // ==========================================
  // 12. 우선순위 필터
  // ==========================================

  const prioritySelect = document.querySelector(".priority-filter select");

  if (prioritySelect) {
    prioritySelect.addEventListener("change", () => {
      selectedPriority = prioritySelect.value;

      renderTasks();
    });
  }

  // ==========================================
  // 13. 모바일 탭 전환
  // ==========================================

  // 모바일 탭 버튼 가져오기
  const mobileTabButtons = document.querySelectorAll(".mobile_tab");

  // 선택한 탭에 해당하는 컨테이너만 표시
  function changeMobileTab(tab) {
    activeTab = tab;

    // 모바일과 PC 구분
    const isMobile = window.innerWidth <= 768;

    // 각 컨테이너 표시 여부 설정
    Object.entries(columns).forEach(([status, column]) => {
      if (!column) return;

      if (isMobile) {
        // 모바일: 선택한 컨테이너만 표시
        column.hidden = status !== tab;
      } else {
        // PC: 모든 컨테이너 표시
        column.hidden = false;
      }
    });

    // 버튼 활성화 상태 변경
    mobileTabButtons.forEach((button) => {
      const isActive = button.dataset.tab === tab;

      button.classList.toggle("is-active", isActive);
      button.classList.toggle("active", isActive);

      button.setAttribute("aria-selected", String(isActive));
    });
  }

  // 버튼 클릭 이벤트
  mobileTabButtons.forEach((button) => {
    button.addEventListener("click", () => {
      changeMobileTab(button.dataset.tab);
    });
  });

  // 화면 크기 변경 대응
  window.addEventListener("resize", () => {
    changeMobileTab(activeTab);
  });

  // ==========================================
  // 14. 초기 실행
  // ==========================================

  refreshTasks();
  changeMobileTab("pending");
});
