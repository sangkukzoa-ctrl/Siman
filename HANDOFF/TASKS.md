# TASKS — 2027-01-02

## 승인된 활성 개발

없음. v1.5.23이 정식 릴리스로 발행되고 고정 배포 링크까지 v1.5.23으로 교체되어 v1.5.23 과제는 종료됐다. 2027-01-02 사용자 지시로 v1.5.23 실기 확인은 당분간 보류하고 v1.5.24 사용자 고통 제거·개선 트랙으로 넘어간다. 트랙 방향은 승인됐고 개별 과제는 선택 대기 중이다.

## 이번 과제

**SIMAN-V1523-FIRST-INSTALL-AUTOREGISTER** — 완료·발행됨 (2027-01-01)

- **사용자 요청:** 최초 설치에서 마지막 한 단계(브라우저 개발자 모드 켜기 → 압축해제된 확장 프로그램 로드 → 폴더 선택)를 사람이 하지 않아도 되게 해 달라. 설치 관리자가 브라우저에 확장을 등록하는 데까지 마치게.
- **승인 범위:** 설치 관리자(`SimanSetup.cs`), 버전 표기 4면, 테스트, CI 워크플로, 기준선, 릴리스 노트·블로그 원고. 확장 ID·설치 경로·저장 데이터·고정 배포 주소는 변경 금지.
- **브랜치:** `siman-v1523/2026-12-28` (분기 기준 `abe85810d7f9`)
- **핵심 결정 3건:**
  - 자동 등록은 "시도"가 아니라 "확인"으로 끝낸다. 브라우저 프로필에 확장이 실제로 들어갔는지(설치 경로에서 계산한 확장 ID 일치)를 보고 성공을 판정한다. 확인되지 않으면 성공이라고 적지 않고 기존 4단계 안내를 그대로 보여준다.
  - 수동 경로를 없애지 않는다. 브라우저 버전·언어·창 상태에 따라 자동 조작이 통하지 않을 수 있으므로 폴백을 남긴다.
  - 등록 대상 브라우저는 Chrome·Edge가 둘 다 있으면 윈도우 기본 브라우저 설정을 따르고, 한쪽만 있으면 그쪽으로 정한다.
- **추가 수정:** `--register-browser chrome|msedge` 명령줄(성공 0, 자동 등록 실패 7, 브라우저 이름 오류 4), 등록 버튼도 먼저 자동 등록을 시도하고 실패할 때만 설치 경로를 클립보드에 복사, 브라우저 확장 탐색에 `Google\Chrome for Testing\User Data` 추가, `search.js`가 v1.5.23 reload handshake를 수용.
- **로컬 스위트:** 27/27 통과. 새 스위트 `v1523_installer.test.cjs`는 검사 13개로 버전 일관성, 설치 관리자 리비전 16, C# 5 문법, 명령줄 반환 코드, 자동 등록 순서와 실패 시 폴백을 고정한다.
- **기준선:** `HANDOFF/BASELINE_MANIFEST_v1523.json` — 187항목(개발 소스 165 + 배포 워크플로 22), 커밋된 Git 블롭에서 생성. `development_tree` `70728fc9359e`, `siman_tree` `826104adbcb4`, `release_ci_commit` `14a8e8fad5fd`.
- **커밋 6건:** `1fe6da91fb78`(R16 코드·테스트·CI·문서) / `5919d4f8649c`(기준선 매니페스트) / `14a8e8fad5fd`(reload handshake) / `2e0a524d3ca1`(매니페스트 재생성) / `20a8a2c2ca3e`(R16 CI 단계의 프로세스 대기 방식) / `e7379b105c4d`(Chrome for Testing 프로필 루트에서 등록 확인)
- **CI run:** `53165336325` — **success** (2027-01-01T16:22:46Z → 16:24:08Z, 잡 `164634968511` 1~13단계 전건 success)
  - 기준선 PASS 187 exact Git blobs / 개발 트리 `70728fc9359e` / 27개 스위트 PASS / 버전 정합 PASS / EXE 컴파일·최초 설치·제자리 갱신·사용자 파일 보존·반복 설치 / Chrome for Testing 수명주기 PASS / R16 최초 설치 자동 등록 PASS / artifact `Siman-Handoff-v1.5.23-Windows-CI` (793,744 bytes, id 18411432809)
  - R16 단계 로그: `AUTO REGISTER: confirmed`, 확장 ID `aoiihfkacidmiggdebbfmbehnjodlian`, 프로필 루트 `…\Google\Chrome for Testing\User Data`
  - 워크플로 로그 문구는 "twenty-seven regression suites".
- **공개 발행:** 완료 (2027-01-01)
  - 정식 릴리스 `siman-v1.5.23` — release id `506663361`, prerelease 아님, 태그 대상 `e7379b105c4d`, 게시 16:28:35Z. 제목 `심안(心眼) / Siman v1.5.23 — 최초 설치 자동 등록, 설치 관리자가 브라우저 연결까지`, 본문 5,080바이트
  - 자산: `SimanSetup.exe` `eec9c90e…`(215,040) / `Siman-Windows.zip` `675fa03c…`(192,250) / `Siman_SOURCE.zip` `13e4b0a0…`(317,728) / `Siman_WEBSTORE.zip` `d87c5959…`(130,520) / `SHA256SUMS-LATEST.txt` `602c97b5…`(333) / `BETA_RELEASE_NOTES.md` `b5d736d4…`(5,080)
  - 고정 링크 `siman-beta` — release id `480049103`, v1.5.22 자산 6종을 삭제(전건 204)·v1.5.23 자산 재업로드(전건 201), 제목 `심안(心眼) / Siman — 고정 다운로드 (v1.5.23)`로 갱신, 태그와 `main` 대상은 불변
  - 고정 주소 여섯 개를 익명 다운로드해 전건 HTTP 200·크기·해시 일치 확인. 블로그는 고정 주소를 쓰므로 본문 수정이 필요 없다
- **블로그 브랜치 동기화 (2027-01-02):** `siman-blog/2026-12-28` 머리를 `ebdfe7e638e1`(부모 `58573ce8868e`, 2027-01-01T16:44:28Z)로 올려 `siman/development/BLOG_UPDATE_COPY.txt`를 v1.5.23 원고로 맞췄다. blob `9cef5ecb3ec9`, 11,831 → 13,815바이트 / 109 → 117줄(+10 −2). 최초 설치 안내 2·3단계와 `[v1.5.23]` 변경사항만 바뀌었고 나머지 절과 기존 `[v1.5.22]`·`[v1.5.21]`·`[v1.5.20]` 항목은 그대로다. 블로그 관련 파일 9개 중 이 파일만 작업 브랜치와 달랐고 나머지는 바이트 동일. 원고 전문은 채팅으로 제공했다.
- **실기 확인 보류 (2027-01-02):** 최초 설치 자동 등록 성공과 폴백, `--register-browser` 반환 코드, 기존 사용자 업데이트 경로 불변, 확장 ID 연속성, 로컬 아카이브 보존. 사용자 지시로 당분간 실기 확인 없이 개선 작업을 이어간다.
- **다음 후보:** ChatGPT 429 백오프, 결과 상한 100건 미표시, `exactOnly` 기본값, Claude 503 재시도, Grok 인증 계정·증분 수집, 정확한 메시지 위치 이동, 탭 독립 수집 설계, 바이트 재현 빌드, Chrome 웹스토어·코드서명.

