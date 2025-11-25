# 주변 관광지 & 맛집 탐색 서비스

한국관광공사 TourAPI 4.0과 Kakao Map API를 활용하여 사용자의 현재 위치 또는 특정 지역을 기반으로 주변 관광지와 맛집을 탐색할 수 있는 웹 서비스입니다.

<div align="center">

![Next.js](https://img.shields.io/badge/Next.js-14-black?style=for-the-badge&logo=next.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white)

</div>

## 주요 기능

- 📍 **현재 위치 기반 검색**: 사용자의 현재 위치를 기준으로 주변 관광지/맛집 실시간 검색
- 🗺️ **지역/카테고리 검색**: 시/도, 시/군/구 선택 및 카테고리 필터링을 통한 정밀 검색
- 📖 **상세 정보 보기**: 선택한 장소의 이미지, 설명, 연락처, 주소, 운영시간 등 상세 정보 제공
- 🗺️ **지도 시각화**: Kakao Map을 통한 직관적인 위치 표시 및 마커 상호작용

## 기술 스택

### Frontend
<div>

![Next.js](https://img.shields.io/badge/Next.js-14-black?style=flat-square&logo=next.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=black)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=flat-square&logo=tailwind-css&logoColor=white)

</div>

- **Next.js 14** (App Router)
- **TypeScript**
- **Tailwind CSS**
- **Kakao Map JavaScript SDK**

### Backend
<div>

![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=flat-square&logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-4.18-000000?style=flat-square&logo=express&logoColor=white)
![Axios](https://img.shields.io/badge/Axios-1.6-5A29E4?style=flat-square&logo=axios&logoColor=white)

</div>

- **Node.js**
- **Express.js**
- **Axios**

### External APIs
- **TourAPI 4.0** (한국관광공사 국문 관광정보 서비스)
- **Kakao Map API**

## 프로젝트 구조

```
tourism-explorer/
├── frontend/                      # Next.js 프론트엔드
│   ├── app/
│   │   ├── page.tsx              # 메인 페이지
│   │   ├── layout.tsx            # 루트 레이아웃
│   │   └── detail/[id]/
│   │       └── page.tsx          # 상세 페이지
│   ├── components/
│   │   ├── Map.tsx               # Kakao Map 컴포넌트
│   │   ├── FilterPanel.tsx       # 필터 패널
│   │   ├── PlaceCard.tsx         # 장소 카드
│   │   └── PlaceList.tsx         # 장소 목록
│   ├── lib/
│   │   └── api.ts                # API 호출 함수
│   └── types/
│       └── index.ts              # TypeScript 타입
│
├── backend/                       # Express 백엔드
│   ├── server.js                 # Express 서버
│   └── routes/
│       └── tour.js               # TourAPI 프록시 라우트
│
├── tech-spec.md                  # 기술 명세서
└── README.md                     # 본 문서
```

## 시작하기

### 필수 요구사항

- **Node.js** 18 이상
- **npm** 또는 **yarn**

### API 키 발급

이 프로젝트를 실행하려면 다음 API 키가 필요합니다:

1. **TourAPI 서비스 키**
   - [공공데이터포털](https://www.data.go.kr/data/15101578/openapi.do) 접속
   - 회원가입 및 로그인
   - "한국관광공사\_국문 관광정보 서비스\_GW" 검색
   - 활용신청 후 승인 대기 (통상 1~2시간)
   - 승인 후 마이페이지에서 일반 인증키(Decoding) 복사

2. **Kakao Map JavaScript 앱 키**
   - [Kakao Developers](https://developers.kakao.com/) 접속
   - 회원가입 및 로그인
   - "내 애플리케이션" > "애플리케이션 추가하기"
   - 생성된 앱의 "앱 키" > "JavaScript 키" 복사
   - "플랫폼" > "Web 플랫폼 등록" > 사이트 도메인 입력 (개발: http://localhost:3000)
   - **중요**: "Kakao 지도" > "사용 설정" ON 활성화

### 설치 및 실행

#### 1. 프로젝트 클론 또는 다운로드

```bash
cd /path/to/tourism-explorer
```

#### 2. 백엔드 설정

```bash
# 백엔드 디렉토리로 이동
cd backend

# 의존성 설치
npm install

# 환경 변수 설정
cp .env.example .env

# .env 파일을 열어 API 키 입력
# TOUR_API_KEY=your_tour_api_service_key_here
# PORT=5000
# CORS_ORIGIN=http://localhost:3000
```

**.env 파일 예시**:
```env
TOUR_API_KEY=your_actual_api_key_here
PORT=5000
CORS_ORIGIN=http://localhost:3000
```

#### 3. 프론트엔드 설정

```bash
# 프론트엔드 디렉토리로 이동
cd ../frontend

# 의존성 설치
npm install

# 환경 변수 설정
cp .env.local.example .env.local

# .env.local 파일을 열어 API 키 입력
# NEXT_PUBLIC_API_URL=http://localhost:5000/api
# NEXT_PUBLIC_KAKAO_MAP_KEY=your_kakao_map_app_key_here
```

**.env.local 파일 예시**:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_KAKAO_MAP_KEY=your_actual_kakao_key_here
```

#### 4. 서버 실행

**백엔드 서버 실행** (터미널 1):
```bash
cd backend
npm run dev
# 또는
npm start
```

서버가 http://localhost:5000 에서 실행됩니다.

**프론트엔드 서버 실행** (터미널 2):
```bash
cd frontend
npm run dev
```

프론트엔드가 http://localhost:3000 에서 실행됩니다.

#### 5. 브라우저에서 접속

브라우저에서 [http://localhost:3000](http://localhost:3000) 을 열어 애플리케이션을 확인합니다.

## 사용 방법

### 1. 현재 위치 기반 검색
1. 메인 페이지 접속
2. 우측 상단의 "내 주변 찾기" 버튼 클릭
3. 브라우저에서 위치 권한 허용
4. 자동으로 주변 관광지/맛집이 지도에 표시됩니다

### 2. 지역 선택 검색
1. 좌측 필터 패널에서 시/도 선택
2. 시/군/구 선택 (선택사항)
3. 카테고리 선택 (관광지, 음식점 등)
4. "적용" 버튼 클릭

### 3. 상세 정보 보기
1. 지도의 마커 클릭 또는 목록에서 카드 클릭
2. 카드 하단의 "상세보기 →" 링크 클릭
3. 이미지, 설명, 연락처, 운영시간 등 상세 정보 확인

## API 엔드포인트

### 백엔드 API

#### 1. 위치 기반 검색
```
GET /api/location-based?mapX={경도}&mapY={위도}&radius={반경}&contentTypeId={타입}
```

#### 2. 지역 기반 검색
```
GET /api/area-based?areaCode={지역코드}&sigunguCode={시군구코드}&contentTypeId={타입}
```

#### 3. 상세 정보 조회
```
GET /api/detail/:contentId?contentTypeId={타입}
```

#### 4. 지역 코드 조회
```
GET /api/area-codes?areaCode={지역코드}
```

#### 5. 카테고리 코드 조회
```
GET /api/category-codes
```

## 문제 해결

### 지도가 표시되지 않음
- Kakao Map API 키가 올바른지 확인
- Kakao Developers에서 "Kakao 지도" 사용 설정이 ON인지 확인
- 플랫폼에 http://localhost:3000 이 등록되어 있는지 확인

### TourAPI 호출 실패
- 백엔드 `.env` 파일의 `TOUR_API_KEY`가 올바른지 확인
- 공공데이터포털에서 API 활용신청이 승인되었는지 확인
- 일반 인증키(Decoding)를 사용하고 있는지 확인

### CORS 에러
- 백엔드 `.env`의 `CORS_ORIGIN`이 프론트엔드 URL과 일치하는지 확인
- 백엔드와 프론트엔드 서버가 모두 실행 중인지 확인

### 현재 위치를 가져올 수 없음
- 브라우저에서 위치 권한이 허용되어 있는지 확인
- HTTPS 환경에서 실행 중인지 확인 (일부 브라우저는 HTTP에서 Geolocation 차단)

## 개발 참고사항

### 빌드
```bash
# 프론트엔드 빌드
cd frontend
npm run build

# 빌드된 애플리케이션 실행
npm start
```

### 린트
```bash
cd frontend
npm run lint
```

## 기여

버그 리포트, 기능 제안, Pull Request는 언제나 환영합니다!

## 라이선스

MIT License

## 참고 자료

- [TourAPI 4.0 공식 문서](https://api.visitkorea.or.kr/)
- [공공데이터포털 TourAPI](https://www.data.go.kr/data/15101578/openapi.do)
- [Kakao Map API 가이드](https://apis.map.kakao.com/web/guide/)
- [Next.js 공식 문서](https://nextjs.org/docs)
- [Express.js 공식 문서](https://expressjs.com/)

## 연락처

프로젝트에 대한 문의사항이 있으시면 이슈를 등록해주세요.

---

**작성일**: 2025-11-24
