/* =========================================
   삭제 모달 제어 영역
========================================= */
const modalDim = document.querySelector(".modal_dim");
const modalCancelBtn = modalDim?.querySelector(".commonbutton_cancel");
const modalDeleteBtn = modalDim?.querySelector(".commonbutton_danger");

let targetTaskCard = null;

// 상단 및 각 구역의 카운트 숫자를 현재 화면에 보이는 카드 기준으로 재계산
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

  // 상단 요약 배지 숫자 업데이트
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