## 이전 과제

**SIMAN-V1522-SORT-AND-OPEN** — 완료·발행됨 (2026-12-27)

- **사용자 요청:** 세션 이름으로 검색, 그리고 시간순(최신·오래된순) 정렬(기본값 최신순)을 추가·개선.
- **승인 범위:** 검색 계층(`core.js`), 검색 화면 표시(`search.js`·`search.html`), 버전 표기 4면, 테스트, CI 워크플로, 기준선, 릴리스 노트·블로그 원고. 확장 ID·설치 경로·저장 데이터·고정 배포 주소는 변경 금지.
- **브랜치:** `siman-v1522/2026-12-27` (분기 기준 `c683b748d48f`)
- **핵심 결정 3건:**
  - 정렬을 결과를 자르기 전에 한다. 상위 100건을 자른 뒤에 정렬하면 "관련도 상위 100건 중 가장 최신"이 되어 시간 정렬이 요구받은 것의 반대가 된다.
  - `updated`가 비면 `storedAt`을 쓴다. 둘 다 없는 기록은 최신순·오래된순 모두 맨 끝에 둔다. 가장 오래된 대화인 척하지 않는다.
  - 코어의 기본 정렬값은 `relevance`로 남기고 화면 선택 상자만 최신순을 기본으로 보여준다. 품질 측정과 `find()`가 계속 관련도를 재도록 하기 위해서다.
- **추가 수정:** 숫자 시각(유닉스 초·밀리초)을 날짜로 해석해 카드에 숫자가 찍히던 문제를 고쳤다. 제목만 일치한 대화에 `제목만 일치 · 전체 N건` 표시와 `대화 열기` 버튼을 붙였고 카드 제목 클릭도 같은 동작을 한다.
- **측정:** `node tests/quality/run.cjs` — 90개 대화·30개 표본·210개 파생 질의. 전체 R@10 100.0%, MRR 0.994, 파편화 0/210, 부정 질의 오탐 0/9로 v1.5.21과 같다. `tests/quality/baseline.json`에 v1.5.22 점수표를 게이트 기준선으로 기록했다.
- **로컬 스위트:** 26/26 통과. 새 스위트 `v1522_search.test.cjs`는 검사 17개·`assert` 45개.
- **기준선:** `HANDOFF/BASELINE_MANIFEST_v1522.json` — 185항목(개발 소스 163 + 배포 워크플로 22), 커밋된 Git 블롭에서 생성. `main_snapshot` `c683b748d48f`, `release_ci_commit` `2b8c637dc8ae`, `development_tree` `3731baf40b2c`, `siman_tree` `e7d80f3ed49e`.
- **커밋 2건:** `2b8c637dc8ae`(코드·테스트·CI·문서 11개 파일 — 수정 8·추가 3, 트리 `32abcef06c21`) / `264924c20634`(`BASELINE_MANIFEST_v1522.json` 958줄 추가, 트리 `6f3085e73dbd`).
- **CI run:** `52149171286` — **success** (2026-12-27T18:01:43Z → 18:02:56Z, 잡 `161255802456` 14단계 전건 success)
  - 기준선 PASS 185 exact Git blobs / 개발 트리 `3731baf40b2c` / 26개 스위트 PASS / 버전 정합 PASS / EXE 컴파일·최초 설치·제자리 갱신·사용자 파일 보존·반복 설치 / Chrome for Testing 수명주기 단계 PASS / artifact `Siman-Handoff-v1.5.22-Windows-CI` (781,446 bytes, id 17990983819)
  - 워크플로 로그 문구는 "twenty-six regression suites".
- **공개 발행:** 완료 (2026-12-27)
  - 정식 릴리스 `siman-v1.5.22` — release id `499861262`, prerelease 아님, 태그 대상 `264924c20634`, 게시 18:19:16Z. 제목 `심안(心眼) / Siman v1.5.22 — 최신순·오래된순 정렬, 제목만 일치한 대화 열기`, 본문 5,091바이트
  - 자산: `SimanSetup.exe` `87d43451…`(209,920) / `Siman-Windows.zip` `c90e5ae5…`(190,149) / `Siman_SOURCE.zip` `64500700…`(309,389) / `Siman_WEBSTORE.zip` `360856ac…`(130,504) / `SHA256SUMS-LATEST.txt` `148a68a0…`(333) / `BETA_RELEASE_NOTES.md` `4c4368f0…`(5,091)
  - 고정 링크 `siman-beta` — release id `480049103`, v1.5.21 자산 6종을 한 쌍씩 삭제(전건 204)·v1.5.22 자산 재업로드(전건 201), 제목 `심안(心眼) / Siman — 고정 다운로드 (v1.5.22)`로 갱신, 태그와 `main` 대상은 불변
  - 고정 주소 여섯 개를 익명 다운로드해 전건 HTTP 200·크기·해시 일치 확인. 블로그는 고정 주소를 쓰므로 본문 수정이 필요 없다
- **실기 확인 대기:** 설치 후 `setup.log`의 `BROWSER RELOADED:` ACK, 확장 ID 연속성, 로컬 아카이브 보존, 정렬 선택이 실제 결과 순서를 바꾸는지, 제목만 일치한 대화의 `대화 열기` 동작.
- **다음 후보:** ChatGPT 429 백오프, 결과 상한 100건 미표시, 정확 일치 기본값.

## 그 이전 과제

**SIMAN-V1521-SEARCH-QUALITY** — 완료·발행됨 (2026-12-27)

- **사용자 요청:** 검색이 100% 일치하는 단어를 요구해서 잘 기억나지 않으면 찾을 수 없다. 와일드카드·필터를 보완해 달라. 이어서 "준법 정신"을 쳤는데 "정신질환자의"·"세부 기준 법"이 섞여 나오는 등 검색 로직이 이상하다는 보고.
- **승인 범위:** 검색 계층(`core.js`), 검색 화면 표시(`search.js`), 버전 표기 4면, 테스트, CI 워크플로, 기준선, 릴리스 노트. 확장 ID·설치 경로·저장 데이터·고정 배포 주소는 변경 금지.
- **브랜치:** `siman-v1521/2026-12-27` (분기 기준 `c683b748d48f`)
- **핵심 결정 3건:**
  - 오타 허용을 체크박스가 아니라 자동 폴백으로 바꿨다. 정확 일치가 0건일 때만 한 번 완화하고, 완화로 나온 결과는 화면에 그렇다고 적는다.
  - 완화 하한을 세 글자로 올렸다. 두 글자에서 한 글자를 바꾸면 단어의 절반이 바뀌므로 소음이 된다. 실측: `휴가` 90/90 대화, `점심` 31.
  - 완화 범위는 단어가 아니라 질의 전체가 정한다. 세 글자 이상 닻이 있으면 짧은 단어도 완화되고, 짧은 단어만 있으면 그중 하나만 완화된다.
