// 공통 상수와 기본값 관리

const TASKS_KEY = "triplyTasks";
const THEME_KEY = "triplyTheme";
const TRAVEL_COUNTRY_KEY = "carrier_country";
const DEFAULT_COUNTRY = "KR";

const DEFAULT_CATEGORY = "transport";
const DEFAULT_PRIORITY = "medium";
const DEFAULT_STATUS = "pending";

// 왼쪽은 저장하는 값, 오른쪽은 화면에 표시하는 이름
const CATEGORY_NAMES = {
  transport: "교통·이동",
  accommodation: "숙소",
  itinerary: "여행 일정",
  supplies: "준비물",
};

const PRIORITY_NAMES = {
  high: "높음",
  medium: "보통",
  low: "낮음",
};

const STATUS_NAMES = {
  pending: "할 일",
  progress: "진행 중",
  done: "완료",
};

// 국가별 기준 도시와 위도, 경도
const WEATHER_COUNTRIES = {
  KR: { name: "대한민국", city: "광주", lat: 35.16, lon: 126.85 },
  JP: { name: "일본", city: "오사카", lat: 34.69, lon: 135.5 },
  TW: { name: "대만", city: "타이베이", lat: 25.03, lon: 121.56 },
  VN: { name: "베트남", city: "하노이", lat: 21.03, lon: 105.85 },
  TH: { name: "태국", city: "방콕", lat: 13.75, lon: 100.5 },
  SG: { name: "싱가포르", city: "싱가포르", lat: 1.35, lon: 103.82 },
  US: { name: "미국", city: "워싱턴 DC", lat: 38.9, lon: -77.04 },
  FR: { name: "프랑스", city: "파리", lat: 48.86, lon: 2.35 },
};

// 달력 요일
const WEEK_NAMES = ["일", "월", "화", "수", "목", "금", "토"];
