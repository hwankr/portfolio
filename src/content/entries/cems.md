---
title: "SW-HUSS-COSS 공동 AI 융합 해커톤 대회"
tab: "CEMS"
section: award
order: 5
date: "2026.05"
note: "대상"
result: "대상 · 영남대학교 총장상"
period: "2026.05.20 – 2026.05.22"
issuer: yu
art: cems
caption: "5월 해커톤 시연 데이터 · 건물 높이로 시간당 전력 사용량을, 색으로 진단 등급을 표시"
facts:
  - label: "프로젝트명"
    value: "CEMS · 캠퍼스 에너지 관리 시스템"
  - label: "한 줄 요약"
    value: "영남대학교 경산캠퍼스 96개 건물의 전력 사용량을 3D 지도에 표시해 점검할 건물과 태양광 설치 후보지를 비교하는 시스템"
  - label: "담당 역할"
    value: "팀장 · 기획 및 개발 총괄 (4인 팀)"
  - label: "개발 기간"
    value: "2026년 4월부터 사전 개발 · 5월 20–22일 본선(2박 3일)"
  - label: "기술 스택"
    value: "Next.js · TypeScript · Mapbox GL JS · Recharts · OpenAI API"
  - label: "대회 규모"
    value: "10개 팀, 총 40명 참가 · 10개 팀 중 1위"
  - label: "주최 기관"
    value: "영남대학교 SW중심대학사업단 등 4개 사업단 공동 주최"
---