- **추가 수정:** 비트ap 시작 위치 3종 복원(첫 글자 탈락 오타), 상태 행 -1 초기화, 초성+숫자 질의, 정규식의 띄어쓰기 보존, `ignoreSpace:false`가 자동 완화를 막도록 수정.
- **측정:** `node tests/quality/run.cjs` — 90개 대화·30개 표본·210개 파생 질의. 전체 R@10 100.0%, MRR 0.994, 파편화 0/210, 부정 질의 오탐 0/9. `--gate`로 회귀 시 실패.
- **로컬 스위트:** 25/25 통과 (CI가 도는 24개 + `v1521_search.test.cjs`). `node --check` 전건 통과. 버전 정합 게이트 6종 통과.
- **기준선:** `HANDOFF/BASELINE_MANIFEST_v1521.json`. **v1520 매니페스트가 리포와 어긋나 있던 사실을 이번에 확인했다** — 자기 브랜치에서 4개, `main`에서 24개 파일의 바이트가 달랐고 매니페스트 쪽이 1~2바이트씩 컸다. `.gitattributes`가 `* -text`이므로 체크아웃 변환이 아니며, 매니페스트를 작업 트리에서 만든 탓이다. v1521은 커밋된 Git 블롭에서만 생성한다.
- **커밋 3건:** `a0e76b141237`(코드·테스트·CI·STATE·TASKS 15개 파일, 트리 `bb3f0d1c4f63`) / `37844fe44f1e`(`BASELINE_MANIFEST_v1521.json` 182항목, 29,267바이트, 블롭 `1ce7426ac8fa`) / `930ca26038de`(CI 로그 문구 24→25). 블롭 15개는 만들 때마다 응답 SHA를 로컬 `blob <len>\0<bytes>` 해시와 대조해 전건 일치를 확인했다.
- **CI run:** `52088437468` — **success** (2026-12-27T09:30:49Z → 09:32:13Z, 전 단계)
  - 기준선 PASS 182 exact Git blobs / 개발 트리 `520f59c5491e` / 25개 스위트 PASS / 버전 정합 PASS / EXE 컴파일·최초 설치·제자리 갱신·사용자 파일 보존·반복 설치 / Chrome for Testing v1.5.13 → v1.5.21 동일 ID `aoiihfkacidmiggdebbfmbehnjodlian` 백그라운드 ACK / artifact `Siman-Handoff-v1.5.21-Windows-CI` (766,129 bytes, id 17967323495)
  - 첫 실행 `52088218676`도 전 단계 success였으나 로그가 "twenty-four regression suites"로 보고하고 있었다. 목록에는 `v1521_search.test.cjs`가 들어가 25개를 돌렸으므로 문구를 고친 커밋에서 다시 돌렸다.
- **산출물 검증:** `HANDOFF-CANDIDATE-SHA256.txt`가 정확히 네 줄이고 네 줄 모두 실제 파일과 일치. ZIP 내부 `SimanSetup.exe`는 바깥 EXE와 바이트 동일. WEBSTORE는 38항목·manifest 1.5.21·`key` 없음, SOURCE는 110항목(v1.5.20은 105; 하네스 3종 + `v1521_search.test.cjs` + 릴리스 노트).
- **두 실행의 산출물이 다른 이유 — 실측:** artifact 두 개(`17967207945` 766,128 / `17967323495` 766,129)를 모두 풀어 비교했다. ZIP은 항목 시각만 다르고(SOURCE 110/110, WEBSTORE 38/38 타임스탬프 상이, CRC 차이 0, 이름·크기 동일), `SimanSetup.exe`는 208,384바이트 중 92바이트가 다르며 첫 차이가 오프셋 136 = PE `TimeDateStamp`(09:29:27Z vs 09:31:25Z)다. `Siman-Handoff-Windows.zip`은 그 EXE를 품고 있어 CRC가 갈린다. **소스 차이는 없다.** 빌드는 내용 재현이 되지만 바이트 재현은 되지 않는다. 그래서 릴리스 노트의 소스 SHA와 배포 바이트가 같은 커밋에서 나오도록 HEAD 실행 산출물을 배포했다.
- **공개 발행:** 완료 (2026-12-27)
  - 정식 릴리스 `siman-v1.5.21` — release id `499420186`, prerelease 아님, 태그 대상 `930ca26038de`, 게시 10:20:07Z
  - 자산: `SimanSetup.exe` `d4320a41…`(208,384) / `Siman-Windows.zip` `6a3a2e7e…`(189,215) / `Siman_SOURCE.zip` `dcaec017…`(297,252) / `Siman_WEBSTORE.zip` `7a1cf575…`(129,257) / `SHA256SUMS-LATEST.txt`(333) / `BETA_RELEASE_NOTES.md`(5,486)
  - 고정 링크 `siman-beta` — release id `480049103`, 자산 6종을 한 쌍씩 삭제(전건 204)·재업로드, 제목 `(v1.5.21)`로 갱신, 태그와 `main` 대상은 불변
  - 고정 주소 여섯 개를 익명 다운로드해 전건 크기·해시 일치 확인. 블로그는 고정 주소를 쓰므로 본문 수정이 필요 없다
- **실기 확인 대기:** 설치 후 `setup.log`의 `BROWSER RELOADED:` ACK, 확장 ID 연속성, 로컬 아카이브 보존, 그리고 정확 일치 0건일 때 완화 안내가 실제로 표시되는지.
- **다음 후보:** ChatGPT 429 백오프, 결과 상한 100건 미표시, 정확 일치 기본값.

## 그 이전 과제

**SIMAN-V1520-COLLECTOR-COMPLETENESS** — 완료·발행됨 (2026-12-16)

