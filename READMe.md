# 🧳 캐리어싸 (Carrier-Ssa)

> **오직 여행자만을 위한 체계적인 준비 및 일정 관리 칸반보드 서비스**

여행 준비 과정에서 여러 사이트를 오가며 정보를 찾고 준비물을 누락하는 불편함을 해결하기 위해 기획된 **통합 여행 준비 대시보드**입니다. 단순 물품 체크를 넘어 항공·숙소 예약, 입국 수속, 환전, 현지 날씨까지 출발 전 모든 과정을 한눈에 관리할 수 있습니다.

<!-- 추후 시연 GIF나 메인 화면 스크린샷을 아래 경로에 넣기 -->
<!-- ![메인 화면](./image/preview.png) -->

---

## ✨ 주요 기능 (Key Features)

- **칸반보드 기반 할 일 관리:** 여행 준비 항목을 `할 일(To Do)`, `진행 중(In Progress)`, `완료(Done)` 3단계로 구분하여 직관적으로 관리 및 상태 변경 가능
- **상단 요약 대시보드:** 여행지 및 전체 일정을 표시하고, 원형 그래프를 통해 전체 준비 진척도와 상태별 카드 개수를 한눈에 파악
- **실시간 여행 정보 사이드바:** 외부 API 연동을 통해 선택한 여행지의 **날씨, 환율, 달력, 지도 위치**를 창 전환 없이 즉시 확인
- **강력한 검색 및 필터링:** 키워드 검색, 카테고리 필터(`전체 / 교통·이동 / 숙소 / 여행 일정 / 준비물`), 우선순위 및 D-Day 정렬 지원
- **사용자 편의 기능:** 모달(Modal)을 통한 간편한 할 일 등록·수정·삭제, 다크모드 테마 전환, PC 및 모바일 환경에 최적화된 반응형 웹 디자인

---

## 🛠 기술 스택 (Tech Stack)

- **Frontend:** HTML5, CSS3, JavaScript (ES6+)
- **Design:** Figma
- **Tools & Collaboration:** Visual Studio Code, Git, GitHub

---

## 📂 폴더 구조 (Project Structure)

````text
├── .vscode/
├── css/                  # 스타일시트
│   ├── dark.css          # 다크모드 스타일
│   ├── dropdown.css      # 드롭다운 UI 스타일
│   ├── main.css          # 메인 레이아웃 및 대시보드 스타일
│   ├── modal.css         # 할 일 추가/수정 모달 스타일
│   ├── reset.css         # 브라우저 기본 스타일 초기화
│   ├── style.css         # 공통 스타일
│   └── theme.css         # 컬러 및 테마 변수 정의
├── image/                # 이미지 및 아이콘 에셋
│   ├── icon/             # svg 이미지
│   └── favicon.ico       # 파비콘 이미지
├── js/                   # 자바스크립트 기능 모듈
│   ├── constants.js      # 상수 데이터 관리
│   ├── dark.js           # 다크모드 테마 전환 로직
│   ├── dropdown.js       # 필터 및 드롭다운 제어
│   ├── main.js           # 애플리케이션 진입점 및 초기화
│   ├── modal.js          # 모달 창 열기/닫기 및 폼 제어
│   ├── query.js          # DOM 요소 선택 유틸리티
│   ├── render.js         # 칸반보드 및 대시보드 화면 렌더링
│   ├── storage.js        # LocalStorage 데이터 저장 및 불러오기
│   ├── todos.js          # 할 일 CRUD 및 상태 변경 로직
│   └── weather.js        # 외부 날씨/환율 API 연동
├── index.html            # 메인 페이지
├── modal.html            # 모달 마크업 구조
└── README.md             # 프로젝트 설명서

---

## 🚀 시작하기 (Getting Started)

별도의 빌드 도구나 패키지 설치 없이 브라우저에서 바로 실행할 수 있습니다.

1. 저장소를 클론(Clone)합니다.
   ```bash
   git clone [https://github.com/hohora98-art/Kanban-Board-Todo-List.git]
````

2. 프로젝트 폴더로 이동한 후, VS Code의 **Live Server** 확장 프로그램을 통해 `index.html`을 실행합니다.

---

## 👥 팀원 및 역할 (Team Members)

| 이름 | GitHub | 담당 역할 |
| :--- | :----- | :-------- |

[작성예시]
| **홍길동** | 역할 | • HTML, CSS 작성<br>• 검색 및 카테고리·D-Day 필터링 로직(`dropdown.js`) | [@아이디](https://github.com) |

| **장소현** | 팀장 | 역할 작성 예정 | [@아이디](https://github.com) |
| **이건희** | 역할 작성 예정 | [@아이디](링크)
| **이지민** | 발표자 | 역할 작성 예정 | [@아이디](https://github.com) |
| **전다솜** | 서기 | 역할 작성 예정 | [@아이디](https://github.com) |
| **조영서** | 역할 작성 예정 | [@아이디](https://github.com) |

[대략적으로 작성해본 역할(?)입니다.(참고용)]
• 프로젝트 총괄 및 GitHub 레포지토리 관리<br>
• 전체 UI/UX 디자인(Figma) 및 메인 레이아웃(`index.html`) 설계<br>
• 상단 요약 대시보드 및 진행률 원형 그래프 구현
• 칸반보드 할 일 CRUD 및 상태 변경 로직(`todos.js`) 구현<br>
• LocalStorage 데이터 연동 및 동기화(`storage.js`)<br>
• 외부 API 연동(날씨, 환율, 지도) 및 사이드바 구현(`weather.js`)<br>
• 검색 및 카테고리·D-Day 필터링 로직(`dropdown.js`)
• 할 일 추가/수정 모달 창 마크업 및 제어(`modal.html`, `modal.js`)<br>
• 입력 폼 유효성 검사 및 최대 글자 수 제한 기능
• 다크모드 테마 전환 기능(`dark.js`, `dark.css`) 구현<br>
• PC/모바일 반응형 웹 스타일링 및 공통 CSS 설계
등등,,,
