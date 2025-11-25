# 주변 관광지 & 맛집 탐색 서비스 기술 명세서

## 📌 프로젝트 개요

### 프로젝트명
**주변 관광지 & 맛집 탐색 서비스** (Tour & Restaurant Explorer)

### 목적
한국관광공사 TourAPI 4.0과 Kakao Map API를 활용하여 사용자의 현재 위치 또는 특정 지역 기반으로 주변 관광지와 맛집을 탐색할 수 있는 웹 서비스

### 주요 기능
1. 📍 **현재 위치 기반 검색**: Geolocation API를 활용한 주변 관광지/맛집 실시간 검색
2. 🗺️ **지역/카테고리 검색**: 시/도, 시/군/구 선택 및 카테고리 필터링을 통한 정밀 검색
3. 📖 **상세 정보 보기**: 선택한 장소의 이미지, 설명, 연락처, 주소, 운영시간 등 상세 정보 제공

---

## 🏗️ 시스템 아키텍처

### 전체 구조
```
┌─────────────────┐         ┌─────────────────┐         ┌─────────────────┐
│                 │         │                 │         │                 │
│   Frontend      │ ◄─────► │   Backend       │ ◄─────► │   External API  │
│   (Next.js)     │         │   (Express)     │         │   (TourAPI 4.0) │
│                 │         │                 │         │                 │
└─────────────────┘         └─────────────────┘         └─────────────────┘
        │
        │
        ▼
┌─────────────────┐
│   Kakao Map API │
│   (지도 표시)    │
└─────────────────┘
```

### 기술 스택

