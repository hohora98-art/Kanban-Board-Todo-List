/* =========================================
   삭제 모달 제어 영역
========================================= */

const modalDim = document.querySelector(".modal_dim");
const modalCancelBtn = modalDim?.querySelector(".commonbutton_cancel");
const modalDeleteBtn = modalDim?.querySelector(".commonbutton_danger");

let targetTaskCard = null;

// 상단 및 각 구역의 카운트 숫자를 현재 화면에 남은 카드 기준으로 재계산하는 함수
function refreshDomCounts() {
  // 실제 화면에 보이는 카드만 카운트
  const getVisibleCount = (selector) => {
    return [...document.querySelectorAll(selector)].filter((card) => {
      return card.getClientRects().length > 0;
    }).length;
  };

  const pending = getVisibleCount(".pending_list .task_card");
  const progress = getVisibleCount(".progress_list .task_card");
  const done = getVisibleCount(
    ".done_list .task_card, .completed_list .task_card",
  );
  const total = pending + progress + done;

  // 각 구역 헤더 숫자 업데이트
  const pendingEl = document.querySelector(".pending_count");
  const progressEl = document.querySelector(".progress_count");
  const completedEl = document.querySelector(".completed_count");

  if (pendingEl) pendingEl.textContent = pending;
  if (progressEl) progressEl.textContent = progress;
  if (completedEl) completedEl.textContent = done;

  // 상단 요약 배지([data-count]) 숫자 업데이트
  document
    .querySelectorAll('[data-count="total"]')
    .forEach((el) => (el.textContent = total));
  document
    .querySelectorAll('[data-count="todo"]')
    .forEach((el) => (el.textContent = pending));
  document
    .querySelectorAll('[data-count="doing"]')
    .forEach((el) => (el.textContent = progress));
  document
    .querySelectorAll('[data-count="done"]')
    .forEach((el) => (el.textContent = done));
}

// .delete_button 클릭 시 -> 대상 카드를 기억해 두고 모달 열기
document.addEventListener("click", (e) => {
  const deleteBtn = e.target.closest(".delete_button");
  if (deleteBtn) {
    e.stopPropagation();
    targetTaskCard = deleteBtn.closest(".task_card");
    modalDim?.classList.remove("is_hidden");
  }
});

// 모달 내 [삭제] 버튼(.commonbutton_danger) 클릭 시 -> 카드 삭제 + 빈 문구 출력 + 카운트 갱신
modalDeleteBtn?.addEventListener("click", (e) => {
  e.stopPropagation();

  if (targetTaskCard) {
    const parentList = targetTaskCard.parentElement;

    // 카드 삭제
    targetTaskCard.remove();
    targetTaskCard = null;

    // 남은 카드가 0개면 빈 안내 문구 삽입
    if (parentList && parentList.querySelectorAll(".task_card").length === 0) {
      let emptyText = "할 일이 없습니다.";
      if (parentList.classList.contains("progress_list")) {
        emptyText = "진행 중인 할 일이 없습니다.";
      } else if (
        parentList.classList.contains("done_list") ||
        parentList.classList.contains("completed_list")
      ) {
        emptyText = "완료된 할 일이 없습니다.";
      }

      parentList.innerHTML = `<p class="empty_message">${emptyText}</p>`;
    }

    // 상단 및 구역별 카운트 숫자 즉시 업데이트
    refreshDomCounts();
  }

  modalDim?.classList.add("is_hidden");
});

// [취소] 버튼 클릭 시 -> 초기화 후 모달 닫기
modalCancelBtn?.addEventListener("click", (e) => {
  e.stopPropagation();
  targetTaskCard = null;
  modalDim?.classList.add("is_hidden");
});

// 어두운 배경 바깥 클릭 시 -> 초기화 후 모달 닫기
modalDim?.addEventListener("click", (e) => {
  if (e.target === modalDim) {
    targetTaskCard = null;
    modalDim?.classList.add("is_hidden");
  }
});

