document.addEventListener("DOMContentLoaded", () => {
  // ==========================================
  // 1. 기본 설정 및 요소 가져오기
  // ==========================================

  const pendingList = document.querySelector("#pendingList");
  const progressList = document.querySelector("#progressList");
  const completedList = document.querySelector("#completedList");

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

  const categoryNames = {
    transport: "교통·이동",
    accommodation: "숙소",
    itinerary: "여행 일정",
    supplies: "준비물",
  };

  const priorityNames = {
    high: "높음",
    medium: "보통",
    low: "낮음",
  };

  const statusNames = {
    pending: "할 일",
    progress: "진행 중",
    done: "완료",
  };

  const STORAGE_KEY = "triplyTasks";

  let tasks = [];
  let selectedCategory = "all";
  let selectedPriority = "all";
  let searchKeyword = "";
  let activeTab = "pending";
  let editingId = null;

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

  // 고유 ID 생성
  function createId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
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
  // 3. 기존 HTML 카드 데이터 가져오기
  // ==========================================

  function getInitialTasks() {
    const initialTasks = [];

    Object.entries(lists).forEach(([status, list]) => {
      if (!list) return;

      const cards = list.querySelectorAll(".task_card");

      cards.forEach((card) => {
        const categoryElement = card.querySelector(".category_tag");
        const priorityElement = card.querySelector(".priority_tag");
        const titleElement = card.querySelector(".task_title");
        const dateElement = card.querySelector(".task_date");
        const statusElement = card.querySelector(".task_status");

        const checklist = Array.from(
          card.querySelectorAll(".task_checklist label"),
        ).map((label) => ({
          text: label.querySelector("span")?.textContent.trim() || "",
          checked: label.querySelector("input")?.checked || false,
        }));

        const categoryClass = Array.from(categoryElement?.classList || []).find(
          (name) => name.startsWith("category_"),
        );

        const priorityClass = Array.from(priorityElement?.classList || []).find(
          (name) => name.startsWith("priority_"),
        );

        const category = categoryClass
          ? categoryClass.replace("category_", "")
          : "transport";

        const priority = priorityClass
          ? priorityClass.replace("priority_", "")
          : "medium";

        let date = "";

        if (dateElement) {
          date = dateElement.textContent.trim().replace(/\./g, "-");

          // YYYY-MM-DD 형식으로 정리
          const parts = date.split("-");

          if (parts.length === 3) {
            date = [
              parts[0],
              parts[1].padStart(2, "0"),
              parts[2].padStart(2, "0"),
            ].join("-");
          } else {
            date = "";
          }
        }

        initialTasks.push({
          id: createId(),
          title: titleElement?.textContent.trim() || "새 할 일",
          category,
          priority,
          date,
          status: statusElement?.value || status,
          checklist,
        });
      });
    });

    return initialTasks;
  }

  // 저장된 데이터 불러오기
  function loadTasks() {
    try {
      const savedTasks = localStorage.getItem(STORAGE_KEY);

      if (savedTasks) {
        const parsedTasks = JSON.parse(savedTasks);

        if (Array.isArray(parsedTasks)) {
          tasks = parsedTasks;
          return;
        }
      }
    } catch (error) {
      console.error("할 일 데이터를 불러오지 못했습니다.", error);
    }

    // 저장 데이터가 없으면 기존 HTML 카드 사용
    tasks = getInitialTasks();

    saveTasks();
  }

  // 데이터 저장
  function saveTasks() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }

  // ==========================================
  // 4. 카드 HTML 생성
  // ==========================================

  function createCardHTML(task) {
    const categoryName = categoryNames[task.category] || "준비물";

    const priorityName = priorityNames[task.priority] || "보통";

    const dday = getDday(task.date);

    const checklistHTML = task.checklist.length
      ? task.checklist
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
            <option value="pending" ${task.status === "pending" ? "selected" : ""}>
              할 일
            </option>

            <option value="progress" ${task.status === "progress" ? "selected" : ""}>
              진행 중
            </option>

            <option value="done" ${task.status === "done" ? "selected" : ""}>
              완료
            </option>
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
        task.checklist.some((item) =>
          item.text.toLowerCase().includes(searchKeyword),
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

    updateCounts();
    updateProgress();
  }

  // ==========================================
  // 6. 카드 개수 계산
  // ==========================================

  function updateCounts() {
    const total = tasks.length;
    const pending = tasks.filter((task) => task.status === "pending").length;
    const progress = tasks.filter((task) => task.status === "progress").length;
    const done = tasks.filter((task) => task.status === "done").length;

    document.querySelector(".pending_count").textContent = pending;
    document.querySelector(".progress_count").textContent = progress;
    document.querySelector(".completed_count").textContent = done;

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
  barDone.style.strokeDasharray = circumference;
  barDone.style.strokeDashoffset = circumference;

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
    barDone.style.strokeDashoffset = circumference * (1 - progress / 100);

    // 진행률 숫자 변경
    progressPercent.textContent = `${progress}%`;
  }

  // ==========================================
  // 8. 할 일 추가 / 수정 모달 생성
  // ==========================================

  const modal = document.createElement("dialog");

  modal.className = "task_modal";

  modal.innerHTML = `
    <form class="task_form">

      <div class="modal_header">
        <h2 class="modal_title">새 할 일 추가</h2>

        <button type="button" class="modal_close" aria-label="닫기">
          ×
        </button>
      </div>

      <div class="modal_body">

        <label>
          할 일 제목
          <input
            type="text"
            name="title"
            placeholder="할 일을 입력해주세요."
            required
            maxlength="60"
          />
        </label>

        <label>
          카테고리
          <select name="category" required>
            <option value="transport">교통·이동</option>
            <option value="accommodation">숙소</option>
            <option value="itinerary">여행 일정</option>
            <option value="supplies">준비물</option>
          </select>
        </label>

        <label>
          우선순위
          <select name="priority" required>
            <option value="high">높음</option>
            <option value="medium" selected>보통</option>
            <option value="low">낮음</option>
          </select>
        </label>

        <label>
          완료 예정일
          <input type="date" name="date" />
        </label>

        <label>
          진행 상태
          <select name="status">
            <option value="pending">할 일</option>
            <option value="progress">진행 중</option>
            <option value="done">완료</option>
          </select>
        </label>

        <div class="checklist_input_area">

          <label>체크리스트</label>

          <div class="checklist_input_list"></div>

          <div class="checklist_add_area">
            <input
              type="text"
              class="checklist_new_input"
              placeholder="세부 할 일을 입력해주세요."
              maxlength="80"
            />

            <button type="button" class="checklist_add_button">
              추가
            </button>
          </div>

        </div>

      </div>

      <div class="modal_footer">
        <button type="button" class="modal_cancel">취소</button>
        <button type="submit" class="modal_submit">추가하기</button>
      </div>

    </form>
  `;

  document.body.appendChild(modal);

  const form = modal.querySelector(".task_form");
  const checklistInputList = modal.querySelector(".checklist_input_list");
  const checklistNewInput = modal.querySelector(".checklist_new_input");

  let modalChecklist = [];

  // 모달 체크리스트 출력
  function renderModalChecklist() {
    checklistInputList.innerHTML = "";

    modalChecklist.forEach((item, index) => {
      const row = document.createElement("div");

      row.className = "checklist_input_item";

      row.innerHTML = `
        <span>${escapeHTML(item.text)}</span>

        <button
          type="button"
          class="checklist_remove_button"
          data-index="${index}"
        >
          삭제
        </button>
      `;

      checklistInputList.appendChild(row);
    });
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
    editingId = task ? task.id : null;

    form.reset();

    modalChecklist = task ? task.checklist.map((item) => ({ ...item })) : [];

    form.elements.title.value = task?.title || "";
    form.elements.category.value = task?.category || "transport";
    form.elements.priority.value = task?.priority || "medium";
    form.elements.date.value = task?.date || "";
    form.elements.status.value = task?.status || "pending";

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
    editingId = null;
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

    const taskData = {
      title,
      category: form.elements.category.value,
      priority: form.elements.priority.value,
      date: form.elements.date.value,
      status: form.elements.status.value,
      checklist: modalChecklist.map((item) => ({ ...item })),
    };

    if (editingId) {
      const index = tasks.findIndex((task) => task.id === editingId);

      if (index !== -1) {
        tasks[index] = {
          ...tasks[index],
          ...taskData,
        };
      }
    } else {
      tasks.push({
        id: createId(),
        ...taskData,
      });
    }

    saveTasks();
    renderTasks();
    closeModal();
  });

  // ==========================================
  // 9. 새 할 일 추가 버튼
  // ==========================================

  const addButton = document.querySelector(".add-todo-btn");

  if (addButton) {
    addButton.addEventListener("click", () => {
      openModal();
    });
  }

  // ==========================================
  // 10. 카드 수정 및 삭제
  // ==========================================

  document
    .querySelector(".todo_container")
    .addEventListener("click", (event) => {
      const card = event.target.closest(".task_card");

      if (!card) return;

      const id = card.dataset.id;
      const task = tasks.find((item) => item.id === id);

      if (!task) return;

      // 수정 버튼
      if (event.target.closest(".edit_button")) {
        openModal(task);
      }

      // 삭제 버튼
      if (event.target.closest(".delete_button")) {
        const confirmed = confirm("이 할 일을 삭제하시겠습니까?");

        if (!confirmed) return;

        tasks = tasks.filter((item) => item.id !== id);

        saveTasks();
        renderTasks();
      }
    });

  // ==========================================
  // 11. 상태 변경 및 체크리스트 처리
  // ==========================================

  // 체크리스트 상태에 따라 카드 상태 자동 결정
  function getStatusFromChecklist(checklist = []) {
    const checkedCount = checklist.filter((item) => item.checked).length;

    // 체크리스트가 없거나 체크한 항목이 없으면 할 일
    if (checklist.length === 0 || checkedCount === 0) {
      return "pending";
    }

    // 모든 항목을 체크했다면 완료
    if (checkedCount === checklist.length) {
      return "done";
    }

    // 일부만 체크했다면 진행 중
    return "progress";
  }

  document
    .querySelector(".todo_container")
    .addEventListener("change", (event) => {
      const card = event.target.closest(".task_card");

      if (!card) return;

      const id = card.dataset.id;
      const task = tasks.find((item) => item.id === id);

      if (!task) return;

      // 상태 토글 변경
      if (event.target.matches(".task_status")) {
        const newStatus = event.target.value;

        // 카드 상태 변경
        task.status = newStatus;

        // 할 일 선택 시 체크리스트 전체 해제
        if (newStatus === "pending") {
          task.checklist.forEach((item) => {
            item.checked = false;
          });
        }

        // 완료 선택 시 체크리스트 전체 체크
        else if (newStatus === "done") {
          task.checklist.forEach((item) => {
            item.checked = true;
          });
        }

        // 변경된 데이터 저장 및 화면 갱신
        saveTasks();
        renderTasks();
        return;
      }

      // 체크리스트 체크 상태 변경
      if (event.target.matches(".checklist_checkbox")) {
        const index = Number(event.target.dataset.index);

        // 체크 상태 업데이트
        if (task.checklist[index]) {
          task.checklist[index].checked = event.target.checked;
        }

        // 체크리스트 상태에 따라 카드 상태 자동 변경
        task.status = getStatusFromChecklist(task.checklist);

        // 변경된 데이터 저장 및 화면 갱신
        saveTasks();
        renderTasks();
      }
    });

  // ==========================================
  // 검색 기능
  // ==========================================

  const searchInput = document.querySelector(".search-message");
  const searchBtn = document.querySelector("#searchBtn");

  // 검색 실행 함수
  function searchDestination() {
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
  searchBtn.addEventListener("click", () => {
    if (searchBtn.classList.contains("active")) {
      resetSearch();
    } else {
      searchDestination();
    }
  });

  // Enter 키 입력
  searchInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      searchDestination();
    }
  });

  // ==========================================
  // 13. 카테고리 필터
  // ==========================================

  const categoryFilter = document.querySelector(".category-filter");

  const categoryValues = [
    "all",
    "transport",
    "accommodation",
    "itinerary",
    "supplies",
  ];

  if (categoryFilter) {
    const buttons = categoryFilter.querySelectorAll("button");

    buttons.forEach((button, index) => {
      button.addEventListener("click", () => {
        selectedCategory = categoryValues[index];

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

    buttons[0]?.classList.add("is-active");
  }

  // ==========================================
  // 14. 우선순위 필터
  // ==========================================

  const prioritySelect = document.querySelector(".priority-filter select");

  if (prioritySelect) {
    prioritySelect.addEventListener("change", () => {
      selectedPriority =
        prioritySelect.value === "middle" ? "medium" : prioritySelect.value;

      renderTasks();
    });
  }

  // ==========================================
  // 15. 모바일 탭 전환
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
  // 16. 다크 모드
  // ==========================================

  const themeButton = document.querySelector("#themeBtn");

  const savedTheme = localStorage.getItem("triplyTheme");

  if (savedTheme === "dark") {
    document.body.classList.add("dark-mode");
  }

  if (themeButton) {
    themeButton.addEventListener("click", () => {
      document.body.classList.toggle("dark-mode");

      const isDark = document.body.classList.contains("dark-mode");

      localStorage.setItem("triplyTheme", isDark ? "dark" : "light");

      themeButton.setAttribute(
        "aria-label",
        isDark ? "라이트 모드 전환" : "다크 모드 전환",
      );
    });
  }

  // ==========================================
  // 17. 초기 실행
  // ==========================================

  loadTasks();

  renderTasks();

  changeMobileTab("pending");
});

// 모바일 탭 버튼과 목록 요소 가져오기
const mobileTabs = document.querySelectorAll(".mobile_tab");

const todoColumns = {
  pending: document.querySelector(".pending_column"),
  progress: document.querySelector(".progress_column"),
  done: document.querySelector(".completed_column"),
};

// 탭 전환 함수
function showTodoList(selectedTab) {
  // 모든 목록을 순회
  Object.entries(todoColumns).forEach(([tabName, column]) => {
    // 선택한 목록만 보이기
    column.classList.toggle("active", tabName === selectedTab);
  });

  // 모든 버튼을 순회
  mobileTabs.forEach((tab) => {
    const isSelected = tab.dataset.tab === selectedTab;

    // 선택된 버튼에만 active 클래스 추가
    tab.classList.toggle("active", isSelected);

    // 접근성 속성 변경
    tab.setAttribute("aria-selected", isSelected);
  });
}

// 각 탭 버튼에 클릭 이벤트 등록
mobileTabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    const selectedTab = tab.dataset.tab;

    showTodoList(selectedTab);
  });
});

// 처음 화면은 할 일 목록으로 설정
showTodoList("pending");
