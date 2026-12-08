/* =========================================
   캐리어싸 - 환율 API 및 환율 계산기
   Frankfurter API v2
========================================= */

document.addEventListener("DOMContentLoaded", () => {
  const API_BASE = "https://api.frankfurter.dev/v2";

  // 국가별 통화 정보
  const COUNTRY_DATA = {
    KR: { name: "대한민국", currency: "KRW", symbol: "₩" },
    JP: { name: "일본", currency: "JPY", symbol: "¥" },
    TW: { name: "대만", currency: "TWD", symbol: "NT$" },
    VN: { name: "베트남", currency: "VND", symbol: "₫" },
    TH: { name: "태국", currency: "THB", symbol: "฿" },
    SG: { name: "싱가포르", currency: "SGD", symbol: "S$" },
    US: { name: "미국", currency: "USD", symbol: "$" },
    FR: { name: "프랑스", currency: "EUR", symbol: "€" },
  };

  // 마지막으로 선택한 국가를 브라우저에 저장
  const SAVED_COUNTRY_KEY = "carrier_country";

  const savedCountry = localStorage.getItem(SAVED_COUNTRY_KEY);

  // 저장된 국가가 있으면 불러오고, 없으면 대한민국으로 설정
  let currentCountry = COUNTRY_DATA[savedCountry] ? savedCountry : "KR";
  // 1외화당 원화 환율
  let currentRate = 1;

  // 환율 캐시
  const rateCache = {};

  // HTML 요소
  const countryForm = document.querySelector(".country-select-dropdown");

  const locationButton = document.querySelector(".location-btn");

  const locationText = document.querySelector(".location-text");

  const exchangeCard = document.querySelector(".side_exchange");

  const exchangeText = exchangeCard?.querySelector("p");

  /* =========================================
     1. 숫자 포맷
  ========================================= */

  function formatNumber(value, currency = "KRW") {
    return new Intl.NumberFormat("ko-KR", {
      maximumFractionDigits: 2,
      minimumFractionDigits: 0,
    }).format(value);
  }

  /* =========================================
     2. 국가명 화면 업데이트
  ========================================= */

  function updateCountryName() {
    const country = COUNTRY_DATA[currentCountry];

    if (!country) return;

    // 상단 여행 국가명 변경
    if (locationText) {
      locationText.textContent = `${country.name} · ${currentCountry}`;
    }

    // 접근성 레이블 변경
    if (locationButton) {
      locationButton.setAttribute(
        "aria-label",
        `여행 국가 변경 (현재: ${country.name})`,
      );
    }

    // 국가 선택 모달의 라디오 버튼 변경
    document.querySelectorAll('input[name="country"]').forEach((radio) => {
      radio.checked = radio.value === currentCountry;
    });
  }

  /* =========================================
     3. Frankfurter 최신 환율 가져오기
  ========================================= */

  async function getExchangeRate(currency) {
    if (currency === "KRW") {
      return {
        rate: 1,
        date: new Date().toISOString().slice(0, 10),
      };
    }

    // 이미 조회한 환율은 재사용
    if (rateCache[currency]) {
      return rateCache[currency];
    }

    const url = `${API_BASE}/rate/${currency}/KRW`;

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`환율 API 오류: ${response.status}`);
    }

    const data = await response.json();

    if (!data || typeof data.rate !== "number" || !Number.isFinite(data.rate)) {
      throw new Error("올바르지 않은 환율 데이터입니다.");
    }

    const result = {
      rate: data.rate,
      date: data.date,
    };

    rateCache[currency] = result;

    return result;
  }

  /* =========================================
     4. 사이드바 환율 정보 업데이트
  ========================================= */

  async function updateExchangeCard() {
    if (!exchangeText) return;

    const country = COUNTRY_DATA[currentCountry];

    if (!country) return;

    exchangeText.textContent = "환율 정보를 불러오는 중...";

    try {
      const data = await getExchangeRate(country.currency);

      currentRate = data.rate;

      if (currentCountry === "KR") {
        exchangeText.textContent = "₩ KRW (대한민국)";
      } else {
        exchangeText.textContent = `1 ${country.currency} = ${formatNumber(data.rate)} KRW`;
      }

      // 환율 기준일 표시
      exchangeText.title = `환율 기준일: ${data.date}`;

      // 계산기 모달도 최신 환율로 업데이트
      updateCalculator();
    } catch (error) {
      console.error("환율 조회 실패:", error);

      exchangeText.textContent = "환율 정보를 불러올 수 없습니다.";

      currentRate = null;
    }
  }

  /* =========================================
     5. 환율 계산기 모달 HTML 생성
  ========================================= */

  function createCalculatorModal() {
    // 이미 생성되어 있다면 중복 생성 방지
    if (document.querySelector(".exchange-modal-dim")) {
      return;
    }

    const modalHTML = `
      <div class="exchange-modal-dim is_hidden">

        <section
          class="exchange-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="exchange-modal-title"
        >

          <header class="exchange-modal__header">
            <h2 id="exchange-modal-title">
              환율 계산기
            </h2>

            <button
              type="button"
              class="exchange-modal__close"
              aria-label="환율 계산기 닫기"
            >
              ×
            </button>
          </header>

          <div class="exchange-modal__body">

            <p class="exchange-modal__country">
              여행 국가: 대한민국
            </p>

            <div class="exchange-modal__rate">
              환율 정보를 불러오는 중...
            </div>

            <div class="exchange-modal__field">
              <label for="exchange-krw">
                대한민국 원화 (KRW)
              </label>

              <div class="exchange-modal__input-wrap">
                <span>₩</span>

                <input
                  type="number"
                  id="exchange-krw"
                  value="10000"
                  min="0"
                  step="any"
                  placeholder="금액 입력"
                />
              </div>
            </div>

            <div class="exchange-modal__arrow">
              ↕
            </div>

            <div class="exchange-modal__field">
              <label
                class="exchange-modal__foreign-label"
                for="exchange-foreign"
              >
                현지 통화
              </label>

              <div class="exchange-modal__input-wrap">
                <span class="exchange-modal__symbol">₩</span>

                <input
                  type="number"
                  id="exchange-foreign"
                  value="10000"
                  min="0"
                  step="any"
                  placeholder="금액 입력"
                />
              </div>
            </div>

            <p class="exchange-modal__date">
              환율 기준일 확인 중...
            </p>

            <p class="exchange-modal__notice">
              본 환율은 참고용 기준 환율입니다.
            </p>

          </div>
        </section>
      </div>
    `;

    document.body.insertAdjacentHTML("beforeend", modalHTML);

    // 기본 모달 스타일
    const style = document.createElement("style");

    style.textContent = `
      .exchange-modal-dim {
        position: fixed;
        inset: 0;
        z-index: 9999;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 20px;
        background: rgba(0,0,0,0.45);
      }

      .exchange-modal-dim.is_hidden {
        display: none;
      }

      .exchange-modal {
        position: relative;
        width: 100%;
        max-width: 420px;
        padding: 24px;
        border-radius: 18px;
        background: var(--bg-color, #fff);
        color: var(--text-color, #222);
        box-shadow: 0 10px 40px rgba(0,0,0,0.15);
      }

      .exchange-modal__header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 22px;
      }

      .exchange-modal__header h2 {
        margin: 0;
        font-size: 20px;
      }

      .exchange-modal__close {
        border: 0;
        background: transparent;
        font-size: 28px;
        cursor: pointer;
      }

      .exchange-modal__country {
        margin-bottom: 12px;
        font-weight: 700;
      }

      .exchange-modal__rate {
        margin-bottom: 20px;
        padding: 12px;
        border-radius: 10px;
        background: rgba(125,205,243,0.15);
        text-align: center;
        font-size: 14px;
      }

      .exchange-modal__field {
        display: flex;
        flex-direction: column;
        gap: 9px;
        margin-bottom: 12px;
      }

      .exchange-modal__field label {
        font-size: 13px;
        font-weight: 600;
      }

      .exchange-modal__input-wrap {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 14px;
        border: 1px solid #ddd;
        border-radius: 10px;
      }

      .exchange-modal__input-wrap input {
        width: 100%;
        min-width: 0;
        border: 0;
        outline: none;
        background: transparent;
        color: inherit;
        font-size: 18px;
      }

      .exchange-modal__arrow {
        margin: 8px 0;
        text-align: center;
        color: #2389c1;
        font-size: 22px;
      }

      .exchange-modal__date,
      .exchange-modal__notice {
        margin-top: 14px;
        font-size: 12px;
        color: #888;
      }

      @media (max-width: 480px) {
        .exchange-modal {
          padding: 20px;
        }
      }
    `;

    document.head.appendChild(style);

    bindCalculatorEvents();
  }

  /* =========================================
     6. 계산기 이벤트 연결
  ========================================= */

  function bindCalculatorEvents() {
    const krwInput = document.querySelector("#exchange-krw");
    const foreignInput = document.querySelector("#exchange-foreign");

    const closeButton = document.querySelector(".exchange-modal__close");

    const modalDim = document.querySelector(".exchange-modal-dim");

    // 원화 입력 → 외화 자동 변환
    krwInput.addEventListener("input", () => {
      if (krwInput.value === "") {
        foreignInput.value = "";
        return;
      }

      const amount = Number(krwInput.value);

      if (currentRate === null || currentRate <= 0) return;

      foreignInput.value = (amount / currentRate).toFixed(2);
    });

    // 외화 입력 → 원화 자동 변환
    foreignInput.addEventListener("input", () => {
      if (foreignInput.value === "") {
        krwInput.value = "";
        return;
      }

      const amount = Number(foreignInput.value);

      if (currentRate === null || currentRate <= 0) return;

      krwInput.value = (amount * currentRate).toFixed(2);
    });
    // 닫기 버튼
    closeButton.addEventListener("click", closeCalculator);

    // 배경 클릭 시 닫기
    modalDim.addEventListener("click", (event) => {
      if (event.target === modalDim) {
        closeCalculator();
      }
    });

    // ESC 키로 닫기
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeCalculator();
      }
    });
  }

  /* =========================================
     7. 계산기 정보 업데이트
  ========================================= */

  function updateCalculator() {
    const country = COUNTRY_DATA[currentCountry];

    if (!country) return;

    const countryName = document.querySelector(".exchange-modal__country");

    const rateText = document.querySelector(".exchange-modal__rate");

    const foreignLabel = document.querySelector(
      ".exchange-modal__foreign-label",
    );

    const foreignSymbol = document.querySelector(".exchange-modal__symbol");

    const dateText = document.querySelector(".exchange-modal__date");

    const krwInput = document.querySelector("#exchange-krw");
    const foreignInput = document.querySelector("#exchange-foreign");

    if (!countryName) return;

    countryName.textContent = `여행 국가: ${country.name}`;

    foreignLabel.textContent = `${country.name} 현지 통화 (${country.currency})`;

    foreignSymbol.textContent = country.symbol;

    if (currentRate === null) {
      rateText.textContent = "환율 정보를 확인할 수 없습니다.";
      return;
    }

    rateText.textContent = `1 ${country.currency} = ${formatNumber(currentRate)} KRW`;

    if (dateText) {
      dateText.textContent = `환율 기준일: ${rateCache[country.currency]?.date || "확인 중"}`;
    }

    if (krwInput && foreignInput) {
      if (krwInput.value === "") {
        foreignInput.value = "";
      } else {
        const amount = Number(krwInput.value);

        foreignInput.value = (amount / currentRate).toFixed(2);
      }
    }
  }

  /* =========================================
     8. 계산기 열기 / 닫기
  ========================================= */

  function openCalculator() {
    const modal = document.querySelector(".exchange-modal-dim");

    if (!modal) return;

    modal.classList.remove("is_hidden");

    updateCalculator();

    // 환율이 아직 없다면 다시 조회
    if (currentRate === null) {
      updateExchangeCard();
    }
  }

  function closeCalculator() {
    const modal = document.querySelector(".exchange-modal-dim");

    modal?.classList.add("is_hidden");
  }

  /* =========================================
     9. 국가 변경
  ========================================= */

  async function changeCountry(countryCode) {
    if (!COUNTRY_DATA[countryCode]) return;

    currentCountry = countryCode;
    // 선택한 국가 브라우저에 저장
    localStorage.setItem(SAVED_COUNTRY_KEY, countryCode);

    // 국가명 먼저 변경
    updateCountryName();

    // 기존 환율 초기화
    currentRate = null;

    // 환율 정보 다시 불러오기
    await updateExchangeCard();

    // 계산기 국가 정보 갱신
    updateCalculator();
  }

  /* =========================================
     10. 국가 선택 저장 버튼
  ========================================= */

  if (countryForm) {
    countryForm.addEventListener(
      "submit",
      (event) => {
        event.preventDefault();

        const selectedCountry = countryForm.querySelector(
          'input[name="country"]:checked',
        );

        if (!selectedCountry) return;

        changeCountry(selectedCountry.value);

        // 국가 선택창 닫기
        countryForm.classList.remove("active");
        countryForm.classList.add("is_hidden");
      },
      true,
    );
  }

  /* =========================================
   11. 사이드바 계산기 카드 클릭
========================================= */

  if (exchangeCard) {
    // 카드 전체에 마우스 커서 표시
    exchangeCard.style.cursor = "pointer";

    // 카드 어디를 클릭해도 계산기 열기
    exchangeCard.addEventListener("click", () => {
      openCalculator();
    });
  }
  /* =========================================
     12. 초기 실행
  ========================================= */

  // 계산기 모달 생성
  createCalculatorModal();

  // 초기 국가 대한민국으로 설정
  changeCountry(currentCountry);
});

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

    // 검색 실행
    function searchDestination() {
      if (!searchInput || !searchBtn) return;

      const keyword = searchInput.value.trim();

      if (keyword === "") {
        searchInput.focus();
        return;
      }

      searchKeyword = keyword.toLowerCase();

      onChange();
      searchBtn.classList.add("active");
    }

    // 검색 초기화
    function resetSearch() {
      if (!searchInput || !searchBtn) return;

      searchInput.value = "";
      searchKeyword = "";

      onChange();

      searchBtn.classList.remove("active");
      searchInput.focus();
    }

    // 검색 버튼
    searchBtn?.addEventListener("click", () => {
      if (searchBtn.classList.contains("active")) {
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
