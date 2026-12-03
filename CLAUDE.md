# CLAUDE.md

이 저장소에서 작업하는 에이전트와 기여자를 위한 규칙입니다.

## 제품 원칙

- 이 사이트는 **ThorVG 대한민국 개발자 커뮤니티 (`ThorVG Korea Community`)**의 기술 위키, 블로그, 오픈소스 기여 이슈, 프로젝트·실습, 아카이브 허브다.
- 사용자에게 보이는 문구는 한국어로 작성한다. 코드, 경로, API 이름, 상태 값과 고유명사 같은 기술 식별자는 예외다.
- 시각 규칙의 기준은 `DESIGN.md`, 실제 토큰의 기준은 `src/styles/global.css`다.
- 기본 테마는 라이트다. 사용자가 고른 `light`와 `dark`를 `tvg-community-theme` 키(하위 호환을 위해 `ossca-thorvg-theme` 폴백 포함)에 저장한다. 저장 값이 정확히 `dark`일 때만 다크를 적용하고, 값이 없거나 잘못되면 라이트를 적용한다. 운영체제 테마를 자동 기본값으로 삼지 않는다.

## 경로와 데이터 계약

- `/`: 커뮤니티 히어로, 실시간 콘텐츠 지표, 4개 섹션 기술 위키 바로가기, 최신 공개 블로그 글(최대 3개), 동기화된 최신 이슈(최대 4개), 프로젝트/자료/아카이브 카드를 보여 준다. 리더보드 대시보드는 두지 않는다.
- `/wiki/` 및 `/wiki/[...slug]`: `src/content/wiki/`의 기술 문서를 4개 섹션(`engine`, `cpu-engine`, `case-studies`, `guides`)과 하위 그룹 트리로 표시하고, 실시간 검색·브레드크럼·오른쪽 목차·이전/다음 문서 이동을 제공한다.
- `/blog/` 및 `/blog/[...slug]`: `src/content/blog/` 아래 `.md`/`.mdx` 및 동기화된 GitHub Discussions(`Blog` 카테고리, `과제` 태그 제외)를 최신순으로 보여 주고 검색·카테고리 필터·페이지네이션을 제공한다.
- `/issues/` 및 `/issues/[number]`: 동기화된 이슈(`src/data/live-issues.json`)를 우선 사용하고, 없을 때 `src/data/issues.csv`를 폴백으로 사용한다. `thorvg/thorvg` 선택 시 `ai-review-issue/core/*.md` 기반 AI 리뷰와 난이도 정렬을 제공한다.
- `/project/`: Playground 도구와 해커톤·게임잼 출품작을 통합 사이드바와 패널로 제공한다.
- `/archive/`: OSSCA 2026 기록 보관소 허브. `/archive/assignments/`(과제 태그 글), `/archive/schedule/`(`src/data/schedule.ts`), `/archive/core-mentoring/`(`src/content/archive/core-mentoring-2026.mdx`, 리더보드 제외)를 포함한다.
- `/thorvg/`: `src/pages/thorvg.astro`의 공식 문서·위키·도구 링크와 Lottie Diff 비교 도구를 제공한다.
- 기존 경로(`/assignments/`, `/schedule/`, `/playground/`, `/blog/mentoring/...`)는 정적 리다이렉트로 호환성을 유지한다.

## 내부 경로와 GitHub Pages

- 내부 링크와 정적 자산은 `import.meta.env.BASE_URL`을 사용한다. `/issues`처럼 루트 절대 경로를 하드코딩하지 않는다.
- `astro.config.mjs`는 `BASE_PATH`를 `/` 또는 앞뒤 슬래시가 있는 `/<segment>/`로 정규화한다.
- 정적 콘텐츠 미디어는 `src/lib/blog-media-assets.js`가 `blog-assets/`, `wiki-assets/`, `archive-assets/`로 복사·서빙한다.

## 외부 실행 경계

- 로컬 샘플은 `public/lottie/thorvg-sample.json`이다.
- Lottie 웹 컴포넌트는 고정 버전과 SRI를 유지한다: `https://unpkg.com/@thorvg/lottie-player@1.0.9/dist/lottie-player.js`
- iframe의 `sandbox`, `referrerpolicy`, 원본 열기 링크와 새 창 표기를 제거하지 않는다.
- 외부 링크는 `target="_blank"`, `rel="noopener noreferrer"`, 한국어 새 창 레이블을 함께 사용한다.

## 소스 경계

- 위키 문서: `src/content/wiki/**/*.{md,mdx}`; 트리 헬퍼: `src/lib/wiki.js`
- 블로그 문서: `src/content/blog/**/*.{md,mdx}`; 스키마: `src/content.config.ts`
- 아카이브 문서: `src/content/archive/**/*.{md,mdx}`, `src/data/schedule.ts`
- 이슈 내용: `src/data/live-issues.json`, `src/data/issues.csv`, `ai-review-issue/core/*.md`
- 공통 레이아웃과 동작: `src/layouts`, `src/components`; 시각 토큰: `src/styles/global.css`

## 검증

변경을 마치기 전에 모두 실행한다.

```bash
npm run check
npm test
```

`npm test`는 프로덕션 빌드와 `tests/*.test.mjs` 계약 테스트를 함께 실행한다.
