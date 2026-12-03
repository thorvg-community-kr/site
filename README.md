# ThorVG Korea Community

ThorVG 대한민국 개발자 커뮤니티 (`ThorVG Korea Community`)의 공식 웹사이트입니다.

벡터 그래픽스 엔진 **ThorVG**의 내부 구조를 정리한 **기술 위키**, 커뮤니티 **블로그**, 오픈소스 기여 **이슈**, 브라우저 **프로젝트/실습** 공간, 그리고 **OSSCA 2026 아카이브**를 제공합니다.

Astro로 빌드해 GitHub Pages에 정적 배포합니다.

## 주요 섹션

- **`/` (Home)**: 커뮤니티 소개, 주제별 기술 위키 바로가기, 최신 블로그 글과 ThorVG 오픈소스 이슈를 한눈에 확인합니다.
- **`/wiki/` (Wiki)**: ThorVG 엔진 아키텍처, CPU 렌더링 파이프라인(Update/Prepare · Draw/Raster · Compositing · Sync/End), 렌더링 요소(Shape · Text · Picture · Fill · Mask · Clipping · Viewport · Blending), 이슈 분석 사례, 개발 도구와 참고 문서를 주제별 트리로 제공합니다.
- **`/blog/` (Blog)**: GitHub Discussions(`Blog` 카테고리)와 저장소 글로 운영되는 커뮤니티 기술 블로그입니다.
- **`/issues/` (Issues)**: `thorvg` 조직의 공개 이슈 탐색과 `thorvg/thorvg` AI 이슈 리뷰를 제공합니다.
- **`/project/` (Project)**: LottiePlayer, ThorVG Viewer, WebCanvas 등 브라우저 실습 도구와 해커톤·게임잼 출품작을 실행할 수 있습니다.
- **`/archive/` (Archive)**: 지난 OSSCA 2026 프로그램의 과제 기록, 공식 일정, Core 멘토링 운영 기록을 보관합니다.
- **`/thorvg/` (ThorVG 자료)**: 공식 문서, DeepWiki, 그리고 ThorVG vs Airbnb `lottie-web` 픽셀 Diff 비교 도구를 제공합니다.

## 실행

Node.js 22.12 이상이 필요합니다.

```bash
npm install
npm run dev       # 개발 서버: http://localhost:4321
npm run check     # Astro/TypeScript 검사
npm test          # 프로덕션 빌드와 계약 테스트
npm run build     # 정적 결과물: dist/
npm run preview   # 마지막 build 결과 확인
```

글을 추가하거나 수정한 뒤 `npm run preview`로 확인하려면 먼저 `npm run build`를 다시
실행해야 합니다. `preview`는 개발 서버가 아니라 이미 만들어진 `dist/`만 보여줍니다.

로컬에서 preview로 확인할 때는 `BASE_PATH`를 붙이지 말고 빌드하세요. `BASE_PATH=/site`
같은 빌드는 GitHub Pages 배포용 링크를 만들기 때문에 로컬 preview의 경로와 다를 수 있습니다.

## 블로그 글 쓰기

- [GitHub Discussions / Blog](https://github.com/thorvg-community-kr/site/discussions/categories/blog)에서 자유롭게 글을 작성할 수 있습니다.
- 또는 저장소를 클론해 `src/content/blog/` 아래에 `.md` / `.mdx` 파일을 추가하면 인터랙티브한 기술 블로그 글을 작성할 수 있습니다.
- 기술 위키 문서는 `src/content/wiki/`에서 관리합니다.

> [!IMPORTANT]
> 블로그 글의 본문 첫 H1에 넘버링(`# 시리즈 1`, `# 시리즈 - 1`, `# 시리즈 (1)`)을 사용하면 여러 글을 시리즈로 묶을 수 있으며, `>` 구분자로 하위 시리즈 트리를 구성할 수 있습니다.