#### Frontend
- **Framework**: Next.js 14+ (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **State Management**: React Hooks (useState, useEffect)
- **HTTP Client**: Axios
- **Map Library**: Kakao Map JavaScript SDK

#### Backend
- **Runtime**: Node.js 18+
- **Framework**: Express.js
- **Language**: JavaScript
- **Middleware**: CORS, dotenv
- **HTTP Client**: Axios

#### External APIs
- **TourAPI 4.0**: 한국관광공사 국문 관광정보 서비스
- **Kakao Map API**: 카카오 지도 JavaScript SDK

---

## 📂 프로젝트 구조

```
tourism-explorer/
├── frontend/                      # Next.js 프론트엔드
│   ├── app/
│   │   ├── page.tsx              # 메인 페이지 (지도 + 검색)
│   │   ├── layout.tsx            # 루트 레이아웃
│   │   ├── globals.css           # 글로벌 스타일
│   │   └── detail/
│   │       └── [id]/
│   │           └── page.tsx      # 장소 상세 페이지
│   ├── components/
│   │   ├── Map.tsx               # Kakao Map 컴포넌트
│   │   ├── SearchBar.tsx         # 검색 입력 컴포넌트
│   │   ├── FilterPanel.tsx       # 지역/카테고리 필터 패널
│   │   ├── PlaceCard.tsx         # 장소 카드 컴포넌트
│   │   └── PlaceList.tsx         # 장소 목록 컴포넌트
│   ├── lib/
│   │   └── api.ts                # API 호출 유틸리티 함수
│   ├── types/
│   │   └── index.ts              # TypeScript 타입 정의
│   ├── public/
│   ├── package.json
│   ├── tsconfig.json
│   ├── tailwind.config.ts
│   └── next.config.js
│
├── backend/                       # Express 백엔드
│   ├── server.js                 # Express 서버 엔트리포인트
│   ├── routes/
│   │   └── tour.js               # TourAPI 프록시 라우트
│   ├── .env                      # 환경변수 (gitignore)
│   ├── .env.example              # 환경변수 예시
│   └── package.json
│
├── tech-spec.md                  # 기술 명세서 (본 문서)
└── README.md                     # 프로젝트 설치 및 실행 가이드
```

---

## 🔌 API 명세

### 1. TourAPI 4.0 (한국관광공사)

#### 기본 정보
- **Base URL**: `https://apis.data.go.kr/B551011/KorService2`
- **인증 방식**: Query Parameter에 `serviceKey` 포함
- **응답 형식**: JSON, XML (본 프로젝트에서는 JSON 사용)
- **API 키 발급**: [공공데이터포털](https://www.data.go.kr/data/15101578/openapi.do)

#### 주요 엔드포인트

##### 1) 위치 기반 관광정보 조회 (`locationBasedList2`)
사용자의 GPS 좌표를 기준으로 주변 관광지/맛집 검색

**요청 예시**:
```
GET /locationBasedList2?serviceKey={KEY}&numOfRows=20&pageNo=1
    &MobileOS=ETC&MobileApp=TourApp&_type=json
    &mapX=126.981611&mapY=37.568477&radius=5000
    &contentTypeId=12
```

**주요 파라미터**:
| 파라미터 | 필수 | 설명 | 예시 |
|---------|-----|------|------|
| `serviceKey` | Y | 인증키 | - |
| `numOfRows` | Y | 한 페이지 결과 수 | 20 |
| `pageNo` | Y | 페이지 번호 | 1 |
| `MobileOS` | Y | OS 구분 | ETC, IOS, AND, WIN |
| `MobileApp` | Y | 서비스명 | TourApp |
| `_type` | Y | 응답 형식 | json, xml |
| `mapX` | Y | GPS X 좌표 (경도) | 126.981611 |
| `mapY` | Y | GPS Y 좌표 (위도) | 37.568477 |
| `radius` | Y | 검색 반경(m) | 5000 (5km) |
| `contentTypeId` | N | 관광타입 ID | 12 (관광지), 39 (음식점) |

##### 2) 지역 기반 관광정보 조회 (`areaBasedList2`)
지역코드를 기준으로 관광지/맛집 검색

**요청 예시**:
```
GET /areaBasedList2?serviceKey={KEY}&numOfRows=20&pageNo=1
    &MobileOS=ETC&MobileApp=TourApp&_type=json
    &areaCode=1&sigunguCode=1
    &contentTypeId=39
```

**주요 파라미터**:
| 파라미터 | 필수 | 설명 | 예시 |
|---------|-----|------|------|
| `areaCode` | N | 지역코드 (시/도) | 1 (서울) |
| `sigunguCode` | N | 시군구코드 | 1 (강남구) |
| `contentTypeId` | N | 관광타입 ID | 12, 39 |

##### 3) 공통정보 조회 (`detailCommon2`)
특정 관광지/맛집의 기본 정보 조회

**요청 예시**:
```
GET /detailCommon2?serviceKey={KEY}&MobileOS=ETC&MobileApp=TourApp
    &_type=json&contentId=264204
    &defaultYN=Y&firstImageYN=Y&areacodeYN=Y&addrinfoYN=Y
```

**주요 파라미터**:
| 파라미터 | 필수 | 설명 |
|---------|-----|------|
| `contentId` | Y | 콘텐츠 ID |
| `defaultYN` | N | 기본정보 조회 여부 |
| `firstImageYN` | N | 원본 이미지 조회 여부 |
| `areacodeYN` | N | 지역코드 조회 여부 |
| `addrinfoYN` | N | 주소, 상세주소 조회 여부 |

##### 4) 소개정보 조회 (`detailIntro2`)
관광타입별 소개 정보 조회

**요청 예시**:
```
GET /detailIntro2?serviceKey={KEY}&MobileOS=ETC&MobileApp=TourApp
    &_type=json&contentId=264204&contentTypeId=12
```

##### 5) 이미지 정보 조회 (`detailImage2`)
콘텐츠의 이미지 목록 조회

**요청 예시**:
```
GET /detailImage2?serviceKey={KEY}&MobileOS=ETC&MobileApp=TourApp
    &_type=json&contentId=264204&imageYN=Y
```

#### Content Type ID (관광타입)
| ID | 타입 |
|----|------|
| 12 | 관광지 |
| 14 | 문화시설 |
| 15 | 축제공연행사 |
| 25 | 여행코스 |
| 28 | 레포츠 |
| 32 | 숙박 |
| 38 | 쇼핑 |
| 39 | 음식점 |

#### 지역코드 (Area Code)
| 코드 | 지역 | 코드 | 지역 |
|------|------|------|------|
| 1 | 서울 | 6 | 부산 |
| 2 | 인천 | 3 | 대전 |
| 4 | 대구 | 5 | 광주 |
| 8 | 경기도 | 32 | 강원도 |
| 31 | 경상북도 | 35 | 경상남도 |
| 36 | 전라북도 | 37 | 전라남도 |
| 38 | 충청북도 | 39 | 충청남도 |
| 34 | 제주도 | - | - |

---

### 2. Kakao Map API

#### 기본 정보
- **SDK URL**: `//dapi.kakao.com/v2/maps/sdk.js?appkey={YOUR_APP_KEY}`
- **인증 방식**: JavaScript 앱 키
- **API 키 발급**: [Kakao Developers](https://developers.kakao.com/)

#### 주요 기능

##### 1) 지도 생성
```javascript
var container = document.getElementById('map');
var options = {
  center: new kakao.maps.LatLng(37.5665, 126.9780),
  level: 5
};
var map = new kakao.maps.Map(container, options);
```

##### 2) 마커 추가
```javascript
var markerPosition = new kakao.maps.LatLng(37.5665, 126.9780);
var marker = new kakao.maps.Marker({
  position: markerPosition
});
marker.setMap(map);
```

##### 3) 현재 위치 조회
```javascript
navigator.geolocation.getCurrentPosition((position) => {
  const lat = position.coords.latitude;
  const lng = position.coords.longitude;
  const locPosition = new kakao.maps.LatLng(lat, lng);
  map.setCenter(locPosition);
});
```

---

## 🔧 백엔드 API 설계 (Express Proxy Server)

### 엔드포인트 목록

#### 1. 위치 기반 검색
```
GET /api/location-based
```

**Query Parameters**:
- `mapX`: 경도 (필수)
- `mapY`: 위도 (필수)
- `radius`: 검색 반경(m) (기본값: 5000)
- `contentTypeId`: 관광타입 (선택)
- `numOfRows`: 결과 수 (기본값: 20)
- `pageNo`: 페이지 번호 (기본값: 1)

**응답 예시**:
```json
{
  "success": true,
  "data": {
    "items": [
      {
        "contentid": "264204",
        "contenttypeid": "12",
        "title": "경복궁",
        "addr1": "서울특별시 종로구 사직로 161",
        "mapx": "126.9770",
        "mapy": "37.5788",
        "firstimage": "http://...",
        "tel": "02-3700-3900"
      }
    ],
    "totalCount": 45
  }
}
```

#### 2. 지역 기반 검색
```
GET /api/area-based
```

**Query Parameters**:
- `areaCode`: 지역코드 (필수)
- `sigunguCode`: 시군구코드 (선택)
- `contentTypeId`: 관광타입 (선택)
- `numOfRows`: 결과 수
- `pageNo`: 페이지 번호

#### 3. 상세 정보 조회
```
GET /api/detail/:contentId
```

**Path Parameters**:
- `contentId`: 콘텐츠 ID

**Query Parameters**:
- `contentTypeId`: 관광타입 ID (선택)

**응답 예시**:
```json
{
  "success": true,
  "data": {
    "common": {
      "title": "경복궁",
      "addr1": "서울특별시 종로구 사직로 161",
      "overview": "조선왕조의 법궁..."
    },
    "intro": {
      "restdate": "화요일",
      "usetime": "09:00~18:00"
    },
    "images": [
      { "originimgurl": "http://..." }
    ]
  }
}
```

---

## 💻 프론트엔드 주요 컴포넌트

### 1. Map Component (`components/Map.tsx`)
**역할**: Kakao Map 표시 및 마커 관리

**Props**:
```typescript
interface MapProps {
  center: { lat: number; lng: number };
  places: Place[];
  onMarkerClick: (place: Place) => void;
}
```

**기능**:
- Kakao Map 초기화
- 마커 생성 및 클러스터링
- 마커 클릭 이벤트 처리

### 2. SearchBar Component (`components/SearchBar.tsx`)
**역할**: 키워드 검색 입력

**Props**:
```typescript
interface SearchBarProps {
  onSearch: (keyword: string) => void;
}
```

### 3. FilterPanel Component (`components/FilterPanel.tsx`)
**역할**: 지역 및 카테고리 필터

**Props**:
```typescript
interface FilterPanelProps {
  onFilterChange: (filters: FilterOptions) => void;
}

interface FilterOptions {
  areaCode?: string;
  sigunguCode?: string;
  contentTypeId?: string;
}
```

### 4. PlaceCard Component (`components/PlaceCard.tsx`)
**역할**: 개별 장소 정보 카드

**Props**:
```typescript
interface PlaceCardProps {
  place: Place;
  onClick: () => void;
}
```

---

## 📊 데이터 모델 (TypeScript Types)

### Place (장소)
```typescript
interface Place {
  contentid: string;
  contenttypeid: string;
  title: string;
  addr1: string;
  addr2?: string;
  mapx: string;
  mapy: string;
  firstimage?: string;
  firstimage2?: string;
  tel?: string;
  dist?: string;
}
```

### PlaceDetail (장소 상세)
```typescript
interface PlaceDetail {
  common: {
    title: string;
    addr1: string;
    addr2?: string;
    overview: string;
    tel?: string;
    homepage?: string;
    mapx: string;
    mapy: string;
  };
  intro?: {
    restdate?: string;
    usetime?: string;
    parkinginfo?: string;
    infocenter?: string;
  };
  images: Array<{
    originimgurl: string;
    smallimageurl: string;
  }>;
}
```

### FilterOptions
```typescript
interface FilterOptions {
  areaCode?: string;
  sigunguCode?: string;
  contentTypeId?: string;
  radius?: number;
}
```

---

## 🔐 환경변수 설정

### Backend (`.env`)
```env
# TourAPI 서비스 키
TOUR_API_KEY=your_tour_api_service_key_here

# 서버 포트
PORT=5000

# CORS 허용 Origin
CORS_ORIGIN=http://localhost:3000
```

### Frontend (`.env.local`)
```env
# 백엔드 API URL
NEXT_PUBLIC_API_URL=http://localhost:5000/api

# Kakao Map JavaScript 앱 키
NEXT_PUBLIC_KAKAO_MAP_KEY=your_kakao_map_app_key_here
```

---

## 🚀 주요 사용 시나리오

### 시나리오 1: 현재 위치 기반 검색
1. 사용자가 메인 페이지 접속
2. "내 주변 찾기" 버튼 클릭
3. Geolocation API로 현재 위치 조회
4. 백엔드 `/api/location-based`에 위도/경도 전달
5. TourAPI에서 주변 관광지/맛집 조회
6. 지도에 마커 표시 및 리스트 출력

### 시나리오 2: 지역 선택 검색
1. 사용자가 필터 패널에서 지역 선택 (예: 서울 > 종로구)
2. 카테고리 선택 (예: 맛집)
3. 백엔드 `/api/area-based`에 필터 조건 전달
4. 검색 결과를 지도와 리스트에 표시

### 시나리오 3: 상세 정보 보기
1. 사용자가 리스트 또는 마커 클릭
2. `/detail/[contentId]` 페이지로 이동
3. 백엔드 `/api/detail/:contentId`에서 상세 정보 조회
4. 이미지, 설명, 연락처, 운영시간 등 표시

---

## 📦 의존성 패키지

### Frontend (`frontend/package.json`)
```json
{
  "dependencies": {
    "next": "^14.0.0",
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "typescript": "^5.3.0",
    "axios": "^1.6.0",
    "tailwindcss": "^3.4.0"
  },
  "devDependencies": {
    "@types/node": "^20.10.0",
    "@types/react": "^18.2.0",
    "@types/react-dom": "^18.2.0"
  }
}
```

### Backend (`backend/package.json`)
```json
{
  "dependencies": {
    "express": "^4.18.2",
    "cors": "^2.8.5",
    "dotenv": "^16.3.1",
    "axios": "^1.6.0"
  },
  "devDependencies": {
    "nodemon": "^3.0.2"
  }
}
```

---

## 🎨 UI/UX 고려사항

### 반응형 디자인
- 모바일: 지도 상단, 리스트 하단 (스크롤)
- 데스크톱: 지도 왼쪽(60%), 리스트 오른쪽(40%)

### 사용자 경험
- 로딩 스피너 표시
- 검색 결과 없을 시 안내 메시지
- 에러 발생 시 Toast 알림
- 마커 클러스터링으로 성능 최적화

### 접근성
- 키보드 네비게이션 지원
- ARIA 레이블 추가
- 색상 대비 확보

---

## 🔒 보안 고려사항

1. **API 키 보호**
   - TourAPI 서비스 키는 백엔드에서만 사용
   - `.env` 파일은 `.gitignore`에 포함
   - Kakao Map 키는 프론트엔드 노출 (도메인 제한 권장)

2. **CORS 설정**
   - 백엔드에서 특정 Origin만 허용
   - 프로덕션 환경에서는 프론트엔드 도메인만 허용

3. **입력 검증**
   - 사용자 입력값 서버사이드 검증
   - SQL Injection 방지 (본 프로젝트는 DB 미사용)

---

## 📈 확장 가능성

### 단기 개선사항
- 즐겨찾기 기능 (LocalStorage 활용)
- 검색 결과 정렬 옵션 (거리순, 이름순)
- 페이지네이션 구현

### 중장기 개선사항
- 사용자 인증 및 회원 시스템
- 리뷰 및 평점 시스템
- 여행 일정 관리 기능
- 데이터베이스 연동 (MongoDB, PostgreSQL)
- 캐싱 전략 (Redis)
- 모바일 앱 개발 (React Native)

---

## 🧪 테스트 전략

### 단위 테스트
- API 호출 함수 테스트 (Jest)
- 컴포넌트 렌더링 테스트 (React Testing Library)

### 통합 테스트
- 백엔드 API 엔드포인트 테스트 (Supertest)
- 프론트엔드-백엔드 통신 테스트

### E2E 테스트
- 주요 사용자 시나리오 테스트 (Cypress)

---

## 📝 참고 자료

- [TourAPI 4.0 공식 문서](https://api.visitkorea.or.kr/)
- [공공데이터포털 TourAPI](https://www.data.go.kr/data/15101578/openapi.do)
- [Kakao Map API 가이드](https://apis.map.kakao.com/web/guide/)
- [Next.js 공식 문서](https://nextjs.org/docs)
- [Express.js 공식 문서](https://expressjs.com/)

---

**작성일**: 2025-11-24
**버전**: 1.0.0
