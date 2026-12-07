// 날씨 카드 요소 가져오기
const weatherCard = document.querySelector(".side_weather");
const weatherTitle = weatherCard.querySelector("h2");
const weatherTemp = weatherCard.querySelector(".side_weather_info p");
const weatherIcon = weatherCard.querySelector(".side_weather_info span");
const weatherRange = weatherCard.querySelector("p:last-child");

// 국가별 기준 도시 위도와 경도
const weatherCountries = {
  KR: { name: "대한민국", lat: 35.16, lon: 126.85 },
  JP: { name: "일본", lat: 34.69, lon: 135.5 },
  TW: { name: "대만", lat: 25.03, lon: 121.56 },
  VN: { name: "베트남", lat: 21.03, lon: 105.85 },
  TH: { name: "태국", lat: 13.75, lon: 100.5 },
  SG: { name: "싱가포르", lat: 1.35, lon: 103.82 },
  US: { name: "미국", lat: 38.9, lon: -77.04 },
  FR: { name: "프랑스", lat: 48.86, lon: 2.35 },
};

let weatherRequest = 0;

// 국가별 날씨 가져오기
function getWeather(countryCode) {
  const country = weatherCountries[countryCode];

  if (!country) return;

  const request = ++weatherRequest;

  weatherTitle.textContent = `${country.name} 날씨`;
  weatherTemp.textContent = "불러오는 중";
  weatherIcon.textContent = "";
  weatherRange.textContent = "-";

  // 날씨 API 주소
  const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${country.lat}&longitude=${country.lon}&current=temperature_2m,weather_code&daily=temperature_2m_min,temperature_2m_max&timezone=auto&forecast_days=1`;

  fetch(weatherUrl)
    .then((response) => {
      if (!response.ok) {
        throw new Error("날씨 데이터 요청 실패");
      }

      return response.json();
    })
    .then((data) => {
      if (request !== weatherRequest) return;

      // 현재 기온, 최저 기온, 최고 기온
      const temp = Math.round(data.current.temperature_2m);
      const minTemp = Math.round(data.daily.temperature_2m_min[0]);
      const maxTemp = Math.round(data.daily.temperature_2m_max[0]);

      // 날씨 상태 코드
      const code = data.current.weather_code;

      let weather = "확인 중";
      let icon = "";

      if (code === 0 || code === 1) {
        weather = "맑음";
        icon = "☀";
      } else if (code === 2 || code === 3) {
        weather = "흐림";
        icon = "☁";
      } else if (code === 45 || code === 48) {
        weather = "안개";
        icon = "≋";
      } else if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) {
        weather = "비";
        icon = "☂";
      } else if ((code >= 71 && code <= 77) || code === 85 || code === 86) {
        weather = "눈";
        icon = "❄";
      } else if (code >= 95) {
        weather = "뇌우";
        icon = "ϟ";
      }

      // 날씨 카드 화면 변경
      weatherTemp.textContent = `${temp}°C ${weather}`;
      weatherIcon.textContent = icon;
      weatherRange.textContent = `${minTemp}°C / ${maxTemp}°C`;
    })
    .catch((error) => {
      if (request !== weatherRequest) return;

      console.log(error);
      weatherTemp.textContent = "날씨 조회 실패";
      weatherIcon.textContent = "";
      weatherRange.textContent = "-";
    });
}

// 국가 선택창 가져오기
const weatherCountryForm = document.querySelector(".country-select-dropdown");

// 국가 선택 후 저장 버튼을 누르면 날씨 변경
weatherCountryForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const selectedCountry = weatherCountryForm.querySelector(
    'input[name="country"]:checked',
  );

  if (selectedCountry) {
    getWeather(selectedCountry.value);
    weatherCountryForm.classList.remove("show");
  }
});

// 처음 화면은 대한민국 날씨 표시
getWeather("KR");
