// query.js
// ==========================================
// 검색 및 필터 관리
// ==========================================

window.TriplyQuery = (() => {
  let selectedCategory = "all";
  let selectedPriority = "all";
  let searchKeyword = "";

  function filterTasks(tasks) {
    return tasks.filter((task) => {
      const matchesCategory =
        selectedCategory === "all" || task.category === selectedCategory;

      const matchesPriority =
        selectedPriority === "all" || task.priority === selectedPriority;

      const matchesSearch =
        String(task.title || "")
          .toLowerCase()
          .includes(searchKeyword) ||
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
  }

  function init(onChange) {
    // 검색 요소
    const searchInput = document.querySelector(".search-message");
    const searchBtn = document.querySelector("#searchBtn");

    // 검색 초기화
    function resetSearch() {
      if (!searchInput || !searchBtn) return;

      searchInput.value = "";
      searchKeyword = "";

      onChange();

      searchBtn.classList.remove("active");
      searchInput.focus();
    }

    // 검색 실행
    function searchDestination() {
      if (!searchInput || !searchBtn) return;

      const keyword = searchInput.value.trim();

      // 검색어가 비어 있으면 초기 화면으로 복원
      if (keyword === "") {
        resetSearch();
        return;
      }

      searchKeyword = keyword.toLowerCase();

      onChange();
      searchBtn.classList.add("active");
    }

    // 검색 버튼
    searchBtn?.addEventListener("click", () => {
      if (searchInput.value.trim() === "") {
        resetSearch();
      } else if (searchBtn.classList.contains("active")) {
        resetSearch();
      } else {
        searchDestination();
      }
    });

    // Enter 키
    searchInput?.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        searchDestination();
      }
    });

    // 카테고리 필터
    const categoryFilter = document.querySelector(".category-filter");

    if (categoryFilter) {
      const buttons = categoryFilter.querySelectorAll("button");

      buttons.forEach((button) => {
        button.addEventListener("click", () => {
          selectedCategory = button.dataset.category || "all";

          buttons.forEach((item) => {
            item.setAttribute("aria-pressed", "false");
            item.classList.remove("is-active");
          });

          button.setAttribute("aria-pressed", "true");
          button.classList.add("is-active");

          onChange();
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

    // 우선순위 필터
    const prioritySelect = document.querySelector(".priority-filter select");

    prioritySelect?.addEventListener("change", () => {
      selectedPriority = prioritySelect.value;
      onChange();
    });
  }

  return {
    init,
    filterTasks,
  };
})();