- **사용자 요청:** v1.5.19 실사용에서 남은 ChatLLM 수집 미완결(301건 고착)과, 저장된 원문을 읽는 중 검색이 0건으로 나오던 문제. 더불어 배포 문서가 아직 구 저장소 주소를 가리키는 문제.
- **승인 범위:** 수집·저장·검색 계층, 배포 문서 세 종, CI 체크섬 단계, 기준선, 릴리스 노트. 확장 ID·설치 경로·고정 배포 주소·저장 데이터는 변경 금지.
- **수용 기준:** 목록 완결이 추정이 아니라 관찰 결과로 계산됨 / 페이지 크기가 바뀌어도 조기 종료하지 않음 / 수집 한도 확대 / 페이지 상한에서 offset 재시도 / 상세 중단을 보류로 남김 / 완료 표시가 실제 보관 기록과 어긋나지 않음 / 배포 문서의 구 주소 0건 / 체크섬 목록에 존재하지 않는 파일 0건 / CI 24개 스위트 및 버전 일치 검사 통과
- **브랜치:** `siman-v1520/2026-12-13` (분기 기준 `b857db93b7`)
- **코드 commit:** `df26379a92de` / **테스트 commit:** `a106eca00c3d` / **기준선 commit:** `7489b838359b`
- **링크 수정 commit:** `6cd429856163` — `README_INSTALL_BETA.txt`(3,920→3,919), `BLOGGER_INSTRUCTIONS.txt`(1,342→1,341), `BLOG_UPDATE_COPY.txt`(3,440→3,438). 세 파일 모두 `sangkukzoa-ctrl/assets` 0건, `sangkukzoa-ctrl/Siman` 1·1·2건.
- **체크섬 수정 commit:** `e2550095586e302ad05f24dc6de579af8307cd26` — 워크플로가 `dist/` 전체를 훑어 E2E 픽스처 `Siman_v1.5.13_WEBSTORE.zip`을 체크섬 목록에 끌어들이던 문제를 고쳤다. 배포할 네 개를 명시하고, 하나라도 없으면 단계가 실패한다.
- **기준선:** `HANDOFF/BASELINE_MANIFEST_v1520.json` — 177항목(`siman/**` 155 + `HANDOFF/production_workflows/**` 22). `STATE.json`·`TASKS.md`·루트 `README.md`는 매니페스트 밖이라 기준선을 깨지 않고 갱신할 수 있다.
- **CI run:** `49619031561` — **success** (2026-12-15T18:46:38Z 시작, 73초, 전 단계 success)
  - 기준선 PASS 177 exact Git blobs / 24개 스위트 PASS / 버전 일치 게이트 PASS / EXE 컴파일·최초 설치·제자리 갱신·사용자 파일 보존·반복 갱신 / Chrome for Testing 159.0.8154.59 설치, 확장 ID `aoiihfkacidmiggdebbfmbehnjodlian` 동일 ACK / artifact `Siman-Handoff-v1.5.20-Windows-CI` (744,265 bytes, id 16917666822)
  - 로그 552줄 전수 확인. 73초는 단계를 건너뛴 것이 아니라 러너가 빠른 것이었다. 각 단계마다 실제 출력이 남아 있다.
- **산출물 검증:** artifact zip sha256 `f67d3ab5696215f7…`, 744,265 bytes. `HANDOFF-CANDIDATE-SHA256.txt`가 정확히 네 줄이고 유령 항목이 사라졌으며, 네 줄 모두 실제 파일과 일치. ZIP 내부 `SimanSetup.exe`는 바깥 EXE와 바이트 동일. 패키징된 `README_INSTALL_BETA.txt`는 3,919 bytes, 구 주소 0건. WEBSTORE는 38항목·manifest 1.5.20·`key` 없음, SOURCE는 105항목에 `tests/`·`installer/` 포함.
- **공개 발행:** 완료 (2026-12-16)
  - 정식 릴리스 `siman-v1.5.20` — release id `483720577`, prerelease 아님, 태그 대상 `e2550095586e`
  - 고정 링크 `siman-beta` — release id `480049103`, 자산 6종을 한 쌍씩 삭제·재업로드, 제목 `(v1.5.20)`으로 갱신. 태그는 종전과 같이 그대로 둔다.
  - 자산: `SimanSetup.exe` `1b2c238d…`(206,336), `Siman-Windows.zip` `2424f768…`(186,659), `Siman_SOURCE.zip` `7db0fd3f…`(281,675), `Siman_WEBSTORE.zip` `860e3c8b…`(127,153), `SHA256SUMS-LATEST.txt`(333), `BETA_RELEASE_NOTES.md`(4,496)
  - 고정 링크에서 익명 다운로드해 네 자산 전건 크기·해시 일치 확인
- **발행 전 발견·수정 3건:** ① `README_INSTALL_BETA.txt`가 아직 구 주소를 가리켜, 그대로 발행하면 설치 안내문이 죽은 주소를 안내하는 릴리스가 나갈 뻔했다. ② 체크섬 목록의 유령 항목. ③ `siman-beta` 제목이 v1.5.18인데 자산은 v1.5.19였던 불일치 — v1.5.19로 자산만 갈아끼울 때 제목을 안 고친 흔적이다.
- **실기 확인 대기:** 설치 후 `setup.log`의 `BROWSER RELOADED:` ACK, 확장 ID 연속성, 로컬 아카이브 보존, ChatLLM 목록 완결 표시가 실제로 완결을 반영하는지.
- **다음 후보:** ChatGPT 429 백오프, 결과 상한 100건 미표시, 정확 일치 기본값.

## 그 이전 과제

**SIMAN-V1518-BUILD-IDENTITY** — 완료·발행됨 (2026-12-12)

- **사용자 요청:** v1.5.17 실사용에서 남은 두 증상 — ① 대화 일부만 검색됨(원 대화와 싱크 불일치) ② 대화를 열어두면 검색이 실시간으로 갱신됨. 더불어 Grok 수집이 매 동기화마다 `Cannot read properties of undefined (reading 'sender')`로 죽는 문제.
- **승인 범위:** 수집·저장·검색 계층, 버전 표기, 설치 관리자 리비전, CI/기준선, 릴리스 노트. 확장 ID·설치 경로·고정 배포 주소·저장 데이터는 변경 금지.
- **수용 기준:** 두 세계(격리 월드·페이지 월드)가 하나의 빌드 정체성을 공유 / 페이지 월드에서 `chrome.runtime` 미사용 / 낡은 수집기는 교체 / 탭 새로고침은 논스로 검증 / 부모가 빠진 Grok 응답이 수집을 죽이지 않음 / 본문이 실제로 빠진 응답은 여전히 거부 / CI 22개 스위트 및 버전 일치 검사 통과
- **브랜치:** `siman-v1518/2026-12-11` (분기 기준 `a1a86f83`)
- **코드 commit:** `6aeee4d293b40ae8029f86e243ee36f87206cff8`
- **기준선 commit:** `8dd34ca6e690de1ebb8469455eaf6f75248ca181`
- **게이트 수정 commit:** `2f89ae917c0e2b22695e28cf8458bc54d578519b` (브랜치 HEAD)
- **변경 파일:** `app/core.js`, `app/page.js`, `app/content.js`, `app/search.js`, `app/grok-web.js`, `app/manifest.json`, `app/search.html`, `installer/SimanSetup.cs`, `.github/workflows/siman-handoff-ci.yml`
- **추가 파일:** `tests/v1518_version.test.cjs`, `RELEASE_NOTES_v1.5.18.md`, `HANDOFF/BASELINE_MANIFEST_v1518.json`
- **기준선:** `HANDOFF/BASELINE_MANIFEST_v1518.json` — v1.5.18 코드 커밋 트리에서 생성. 173 blob / 개발 트리 `c3a8a454`. v1.5.13~v1.5.17 기록은 그대로 보존.
- **CI 실패 2건과 원인:** `48823346678`(`6aeee4d2`)과 `48823498190`(`8dd34ca6`) 모두 4단계 버전 일치 검사에서 실패. 게이트가 원문을 그대로 세는데 `search.js` 245번 줄 주석 `// v1.5.18: chrome.tabs.reload() resolves before the new document exists...`가 두 번째 호출로 잡혔다. 실제 호출부는 253번 줄 한 곳뿐이다.
- **수정 내용:** 게이트를 주석 인식형으로 바꿨다. `/* */` 블록을 먼저 제거하고 `//`로 시작하는 줄은 세지 않는다. `page.js`의 `getManifest().version` 검사에도 같은 처리를 넣었다. 바뀐 파일은 CI 워크플로우 하나(23,424 → 23,667바이트)이고 소스는 한 바이트도 건드리지 않아 173 blob 기준선이 그대로 유효하다.
- **CI run:** `48843669169` — **success** (전 단계)
  - CI run 48843669169 (구 저장소 기록)
  - 기준선 PASS 173 exact Git blobs / 22개 스위트 PASS / 버전 일치 게이트 PASS / EXE 컴파일·최초 설치·제자리 갱신·사용자 파일 보존·반복 갱신(확장 파일 39개) / Chrome for Testing v1.5.13→v1.5.18 동일 ID 백그라운드 ACK / artifact `Siman-Handoff-v1.5.18-Windows-CI` (726,917 bytes, id 16555600354)
