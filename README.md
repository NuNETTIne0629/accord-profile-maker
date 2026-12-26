# THE ACCORD · 프로필 메이커

ACCORD 세계관 캐릭터의 **인물 카드**와 **소개글**을 만들어 이미지(PNG)로 저장하는 웹페이지입니다.

- 한 페이지에서 입력하면 **인사표**와 **소개글**이 같이 만들어지고, 각각 또는 `둘 다 이미지로 저장`으로 PNG를 받을 수 있어요.
- **인사표**: ACCORD 인원 기록 보관소의 상세페이지와 같은 형식이에요. 사진을 올리고 진영(RF/BFS/Burst/WRECKERS/무소속), 정보, 이능력 등급, 기록을 입력하면 카드가 만들어져요. 사망 도장, 밝은/어두운 테마를 고를 수 있어요. `이미지로 저장`으로 PNG를 받을 수 있어요.
- **소개글**: 누끼 이미지와 설정을 입력하면 소개글이 만들어져요. PNG로 저장하거나 `HTML 코드 복사`로 코드를 가져갈 수 있어요.
  - HTML 코드에는 업로드한 파일이 들어가지 않아요. 이미지 호스팅 주소(imgur 등)를 `누끼 이미지 주소` 칸에 넣어주세요.
  - `비밀설정 펼쳐서 저장`을 켜면 가림막이 풀린 상태로 저장돼요.
- 입력한 내용은 브라우저(localStorage)에만 저장되고 서버로 보내지지 않아요.

## 진영

| 진영 | 소속 줄 | 표어 |
|---|---|---|
| RF | RECLAMATION FORCE / 계급 · SWORN, NOT SIGNED | WE HOLD THE LINE. |
| BFS | BLACK FLAG SECURITY / 등급 · SIGNED, NOT SWORN | WE DELIVER. |
| Burst | BURST / 역할 · DOOM IS A VERDICT. | WE BREAK THE RESISTANCE. |
| WRECKERS | WRECKERS / 직책 | (직접 입력) |
| 무소속 | UNAFFILIATED / 직책 | (직접 입력) |

## 사용한 것

- [html-to-image](https://github.com/bubkoo/html-to-image) (MIT) · `vendor/html-to-image.js`
- [Galmuri](https://github.com/quiple/galmuri) (SIL OFL 1.1) · `vendor/Galmuri11*.woff2`, `vendor/GalmuriMono11.woff2`
- [Pretendard](https://github.com/orioncactus/pretendard) (SIL OFL 1.1) · `vendor/PretendardVariable.woff2`

빌드 과정 없이 정적 파일만으로 동작해요. GitHub Pages: 저장소 Settings → Pages → Branch `main` / `(root)`.
