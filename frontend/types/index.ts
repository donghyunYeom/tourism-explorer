// 장소 (관광지/맛집) 타입
export interface Place {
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
  dist?: string; // 거리 (위치기반 검색 시)
}

// 장소 상세 정보 - 공통
export interface PlaceCommon {
  contentid: string;
  contenttypeid: string;
  title: string;
  addr1: string;
  addr2?: string;
  overview: string;
  tel?: string;
  homepage?: string;
  mapx: string;
  mapy: string;
  firstimage?: string;
  firstimage2?: string;
  areacode?: string;
  sigungucode?: string;
  zipcode?: string;
  mlevel?: string;
  booktour?: string;
}

// 장소 상세 정보 - 소개 (관광지)
export interface PlaceIntroTourist {
  accomcount?: string;
  chkbabycarriage?: string;
  chkcreditcard?: string;
  chkpet?: string;
  expagerange?: string;
  expguide?: string;
  heritage1?: string;
  heritage2?: string;
  heritage3?: string;
  infocenter?: string;
  opendate?: string;
  parking?: string;
  restdate?: string;
  useseason?: string;
  usetime?: string;
}

// 장소 상세 정보 - 소개 (음식점)
export interface PlaceIntroRestaurant {
  chkcreditcard?: string;
  discountinfo?: string;
  firstmenu?: string;
  infocenterfood?: string;
  kidsfacility?: string;
  opendatefood?: string;
  opentimefood?: string;
  packing?: string;
  parking?: string;
  reservation?: string;
  restdatefood?: string;
  scalefood?: string;
  seat?: string;
  smoking?: string;
  treatmenu?: string;
  lcnsno?: string;
}

// 이미지 정보
export interface PlaceImage {
  contentid: string;
  originimgurl: string;
  smallimageurl: string;
  cpyrhtDivCd?: string;
  serialnum?: string;
}

// 장소 상세 정보 (통합)
export interface PlaceDetail {
  common: PlaceCommon;
  intro: PlaceIntroTourist | PlaceIntroRestaurant | null;
  images: PlaceImage[];
}

// 지역 코드
export interface AreaCode {
  code: string;
  name: string;
  rnum: string;
}

// 카테고리 코드
export interface CategoryCode {
  code: string;
  name: string;
  rnum: string;
}

// 필터 옵션
export interface FilterOptions {
  areaCode?: string;
  sigunguCode?: string;
  contentTypeId?: string;
  radius?: number;
}

// Content Type ID 맵
export const CONTENT_TYPE_MAP = {
  '12': '관광지',
  '14': '문화시설',
  '15': '축제공연행사',
  '25': '여행코스',
  '28': '레포츠',
  '32': '숙박',
  '38': '쇼핑',
  '39': '음식점',
} as const;

// Area Code 맵
export const AREA_CODE_MAP = {
  '1': '서울',
  '2': '인천',
  '3': '대전',
  '4': '대구',
  '5': '광주',
  '6': '부산',
  '7': '울산',
  '8': '세종',
  '31': '경기도',
  '32': '강원도',
  '33': '충청북도',
  '34': '충청남도',
  '35': '경상북도',
  '36': '경상남도',
  '37': '전라북도',
  '38': '전라남도',
  '39': '제주도',
} as const;

// API 응답 타입
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: any;
}

// 장소 목록 응답
export interface PlaceListResponse {
  items: Place[];
  totalCount: number;
  numOfRows: number;
  pageNo: number;
}

// 지도 좌표
export interface Coordinates {
  lat: number;
  lng: number;
}

// Kakao Map 타입 선언 (window 객체 확장)
declare global {
  interface Window {
    kakao: any;
  }
}