- **로그 접근 교훈:** 이전에 401이 났던 것은 토큰 권한이 아니라 리다이렉트 처리였다. `actions/runs/{id}/logs`를 `allow_redirects=False`로 받아 302의 `Location`을 인증 헤더 없이 다시 요청하면 로그 ZIP이 내려온다.
- **공개 발행:** 완료 (2026-12-12)
  - 정식 릴리스 `siman-v1.5.18` — release id `478646170`, prerelease 아님, 태그 대상 `2f89ae91`
  - 고정 링크 `siman-beta` — release id `440039369`, 기존 자산 6개 삭제 후 v1.5.18 자산 6개 재업로드, 제목 `(v1.5.18)`로 갱신. 태그는 종전과 같이 `7a893401`(2026-11-10)을 그대로 둔다.
  - 자산: `SimanSetup.exe` `1195f1d5…`(204,288), `Siman-Windows.zip` `236dfdfd…`(185,135), `Siman_SOURCE.zip` `048559d8…`(269,700), `Siman_WEBSTORE.zip` `885f561b…`(124,982), `SHA256SUMS-LATEST.txt`(333), `BETA_RELEASE_NOTES.md`(3,520)
  - 웹스토어 ZIP 내 `manifest.json` = 1.5.18 (파일 38개) 확인
  - 고정 링크에서 익명 다운로드해 `Siman-Windows.zip`·`SimanSetup.exe` 크기·해시 일치 확인
- **실기 확인 대기:** 설치 후 `setup.log`의 `BROWSER RELOADED:` ACK, 확장 ID 연속성, 로컬 아카이브 보존, 그리고 실제 기록에서 ① 일부만 나오는 문제 ② 실시간 검색 문제가 사라졌는지. 남아 있으면 `SEARCH_SUBMIT`·`SEARCH_RESULT`·`RECORD_OVERWRITE` 줄을 확인한다.
- **다음 후보:** ChatLLM 301건 고착, ChatGPT 429 백오프, 결과 상한 100건 미표시, 부팅 직후 첫 검색 0건, 정확 일치 기본값.


**SIMAN-V1517-SYNC-RESYNC** — 완료·발행됨 (2026-12-06)

- **사용자 요청:** ① 대화의 일부만 검색됨(원 대화와 싱크 불일치) ② 대화를 열어두면 검색이 실시간으로 갱신됨. 두 문제가 v1.5.16에서도 남아 있음. 로그로 판별이 안 되면 다음 패치에서 판별 가능한 로그를 출력할 것.
- **승인 범위:** 수집·저장·검색 계층, 고급 설정 UI, 버전 표기, 설치 관리자 리비전, 진단 로그, CI/기준선, 릴리스 노트. 확장 ID·설치 경로·고정 배포 주소·저장 데이터는 변경 금지.
- **수용 기준:** 완료 판정이 실제 메시지 수와 일치 / 조각 충돌 시 재수집 표시 / 강제 재수집 동작 / 대화 탭 자동 캡처 60초·백그라운드 정지 / 수집 종료 후 자동 재검색 없음 / 로그에 검색 이벤트 기록(질의 원문 제외) / CI 21개 스위트 및 앱 JS 구문 검사 통과
- **브랜치:** `siman-v1517/2026-12-05` (분기 기준 `949a4195`)
- **변경 파일:** `app/content.js`, `app/manifest.json`, `app/page.js`, `app/search.html`, `app/search.js`, `app/store.js`, `installer/SimanSetup.cs`, `.github/workflows/siman-handoff-ci.yml`
- **추가 파일:** `tests/v1517_sync.test.cjs`, `RELEASE_NOTES_v1.5.17.md`, `HANDOFF/BASELINE_MANIFEST_v1517.json`
- **기준선:** `HANDOFF/BASELINE_MANIFEST_v1517.json` — v1.5.17 커밋 트리에서 생성. 171 blob / 개발 트리 `30200778`. v1.5.13~v1.5.16 기록은 그대로 보존.
- **마지막 commit:** `768c4c11111787c535715a71e8337b096a9793ca` (README 수정 `92b3e5b7`, 매니페스트 재생성 `768c4c11`; 그 이전 코드 `c8725f75`, 기준선 `e9f17cd5`, 상태 기록 `a9a1469a`)
- **CI run:** `47612028615` — **success** (2026-12-06T05:13:38Z, 11단계 전건 success)
  - CI run 47612028615 (구 저장소 기록)
  - 기준선 PASS 171 exact Git blobs / 21개 스위트 PASS / EXE 컴파일·최초 설치·제자리 갱신·사용자 파일 보존·반복 갱신(확장 파일 39개) / Chrome for Testing v1.5.13→v1.5.17 동일 ID 백그라운드 ACK / 후보 artifact만, 발행 없음
