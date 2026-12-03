# ThorVG Korea Community 디자인 시스템 v4 (Editorial Monochrome)

`src/styles/global.css`가 구현의 기준이며, **ThorVG 대한민국 개발자 커뮤니티 (`ThorVG Korea Community`)**는 장식적 스타일을 배제한 기술 전문지·문서 중심의 모노크롬 흑백 인터페이스를 따른다.

## 색상과 테마

| 역할 | 라이트 기본값 | 다크 값 |
|---|---|---|
| 주요 신호 | `--primary: #111111`, `--primary-hover: #333333`, `--primary-press: #000000` | `#F2F2F2`, `#D4D4D4`, `#FFFFFF` |
| 주요 신호 위 글자 | `--on-primary: #FFFFFF` | `#0D0D0D` |
| 옅은 주요 신호 | `--primary-subtle: #F3F3F3` | `#1D1D1D` |
| 기본 글자 | `--ink: #111111`, `--ink-reading: #222222` | `#F2F2F2`, `#DCDCDC` |
| 보조 글자 | `--ink-muted: #555555`, `--ink-subtle: #6E6E6E`, `--ink-faint: #9A9A9A` | `#A3A3A3`, `#8A8A8A`, `#5C5C5C` |
| 캔버스 | `--canvas: #FFFFFF` | `#0D0D0D` |
| 중립 표면 | `--surface-1: #FAFAFA`, `--surface-2: #F2F2F2`, `--surface-3: #E6E6E6` | `#141414`, `#1C1C1C`, `#262626` |
| 경계 | `--hairline: #E5E5E5`, `--hairline-strong: #CCCCCC`, `--control-border: #999999` | `#262626`, `#3D3D3D`, `#6E6E6E` |
| 토글 노브 | `--toggle-thumb: #FFFFFF` | `#0D0D0D` |
| 포커스 | `--ring: #111111` | `#F2F2F2` |

## 로고와 타이포그래피

- 로고는 배경이 투명한 정적 조직 심볼(`public/org-logo.svg`, `public/favicon.svg`)을 사용하며 아이콘 박스나 애니메이션을 넣지 않는다. 다크 모드에서는 `invert(1)`로 흰 심볼로 전환한다.
- 폰트는 과도한 스타일 디스플레이 폰트를 배제하고 표준 산세리프(`Pretendard Variable`, 시스템 산세리프)와 코드용 `JetBrains Mono`만 사용한다.
- 그림자, 도트 배경, 호버 점프 애니메이션, 장식 배지를 배제하고 1px 구분선과 명도 대비로 정보 위계를 구성한다.
