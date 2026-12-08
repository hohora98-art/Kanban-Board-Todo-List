document.addEventListener("DOMContentLoaded", () => {
  // ==========================================
  // 1. 기본 설정 및 요소 가져오기
  // ==========================================

  const addButton = document.querySelector(".add-todo-btn");

  const columns = {
    pending: document.querySelector(".pending_column"),
    progress: document.querySelector(".progress_column"),
    done: document.querySelector(".completed_column"),
  };

  let tasks = [];
  let activeTab = "pending";

  // ==========================================
  // 2. query.js 및 render.js 연결 확인
  // ==========================================

  if (!window.TriplyQuery || !window.TriplyRender) {
    console.error("query.js 또는 render.js가 정상적으로 로드되지 않았습니다.");
    return;
  }

  // ==========================================
  // 3. 화면 출력 연결
  // ==========================================

  function renderTasks() {
    const filteredTasks = window.TriplyQuery.filterTasks(tasks);

    window.TriplyRender.renderTasks(filteredTasks, tasks);

    // 선택 삭제 버튼 상태 갱신
    window.TriplyBulkDelete?.refresh(filteredTasks);
  }

  // ==========================================
  // 4. 저장한 목록과 화면 동기화
  // ==========================================

  function refreshTasks() {
    try {
      tasks = loadTasks();

      if (addButton) {
        addButton.disabled = false;
      }
    } catch (error) {
      console.error(error);

      tasks = [];

      if (addButton) {
        addButton.disabled = true;
      }

      alert("목록을 읽을 수 없습니다. 기존 저장 데이터는 그대로 두었습니다.");
    }

    renderTasks();
  }

  function saveAndRender() {
    try {
      saveTasks(tasks);
    } catch (error) {
      // 저장 실패 시 마지막으로 저장한 목록으로 화면 복구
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
    if (event.key === TASKS_KEY || event.key === null) {
      refreshTasks();
    }
  });

  // ==========================================
  // 5. modal.js와 데이터 연결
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
      if (!data || !String(data.title || "").trim()) {
        return null;
      }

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

      // 새 할일 등록시 체크리스트 기준으로 진행상태 설정
      updateStatusFromChecklist(task);

      tasks.push(task);

      return saveAndRender() ? task : null;
    },

    // 기존 할 일 수정
    update(id, changes) {
      const index = tasks.findIndex((item) => String(item.id) === String(id));

      if (index < 0) {
        return null;
      }

      const current = tasks[index];

      const updatedTask = normalizeTask({
        ...current,
        ...changes,

        id: current.id,

        checklist: changes.checklist ?? current.checklist,
        status: changes.status ?? current.status,

        updated: getTodayString(),
      });

      // 체크리스트 변경시에만 진행상태 다시 계산
      if (
        JSON.stringify(current.checklist) !==
        JSON.stringify(updatedTask.checklist)
      ) {
        updateStatusFromChecklist(updatedTask);
      }

      tasks[index] = updatedTask;

      return saveAndRender() ? updatedTask : null;
    },

    // 선택한 할 일 일괄 삭제
    removeSelected(selectedTasks) {
      if (!Array.isArray(selectedTasks) || selectedTasks.length === 0) {
        return false;
      }

      // 모달을 연 뒤 다른 탭에서 수정하거나 삭제한 데이터인지 확인
      const changed = selectedTasks.some((selectedTask) => {
        const current = this.getById(selectedTask.id);

        return JSON.stringify(current) !== JSON.stringify(selectedTask);
      });

      if (changed) {
        alert("다른 탭에서 변경된 할 일이 있습니다. 목록을 다시 확인해주세요.");
        return false;
      }

      const ids = selectedTasks.map((task) => String(task.id));

      tasks = tasks.filter((task) => !ids.includes(String(task.id)));

      // 한 번만 저장하고 화면을 갱신
      return saveAndRender();
    },

    // 할 일 삭제
    remove(id) {
      const nextTasks = tasks.filter((item) => String(item.id) !== String(id));

      if (nextTasks.length === tasks.length) {
        return false;
      }

      tasks = nextTasks;

      return saveAndRender();
    },
  };

  // ==========================================
  // 6. 상태 변경 및 체크리스트 처리
  // ==========================================

  const todoContainer = document.querySelector(".todo_container");

  todoContainer?.addEventListener("change", (event) => {
    const card = event.target.closest(".task_card");

    if (!card) return;

    const id = card.dataset.id;

    const task = tasks.find((item) => String(item.id) === String(id));

    if (!task) return;

    // 상태 변경
    if (event.target.matches(".task_status")) {
      setTaskStatus(task, event.target.value);

      saveAndRender();
    }

    // 체크리스트 변경
    if (event.target.matches(".checklist_checkbox")) {
      const index = Number(event.target.dataset.index);

      setChecklistItem(task, index, event.target.checked);

      saveAndRender();
    }
  });

  // ==========================================
  // 7. 모바일 탭 전환
  // ==========================================

  // 모바일 탭 버튼 가져오기
  const mobileTabButtons = document.querySelectorAll(".mobile_tab");

  function changeMobileTab(tab) {
    if (!columns[tab]) return;

    activeTab = tab;

    const isMobile = window.innerWidth <= 768;

    // 각 컨테이너 표시 여부 설정
    Object.entries(columns).forEach(([status, column]) => {
      if (!column) return;

      if (isMobile) {
        column.hidden = status !== tab;

        column.classList.toggle("active", status === tab);
        column.classList.toggle("is-active", status === tab);
      } else {
        column.hidden = false;

        column.classList.add("active", "is-active");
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

  // 모바일 탭 버튼 이벤트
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
  // 8. 검색 및 필터 이벤트 연결
  // ==========================================

  window.TriplyQuery.init(renderTasks);

  // ==========================================
  // 9. 초기 실행
  // ==========================================

  refreshTasks();

  changeMobileTab("pending");
});