- **직전 실패 2건과 원인:** `47547469011`은 첫 코드 커밋에 기준선 매니페스트가 없어 1단계에서 실패(예상된 실패). `47547526920`은 `v155_archive_integrity` 회귀 — 부분 캡처가 검증된 완료 기록을 강등했다.
- **최종 수정 내용:** ① `store.js merge()` — 낮은 등급 출처(visited-dom) 또는 스스로 부분임을 밝힌 캡처는 기대 메시지 수로 검증된 완료 기록을 강등하지 못한다. 이런 캡처는 `needsResync`를 세우지 않고 무시한다. ② `expected` 계산과 재수집 해제는 같은 등급 이상의 캡처만 반영한다. ③ `v1514_deepseek_web`·`v1514_grok_web` — 기대 버전을 `manifest.json`에서 읽고 `chrome.runtime.getManifest` 스텁을 넣어, 하드코딩 `1.5.15` 대신 page.js의 버전 계약을 검증한다.
- **실제 Chrome·Edge·실계정 검증:** 미완료 (사용자 실기 확인 대기)
- **발행 전 발견·수정:** CI 산출물 `Siman-Handoff-Windows.zip` 안의 `README_INSTALL_BETA.txt`가 아직 "심안(心眼) v1.5.15 Beta"로 시작하고 본문에도 v1.5.15·Beta 표기가 남아 있었다. CI가 `source/README_INSTALL_BETA.txt`를 그대로 복사하기 때문에 코드만 고쳐서는 따라오지 않는 파일이다. 제목에서 버전·Beta 표기를 빼고 "새 코드가 자동 덮어써집니다", "공개판, 무료 배포"로 정리했다. 버전 숫자를 다시 박지 않아 같은 지연이 재발할 여지를 없앴다. 파일명은 CI 경로와 ZIP 레이아웃이 참조하므로 유지했다.
- **중간 실패 1건(예상된 실패):** `47640617252` (`92b3e5b7`) — README만 고치고 기준선 매니페스트를 아직 재생성하지 않은 커밋이라 3단계 기준선 검증에서 멈췄다. 매니페스트를 맞춘 `768c4c11`에서 전건 통과했다. 이 실패는 설계대로 동작한 것이며 코드 결함이 아니다.
- **재검증 CI run:** `47640650354` — **success** (11단계 전건, 21개 스위트 PASS, 171 blob 기준선 PASS)
  - CI run 47640650354 (구 저장소 기록)
  - 산출물 재다운로드 후 `HANDOFF-CANDIDATE-SHA256.txt` 5줄과 실제 파일 해시 전건 일치 확인. ZIP 내 README에서 `1.5.15` 0회·`Beta` 0회 확인.
- **공개 발행:** 완료 (2026-12-06)
  - 정식 릴리스 `siman-v1.5.17` — release id `471155575`, prerelease 아님, 대상 커밋 `768c4c11`
  - 고정 링크 `siman-beta` — release id `440039369`, 기존 자산 6개 삭제 후 v1.5.17 자산 6개 재업로드, 제목 `(v1.5.17)`로 갱신. 태그는 종전과 같이 `7a893401`(2026-11-10)을 그대로 둔다.
  - 자산: `SimanSetup.exe` `af2c9930…`, `Siman-Windows.zip` `2553e390…`, `Siman_SOURCE.zip` `be5b7706…`, `Siman_WEBSTORE.zip` `41b12f4a…`, `SHA256SUMS-LATEST.txt`, `BETA_RELEASE_NOTES.md`
  - 두 릴리스의 자산 digest 동일. 고정 링크에서 익명 다운로드해 크기·해시 일치 확인.
- **실기 확인 대기:** 설치 후 `setup.log`의 `BROWSER RELOADED:` ACK, 확장 ID 연속성, 로컬 아카이브 보존, 그리고 실제 기록에서 ① 일부만 나오는 문제 ② 실시간 검색 문제가 사라졌는지. 남아 있으면 `SEARCH_SUBMIT`·`SEARCH_RESULT`·`RECORD_OVERWRITE` 줄을 확인한다.

### 이전 과제 요약

**SIMAN-V1516-SEARCH-FIX** — 완료 (2026-12-05) — 레이아웃 태그 평문 변환, 죽은 참조 제거, 검색 순위·구문 일치 필터, 보이지 않는 문자·정규식 공백 처리. CI success, 정식 릴리스 발행, 고정 링크 교체 완료.

**SIMAN-V1515-SEARCH-PERF** — 완료 (2026-12-03) — 입력 중 검색 제거(Enter/버튼 트리거), 수집 중 자동 재검색 제거, 미리보기 생성 순서 개선. CI success, 정식 릴리스 발행, 고정 링크 교체 완료.

**SIMAN-V1514-SEARCH-R2** — 코드·CI·릴리스 완료, 사용자 실기 확인 대기 — 검색 결과 파편화 해소 + 관대한 검색 문법.

## SIMAN-V1516-SEARCH-FIX

- **사용자 요청:** ① 본문에 ChatLLM 레이아웃 태그가 그대로 노출됨 ② `<Cite>` 같은 죽은 참조가 남음 ③ `준법 정신`을 쳤을 때 `정신질환자의`·`세부 기준 법`이 섞여 올라옴 ④ 띄어쓰기 무시가 가끔 무시되지 않음
- **승인 범위:** 검색·표시 계층과 그 UI, 버전 표기, 설치 관리자 리비전, CI/기준선, 릴리스 노트. 수집기·저장 형식·확장 ID·설치 경로·배포 주소는 변경 금지.
- **수용 기준:** 레이아웃 태그가 읽히는 문장으로 변환됨 / 코드 블록 보존 / 죽은 참조 제거 / 경계·인접 신호로 순위 개선 / 「구문 일치만」 필터 동작 / 보이지 않는 문자·엄격 띄어쓰기·정규식 공백 처리 / 저장 데이터 무손실 / CI 20개 스위트 및 앱 JS 구문 검사 통과
- **브랜치:** `siman-v1516/2026-12-04` (분기 기준 `573996c55ad9c06636187f4fabe2264fc266d6e2`)
- **변경 파일:** `app/background.js`, `app/content.js`, `app/core.js`, `app/manifest.json`, `app/page.js`, `app/search.html`, `app/search.js`, `app/style.css`, `installer/SimanSetup.cs`, `tests/v1514_autoapply.test.cjs`, `tests/v1515_autoapply.test.cjs`, `.github/workflows/siman-handoff-ci.yml`
- **추가 파일:** `tests/v1516_plaintext.test.cjs`, `tests/v1516_ranking.test.cjs`, `tests/v1516_spacing.test.cjs`, `RELEASE_NOTES_v1.5.16.md`, `HANDOFF/BASELINE_MANIFEST_v1516.json`
- **기준선:** `HANDOFF/BASELINE_MANIFEST_v1516.json` (169 blob / 개발 트리 97파일). v1.5.13·v1.5.14·v1.5.15 매니페스트는 역사 기록으로 불변 유지.
- **설치 관리자:** R13 유지 (AppVersion 1.5.16)
- **CI 이력:**
  - commit `474bda26` — **failure**. `v1516_spacing.test.cjs`가 엄격 띄어쓰기 결과를 `['sp']`로 단정했다. 엔진은 두 토큰을 각각 포함한 메시지를 모두 반환하는 것이 맞으므로 기대값을 `ALL`로 넓혔다. 구문 필터 자체는 바로 뒤 `exactOnly`·`phrase` 단정이 계속 검증한다.
  - commit `42264ea4` — **failure**. 같은 단정, 같은 수정.
  - `47484565074` (commit `929f8a2c`) — **success** (11/11). 20개 Node 회귀 스위트, Windows 설치·갱신 E2E, Chrome 수명주기 전건 통과. 기준선 169 blob PASS. artifact `Siman-Handoff-v1.5.16-Windows-CI` (702,986 bytes, id 15917009550).
