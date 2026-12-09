/* =========================================
  나라/도시 선택 드롭다운 영역
========================================= */
const tripLocation = document.querySelector(".trip-location");
const locationBtn = tripLocation?.querySelector(".location-btn");
const countryDropdown = document.querySelector(".country-select-dropdown");
const countryCloseBtn = countryDropdown?.querySelector(
  ".country-select-dropdown__close",
);
const countryCancelBtn = countryDropdown?.querySelector(".commonbutton_cancel");

locationBtn?.addEventListener("click", (e) => {
  e.stopPropagation();
  travelDayDropdown?.classList.remove("show");
  countryDropdown?.classList.remove("is_hidden");
  countryDropdown?.classList.toggle("show");

  if (countryDropdown?.classList.contains("show")) {
    restoreCountrySelection(loadTravelCountry());
  }
});

countryDropdown?.addEventListener("click", (e) => e.stopPropagation());

countryCloseBtn?.addEventListener("click", () => {
  countryDropdown?.classList.remove("show");
});

countryCancelBtn?.addEventListener("click", (e) => {
  e.stopPropagation();
  countryDropdown?.classList.remove("show");
});

/* =========================================
   여행 날짜 선택 드롭다운 영역
========================================= */
const selectTravelDate = document.querySelector(".select-travel-date");
const travelDayDropdown = document.querySelector(".travel-day-dropdown");
const dayCloseBtn = travelDayDropdown?.querySelector(
  ".travel-day-dropdown__close",
);
const dayCancelBtn = travelDayDropdown?.querySelector(
  ".commonbutton_day-cancel",
);

selectTravelDate?.addEventListener("click", (e) => {
  e.stopPropagation();
  countryDropdown?.classList.remove("show");
  travelDayDropdown?.classList.toggle("show");

  if (travelDayDropdown?.classList.contains("show")) {
    openTravelCalendar();
  }
});

travelDayDropdown?.addEventListener("click", (e) => e.stopPropagation());

dayCloseBtn?.addEventListener("click", () => {
  travelDayDropdown?.classList.remove("show");
});

dayCancelBtn?.addEventListener("click", (e) => {
  e.stopPropagation();
  travelDayDropdown?.classList.remove("show");
});

/* =========================================
   공통: 화면 바깥 영역 클릭 시 모든 드롭다운 닫기
========================================= */
document.addEventListener("click", () => {
  countryDropdown?.classList.remove("show");
  travelDayDropdown?.classList.remove("show");
});

// 저장된 국가에 맞춰 라디오 버튼 표시
function restoreCountrySelection(countryCode) {
  countryDropdown.querySelectorAll('input[name="country"]').forEach((radio) => {
    radio.checked = radio.value === countryCode;
  });
}

/* =========================================
   여행지 지도 위치 및 Google Maps 연결
========================================= */

const destinationMap = document.querySelector(".side_map");

function updateDestinationMap(country) {
  if (!destinationMap || !country) return;

  const { lat, lon, name, city } = country;

  // 위도와 경도를 세계지도 백분율 좌표로 변환
  const mapX = ((lon + 180) / 360) * 100;
  const mapY = ((90 - lat) / 180) * 100;

  // 밝은 모드와 어두운 모드 지도에 각각 마커 적용
  const markers = destinationMap.querySelectorAll(".destination-map-marker");

  markers.forEach((marker) => {
    marker.style.left = `${mapX}%`;
    marker.style.top = `${mapY}%`;
  });

  // 선택한 국가의 좌표로 Google Maps 연결
  destinationMap.href = `https://www.google.com/maps/search/?api=1&query=${lat},${lon}`;

  // 접근성 및 마우스 오버 설명
  destinationMap.setAttribute(
    "aria-label",
    `${name} ${city} 위치 보기. Google 지도 새 창 열기`,
  );

  destinationMap.title = `${name} ${city} 지도 보기`;
}

function syncTravelCountry() {
  const countryCode = loadTravelCountry();
  const country = WEATHER_COUNTRIES[countryCode];

  if (!country) return;

  const locationText = locationBtn.querySelector(".location-text");
  const chip = countryDropdown.querySelector(".country-select-dropdown__chip");

  // 상단 여행 국가명 변경
  locationText.innerHTML = `${country.name}<span class="dot" aria-hidden="true"></span>${country.city} ${countryCode}`;

  locationBtn.setAttribute(
    "aria-label",
    `여행 국가 변경 (현재: ${country.name} ${country.city} ${countryCode})`,
  );

  // 국가 선택 드롭다운 표시 변경
  chip.lastChild.textContent = ` ${country.name} · ${country.city} ${countryCode}`;

  // 기존 국가 선택 표시 유지
  restoreCountrySelection(countryCode);

  // 기존 날씨 API 연동 유지
  getWeather(countryCode);

  // 지도 위치 및 Google Maps 링크 변경
  updateDestinationMap(country);
}

