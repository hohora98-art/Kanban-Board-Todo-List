const tripLocation = document.querySelector(".trip-location");
const locationBtn = tripLocation.querySelector(".location-btn");
const countryDropdown = document.querySelector(".country-select-dropdown");

const selectTravelDate = document.querySelector(".select-travel-date");
const travelDayDropdown = document.querySelector(".travel-day-dropdown");
const closeBtn = travelDayDropdown.querySelector(".travel-day-dropdown__close");

// 나라도시 클릭시, 드롭다운 열기/닫기
locationBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  countryDropdown.classList.toggle("show");
});

// 드롭다운 창 내부 클릭 시 닫힘 방지
countryDropdown.addEventListener("click", (e) => {
  e.stopPropagation();
});

// 화면 바깥 클릭 시 드롭다운 닫기
document.addEventListener("click", () => {
  countryDropdown.classList.remove("show");
});

// 여행 날짜 클릭시, 열기 버튼 클릭
selectTravelDate.addEventListener("click", (e) => {
  e.stopPropagation();
  travelDayDropdown.classList.toggle("show");
});

// X 버튼 클릭 시 모달 창 닫기
closeBtn.addEventListener("click", () => {
  travelDayDropdown.classList.remove("show");
});

// 모달 창 내부 클릭 시 닫힘 방지
travelDayDropdown.addEventListener("click", (e) => {
  e.stopPropagation();
});

// 바깥 영역 클릭 시 닫기
document.addEventListener("click", () => {
  travelDayDropdown.classList.remove("show");
});
