# 김현재 AX 직무 포트폴리오

HTML, CSS, JavaScript로 만든 정적 포트폴리오입니다. `index.html`을 브라우저에서 열면 확인할 수 있습니다. 빌드와 별도 백엔드가 필요하지 않습니다.

```text
ax-portfolio/
├── index.html               자기소개, 프로젝트 카드, 시연 영상, 핵심 역량, RPA 경력, AI 교육
├── project.html             프로젝트 상세, 업무 흐름도, 시스템 구성도, 시연 영상 팝업
├── assets/
│   ├── css/site.css         공통 디자인 및 반응형 레이아웃
│   └── js/
│       ├── projects.js      프로젝트 내용과 시연 영상 목록
│       └── site.js          프로젝트 화면과 영상 팝업 동작
├── .nojekyll                GitHub Pages에서 정적 파일을 그대로 게시
└── README.md
```

## 화면 구조

첫 화면에서 소개와 AX 업무 흐름을 확인하고, 프로젝트 카드에서 각 사례의 상세 화면으로 이동합니다. 상세 화면에는 문제점, 개선 방안, 구현 과정, 시스템 아키텍처, 수행 역할과 성과를 순서대로 배치했습니다. 연결된 영상이 있는 사례는 상세 화면에서도 영상을 열 수 있습니다. 경력 및 교육 섹션에는 RPA 프로젝트별 수행 기간·역할·성과와 생성형 AI 강의 경험을 정리했습니다.

## 내용 편집

- `index.html`에서 소개, 핵심 역량, RPA 경력, AI 교육 경험을 수정합니다. AI 교육에는 프로젝트 지도 및 취업 상담과 수강생 제작 사례를 담았습니다. **전체 포스터 13개 보기**를 누르면 수강생 포스터 목록으로 이동합니다. 각 Google Drive PDF는 미리보기 팝업에서 열리며, 팝업에서 원본 링크도 이용할 수 있습니다.
- `assets/js/projects.js`의 `projects`에서 사례를 편집합니다. 프로젝트마다 고유한 `id`를 지정하면 카드에서 `project.html?id=프로젝트ID`로 연결됩니다.
- 프로젝트의 `process`에는 구현 순서를, `architecture`에는 데이터와 시스템이 연결되는 순서를 입력합니다. `results`에는 실제 지표와 수치 또는 확인 가능한 결과를 입력합니다.

## Google Drive 시연 영상 연결

Drive의 ‘AI PoC 영상’ 폴더에 있는 영상 4개를 각 프로젝트 상세와 메인 화면의 **시연 영상** 섹션에 연결했습니다. 두 화면 모두 프로젝트별 `driveVideoUrl`을 사용합니다. 진행 중인 팬오션 PoC는 영상 링크를 추가하면 두 화면에 표시됩니다.

1. 영상 파일을 Google Drive에 올리고, 외부 채용 담당자가 볼 수 있도록 일반 액세스에서 **링크가 있는 모든 사용자**와 **뷰어**를 선택합니다. [Google Drive 공유 도움말](https://support.google.com/drive/answer/7166529?hl=ko)
2. 프로젝트의 `driveVideoUrl`에 영상 파일 공유 링크를 입력합니다. `https://drive.google.com/file/d/파일ID/view` 형태의 링크를 지원합니다. 영상에 별도 제목을 표시하려면 `videoTitle`을 입력합니다.
3. 영상 버튼을 누르면 팝업에 Drive 플레이어가 로드됩니다. 브라우저 설정에 따라 플레이어의 재생 버튼을 한 번 더 눌러야 할 수 있습니다. 닫기 버튼, Esc 또는 팝업 바깥을 클릭하면 플레이어가 제거되어 재생이 종료됩니다.
4. 배포 후 로그아웃 상태에서 영상이 열리는지 확인합니다.

## GitHub Pages 배포

1. [GitHub에서 새 저장소](https://github.com/new)를 만들고 이름을 `ax-portfolio`, 공개 범위를 **Public**으로 설정합니다.
2. 포트폴리오 ZIP을 풉니다. 저장소의 파일 업로드 화면에 `index.html`, `project.html`, `assets/` 등 압축을 푼 내용물을 폴더 구조 그대로 올리고 커밋합니다. 저장소를 열었을 때 `index.html`과 `assets/`가 같은 위치에 보여야 합니다. [웹에서 파일 업로드](https://docs.github.com/en/repositories/working-with-files/managing-files/adding-a-file-to-a-repository)
3. 저장소의 **Settings → Pages**에서 **Deploy from a branch**를 선택합니다. 파일을 올린 브랜치(일반적으로 `main`)와 `/(root)`를 선택한 뒤 **Save**를 누릅니다. [GitHub Pages 게시 설정](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
4. 배포가 끝나면 **Settings → Pages**에 표시되는 공개 주소를 복사합니다. 시크릿 창에서 공개 주소를 열어 프로젝트 상세와 시연 영상, 포스터를 확인합니다.
