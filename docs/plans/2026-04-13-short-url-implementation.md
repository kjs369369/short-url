# Short URL Generator Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** URL 단축 + 한글/영문 슬러그 선택 + QR 커스터마이징이 가능한 다크모드 단일 페이지 웹앱 구축

**Architecture:** 순수 HTML/CSS/JS로 구성된 정적 SPA. localStorage에 데이터 저장하고, 해시 라우팅(`#slug`)으로 리다이렉트 처리. QR 생성은 qrcode-generator CDN 사용.

**Tech Stack:** HTML5, CSS3 (CSS 변수), Vanilla JS (ES6 모듈), qrcode-generator (CDN), Vercel (배포)

---

### Task 1: 프로젝트 뼈대 + CSS 디자인 시스템

**Files:**
- Create: `index.html`
- Create: `css/style.css`
- Create: `vercel.json`

**Step 1: vercel.json 생성**

```json
{
  "cleanUrls": true,
  "trailingSlash": false
}
```

**Step 2: CSS 디자인 시스템 작성 (style.css)**

CSS 변수로 전체 디자인 토큰 정의:
- `--bg: #000000`, `--card-bg: #0a0a0a`, `--card-border: #1a1a1a`
- `--text: #e5e5e5`, `--text-muted: #737373`
- `--accent-red: #ef4444`, `--accent-green: #22c55e`, `--accent-indigo: #6366f1`
- `--input-bg: #0a0a0a`, `--input-border: #262626`, `--placeholder: #525252`
- `--radius-sm: 0.375rem`, `--radius-md: 0.5rem`

리셋, 타이포그래피, 레이아웃, 컴포넌트 기본 스타일 포함.
폰트: Inter (Google Fonts CDN).

**Step 3: index.html 뼈대 작성**

전체 레이아웃 구조 마크업:
- 헤더: 로고 + 타이틀 (멀티컬러 italic bold)
- 메인: 커스텀 슬러그 입력, URL 입력, 토글+버튼, 결과 카드 (hidden), 히스토리 섹션
- 푸터: KAEA & AICLab 김진수 정보
- CDN 스크립트: qrcode-generator
- JS 모듈 로드: `<script type="module" src="js/app.js">`

**Step 4: 브라우저에서 열어 레이아웃 확인**

Run: 브라우저에서 `index.html` 열기
Expected: 순수 블랙 배경에 shadcn 스타일 다크 UI 렌더링

**Step 5: Commit**

```bash
git init
git add index.html css/style.css vercel.json
git commit -m "feat: 프로젝트 뼈대 + CSS 디자인 시스템 구축"
```

---

### Task 2: localStorage 저장소 모듈

**Files:**
- Create: `js/storage.js`

**Step 1: storage.js 작성**

localStorage CRUD 함수들:
- `getAll()` — JSON 파싱하여 배열 반환, 에러 시 빈 배열
- `save(entry)` — `{ id, originalUrl, shortCode, type, createdAt }` 추가, 최대 50개 유지
- `findByCode(code)` — shortCode로 검색
- `remove(id)` — id로 삭제
- `clearAll()` — 전체 삭제

스토리지 키: `'short-url-entries'`

**Step 2: 콘솔에서 수동 테스트**

Run: 브라우저 콘솔에서 `import`하여 save/getAll/remove 테스트
Expected: localStorage에 정상 저장/조회/삭제

**Step 3: Commit**

```bash
git add js/storage.js
git commit -m "feat: localStorage CRUD 모듈 구현"
```

---

### Task 3: URL 단축 엔진 (영문 + 한글 슬러그)

**Files:**
- Create: `js/shortener.js`

**Step 1: shortener.js 작성**

함수들:
- `generateEnglishSlug(length=5)` — `ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789`에서 랜덤 추출 (혼동 문자 제외: 0/O/I/l/1)
- `generateKoreanSlug()` — 한글 단어 풀(100개+)에서 랜덤 2개 조합
- `normalizeUrl(url)` — 프로토콜 자동 보정
- `validateCustomSlug(slug)` — 정규식 `^[가-힣a-zA-Z0-9-]{2,30}$` 검증
- `isValidUrl(url)` — URL 유효성 검사

한글 단어 풀: 자연(하늘, 바다, 별, 달, 숲, 강, 꽃, 산, 구름, 바람, 눈, 비, 안개, 노을, 무지개, 호수, 섬, 파도, 햇빛, 새벽), 색상(파랑, 빨강, 하양, 초록, 보라, 노랑, 분홍, 은빛, 금빛, 검정), 사물/추상(사랑, 희망, 빛, 길, 나무, 돌, 새, 고양이, 여우, 토끼, 나비, 소리, 향기, 시간, 꿈, 웃음, 여행, 음악, 책, 우산) 등 약 50+50 조합

**Step 2: 콘솔에서 슬러그 생성 테스트**

Run: `generateEnglishSlug()` 여러 번 호출, `generateKoreanSlug()` 여러 번 호출
Expected: 매번 다른 값, 영문은 5자, 한글은 단어 2개 조합

**Step 3: Commit**

