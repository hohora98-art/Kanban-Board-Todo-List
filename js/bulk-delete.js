// 상태별 할 일 선택 삭제

window.TriplyBulkDelete = (() => {
  const trashIcon = `
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M3.5 5H12.5M6.5 5V3.5H9.5V5M5 5L5.5 12.5H10.5L11 5M7 7V10.5M9 7V10.5" stroke-linecap="round" stroke-linejoin="round" stroke="currentColor"/>
    </svg>`;

  const warningIcon = `
    <svg width="44" height="44" viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect width="44" height="44" rx="12" fill="#FFF0EB"/>
      <path d="M20.1217 23.4382C20.2126 24.3398 20.3643 25.0109 20.5766 25.4516C20.7888 25.8923 21.1682 26.1128 21.7149 26.113C21.8174 26.113 21.9095 26.0968 22.0008 26.0802C22.0928 26.0968 22.1837 26.113 22.2859 26.113C22.8316 26.1128 23.211 25.8923 23.4241 25.4516C23.636 25.0109 23.7874 24.3398 23.8783 23.4382L24.3636 16.4785C24.4545 15.1218 24.5 14.1481 24.5 13.5574C24.5 12.7528 24.2805 12.1256 23.8415 11.6758C23.4007 11.2255 22.8217 11.0002 22.1044 11C22.0669 11 22.0379 11.0083 22.0015 11.0097C21.9651 11.0083 21.9358 11 21.8986 11C21.1806 11 20.6017 11.2253 20.1619 11.6758C19.7224 12.1259 19.5026 12.7532 19.5026 13.5578C19.5026 14.1485 19.5481 15.1222 19.639 16.4788L20.124 23.4382M22.0154 28.6546C21.3207 28.6551 20.7276 28.8656 20.2363 29.2861C19.7454 29.7086 19.5 30.2196 19.5 30.8192C19.5 31.4985 19.7481 32.0312 20.2442 32.4174C20.7415 32.8049 21.3208 33 21.9816 33C22.6553 32.9995 23.243 32.8081 23.7449 32.4257C24.2472 32.043 24.4962 31.5076 24.4962 30.8188C24.4962 30.2192 24.2562 29.7082 23.7761 29.2857C23.2968 28.8659 22.7096 28.6546 22.0139 28.6546" fill="#BE212F"/>
    </svg>`;

  const columns = {
    pending: document.querySelector(".pending_column"),
    progress: document.querySelector(".progress_column"),
    done: document.querySelector(".completed_column"),
  };

  const buttons = {};

  let visibleTasks = [];
  let modalTasks = [];
  let previousButton = null;
  let previousOverflow = "";

  // ==========================================
  // 선택 삭제 버튼을 각 목록 헤더에 추가
  // ==========================================

  Object.entries(columns).forEach(([status, column]) => {
    const header = column?.querySelector(".todo_header");

    if (!header) return;

    header.classList.add("bulk-delete-header");

    const button = document.createElement("button");

    button.type = "button";
    button.className = "bulk-delete-button";

    button.innerHTML = `${trashIcon}<span>선택 삭제</span>`;

    button.setAttribute("aria-label", `${STATUS_NAMES[status]} 선택 삭제`);

    button.disabled = true;

    button.addEventListener("click", () => {
      openModal(status, button);
    });

    header.appendChild(button);

    buttons[status] = button;
  });

  // ==========================================
  // 선택 삭제 및 최종 확인 모달 생성
  // ==========================================

  const dim = document.createElement("div");

  dim.className = "bulk-delete-dim";
  dim.hidden = true;

  dim.innerHTML = `
    <section
      class="bulk-delete-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bulk-delete-title"
    >
      <header class="bulk-delete-modal-header">
        <div>
          <h2 id="bulk-delete-title">
            ${trashIcon}
            <span></span>
          </h2>

          <p>삭제할 항목을 선택해 주세요.</p>
        </div>

        <button
          type="button"
          class="bulk-delete-close"
          aria-label="닫기"
        >
          ×
        </button>
      </header>

      <div class="bulk-delete-body">

        <div class="bulk-delete-tools">

          <label class="bulk-delete-all">
            <input
              type="checkbox"
              class="bulk-delete-select-all"
            />

            <span>전체 선택 (0개)</span>
          </label>

          <button
            type="button"
            class="bulk-delete-reset"
          >
            ↻ 초기화
          </button>

        </div>

        <div class="bulk-delete-list"></div>

        <p
          class="bulk-delete-count"
          aria-live="polite"
        >
          총 0개 선택됨
        </p>

      </div>

      <footer class="bulk-delete-actions">

        <button
          type="button"
          class="bulk-delete-cancel"
        >
          취소
        </button>

        <button
          type="button"
          class="bulk-delete-next bulk-delete-danger"
          disabled
        >
          선택 삭제 (0)
        </button>

      </footer>

    </section>

    <section
      class="bulk-delete-modal bulk-delete-confirm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bulk-delete-confirm-title"
      hidden
    >

      ${warningIcon}

      <h2 id="bulk-delete-confirm-title">
        정말 삭제할까요?
      </h2>

      <div class="bulk-delete-actions">

        <button
          type="button"
          class="bulk-delete-back"
        >
          취소
        </button>

        <button
          type="button"
          class="bulk-delete-submit bulk-delete-danger"
        >
          삭제
        </button>

      </div>

    </section>
  `;

  document.body.appendChild(dim);

  // ==========================================
  // 모달 요소 가져오기
  // ==========================================

  const modal = dim.querySelector(".bulk-delete-modal");

  const confirmModal = dim.querySelector(".bulk-delete-confirm");

  const title = dim.querySelector("#bulk-delete-title span");

  const selectAll = dim.querySelector(".bulk-delete-select-all");

  const allText = dim.querySelector(".bulk-delete-all span");

  const resetButton = dim.querySelector(".bulk-delete-reset");

  const list = dim.querySelector(".bulk-delete-list");

  const count = dim.querySelector(".bulk-delete-count");

  const nextButton = dim.querySelector(".bulk-delete-next");

  const backButton = dim.querySelector(".bulk-delete-back");

  const submitButton = dim.querySelector(".bulk-delete-submit");

  // ==========================================
  // 선택 삭제 버튼 활성화 및 비활성화
  // ==========================================

  function refresh(filteredTasks) {
    visibleTasks = filteredTasks;

    Object.entries(buttons).forEach(([status, button]) => {
      button.disabled = !visibleTasks.some((task) => task.status === status);
    });
  }

  // 체크박스 목록 가져오기
  function getCheckboxes() {
    return Array.from(list.querySelectorAll('input[type="checkbox"]'));
  }

  // 선택한 할 일 가져오기
  function getSelectedTasks() {
    const ids = getCheckboxes()
      .filter((checkbox) => checkbox.checked)
      .map((checkbox) => checkbox.value);

    return modalTasks.filter((task) => ids.includes(String(task.id)));
  }

  // ==========================================
  // 전체 선택 및 개별 선택 상태 갱신
  // ==========================================

  function updateSelection() {
    const total = getCheckboxes().length;
    const selected = getSelectedTasks().length;

    selectAll.checked = total > 0 && selected === total;

    selectAll.indeterminate = selected > 0 && selected < total;

    selectAll.disabled = total === 0;

    resetButton.disabled = selected === 0;

    nextButton.disabled = selected === 0;

    nextButton.textContent = `선택 삭제 (${selected})`;

    count.textContent = `총 ${selected}개 선택됨`;

    allText.textContent = `전체 선택 (${total}개)`;
  }

  // ==========================================
  // 해당 상태의 선택 삭제 모달 열기
  // ==========================================

  function openModal(status, button) {
    modalTasks = visibleTasks
      .filter((task) => task.status === status)
      .map((task) => window.TriplyTasks.getById(task.id))
      .filter(Boolean);

    if (modalTasks.length === 0) return;

    previousButton = button;

    previousOverflow = document.body.style.overflow;

    title.textContent = `${STATUS_NAMES[status]} 선택 삭제`;

    list.dataset.status = status;

    list.innerHTML = "";

    // 해당 상태의 카드 목록 생성
    modalTasks.forEach((task) => {
      const row = document.createElement("label");

      row.className = "bulk-delete-item";

      // 선택 체크박스
      const checkbox = document.createElement("input");

      checkbox.type = "checkbox";
      checkbox.value = String(task.id);

      // 할 일 제목
      const name = document.createElement("span");

      name.className = "bulk-delete-name";
      name.textContent = task.title;

      // 완료 예정일
      const date = document.createElement("span");

      date.className = "bulk-delete-date";

      date.textContent = (task.date || "").replaceAll("-", ".");

      row.append(checkbox, name, date);

      list.appendChild(row);
    });

    updateSelection();

    confirmModal.hidden = true;

    modal.hidden = false;

    dim.hidden = false;

    document.body.style.overflow = "hidden";

    selectAll.focus();
  }

  // ==========================================
  // 모달 닫기
  // ==========================================

  function closeModal() {
    dim.hidden = true;

    confirmModal.hidden = true;

    modal.hidden = false;

    modalTasks = [];

    list.innerHTML = "";

    updateSelection();

    document.body.style.overflow = previousOverflow;

    // 모달을 열었던 버튼으로 포커스 이동
    if (previousButton && !previousButton.disabled) {
      previousButton.focus();
    } else {
      document.querySelector(".add-todo-btn")?.focus();
    }
  }

  // ==========================================
  // 전체 선택 / 개별 선택 / 초기화
  // ==========================================

  // 전체 선택
  selectAll.addEventListener("change", () => {
    getCheckboxes().forEach((checkbox) => {
      checkbox.checked = selectAll.checked;
    });

    updateSelection();
  });

  // 개별 선택
  list.addEventListener("change", updateSelection);

  // 초기화
  resetButton.addEventListener("click", () => {
    getCheckboxes().forEach((checkbox) => {
      checkbox.checked = false;
    });

    updateSelection();
  });

  // ==========================================
  // 최종 삭제 확인 모달
  // ==========================================

  nextButton.addEventListener("click", () => {
    if (getSelectedTasks().length === 0) return;

    modal.hidden = true;

    confirmModal.hidden = false;

    backButton.focus();
  });

  // 최종 확인 취소 시 기존 체크 상태 유지
  function backToSelection() {
    confirmModal.hidden = true;

    modal.hidden = false;

    nextButton.focus();
  }

  backButton.addEventListener("click", backToSelection);

  // 최종 삭제
  submitButton.addEventListener("click", () => {
    const selectedTasks = getSelectedTasks();

    if (selectedTasks.length === 0) return;

    // 저장 성공시에만 모달 닫기
    if (window.TriplyTasks.removeSelected(selectedTasks)) {
      closeModal();
    }
  });

  // ==========================================
  // 닫기 및 취소 버튼
  // ==========================================

  dim.querySelector(".bulk-delete-close").addEventListener("click", closeModal);

  dim
    .querySelector(".bulk-delete-cancel")
    .addEventListener("click", closeModal);

  function cancelCurrentModal() {
    if (!confirmModal.hidden) {
      backToSelection();
    } else {
      closeModal();
    }
  }

  // 모달 바깥 클릭
  dim.addEventListener("click", (event) => {
    if (event.target === dim) {
      cancelCurrentModal();
    }
  });

  // ESC 키 및 키보드 이동
  document.addEventListener("keydown", (event) => {
    if (dim.hidden) return;

    if (event.key === "Escape") {
      cancelCurrentModal();
    }

    // 모달 안에서 키보드 Tab 이동 유지
    if (event.key === "Tab") {
      const activeModal = confirmModal.hidden ? modal : confirmModal;

      const fields = activeModal.querySelectorAll(
        "button:not(:disabled), input:not(:disabled)",
      );

      const first = fields[0];

      const last = fields[fields.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();

        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();

        first.focus();
      }
    }
  });

  return {
    refresh,
  };
})();
