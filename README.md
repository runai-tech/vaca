# 📚 VOCA MASTER - 수능 영단어 & 고등 숙어 학습앱

## 🚀 Vercel 배포 방법

### 1. 사전 준비
- [GitHub](https://github.com) 계정 만들기
- [Vercel](https://vercel.com) 가입 (GitHub 계정으로 로그인)

### 2. GitHub에 코드 올리기
```bash
# 이 폴더에서 실행
cd voca-project
npm install          # 패키지 설치
npm run dev          # 로컬에서 테스트 (http://localhost:5173)

# Git 초기화 & 커밋
git init
git add .
git commit -m "initial commit"

# GitHub에서 새 저장소(repository) 만들고 연결
git remote add origin https://github.com/내계정/voca-master.git
git branch -M main
git push -u origin main
```

### 3. Vercel에 배포
1. [vercel.com](https://vercel.com) 접속 → "Add New Project"
2. GitHub 저장소 선택 → "Import"
3. Framework: Vite 자동 감지됨
4. "Deploy" 클릭
5. 1~2분 후 URL 생성! (예: https://voca-master-xxx.vercel.app)

### 4. 아이패드에서 사용
- Safari에서 Vercel URL 접속
- 공유 → "홈 화면에 추가" → 앱처럼 사용 가능!

## 📝 데이터 추가 방법
`src/data/words.js` 파일에 새 Day를 추가하면 됩니다.
수정 후 `git add . && git commit -m "Day 4 추가" && git push` 하면
Vercel이 자동으로 재배포합니다.

## 📁 파일 구조
```
src/
├── main.jsx              # 진입점
├── App.jsx               # 메인 (테스트/학습 탭 전환)
├── data/
│   └── words.js          # ⭐ 단어/숙어 데이터 (여기만 수정!)
├── components/
│   ├── VocaTest.jsx      # 테스트 모드 (4지선다 퀴즈)
│   └── VocaStudy.jsx     # 학습 모드 (플래시카드/리스트/받아쓰기)
└── utils/
    └── tts.js            # 발음(TTS) 유틸리티
```