```bash
git add js/shortener.js
git commit -m "feat: URL 단축 엔진 (영문/한글 슬러그 생성)"
```

---

### Task 4: 메인 앱 로직 + 이벤트 바인딩

**Files:**
- Create: `js/app.js`
- Modify: `index.html` (필요시 마크업 조정)

**Step 1: app.js 핵심 로직 작성**

- DOM 요소 참조 캐싱
- 한글/영문 토글 상태 관리
- "단축하기" 버튼 클릭 핸들러:
  1. URL 유효성 검사 → 에러 표시
  2. 커스텀 슬러그 있으면 검증 + 중복 체크
  3. 없으면 모드에 따라 자동 생성 (중복 시 재생성)
  4. storage에 저장
  5. 결과 카드 표시 (페이드인 애니메이션)
  6. 히스토리 목록 갱신
- 복사 버튼: `navigator.clipboard.writeText()` + 체크 아이콘 전환
- 히스토리: 로드 시 렌더링, 삭제/전체삭제 이벤트

**Step 2: 리다이렉트 로직 추가**

`app.js` 최상단에서 `location.hash` 확인:
- 해시 있으면 → storage에서 검색 → 원본 URL로 `location.replace()`
- 없으면 → 메인 UI 초기화

**Step 3: 브라우저에서 E2E 테스트**

Run: URL 입력 → 단축 → 결과 표시 → 복사 → 히스토리 확인
Expected: 전체 플로우 정상 작동

**Step 4: Commit**

```bash
git add js/app.js index.html
git commit -m "feat: 메인 앱 로직 + URL 단축 플로우 완성"
```

---

### Task 5: QR코드 생성 + 커스터마이징

**Files:**
- Create: `js/qrcode.js`
- Modify: `js/app.js` (QR 모듈 연결)
- Modify: `index.html` (QR 커스터마이징 UI)

**Step 1: qrcode.js 모듈 작성**

- `generateQR(url, options)` — canvas에 QR코드 렌더링
  - options: `{ size, fgColor, bgColor, logoFile }`
- `downloadQR(canvas, filename)` — canvas → PNG 다운로드
- QR 라이브러리 래핑: `qrcode-generator` CDN 사용
- canvas에 직접 그리기: 커스텀 색상 적용
- 로고 삽입: canvas 중앙에 이미지 오버레이 (QR의 30% 크기)

**Step 2: 커스터마이징 UI 연결**

- 전경색/배경색: `<input type="color">` → 변경 시 QR 재렌더
- 크기 슬라이더: `<input type="range" min="128" max="512">` → 변경 시 재렌더
- 로고 업로드: `<input type="file" accept="image/*">` → FileReader로 읽어 적용
- QR 다운로드 버튼: PNG로 저장

**Step 3: app.js에서 결과 카드 생성 시 QR 자동 렌더**

단축 URL 생성 후 → `generateQR()` 호출 → canvas 미리보기 표시

**Step 4: 브라우저에서 QR 테스트**

Run: URL 단축 → QR 미리보기 확인 → 색상/크기 변경 → 로고 삽입 → 다운로드
Expected: QR코드 정상 생성, 커스터마이징 실시간 반영, PNG 다운로드

**Step 5: Commit**

```bash
git add js/qrcode.js js/app.js index.html
git commit -m "feat: QR코드 생성 + 커스터마이징 (색상/크기/로고)"
```

---

### Task 6: 반응형 + 애니메이션 + 마무리

**Files:**
- Modify: `css/style.css`
- Modify: `index.html` (메타 태그)

**Step 1: 반응형 CSS 추가**

- 모바일 브레이크포인트: `max-width: 640px`
- 컨테이너: `max-width: 580px`, 중앙 정렬
- 모바일에서 토글/버튼 스택 배치
- QR 커스터마이징 영역 모바일 레이아웃

**Step 2: 애니메이션 추가**

- 결과 카드: `@keyframes fadeInUp` (opacity + translateY)
- 복사 버튼: 아이콘 전환 트랜지션
- 히스토리 항목: 삭제 시 fadeOut
- 버튼 hover/active 트랜지션

**Step 3: 메타 태그 + favicon**

- viewport, charset, title, description
- OG 태그 (선택)
- 간단한 SVG favicon (가위 아이콘)

**Step 4: 최종 브라우저 테스트**

Run: 데스크탑 + 모바일 뷰포트에서 전체 기능 테스트
Expected: 반응형 정상, 애니메이션 자연스러움

**Step 5: Commit**

```bash
git add -A
git commit -m "feat: 반응형 레이아웃 + 애니메이션 + 메타태그 마무리"
```

---

### Task 7: Vercel 배포

**Step 1: Vercel에 배포**

Run: `vercel` 또는 Vercel 대시보드에서 프로젝트 연결
Expected: 정적 사이트로 배포 완료

**Step 2: 배포된 URL로 전체 기능 검증**

Run: 배포 URL에서 단축 → 리다이렉트 → QR 테스트
Expected: 로컬과 동일하게 작동

**Step 3: Commit (배포 설정 변경 있으면)**

```bash
git add -A
git commit -m "chore: Vercel 배포 설정 완료"
```