// query.js의 기존 캡처 단계 저장 이벤트가 먼저 실행됨
// 여기서는 저장하지 않고 기존 저장값으로 화면만 변경
countryDropdown.addEventListener("submit", () => {
  syncTravelCountry();
  countryDropdown.classList.remove("show", "is_hidden");
});

// document의 환율 초기화가 끝난 뒤 여행지 및 날씨 표시
window.addEventListener("DOMContentLoaded", syncTravelCountry);

/* =========================================
   여행 날짜 설정 및 사이드바 달력
========================================= */
const travelMonths = travelDayDropdown.querySelector(
  ".travel-day-dropdown__months",
);

const travelTables = travelMonths.querySelectorAll(
  ".travel-day-dropdown__month",
);

const travelStartInput = travelDayDropdown.querySelector("#day-start");
const travelEndInput = travelDayDropdown.querySelector("#day-end");

const travelNights = travelDayDropdown.querySelector(
  ".travel-day-dropdown__nights",
);

const travelApply = travelDayDropdown.querySelector(".commonbutton_apply");

const travelDateText = selectTravelDate.querySelector(".date-btn span");
const sideCalendar = document.querySelector(".side_calendar");

const travelNow = new Date();

const travelToday = new Date(
  travelNow.getFullYear(),
  travelNow.getMonth(),
  travelNow.getDate(),
);

const firstTravelMonth = new Date(
  travelToday.getFullYear(),
  travelToday.getMonth(),
  1,
);

// 마지막 화면: 내년 12월과 내후년 1월
const lastTravelMonth = new Date(travelToday.getFullYear() + 1, 11, 1);

let travelViewMonth = firstTravelMonth;

// 선택 중인 날짜와 적용된 날짜를 구분 (취소 시 복원)
let travelStart = null;
let travelEnd = null;

let appliedTravelStart = null;
let appliedTravelEnd = null;

// 피그마 좌우 화살표
const travelPrev = document.createElement("button");

travelPrev.type = "button";
travelPrev.className = "travel-month-arrow travel-month-prev";
travelPrev.setAttribute("aria-label", "이전 달");

travelPrev.innerHTML = `
  <svg width="54" height="54" viewBox="0 0 54 54"
    fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M33.75 13.5L20.25 27L33.75 40.5"
      stroke-width="7.65"
      stroke-linecap="round"
      stroke-linejoin="round"
      stroke="#078BCC"
    />
  </svg>
`;

const travelNext = document.createElement("button");

travelNext.type = "button";
travelNext.className = "travel-month-arrow travel-month-next";
travelNext.setAttribute("aria-label", "다음 달");

travelNext.innerHTML = `
  <svg width="22" height="35" viewBox="0 0 22 35"
    fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M3.82422 30.8252L17.3242 17.3252L3.82422 3.8252"
      stroke-width="7.65"
      stroke-linecap="round"
      stroke-linejoin="round"
      stroke="#078BCC"
    />
  </svg>
`;

travelMonths.append(travelPrev, travelNext);