[GitHub에서 코드 보기](https://github.com/hwan-archive/campus-ems)

## 건물별 검침 자료 없이 전력 사용량을 추정한 방법

건물별 전력 사용 패턴을 분석하려고 학교 시설팀에 과거 검침 자료를 요청했다. 학교는 참가 팀 간 형평성을 고려해 검침 자료를 제공하기 어렵다고 설명했고, 합성 데이터 사용을 허용했다.

**영남대학교의 온실가스 공시 자료**로 연간 전력 사용량을 추정했다. 이 값에 맞춰 합성 데이터의 규모를 조정했다. 폭염 시나리오에서는 **비슷한 날씨와 시간대에 비해 전력 사용량이 급증한 건물**을 찾는 과정을 시연했다.

<details>
<summary>합성 데이터 보정 과정과 전력 이상 진단 기준</summary>

### 1. 전력 사용에 따른 배출량 추정

환경정보공개시스템에 등록된 영남대의 2022년 온실가스 총배출량 중 간접배출(Scope 2) 비중은 <strong>82.1%</strong>였다. 2024년에도 같은 비중을 적용해 영남대가 공시한 총배출량 16,321 tCO₂eq 중 약 13,400 tCO₂eq를 전력 사용에 따른 배출량으로 추정했다.

### 2. 전력량으로 환산하고 건물별 합계 보정

추정 배출량을 kg 단위로 바꾼 뒤 전력 배출계수(0.4567 kgCO₂eq/kWh)로 나눠 연간 전력 사용량을 <strong>약 29.34 GWh</strong>로 추정했다. 초기 합성 데이터의 2024년 합계는 120.96 GWh로 추정치의 약 4.1배였다. 96개 건물의 월별 사용량에 같은 보정계수(약 0.243)를 곱해 계절별 변화와 건물별 비중을 유지하면서 연간 합계를 맞췄다.

### 3. 날씨가 비슷한 날끼리 비교

폭염으로 늘어난 냉방 수요를 반영하기 위해 기상청 대구 관측소의 기록을 활용했다. 같은 건물에서 평일·주말 구분과 강수 여부가 같은 날을 골랐다. 그중 시간대는 ±1시간, 기온은 ±4°C, 습도는 ±15%p 이내인 표본을 우선 비교했다.

공시 자료로 보정한 범위는 연간 총량이다. 개별 건물의 시간별 사용량과 진단 결과는 시연용이다.

[보정 방식과 공시 자료 출처](https://github.com/hwan-archive/campus-ems/blob/main/public/data/generation_metadata.json)

</details>

## 구현 화면

<details>
<summary>전력 이상 진단 · 폭염에도 점검이 필요한 건물 찾기</summary>

여름 폭염 시나리오에서 오전 6시 생활관 B동은 <strong>51.4 kWh</strong>를 사용했다. 날씨와 시간대가 비슷한 날의 평균(32.7 kWh)보다 약 57% 높아 ‘점검 필요’로 표시했다. 담당자가 판정 근거를 확인할 수 있도록 비교에 쓴 시간대와 기상 조건을 함께 표시했다.

<figure>
<video src="/media/cems-diagnosis.mp4" poster="/media/cems-diagnosis.webp" width="1120" height="614" preload="none" controls playsinline muted loop data-loop aria-label="CEMS 전력 진단 콘솔 재생 화면"></video>
<figcaption>전력 진단 콘솔 · 시간에 따라 달라지는 건물별 판정과 비교 표본</figcaption>
</figure>

시간대, 평일·주말, 기온, 습도, 강수 여부로 비교 표본을 추렸다. 단일 시점의 사용량이 평균보다 25% 이상 높으면 ‘점검 필요’, 12% 이상 25% 미만 높으면 ‘높음’, 15% 이상 낮으면 ‘낮음’으로 분류했다. 나머지는 ‘정상’으로 표시했다.

[표본 선정 코드](https://github.com/hwan-archive/campus-ems/blob/main/scripts/build-realtime-diagnosis-demo.mjs) · [진단 기준](https://github.com/hwan-archive/campus-ems/blob/main/lib/realtime-diagnosis.ts)

</details>

<details>
<summary>통계와 건물별 AI 분석 · 전력 수요와 발전 여건 비교</summary>

시연 데이터에서 연간 전력 사용량은 중앙도서관이, 옥상 태양광 발전 잠재량은 창업보육센터가 가장 컸다. 설치 후보지의 전력 수요와 발전 여건을 함께 비교할 수 있도록 두 지표를 나란히 배치했다.

<figure>

![건물별 전력 사용량 막대그래프와 순위표가 있는 CEMS 통계 화면](../../assets/shots/cems-statistics.webp)

<figcaption>통계 대시보드 · 전력 사용량과 태양광 발전 잠재량 순위 비교</figcaption>
</figure>

<figure>

![지도에서 중앙도서관을 선택해 건물별 AI 분석을 연 화면](../../assets/shots/cems-building-ai.webp)

<figcaption>건물 상세 패널 · 최근 12개월 사용 추이와 AI 분석</figcaption>
</figure>

건물 번호를 기준으로 GeoJSON과 전력 데이터를 연결했다. 지도, 검색 결과, 추천 카드 중 어디에서 같은 건물을 선택해도 동일한 분석 화면이 열리도록 했다.

[지도 구현](https://github.com/hwan-archive/campus-ems/blob/main/components/map/CampusMap.tsx) · [AI 추천 API](https://github.com/hwan-archive/campus-ems/blob/main/app/api/ai/campus-strategy/route.ts)

</details>

<details>
<summary>RE100 시뮬레이션과 AI 전략 · 태양광 설치 후보 선정</summary>

<figure>
<video src="/media/cems-re100.mp4" poster="/media/cems-re100.webp" width="960" height="540" preload="none" controls playsinline muted loop data-loop aria-label="태양광 설치 비율을 바꿔 가며 효과를 비교하는 시뮬레이터"></video>
<figcaption>별도 실행한 시뮬레이터 · 설치 비율별 발전량·자급률·탄소 저감량·연간 절감액 비교. 설치비와 연간 절감액이 모두 면적에 비례해 설치 비율 5~100%에서 예상 투자 회수기간은 약 31.1년으로 동일</figcaption>
</figure>

서버에서 최근 12개월 전력 사용량, 태양광 발전 잠재량, 전력 자립률을 각각 최댓값으로 나누고 45%, 35%, 20%의 가중치를 적용했다. 점수가 높은 <strong>12곳</strong>을 후보로 추린 뒤 AI가 <strong>5곳</strong>을 추천하고 3단계 실행 계획을 제시하도록 했다.

<figure>

![우선 투자 건물 다섯 곳을 지도와 함께 추천하는 RE100 전략 화면](../../assets/shots/cems-re100-strategy.webp)

<figcaption>RE100 전략 추천 · 건물별 선정 이유와 단계별 설치 계획</figcaption>
</figure>

AI 응답 형식은 JSON Schema로 제한했다. 추천 카드에는 건물 번호로 조회한 앱의 계산값을 사용해 전력 사용량과 투자 회수기간을 표시했다.

[후보 점수 계산](https://github.com/hwan-archive/campus-ems/blob/main/lib/ai/re100-context.ts) · [추천 결과와 계산값 연결](https://github.com/hwan-archive/campus-ems/blob/main/app/api/ai/campus-strategy/route.ts)

</details>

<details>
<summary>30초 시연 영상</summary>

<figure>
<video src="/media/cems-highlights.mp4" poster="/media/cems-highlights.webp" width="1920" height="1080" preload="none" controls playsinline aria-label="CEMS 30초 시연 영상"></video>
<figcaption>CEMS · 3D 지도부터 전력 진단과 태양광 설치 시뮬레이션까지</figcaption>
</figure>

</details>

## 수상 이후 · 전국 대회 학교 대표 참가

학교의 도움으로 전력량계를 확인하고 실제 검침 자료를 받았다. 계량기 교체로 시간별 기록은 약 1년치만 남았고 건물별 자료에는 결측치와 이상치가 많았다. 건물별 분석은 <strong>품질 기준을 통과한 17곳</strong>으로 좁히고, 시간별 전력 예측은 <strong>학교 전체 검침값</strong>으로 검증했다.

<details>
<summary>실측 데이터 선별과 예측 모델 검증 결과</summary>

### 건물별 자료 선별

일별 사용량 기록이 서로 완전히 일치하는 건물과 사용량이 0으로 기록된 날이 10%를 넘는 건물을 제외했다. 비정상적으로 높은 값은 같은 건물의 해당 월 정상값 평균으로 대체했다. 하루치 기록이 불완전한 날은 검증에서 제외했다.

### 학교 전체 전력 예측

시간별 검침값에 기상 정보와 학사 일정을 결합했다. LightGBM 분위수 회귀로 예상 사용량과 정상 범위를 구하고 SHAP으로 예측에 영향을 준 요인을 표시했다.

- **과다 사용 탐지**　6월 1일부터 20일까지 480시간을 검증했다. 전주 같은 시간의 사용량을 예측값으로 썼을 때 오차율(WAPE)은 10.67%, 모델의 중앙값 예측은 <strong>7.57%</strong>였다. 예측 구간 보정(CQR) 후 실측값이 구간에 포함된 비율은 58.96%에서 78.33%로 높아졌다.
- **절감 평가**　사용량이 줄어도 비교 기준이 따라 내려가지 않도록 평가 전에 기준선을 고정했다. 5월 4일부터 31일까지 28일간 요일·시간대별 평균의 오차율은 26.25%, 고정 기준선 모델은 <strong>10.85%</strong>였다.

### 참여형 웹 서비스

관리자는 사용량과 예측값을 비교하고, 구성원은 활동으로 얻은 포인트로 가상 공간을 꾸밀 수 있도록 구현했다. 웹에서 건물별 기능을 시연할 때는 모의 데이터를 사용했다.

[전처리 기준](https://github.com/hwan-archive/cems-model/blob/main/README_preprocessing.md) · [절감 평가 기록](https://github.com/hwan-archive/cems-model/blob/main/docs/runs/2026-06-30-savings-baseline-v1.md) · [과다 사용 검증 기록](https://github.com/hwan-archive/cems-model/blob/main/docs/runs/2026-06-30-school-overuse-v1.md) · [웹 서비스 코드](https://github.com/hwan-archive/cems)

</details>
