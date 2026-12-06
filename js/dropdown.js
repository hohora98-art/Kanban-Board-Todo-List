const tripLocation = document.querySelector(".trip-location");
const locationBtn = tripLocation.querySelector(".location-btn");
const countryDropdown = document.querySelector(".country-select-dropdown");
const countryCloseBtn = countryDropdown.querySelector(
  ".country-select-dropdown__close",
); // 추가

const selectTravelDate = document.querySelector(".select-travel-date");
const travelDayDropdown = document.querySelector(".travel-day-dropdown");
const closeBtn = travelDayDropdown.querySelector(".travel-day-dropdown__close");

// 1. 나라/도시 클릭 시: 날짜 드롭다운은 닫고, 나라/도시 드롭다운 열기/닫기
locationBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  travelDayDropdown.classList.remove("show");
  countryDropdown.classList.toggle("show");
});

// 2. 여행 날짜 클릭 시: 나라/도시 드롭다운은 닫고, 날짜 드롭다운 열기/닫기
selectTravelDate.addEventListener("click", (e) => {
  e.stopPropagation();
  countryDropdown.classList.remove("show");
  travelDayDropdown.classList.toggle("show");
});

// 드롭다운 내부 클릭 시 닫힘 방지
countryDropdown.addEventListener("click", (e) => e.stopPropagation());
travelDayDropdown.addEventListener("click", (e) => e.stopPropagation());

// X 버튼 클릭 시 각 모달 창 닫기
countryCloseBtn.addEventListener("click", () => {
  // 추가
  countryDropdown.classList.remove("show");
});

closeBtn.addEventListener("click", () => {
  travelDayDropdown.classList.remove("show");
});

// 화면 바깥 영역 클릭 시 모든 드롭다운 닫기
document.addEventListener("click", () => {
  countryDropdown.classList.remove("show");
  travelDayDropdown.classList.remove("show");
});
