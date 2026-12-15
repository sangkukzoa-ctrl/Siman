# 심안(心眼) / Siman

**개발자 2bornot · 최신 검증 빌드 v1.5.20 · 2026-12-16**

고정 다운로드: https://github.com/sangkukzoa-ctrl/Siman/releases/tag/siman-beta

시작 문서: [HANDOFF/00_START_HERE.md](HANDOFF/00_START_HERE.md)

실제 편집용 소스: [siman/development/](siman/development/). 과거 소스·릴리스·인수인계는 `siman/` 아래에 그대로 보존한다.

이 리포가 심안의 정본이다. 배포는 `siman-beta` 고정 링크로 나가고, 버전별 릴리스는 `siman-v1.5.x` 태그로 남긴다. CI(`.github/workflows/siman-handoff-ci.yml`)는 기준선 검증·회귀 스위트·Windows 설치 E2E·Chrome 수명주기를 돌리고 후보 산출물만 만들며, 스스로 발행하지는 않는다.

**이 브랜치를 main에 통째로 병합하지 않는다.** 제품 변경은 날짜가 붙은 작업 브랜치에만 쌓고, 확장프로그램 ID·저장 키·설치 경로·고정 배포 주소는 바꾸지 않는다.
