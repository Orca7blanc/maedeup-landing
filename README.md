# 매듭 경상도편

현재 홈페이지는 [매듭 공식 사이트](https://maedeupbook.pages.dev/)입니다.
기존 `maedeup-landing.orca7blanc.workers.dev`의 `/`와 `/index.html`로 들어오는 GET·HEAD 요청은
주소의 쿼리 문자열을 유지한 채 새 홈페이지로 이동합니다(302).
전자책 안내 `/read`, 미리읽기 `/preview`, 후기 원문 `/reviews/`는 계속 이 Worker에서 제공합니다.
기존 홈페이지 문안과 광고별 첫 문장은 `public/index.html`, `src/sales-home.js`에 남아 있습니다.

## 광고별 도착 주소

- 현재 3차 피드 광고 5종은 새 홈페이지에 직접 연결합니다. 공통 값은 `utm_source=meta`, `utm_medium=paid_social`, `utm_campaign=maedeup_round3`이며 `utm_content`는 A, B, C, D, H 중 하나입니다.
- 검수 링크에는 &analytics=off 를 붙입니다. 광고 관리자에는 검수용 링크를 넣지 마세요.
- 1·2차 maedeup_book1의 C에는 2차 무학산 방문이 섞여 있습니다. 재집행할 때 기존 D를 그대로 복제하지 마세요.
- 3차 maedeup_round3에서만 C와 D를 직접 비교할 수 있습니다. 통계 화면에서 3차 C의 내부 집계 키는 C3입니다.
- /read와 홈페이지에서 미리읽기를 거쳐도 매체·캠페인·소재와 검수 제외 설정을 유지합니다.
- 방문, 미리읽기, 서점 이동은 기존 익명 통계로 셉니다. 서점 이동은 결제를 의미하지 않습니다. 서점 앱이나 외부 웹 링크에 방문자 정보를 넣지 않습니다.
- 관리용 통계는 /seed/dashboard에서 열립니다. 새 광고 코드를 추가할 때는 수집기와 집계 쿼리도 함께 갱신해야 합니다.
- 기존 유형 테스트와 공유 게시판은 운영을 종료했습니다. 옛 주소는 책 소개로 연결되고 참여자 데이터는 삭제하지 않습니다.
- /seed 연재와 /seed-api/ 프록시, 예약 작업은 독립적으로 유지합니다. /assets/는 연재 프록시 전용입니다.

## 검증

node --test 로 랜딩페이지, 미리읽기 복귀, 서점 앱과 익명 통계 회귀 테스트를 실행합니다.
public/landing-media/ 이미지를 바꿀 때는 파일 이름의 해시도 바꾸세요.