- **공개 발행 승인:** 사용자 지시에 따라 **정식 릴리스**로 발행하고 고정 배포 링크 `siman-beta` 자산도 v1.5.16으로 교체. main 불변.
- **릴리스:** https://github.com/sangkukzoa-ctrl/Siman/releases/tag/siman-v1.5.16 (id 470075791, prerelease=false, 자산 5개)
- **고정 링크 교체:** `siman-beta` (id 440039369) 기존 자산 6종 삭제 후 v1.5.16 자산 6종 업로드, 본문·제목을 v1.5.16으로 교체.
- **익명 다운로드 검증:** `siman-beta` 4종 + `siman-v1.5.16` `SimanSetup.exe` 전건 SHA-256 일치.
- **미완료:** 사용자 실제 Chrome에서 v1.5.16 설치 후 `setup.log`의 `BROWSER RELOADED:` 확인, 확장 ID·로컬 아카이브 보존 확인 / 실제 기록으로 순위·구문 일치 필터 품질 평가 / 블로그 게시

## SIMAN-V1515-SEARCH-PERF

- **사용자 요청:** 글자 입력 중 검색이 아니라, 다 입력한 뒤 검색 버튼 또는 Enter로 검색되게 하고 메모리 관리를 개선
- **승인 범위:** 검색 트리거·결과 렌더링·미리보기 생성 순서, 버전 표기, 설치 관리자 리비전, CI/기준선, 사용자 문서. 수집기·저장 형식·확장 ID·설치 경로·배포 주소는 변경 금지.
- **수용 기준:** 키 입력마다 검색이 돌지 않음 / Enter·버튼으로만 검색 / 한글 조합 중 Enter 오작동 없음 / 수집 중 자동 재검색 없음 / 검색 결과 내용은 v1.5.14와 동일 / CI 17개 스위트 및 앱 JS 구문 검사 통과
- **브랜치:** `siman-v1514/2026-12-03` (기준 HEAD `748fca7a84`)
- **변경 파일:** `app/background.js`, `app/content.js`, `app/core.js`, `app/manifest.json`, `app/page.js`, `app/search.html`, `app/search.js`, `installer/SimanSetup.cs`, `README_INSTALL_BETA.txt`, `tests/v1514_deepseek_web.test.cjs`, `tests/v1514_grok_web.test.cjs`, `tests/v1514_search.test.cjs`
- **추가 파일:** `app/siman-update-1515.js`, `app/siman-update-1515.html`, `tests/v1515_autoapply.test.cjs`, `RELEASE_NOTES_v1.5.15.md`, `HANDOFF/BASELINE_MANIFEST_v1515.json`
- **기준선:** `HANDOFF/BASELINE_MANIFEST_v1515.json` (165 blob / 개발 트리 93파일). v1.5.13·v1.5.14 매니페스트는 역사 기록으로 불변 유지.
- **설치 관리자:** R12 → R13
- **CI 이력:**
  - `47084064133` (commit `4340761a3c`) — **failure**. 기준선 165 blob PASS, 패키징 PASS, 14개 스위트 PASS 후 `v1514_autoapply.test.cjs`가 라이브 manifest 버전을 1.5.14로 단정해 실패. 단정값을 1.5.15로 수정(픽스처 1.5.7/1.5.14는 유지)하고 재실행.
  - `47084361082` — **failure**. v1.5.14 자동 적용 핸드셰이크 회귀. `search.js`의 허용 버전이 `1.5.15`만 받아, 이미 설치된 v1.5.14 설치 관리자가 보내는 `version=1.5.14` 요청이 조용히 무시됐다. `APPLY_VERSIONS`를 `['1.5.14','1.5.15']`로 넓히고 매니페스트를 재생성해 해결.
  - `47087882346` (commit `22491f80`) — **success** (11/11). 17개 Node 회귀 스위트와 Windows E2E 전건 통과.
  - `47088285597` (commit `4b35455e`) — **success** (11/11). 릴리스 노트·블로그 원고·BLOGGER_INSTRUCTIONS를 v1.5.15 기준으로 갱신한 최종 빌드. artifact `Siman-Handoff-v1.5.15-Windows-CI` (676,011 bytes, id 15709906802).
- **공개 발행 승인:** 사용자 지시(2026-12-03)에 따라 프리릴리즈가 아닌 **정식 릴리스**로 발행하고, 고정 배포 링크 `siman-beta`의 자산도 v1.5.15로 교체. main은 불변.
- **릴리스:** https://github.com/sangkukzoa-ctrl/Siman/releases/tag/siman-v1.5.15 (id 467604280, prerelease=false, 자산 5개)
- **고정 링크 교체:** `siman-beta` (id 440039369) 기존 자산 6종 삭제 후 v1.5.15 자산 6종 업로드, 본문·제목을 v1.5.15로 교체, prerelease=false로 전환. 태그는 그대로.
- **익명 다운로드 검증:** `siman-beta` 4종 + `siman-v1.5.15` 4종 전건 SHA-256 일치. 고정 링크의 `Siman_WEBSTORE.zip` 안 `manifest.json` = 1.5.15.
- **미완료:** 사용자 실제 Chrome에서 v1.5.15 설치 후 `setup.log`의 `BROWSER RELOADED:` 확인, 확장 ID·로컬 아카이브 보존 확인 / 실제 기록으로 검색 R2 품질(초성·퍼지 오탐률) 평가 및 기본값 조정 / 블로그 게시

## 이관 상태 (2026-11-28 완료분)
- [x] PDF to Image 2026-11-26 실제 브랜치/STATE/TASKS/CI/export/초기 프롬프트 비교
- [x] main의 development tree와 v1.5.13 빌드 commit 일치 검증
- [x] 공개 버전별/고정 릴리스 SHA digest 대조
- [x] 세 세션의 핵심 요구·실패·검증·현 상태와 원본 기록 보존
- [x] 이관 전용 브랜치의 실제 Windows CI 성공 (154개 원본 blob, Node 15종, EXE 설치·갱신, Chrome 실 E2E 및 후보 artifact)
- [x] CI 결과 및 run 46026757091을 STATE에 반영
- [x] Chat LLM 새 일반 대화에서 자료 및 권한 열람 확인 (2026-12-02, REST/PAT 실측 200)

## SIMAN-V1514-SEARCH-R2

