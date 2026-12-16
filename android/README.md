# ChemDict Lab 안드로이드 앱

웹앱(https://bonggisam.github.io/chemdict-lab/)을 Chrome으로 여는 TWA(Trusted Web Activity) 앱이다. 웹앱을 고치고 배포하면 안드로이드 앱도 바로 바뀐다 (앱을 다시 올릴 필요 없음). 블루투스·카메라·마이크는 Chrome이 맡으므로 앱 자체 권한은 없다.

- 패키지 이름: `kr.chemdict.lab` (애플 앱과 같음, 한 번 정하면 못 바꿈)
- 틀: Bubblewrap 1.28 (`@bubblewrap/core`), `androidbrowserhelper` 2.8.0, compileSdk·targetSdk 36, minSdk 24
- 버전: `app/build.gradle`의 `versionCode`(올릴 때마다 +1)·`versionName`

## 빌드

`android/`를 바꿔 `main`·`v2.2`에 올리면 GitHub Actions(`.github/workflows/android.yml`)가 빌드해서 사전 릴리스로 올린다.
- `chemdict-lab-<버전>-<코드>-unsigned.aab`: 플레이 업로드용 (서명 전)
- `chemdict-lab-<버전>-<코드>-test.apk`: 휴대폰에 바로 깔아 보는 시험용 (디버그 키라 위에 주소 막대가 보일 수 있음)

여기(리눅스)에서는 구글 저장소가 막혀 직접 빌드할 수 없어서 Actions에서 빌드한다.

## 업로드 키 (저장소에 넣지 않음)

- 파일: 맥 `backup_ing/life_plan/chemdict_lab/android_key/chemdict-upload.keystore`, 비밀번호는 같은 폴더 `upload-key-info.txt`
- 별칭 `chemdict`, RSA 4096, SHA-256 `5C:3B:CC:35:6C:01:62:B1:4C:CB:E1:FC:00:1C:B6:9D:B3:73:58:AE:61:3D:4C:F5:36:0D:06:71:D4:43:4A:0C`
- 플레이 앱 서명(Play App Signing)을 쓰므로 이 키를 잃어버려도 Play Console에서 '업로드 키 재설정'을 요청할 수 있다. 그래도 다른 곳에 한 벌 더 보관한다.
- 서명: `jarsigner -sigalg SHA256withRSA -digestalg SHA-256 -keystore chemdict-upload.keystore <unsigned>.aab chemdict`

## 앱과 웹 주소 연결 (assetlinks.json)

TWA는 `https://bonggisam.github.io/.well-known/assetlinks.json`이 있어야 주소 막대 없이 열린다. 주소의 맨 앞(도메인 뿌리)이라 이 저장소가 아니라 **사용자 사이트 저장소 `bonggisam/bonggisam.github.io`** 에 둬야 한다.
1. GitHub에서 공개 저장소 `bonggisam.github.io`를 만든다 (이미 있으면 그대로).
2. 이 저장소에는 이미 다른 웹앱(아들아사랑해)이 맨 위에 있으므로 `.well-known/assetlinks.json`만 더한다 (`index.html`은 덮어쓰지 않음, `.nojekyll`은 이미 있음). 2026-12-02 올림, 구글 Digital Asset Links API에서 두 지문 확인.
3. 플레이에 처음 올린 뒤 Play Console → 테스트 및 출시 → 설정 → 앱 서명에서 **앱 서명 키 SHA-256**을 복사해 `sha256_cert_fingerprints`에 한 줄 더 넣는다 (업로드 키 + 앱 서명 키 둘 다). 앱 서명 키 SHA-256: `9B:AF:37:B3:78:BD:D3:C7:57:E0:2C:0D:B6:51:39:22:41:66:76:DE:D9:3E:28:1C:B2:57:A5:F8:EE:FD:18:35` (2026-12-02 넣음).

## 플레이 출시 순서

1. Play Console → 앱 만들기: 이름 `ChemDict Lab: 과학실험 센서 MBL`, 기본 언어 한국어, 앱, 무료
2. 앱 콘텐츠: 개인정보처리방침 `https://bonggisam.github.io/chemdict-lab/privacy.html`, 광고 없음, 콘텐츠 등급 설문(교육, 폭력·성인 내용 없음), 타깃 연령(13세 이상 권장 — 13세 미만을 넣으면 가족 정책 심사가 붙음), 데이터 보안(아래), 정부 앱 아님, 금융 기능 없음, 건강 앱 아님
3. 스토어 등록정보: `store/listing_ko.txt`·`listing_en.txt`, 그래픽 `store/graphics/` (아이콘 512, 그래픽 이미지 1024×500, 휴대전화 스크린샷 4장 1080×2160, 10인치 태블릿 4장 1600×2560)
4. **비공개 테스트**(개인 계정 필수): 테스터 12명 이상이 14일 동안 계속 참여해야 프로덕션 출시를 신청할 수 있다. 테스터 Gmail 주소 목록을 만들고, 테스트 링크로 참여 → 설치 → 14일 유지
5. 14일 뒤 '프로덕션 액세스 신청' → 승인되면 프로덕션 출시

### 데이터 보안 답 (웹앱과 같음)
- 데이터 수집: 예 — 앱 활동 > 앱 상호작용 (어떤 화면을 썼는지 익명 개수, GoatCounter). 목적: 분석. 공유 안 함. 사용자를 식별하지 않음, 필수 아님(브라우저 추적 방지로 막혀도 앱은 동작).
- 측정값·사진·소리·위치·연락처·계정: 수집 안 함 (기기 안에서만 처리)
- 전송 중 암호화: 예 (HTTPS)
- 데이터 삭제 요청: 저장하는 개인 데이터가 없음

## 웹앱 쪽

- 시작 주소에 `?src=android`가 붙는다. 웹 `lib/analytics.ts`의 `isAndroidApp()`이 이것(또는 앱이 넘긴 들어온 경로)을 읽어 `app/android`로 한 번 센다 — 방문 통계의 주소에는 `?src=`가 남지 않으므로 따로 센다. 안드로이드 앱에서만 보일 것(후원 버튼 등)도 이 함수로 가른다.
- 안드로이드 Chrome은 Web Bluetooth를 지원한다. USB(Web Serial)는 컴퓨터 Chrome에서 쓴다.