document.addEventListener("DOMContentLoaded", () => {
  // ========================================
  // 모달 요소 가져오기
  // ========================================

  const detailModal = document.querySelector(".modal_detailed-view");
  const deleteModal = document.querySelector(".modal_delet");

  const addModal = document.querySelector(".modal_add:not(.modal_add--edit)");
  const editModal = document.querySelector(".modal_add--edit");

  const addButton = document.querySelector(".add-todo-btn");

  if (!detailModal || !deleteModal || !addModal || !editModal) {
    console.error("모달 HTML 요소를 찾을 수 없습니다.");
    return;
  }

  if (!window.TriplyTasks) {
    console.error(
      "TriplyTasks 데이터 연결을 찾을 수 없습니다. main.js를 확인해주세요.",
    );
    return;
  }

  let currentTaskId = null;
  let deleteTaskId = null;
  let originalTask = null; // 수정 전 데이터: 수정 창 열때 기존 데이터 기억해두는 용도
  let originalDeleteTask = null; // 삭제창 열때 기존 데이터 보관

  // ========================================
  // 공통 함수
  // ========================================

  function showModal(modal) {
    const dim = modal.closest(".modal_dim");

    if (dim) {
      dim.classList.remove("is_hidden");
    }

    modal.style.display = "flex";
    document.body.style.overflow = "hidden";
  }

  function hideModal(modal) {
    modal.style.display = "none";

    const dim = modal.closest(".modal_dim");

    if (dim) {
      dim.classList.add("is_hidden");
    }

    const openedModal = document.querySelector(
      ".modal_detailed-view[style*='flex'], " +
        ".modal_delet[style*='flex'], " +
        ".modal_add[style*='flex']",
    );

    if (!openedModal) {
      document.body.style.overflow = "";
    }
  }

  function formatDate(date) {
    if (!date) return "";

    return date.replaceAll("-", ".");
  }

  function normalizeDate(date) {
    if (!date) return "";

    const value = date.trim().replaceAll(".", "-");
    const match = value.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);

    if (!match) return "";

    const [, year, month, day] = match;

    const normalized = `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;

    const parsed = new Date(`${normalized}T00:00:00`);

    if (
      Number.isNaN(parsed.getTime()) ||
      parsed.getFullYear() !== Number(year) ||
      parsed.getMonth() + 1 !== Number(month) ||
      parsed.getDate() !== Number(day)
    ) {
      return "";
    }

    return normalized;
  }

  function getDday(date) {
    if (!date) return "";

    const target = new Date(`${date}T00:00:00`);

    if (Number.isNaN(target.getTime())) return "";

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const diff = Math.round((target.getTime() - today.getTime()) / 86400000);

    if (diff > 0) return `D-${diff}`;
    if (diff === 0) return "D-Day";

    return `D+${Math.abs(diff)}`;
  }

  function getPriorityText(priority) {
    const names = {
      low: "낮음",
      medium: "보통",
      high: "높음",
    };

    return names[priority] || "보통";
  }

  function getCategoryText(category) {
    const names = {
      transport: "교통·이동",
      accommodation: "숙소",
      supplies: "준비물",
      itinerary: "여행 일정",
    };

    return names[category] || category;
  }

  function getTask(id) {
    return window.TriplyTasks.getById(id);
  }

  // ========================================
  // 상세 보기 모달
  // ========================================

  const detailTitle = detailModal.querySelector(".modal_detailed-view__title");

  const detailDescription = detailModal.querySelector(
    ".modal_detailed-view__field--text",
  );

  const detailChecklist = detailModal.querySelector(
    ".modal_detailed-view__checklist",
  );

  const detailCategory = detailModal.querySelector(
    ".modal_detailed-view__badge--category",
  );

  const detailPriority = detailModal.querySelector(
    ".modal_detailed-view__badges .modal_detailed-view__badge--low, " +
      ".modal_detailed-view__badges .modal_detailed-view__badge--medium, " +
      ".modal_detailed-view__badges .modal_detailed-view__badge--high",
  );

  const detailDate = detailModal.querySelector(
    ".modal_detailed-view__badge--date time",
  );

  const detailDday = detailModal.querySelector(
    ".modal_detailed-view__badge--date span",
  );

  const detailUpdated = detailModal.querySelector(
    ".modal_detailed-view__updated time",
  );

  function openDetailModal(id) {
    const task = getTask(id);

    if (!task) return;

    currentTaskId = id;

    // 제목
    if (detailTitle) {
      const images = Array.from(detailTitle.querySelectorAll("img"));

      detailTitle.textContent = task.title;

      images.forEach((image) => {
        detailTitle.prepend(image);
      });
    }

    // 상세 내용
    if (detailDescription) {
      detailDescription.innerHTML = "";

      if (task.detail && task.detail.trim()) {
        task.detail.split("\n").forEach((text) => {
          if (!text.trim()) return;

          const p = document.createElement("p");
          p.textContent = text;

          detailDescription.appendChild(p);
        });
      } else {
        const p = document.createElement("p");
        p.textContent = "등록된 상세 내용이 없습니다.";

        detailDescription.appendChild(p);
      }
    }

    // 카테고리
    if (detailCategory) {
      detailCategory.textContent = getCategoryText(task.category);
    }

    // 우선순위
    if (detailPriority) {
      detailPriority.classList.remove(
        "modal_detailed-view__badge--low",
        "modal_detailed-view__badge--medium",
        "modal_detailed-view__badge--high",
      );

      const priorityClass = {
        low: "modal_detailed-view__badge--low",
        medium: "modal_detailed-view__badge--medium",
        high: "modal_detailed-view__badge--high",
      };

      detailPriority.classList.add(
        priorityClass[task.priority] || priorityClass.medium,
      );

      detailPriority.textContent = getPriorityText(task.priority);
    }

    // 완료 예정일
    if (detailDate) {
      detailDate.textContent = formatDate(task.date);
      detailDate.setAttribute("datetime", task.date || "");
    }

    // D-day
    if (detailDday) {
      detailDday.textContent = getDday(task.date);
    }

    // 마지막 수정일
    if (detailUpdated) {
      detailUpdated.textContent = task.updated ? formatDate(task.updated) : "-";
    }

    // 체크리스트
    renderDetailChecklist(task);

    showModal(detailModal);
  }

  function renderDetailChecklist(task) {
    if (!detailChecklist) return;

    detailChecklist.innerHTML = "";

    if (!task.checklist || task.checklist.length === 0) {
      const li = document.createElement("li");

      li.className = "modal_detailed-view__check-item";
      li.textContent = "등록된 체크리스트가 없습니다.";

      detailChecklist.appendChild(li);
      return;
    }

    task.checklist.forEach((item, index) => {
      const li = document.createElement("li");

      li.className = "modal_detailed-view__check-item";

      const checkbox = document.createElement("input");

      checkbox.type = "checkbox";
      checkbox.id = `detail-check-${index}`;
      checkbox.checked = item.checked;
      checkbox.dataset.index = index;

      const label = document.createElement("label");

      label.htmlFor = checkbox.id;
      label.textContent = item.text;

      li.append(checkbox, label);

      detailChecklist.appendChild(li);
    });
  }

  // 상세 보기 체크리스트 체크 상태 저장
  if (detailChecklist) {
    detailChecklist.addEventListener("change", (event) => {
      if (!event.target.matches('input[type="checkbox"]')) return;

      const task = getTask(currentTaskId);

      if (!task) return;

      const index = Number(event.target.dataset.index);

      if (!task.checklist[index]) return;

      const checklist = task.checklist.map((item, i) => ({
        ...item,
        checked: i === index ? event.target.checked : item.checked,
      }));

      let status = "pending";

      const checkedCount = checklist.filter((item) => item.checked).length;

      if (checkedCount === checklist.length && checklist.length > 0) {
        status = "done";
      } else if (checkedCount > 0) {
        status = "progress";
      }

      window.TriplyTasks.update(currentTaskId, {
        checklist,
        status,
      });

      openDetailModal(currentTaskId);
    });
  }

  // ========================================
  // 추가 / 수정 모달 체크리스트
  // ========================================

  function setupChecklist(form) {
    const input = form.querySelector(".modal_add__checklist-new");
    const addCheckbox = form.querySelector(
      ".modal_add__checklist-new-checkbox",
    );
    const checklist = form.querySelector(".modal_add__checklist");
    const inputRow = form.querySelector(".modal_add__checklist-add");

    if (!input || !addCheckbox || !checklist || !inputRow) return null;

    // 기존 고정 입력 영역 제거
    // 앞으로는 체크리스트 목록 안에서 입력 행을 직접 생성
    inputRow.remove();

    // 체크리스트 한 줄 생성
    function createRow(item = {}) {
      const li = document.createElement("li");
      li.className = "modal_add__check-item";

      // 완료 체크박스
      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.checked = Boolean(item.checked);
      checkbox.className = "modal_add__check-item-checkbox";

      // 텍스트 입력창
      const textInput = document.createElement("input");
      textInput.type = "text";
      textInput.className = "modal_add__check-item-input";
      textInput.placeholder = "체크리스트 항목을 입력하세요.";
      textInput.maxLength = 80;
      textInput.value = item.text || "";

      // 삭제 버튼
      const removeButton = document.createElement("button");
      removeButton.type = "button";
      removeButton.className = "modal_add__remove";
      removeButton.textContent = "삭제";

      li.append(checkbox, textInput, removeButton);

      return li;
    }

    // 체크리스트 전체 출력
    function render(items = []) {
      checklist.innerHTML = "";

      // 저장된 항목들 출력
      items.forEach((item) => {
        checklist.appendChild(createRow(item));
      });

      // 항상 마지막에 새 입력 행 추가
      checklist.appendChild(createRow());
    }

    // 저장할 데이터 가져오기
    function getItems() {
      return Array.from(checklist.querySelectorAll(".modal_add__check-item"))
        .map((li) => ({
          text: li.querySelector(".modal_add__check-item-input").value.trim(),
          checked: li.querySelector(".modal_add__check-item-checkbox").checked,
        }))
        .filter((item) => item.text !== "");
    }

    // Enter를 누르면 바로 아래에 새 입력 행 생성
    checklist.addEventListener("keydown", (event) => {
      if (
        event.key !== "Enter" ||
        !event.target.matches(".modal_add__check-item-input")
      ) {
        return;
      }

      event.preventDefault();

      const currentRow = event.target.closest(".modal_add__check-item");
      const text = event.target.value.trim();

      if (!text) return;

      // 이미 다음 행이 있다면 새 행을 중복 생성하지 않음
      const nextRow = currentRow.nextElementSibling;

      if (
        nextRow &&
        nextRow.querySelector(".modal_add__check-item-input")?.value.trim() ===
          ""
      ) {
        nextRow.querySelector(".modal_add__check-item-input").focus();
        return;
      }

      const newRow = createRow();

      currentRow.after(newRow);

      newRow.querySelector(".modal_add__check-item-input").focus();
    });

    // 체크리스트 항목 삭제
    checklist.addEventListener("click", (event) => {
      const button = event.target.closest(".modal_add__remove");

      if (!button) return;

      button.closest(".modal_add__check-item").remove();

      // 입력 행이 하나도 없으면 새 입력 행 생성
      if (!checklist.querySelector(".modal_add__check-item")) {
        checklist.appendChild(createRow());
      }
    });

    return {
      render,
      getItems,
    };
  }

  // 체크리스트 초기화
  const addChecklist = setupChecklist(addModal);
  const editChecklist = setupChecklist(editModal);

  // ========================================
  // 추가 / 수정 모달 열기
  // ========================================

  function resetForm(form) {
    form.reset();

    const counts = form.querySelectorAll(".modal_add__count");

    counts.forEach((count) => {
      count.textContent = "0/" + (count.textContent.split("/")[1] || "50자");
    });
  }

  function openAddModal() {
    resetForm(addModal);

    addChecklist?.render([]);

    showModal(addModal);
  }

  function openEditModal(id) {
    const task = getTask(id);

    if (!task) return;

    currentTaskId = id;
    originalTask = JSON.stringify(task);

    resetForm(editModal);

    editModal.elements.title.value = task.title || "";
    editModal.elements.detail.value = task.detail || "";
    editModal.elements.category.value = task.category;
    editModal.elements.date.value = task.date || "";

    const priorityInput = editModal.querySelector(
      `input[name="priority"][value="${task.priority}"]`,
    );

    if (priorityInput) {
      priorityInput.checked = true;
    }

    editChecklist?.render(Array.isArray(task.checklist) ? task.checklist : []);

    hideModal(detailModal);

    showModal(editModal);
  }

  // ========================================
  // 추가 / 수정 모달 저장
  // ========================================

  function getFormData(form, checklist) {
    const category = form.querySelector('[name="category"]').value;

    return {
      title: form.querySelector('[name="title"]').value.trim(),
      detail: form.querySelector('[name="detail"]').value.trim(),
      category,
      priority:
        form.querySelector('input[name="priority"]:checked')?.value || "medium",
      date: normalizeDate(form.querySelector('[name="date"]').value),
      checklist: checklist ? checklist.getItems() : [],
    };
  }

  // 새 할 일 저장
  addModal.addEventListener("submit", (event) => {
    event.preventDefault();

    const data = getFormData(addModal, addChecklist);

    if (!data.title) {
      alert("할 일 제목을 작성해주세요.");
      addModal.querySelector('[name="title"]').focus();
      return;
    }

    const result = window.TriplyTasks.add(data);

    // 저장 실패시 입력값 유지 하도록 로직 추가
    if (!result) return;

    hideModal(addModal);
    resetForm(addModal);
    addChecklist?.render([]);
  });

  // 기존 할 일 수정 저장
  editModal.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!currentTaskId) return;

    const data = getFormData(editModal, editChecklist);

    if (!data.title) {
      alert("할 일 제목을 작성해주세요.");
      editModal.querySelector('[name="title"]').focus();
      return;
    }

    // 현재 저장되어있는 데이터 가져오기
    const currentTask = getTask(currentTaskId);

    // 수정창 열었을때랑 데이터가 달라졌는지 확인
    if (originalTask !== JSON.stringify(currentTask)) {
      alert("다른 탭에서 수정하거나 삭제한 할 일입니다. 다시 확인해주세요.");
      return;
    }

    const result = window.TriplyTasks.update(currentTaskId, data);

    if (!result) return;

    hideModal(editModal);
    currentTaskId = null;
    originalTask = null;
  });

  // // ========================================
  // // 삭제 확인 모달
  // // ========================================

  const deleteName = deleteModal.querySelector(".modal_delet__name");

  const deleteConfirmButton = deleteModal.querySelector(".commonbutton_danger");

  function openDeleteModal(id) {
    const task = getTask(id);

    if (!task) return;

    deleteTaskId = id;
    originalDeleteTask = JSON.stringify(task);

    if (deleteName) {
      deleteName.textContent = task.title;
    }

    showModal(deleteModal);
  }

  deleteConfirmButton?.addEventListener("click", () => {
    if (!deleteTaskId) return;

    const currentTask = getTask(deleteTaskId);

    // 다른 탭에서 이미 삭제한 경우
    if (!currentTask) {
      alert("이미 삭제된 할 일입니다.");
    }

    // 삭제창을 열어둔 사이에 내용이 변경된 경우
    else if (originalDeleteTask !== JSON.stringify(currentTask)) {
      alert("다른 탭에서 수정한 할 일입니다. 다시 확인해주세요.");
    }

    // 변경사항이 없으면 삭제 진행
    else {
      const result = window.TriplyTasks.remove(deleteTaskId);

      if (!result) return;
    }

    originalDeleteTask = null;

    deleteTaskId = null;

    hideModal(deleteModal);
    hideModal(editModal);
    hideModal(detailModal);
  });

  // ========================================
  // 모달 닫기 버튼
  // ========================================

  detailModal
    .querySelectorAll(".modal_detailed-view__close, .commonbutton_cancel")
    .forEach((button) => {
      button.addEventListener("click", () => {
        hideModal(detailModal);
      });
    });

  [addModal, editModal].forEach((modal) => {
    modal
      .querySelectorAll(".modal_add__close, .commonbutton_cancel")
      .forEach((button) => {
        button.addEventListener("click", () => {
          hideModal(modal);
        });
      });
  });

  deleteModal
    .querySelector(".commonbutton_cancel")
    .addEventListener("click", () => {
      deleteTaskId = null;
      hideModal(deleteModal);
    });

  // 삭제 모달 배경 클릭시 닫기
  const deleteDim = deleteModal.closest(".modal_dim");

  deleteDim.addEventListener("click", (event) => {
    if (event.target === deleteDim) {
      deleteTaskId = null;
      hideModal(deleteModal);
    }
  });

  // 수정 모달 안의 삭제 버튼
  editModal
    .querySelector(".commonbutton_delete")
    ?.addEventListener("click", () => {
      openDeleteModal(currentTaskId);
    });

  // 상세 보기 모달의 수정 버튼
  detailModal
    .querySelector(".modal_detailed-view__buttons .commonbutton_save")
    ?.addEventListener("click", () => {
      if (!currentTaskId) return;

      openEditModal(currentTaskId);
    });

  // ========================================
  // 카드 클릭 / 수정 / 삭제 이벤트
  // ========================================

  document.addEventListener("click", (event) => {
    const target = event.target instanceof Element ? event.target : null;

    if (!target) return;

    const card = target.closest(".task_card");

    if (!card) return;

    const id = card.dataset.id;

    // 수정 버튼
    if (target.closest(".edit_button")) {
      event.stopPropagation();
      openEditModal(id);
      return;
    }

    // 삭제 버튼
    if (target.closest(".delete_button")) {
      event.stopPropagation();
      openDeleteModal(id);
      return;
    }

    // 체크박스, 상태 변경, 버튼 클릭은 상세 보기 제외
    if (target.closest("button, input, label, select, a")) {
      return;
    }

    openDetailModal(id);
  });

  // 새 할 일 추가 버튼
  if (addButton) {
    addButton.addEventListener("click", openAddModal);
  }

  // ========================================
  // 바깥 영역 클릭 / ESC 닫기
  // ========================================

  [detailModal, deleteModal, addModal, editModal].forEach((modal) => {
    modal.addEventListener("click", (event) => {
      if (event.target === modal) {
        hideModal(modal);
      }
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;

    [detailModal, deleteModal, addModal, editModal].forEach((modal) => {
      if (modal.style.display === "flex") {
        hideModal(modal);
      }
    });
  });

  // ========================================
  // 입력 글자 수 표시
  // ========================================

  [addModal, editModal].forEach((form) => {
    const fields = form.querySelectorAll(
      'input[name="title"], textarea[name="detail"]',
    );

    fields.forEach((field) => {
      field.addEventListener("input", () => {
        const count = field
          .closest(".modal_add__group")
          ?.querySelector(".modal_add__count");

        if (!count) return;

        count.textContent = `${field.value.length}/${field.maxLength}자`;
      });
    });
  });
});
