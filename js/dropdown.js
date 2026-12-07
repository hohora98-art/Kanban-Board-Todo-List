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
  countryDropdown?.classList.toggle("show");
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
