# 전승환 포트폴리오

Astro로 만든 정적 사이트입니다. 랜딩 인트로가 목록으로 이어지고, 목록의 줄을 누르면 상세가 창으로 열립니다. 한국어는 `/`, 영어는 `/en/` 입니다. 항목마다 주소가 있어서(`/cems/`, `/bwc-lab/` 등) 하나만 링크로 보낼 수도 있습니다.

## 실행

Node 22.23 이상이 필요합니다.

```sh
npm install
npm run dev      # http://localhost:4321 에서 고치면서 보기
npm run build    # 타입 검사 후 dist/ 에 빌드
npm run preview  # 빌드한 결과 보기
```

## 내용 고치기

항목 하나가 `src/content/entries/` 의 Markdown 파일 하나입니다. 파일 이름이 주소가 되고, 고치면 목록과 상세가 함께 바뀝니다.

| 위쪽(`---` 사이) | 보이는 곳 |
| --- | --- |
| `title`, `note`, `date` | 목록의 제목, 아래 한 줄, 오른쪽 날짜 |
| `tab` | 상세를 열었을 때 브라우저 탭에 쓰는 짧은 이름 (없으면 `title`) |
| `section`, `order` | 들어갈 구역과 그 안의 순서 |
| `result`, `period`, `facts` | 상세 맨 위의 결과, 기간, 표 |
| `project` | 자리(학부연구생 등) 안에서 한 프로젝트 |
| `info` | 자격증처럼 표 하나로 된 정보 |
| `issuer`, `icon`, `art`, `caption` | 공식 아이콘(소속 기관, 상장을 준 기관, 자격증 발급처), 선 아이콘, 상세 맨 위 그림과 그 설명 |

쓸 수 있는 값은 `src/content.config.ts` 에 있고, 잘못 적으면 빌드가 알려 줍니다. 이름, 학교, 이메일, 링크, 구역 이름, 탭 이름은 `src/data/site.ts` 에 언어별로 있습니다. 항목의 내용은 아직 번역하지 않아서 영어 화면에서도 한국어로 나옵니다.

본문에 화면을 넣을 때 그림은 `src/assets/shots/`, 영상은 `public/media/`(mp4 와 같은 이름의 webp 첫 화면)에 둡니다. `<figure>` 와 `<details>`(접어 두기)를 쓰는 방법은 `cems.md` 를 보면 됩니다.

자격번호와 등록번호는 공개하지 않으려고 넣지 않았습니다.

## 구조

- `src/pages/` 주소. `en/` 이 영어이고, 화면은 두 언어가 `HomePage` 와 `EntryPage` 를 함께 씁니다
- `src/components/` 화면 조각. `EntryDetail` 은 창과 단독 페이지가 함께 씁니다
- `src/scripts/intro.ts` 랜딩 인트로. 탭에서 처음 열 때만 나오고, 이름을 누르면 다시 재생됩니다
- `src/scripts/sheet.ts` 상세 창과 주소
- `src/scripts/art/` 상세 맨 위에서 움직이는 그림
- `src/scripts/loops.ts` 본문의 짧은 영상. 화면에 보일 때만 재생합니다
- `src/scripts/preload.ts` 인트로 동안 상세의 화면과 짧은 영상을 미리 받아 둡니다
- `src/styles/base.css` 색(화이트 / 블랙)과 글자

## 배포

정적 사이트라 Vercel 에서 저장소를 불러오면 설정 없이 배포됩니다.
