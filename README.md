# 🧳 캐리어싸 (Carrier-Ssa)

> **오직 여행자만을 위한 체계적인 준비 및 일정 관리 칸반보드 서비스**

여행 준비 과정에서 여러 사이트를 오가며 정보를 찾고 준비물을 누락하는 불편함을 해결하기 위해 기획된 **통합 여행 준비 대시보드**입니다. 단순 물품 체크를 넘어 항공·숙소 예약, 입국 수속, 환전, 현지 날씨까지 출발 전 모든 과정을 한눈에 관리할 수 있습니다.

🔗 **서비스 바로가기 (Live Demo):** [실제 배포 URL](https://hohora98-art.github.io/Kanban-Board-Todo-List/)

![메인 화면](./image/preview.png)

---

## ✨ 주요 기능 (Key Features)

- **칸반보드 기반 할 일 관리:** 여행 준비 항목을 `할 일(To Do)`, `진행 중(In Progress)`, `완료(Done)` 3단계로 구분하여 직관적으로 관리 및 상태 변경 가능
- **상단 요약 대시보드:** 여행지 및 전체 일정을 표시하고, 원형 그래프를 통해 전체 준비 진척도와 상태별 카드 개수를 한눈에 파악
- **실시간 여행 정보 사이드바:** 외부 API 연동을 통해 선택한 여행지의 **날씨, 환율, 달력** 정보를 창 전환 없이 즉시 확인
- **강력한 검색 및 필터링:** 키워드 검색, 카테고리 필터(`전체 / 교통·이동 / 숙소 / 여행 일정 / 준비물`), 우선순위 및 D-Day 정렬 지원
- **사용자 편의 기능:** 모달(Modal)을 통한 간편한 할 일 등록·수정·삭제, 다크모드 테마 전환, PC 및 모바일 환경에 최적화된 반응형 웹 디자인

---

## 🛠 기술 스택 (Tech Stack)

- **Frontend:** HTML5, CSS3, JavaScript (ES6+)
- **Design:** Figma
- **Tools & Collaboration:** Visual Studio Code, Git, GitHub

---

## 📂 폴더 구조 (Project Structure)

```text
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
│   ├── favicon.ico       # 파비콘 이미지
│   └── preview.png       # 메인 화면 미리보기 이미지
├── js/                   # 자바스크립트 기능 모듈
│   ├── constants.js      # 상수 데이터 관리
│   ├── dark.js           # 다크모드 테마 전환 로직
│   ├── dropdown.js       # 필터 및 드롭다운 제어
│   ├── exchange.js       # 선택 국가 연동 환율 계산기 로직
│   ├── main.js           # 애플리케이션 진입점 및 초기화
│   ├── modal.js          # 모달 창 열기/닫기 및 폼 제어
│   ├── query.js          # DOM 요소 선택 유틸리티
│   ├── render.js         # 칸반보드 및 대시보드 화면 렌더링
│   ├── storage.js        # LocalStorage 데이터 저장 및 불러오기
│   ├── todos.js          # 할 일 CRUD 및 상태 변경 로직
│   └── weather.js        # 외부 날씨 API 연동
├── index.html            # 메인 페이지
└── README.md             # 프로젝트 설명서
```

---

## 🚀 시작하기 (Getting Started)

별도의 빌드 도구나 패키지 설치 없이 브라우저에서 바로 실행할 수 있습니다.

1. 저장소를 클론(Clone)합니다.
   ```bash
   git clone https://github.com/hohora98-art/Kanban-Board-Todo-List.git
   ```
2. 프로젝트 폴더로 이동한 후, VS Code의 **Live Server** 확장 프로그램을 통해 `index.html`을 실행합니다.

---

## 👥 팀원 및 역할 (Team Members)

|                       이름                       | 포지션 | 담당 역할                                                                                                                                                                                                                                                                   |                    GitHub                    |
| :----------------------------------------------: | :----: | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------: |
|                    **장소현**                    |  팀장  | • 프로젝트 총괄, GitHub 레포지토리 관리 및 결과보고서 제작<br>• 전체 UI/UX 디자인(Figma) 설계 및 HTML 웹 표준 유효성 검사·CSS 디테일 개선<br>• 선택 국가 연동 실시간 환율 계산기(`exchange.js`) 및 실시간 검색 결과 개수 카운팅 구현 • 지도 위치 구현 및 연동               |
| [@hohora98-art](https://github.com/hohora98-art) |
|                    **이건희**                    |  팀원  | • 할 일 추가/수정 모달 UI 구현 및 JS 연동(`modal.css`, `modal.js`)<br>• 다크모드 테마 스타일링 및 전환 기능 연동(`dark.css`, `dark.js`)<br>• 여행 날짜 설정 영역 UI 구현 및 카테고리 태그·선택 색상 스타일링                                                                |    [@kchumm1](https://github.com/kchumm1)    |
|                    **이지민**                    |  팀원  | • 칸반보드 할 일 CRUD 및 상태 변경 로직(`todos.js`) 구현<br>• 검색 및 카테고리·D-Day 필터링 로직(`dropdown.js`) 및 JS 모듈 분리·적용<br>• 할 일 추가/수정 모달 창 마크업·제어(`modal.js`) 및 결과보고서 제작                                                                | [@Leejimin18](https://github.com/Leejimin18) |
|                    **전다솜**                    |  서기  | • Figma 기반 전체 서비스 UI/UX 디자인 설계 및 발표 PPT 제작 참여<br>• 상단 요약 대시보드(여행지·일정, 원형 진행률 그래프) UI 구현<br>• 드롭다운 옵션 메뉴(`dropdown.js`) 및 할 일 삭제 확인 모달(`modal.js`) 구현                                                           |  [@dasomjdev](https://github.com/dasomjdev)  |
|                    **조영서**                    |  팀원  | • 사이드바(달력, 여행 국가·날짜 선택 드롭다운) UI 및 Open-Meteo API 실시간 날씨 연동(`weather.js`)<br>• 상태별 할 일 선택·일괄 삭제 기능 구현 및 2단계 삭제 확인 모달(반응형·다크모드) 적용<br>• `localStorage` 데이터 상태 유지 및 삭제 후 카드 개수·전체 진행률 자동 갱신 |  [@ehdtiddudtj1005-afk](https://github.com)  |