// 날짜를 YYYY.MM.DD (요일)로 표시
function formatTravelDate(date) {
  if (!date) return "";

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}.${month}.${day} (${WEEK_NAMES[date.getDay()]})`;
}

// 날짜 비교
function isSameTravelDate(a, b) {
  return a && b && a.getTime() === b.getTime();
}

// 설정창과 사이드바가 함께 사용하는 달력 생성 함수
function renderTravelCalendar(table, monthDate, isSidebar) {
  const year = monthDate.getFullYear();
  const month = monthDate.getMonth();

  const firstDay = new Date(year, month, 1).getDay();
  const lastDay = new Date(year, month + 1, 0).getDate();

  const body = table.querySelector("tbody");
  const title = `${year}년 ${month + 1}월`;

  if (isSidebar) {
    sideCalendar.querySelector("h2").textContent = title;
  } else {
    table.querySelector("caption").textContent = title;
  }

  body.innerHTML = "";

  // 설정창은 6줄로 유지해 월 이동 시 높이가 바뀌지 않도록 함
  const rows = isSidebar ? Math.ceil((firstDay + lastDay) / 7) : 6;

  for (let week = 0; week < rows; week++) {
    const row = document.createElement("tr");

    for (let weekday = 0; weekday < 7; weekday++) {
      const cell = document.createElement("td");

      const day = week * 7 + weekday - firstDay + 1;

      if (day >= 1 && day <= lastDay) {
        const date = new Date(year, month, day);

        // 사이드바 달력
        if (isSidebar) {
          const text = document.createElement("span");
          text.textContent = day;

          if (
            appliedTravelStart &&
            appliedTravelEnd &&
            date >= appliedTravelStart &&
            date <= appliedTravelEnd
          ) {
            text.classList.add("travel-day", "side_travel_day");
          }

          cell.appendChild(text);
        }

        // 여행 날짜 설정창 달력
        else {
          const button = document.createElement("button");

          button.type = "button";
          button.className = "travel-day-dropdown__date";
          button.textContent = day;

          button.dataset.date = `${year}-${month + 1}-${day}`;

          button.setAttribute("aria-label", formatTravelDate(date));

          // 오늘 이전 날짜는 선택 불가능
          button.disabled = date < travelToday;

          // 출발일 표시
          if (isSameTravelDate(date, travelStart)) {
            button.classList.add("travel-day-dropdown__date--start");

            if (!travelEnd || isSameTravelDate(travelStart, travelEnd)) {
              button.classList.add("travel-day-dropdown__date--single");
            }
          }

          // 도착일 표시
          else if (isSameTravelDate(date, travelEnd)) {
            button.classList.add("travel-day-dropdown__date--end");
          }

          // 여행 기간 표시
          else if (
            travelStart &&
            travelEnd &&
            date > travelStart &&
            date < travelEnd
          ) {
            button.classList.add("travel-day-dropdown__date--range");
          }

          cell.appendChild(button);
        }
      }

      row.appendChild(cell);
    }

    body.appendChild(row);
  }
}

// 현재 달과 다음 달 표시
function renderTravelMonths() {
  travelTables.forEach((table, index) => {
    const month = new Date(
      travelViewMonth.getFullYear(),
      travelViewMonth.getMonth() + index,
      1,
    );

    renderTravelCalendar(table, month, false);
  });

  // 달력 이동 범위 제한
  travelPrev.disabled = travelViewMonth <= firstTravelMonth;
  travelNext.disabled = travelViewMonth >= lastTravelMonth;
}

// 사이드바 달력 표시
function renderSideTravelCalendar() {
  renderTravelCalendar(
    sideCalendar.querySelector("table"),
    appliedTravelStart || travelToday,
    true,
  );
}

// 출발일, 도착일, 여행 기간 표시
function updateTravelInputs() {
  travelStartInput.value = formatTravelDate(travelStart);
  travelEndInput.value = formatTravelDate(travelEnd);

  travelApply.disabled = !travelStart || !travelEnd;

  if (travelStart && travelEnd) {
    const nights = Math.round((travelEnd - travelStart) / 86400000);

    travelNights.textContent = `${nights}박 ${nights + 1}일`;
  } else {
    travelNights.textContent = "-";
  }
}

// 날짜 클릭: 이벤트 위임으로 한 번만 등록
travelMonths.addEventListener("click", (event) => {
  const button = event.target.closest(".travel-day-dropdown__date");

  if (!button || button.disabled) return;

  const [year, month, day] = button.dataset.date.split("-").map(Number);

  const date = new Date(year, month - 1, day);

  // 첫 번째 클릭은 출발일
  if (!travelStart || travelEnd || date < travelStart) {
    travelStart = date;
    travelEnd = null;
  }

  // 두 번째 클릭은 도착일
  else {
    travelEnd = date;
  }

  updateTravelInputs();
  renderTravelMonths();
});

// 한 달씩 이동
function moveTravelMonth(direction) {
  const month = new Date(
    travelViewMonth.getFullYear(),
    travelViewMonth.getMonth() + direction,
    1,
  );

  if (month < firstTravelMonth || month > lastTravelMonth) {
    return;
  }

  travelViewMonth = month;

  renderTravelMonths();

  travelMonths.classList.remove("travel-slide-next", "travel-slide-prev");

  // 같은 방향을 연속 클릭해도 애니메이션 실행
  void travelMonths.offsetWidth;

  travelMonths.classList.add(
    direction === 1 ? "travel-slide-next" : "travel-slide-prev",
  );
}

// 이전 달
travelPrev.addEventListener("click", () => {
  moveTravelMonth(-1);
});

// 다음 달
travelNext.addEventListener("click", () => {
  moveTravelMonth(1);
});

// 다시 열 때 마지막 적용 날짜 복원
function openTravelCalendar() {
  travelStart = appliedTravelStart;
  travelEnd = appliedTravelEnd;

  travelViewMonth = travelStart
    ? new Date(travelStart.getFullYear(), travelStart.getMonth(), 1)
    : firstTravelMonth;

  if (travelViewMonth > lastTravelMonth) {
    travelViewMonth = lastTravelMonth;
  }

  travelMonths.classList.remove("travel-slide-next", "travel-slide-prev");

  updateTravelInputs();
  renderTravelMonths();

  travelDayDropdown.querySelector(".travel-day-dropdown__calendar").scrollTop =
    0;
}

// 적용 버튼: 메인 날짜 문구와 사이드바 동시 변경
travelApply.addEventListener("click", () => {
  if (!travelStart || !travelEnd) return;

  appliedTravelStart = travelStart;
  appliedTravelEnd = travelEnd;

  // 상단 여행 날짜 변경
  travelDateText.textContent = `${formatTravelDate(appliedTravelStart)} ~ ${formatTravelDate(appliedTravelEnd)}`;

  // 사이드바 달력 변경
  renderSideTravelCalendar();

  // 날짜 설정창 닫기
  travelDayDropdown.classList.remove("show");
});

// 초기 화면: 여행 날짜 미선택
travelStartInput.placeholder = "출발일 선택";
travelEndInput.placeholder = "도착일 선택";

openTravelCalendar();
renderSideTravelCalendar();