- **사용자 요청:** ① 세션은 정상 로드되나 검색 결과가 파편화됨 → 온전히 복구되게 ② 100% 일치해야만 검색됨 → 와일드카드·검색필터 보완
- **승인 범위:** 검색 계층과 그 UI, 버전 표기, 설치 관리자 버전, CI/기준선. 수집기·저장 형식·확장 ID·설치 경로·배포 주소는 변경 금지.
- **수용 기준:** 대화 1건 = 카드 1장 그룹화 / 부분 기억으로도 검색(와일드카드·정규식·초성·퍼지·띄어쓰기 무시) / 제외 검색이 대화 단위로 동작 / 기존 저장 데이터 무손실 / CI 16개 스위트 및 앱 JS 구문 검사 통과
- **브랜치:** `siman-v1514/2026-12-03` (분기 기준 `bb6fdaadc598bf64278376e5cf9ba49c922c7a49`)
- **변경 파일:** `app/background.js`, `app/content.js`, `app/core.js`, `app/manifest.json`, `app/page.js`, `app/search.html`, `app/search.js`, `app/style.css`, `installer/SimanSetup.cs`
- **추가 파일:** `app/siman-update-1514.js`, `app/siman-update-1514.html`, `tests/v1514_autoapply.test.cjs`, `tests/v1514_deepseek_web.test.cjs`, `tests/v1514_grok_web.test.cjs`, `tests/v1514_search.test.cjs`, `RELEASE_NOTES_v1.5.14.md`, `HANDOFF/BASELINE_MANIFEST_v1514.json`
- **기준선:** `HANDOFF/BASELINE_MANIFEST_v1514.json` (161 blob / 개발 트리 89파일). v1.5.13 매니페스트는 역사 기록으로 불변 유지.
- **로컬 검증:** Node v24.22.1 — CI 16개 스위트 16/16 PASS, 앱 JS 19개 `node --check` 전건 PASS, `verify_baseline.py --manifest` PASS 161 blobs
- **CI run:** `46935213018` — **success** (2026-12-02T17:58:40Z 시작, 11단계 전건 success)
  - CI run 46935213018 (구 저장소 기록)
  - commit `d1ce11f332b71e1f579ad8d3540554c726aa1971`, artifact `Siman-Handoff-v1.5.14-Windows-CI` (663,063 bytes)
  - 기준선 PASS 161 exact Git blobs / 16 스위트 PASS / EXE 컴파일·최초 설치·제자리 갱신·사용자 파일 보존·반복 갱신(확장 파일 37개) / Chrome for Testing v1.5.13→v1.5.14 동일 ID 백그라운드 ACK / 후보 artifact만, 발행 없음
- **실제 Chrome·Edge·실계정 검증:** 미완료
- **공개 발행 승인:** 버전별 릴리스 `siman-v1.5.14`만 발행(prerelease). 고정 Beta `siman-beta`는 v1.5.13 유지.
- **릴리스:** https://github.com/sangkukzoa-ctrl/Siman/releases/tag/siman-v1.5.14 (id 467459551, 자산 5개, 익명 다운로드 HTTP 200 및 SHA-256 일치 확인)
- **미완료:** 사용자 실제 Chrome에서 v1.5.14 설치 후 `setup.log`의 `BROWSER RELOADED:` 확인, 확장 ID·로컬 아카이브 보존 확인 / 실제 기록으로 검색 R2 품질(초성·퍼지 오탐률) 평가 및 기본값 조정

## 다음 과제

**SIMAN-V1524-PAIN-REMOVAL** — 방향 승인, 항목 선택 대기 (2027-01-02)

- **사용자 지시:** 당분간 실기 확인 없이 사용자 고통 제거와 개선을 계속한다. v1.5.23 실기 확인(`SIMAN-V1523-USER-VERIFY`)은 보류한다.
- **승인 상태:** 트랙 방향만 승인됐고 개별 과제는 아직 선택되지 않았다. 항목이 정해지면 승인 범위·수용 기준·브랜치를 정해 `siman-v1524/2027-01-02` 날짜 브랜치를 만든다. `main` 커밋 금지, 확장 ID·설치 경로·저장 데이터·고정 배포 주소 변경 금지.
- **후보 9건:**
  - ChatGPT 429 백오프와 2026-11-13 로그의 잔여 보류분
  - 결과 상한 100건이 화면에 표시되지 않는 문제
  - `exactOnly` 기본 동작
  - Claude 503 재시도
  - Grok 인증 계정과 서비스별 증분·완전 수집 확인
  - 정확한 메시지 위치로 이동(기존 제목·본문·문맥·복사 UX 유지)
  - 탭 독립 수집 설계(승인 시에만)
  - 바이트 재현 빌드(ZIP 엔트리 시각과 PE TimeDateStamp 고정)
  - Chrome 웹스토어·Edge Add-ons 등록과 Authenticode 코드서명
- **다음 정확한 행동:** 사용자가 후보 중 하나를 고르면 그 항목만 범위로 잡아 STATE·TASKS에 과제를 등록하고 개발을 시작한다.

**SIMAN-V1523-USER-VERIFY** — 보류 (2027-01-02 사용자 지시)

- **확인 항목:** v1.5.23 설치 관리자가 최초 설치에서 브라우저 확장을 실제로 자동 등록하는지(`setup.log`의 `AUTO REGISTER: confirmed`, 창의 `최초 설치 완료 ✓ · Chrome 자동 등록`) / 자동 등록이 확인되지 않을 때 기존 4단계 안내로 폴백하는지 / `SimanSetup.exe --register-browser chrome`(또는 `msedge`)의 반환 코드 0·7·4 / 이미 등록된 확장이 있으면 자동 등록을 건너뛰어 기존 사용자 업데이트 경로가 그대로인지 / 확장 ID `aoiihfkacidmiggdebbfmbehnjodlian` 연속성과 로컬 아카이브 보존
- **확인 방법:** 확장이 없는 새 Chrome 프로필에서 설치 관리자를 실행해 자동 등록 결과를 본다. 기존 설치 위에 다시 실행해 확장 ID와 저장된 대화가 유지되는지 본다. 명령줄 반환 코드는 `echo %ERRORLEVEL%`로 확인한다. 로그는 진단 로그 TXT 저장으로 받는다.
- **보류 사유:** 사용자가 당분간 실기 확인 없이 개선 작업을 이어가기로 했다(2027-01-02). 확인 항목은 그대로 남겨 두고, 사용자가 기기를 볼 수 있을 때 다시 올린다.
## 남은 기술 문제 (미승인 신규 과제)
HANDOFF/06_NEXT_DEVELOPMENT_RISKS.md 참조.

## 다음 과제 기록 양식
Task ID / 사용자 요청 / 승인 범위 / 수용 기준 / 브랜치 / 원본 HEAD / 변경 파일 / 마지막 commit / CI run 및 실패 단계 / artifact+SHA / 실제 Chrome·Edge·실계정 검증 / 공개 발행 승인 YES·NO / 결과 / 미완료 / 다음 정확한 행동. STATE와 함께 갱신. 진행만 외치면 승인된 마지막 업무 재개.