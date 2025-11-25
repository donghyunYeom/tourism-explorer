import axios from 'axios';
import type {
  ApiResponse,
  PlaceListResponse,
  PlaceDetail,
  AreaCode,
  CategoryCode,
  FilterOptions,
} from '@/types';

// API Base URL
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

// Axios 인스턴스 생성
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 요청 인터셉터 (로깅)
apiClient.interceptors.request.use(
  (config) => {
    console.log(`API Request: ${config.method?.toUpperCase()} ${config.url}`, config.params);
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// 응답 인터셉터 (에러 처리)
apiClient.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    console.error('API Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

/**
 * 위치 기반 관광지/맛집 검색
 * @param mapX 경도
 * @param mapY 위도
 * @param options 검색 옵션 (radius, contentTypeId, numOfRows, pageNo)
 */
export const searchLocationBased = async (
  mapX: number,
  mapY: number,
  options?: {
    radius?: number;
    contentTypeId?: string;
    numOfRows?: number;
    pageNo?: number;
  }
): Promise<PlaceListResponse> => {
  try {
    const response = await apiClient.get<ApiResponse<PlaceListResponse>>('/location-based', {
      params: {
        mapX,
        mapY,
        radius: options?.radius || 5000,
        contentTypeId: options?.contentTypeId,
        numOfRows: options?.numOfRows || 20,
        pageNo: options?.pageNo || 1,
      },
    });

    if (response.data.success && response.data.data) {
      return response.data.data;
    } else {
      throw new Error(response.data.message || 'Failed to fetch location-based data');
    }
  } catch (error: any) {
    console.error('searchLocationBased error:', error);
    throw new Error(error.response?.data?.message || '위치 기반 검색에 실패했습니다.');
  }
};

/**
 * 지역 기반 관광지/맛집 검색
 * @param filters 필터 옵션 (areaCode, sigunguCode, contentTypeId)
 * @param options 페이징 옵션 (numOfRows, pageNo)
 */
export const searchAreaBased = async (
  filters?: FilterOptions,
  options?: {
    numOfRows?: number;
    pageNo?: number;
  }
): Promise<PlaceListResponse> => {
  try {
    const response = await apiClient.get<ApiResponse<PlaceListResponse>>('/area-based', {
      params: {
        areaCode: filters?.areaCode,
        sigunguCode: filters?.sigunguCode,
        contentTypeId: filters?.contentTypeId,
        numOfRows: options?.numOfRows || 20,
        pageNo: options?.pageNo || 1,
      },
    });

    if (response.data.success && response.data.data) {
      return response.data.data;
    } else {
      throw new Error(response.data.message || 'Failed to fetch area-based data');
    }
  } catch (error: any) {
    console.error('searchAreaBased error:', error);
    throw new Error(error.response?.data?.message || '지역 기반 검색에 실패했습니다.');
  }
};

/**
 * 장소 상세 정보 조회
 * @param contentId 콘텐츠 ID
 * @param contentTypeId 콘텐츠 타입 ID (선택)
 */
export const getPlaceDetail = async (
  contentId: string,
  contentTypeId?: string
): Promise<PlaceDetail> => {
  try {
    const response = await apiClient.get<ApiResponse<PlaceDetail>>(`/detail/${contentId}`, {
      params: {
        contentTypeId,
      },
    });

    if (response.data.success && response.data.data) {
      return response.data.data;
    } else {
      throw new Error(response.data.message || 'Failed to fetch place detail');
    }
  } catch (error: any) {
    console.error('getPlaceDetail error:', error);
    throw new Error(error.response?.data?.message || '상세 정보 조회에 실패했습니다.');
  }
};

/**
 * 지역 코드 조회
 * @param areaCode 지역 코드 (선택 - 시/군/구 조회용)
 */
export const getAreaCodes = async (areaCode?: string): Promise<AreaCode[]> => {
  try {
    const response = await apiClient.get<ApiResponse<{ items: AreaCode[] }>>('/area-codes', {
      params: {
        areaCode,
      },
    });

    if (response.data.success && response.data.data) {
      return response.data.data.items;
    } else {
      throw new Error(response.data.message || 'Failed to fetch area codes');
    }
  } catch (error: any) {
    console.error('getAreaCodes error:', error);
    throw new Error(error.response?.data?.message || '지역 코드 조회에 실패했습니다.');
  }
};

/**
 * 카테고리 코드 조회
 * @param cat1 대분류 코드 (선택)
 * @param cat2 중분류 코드 (선택)
 */
export const getCategoryCodes = async (cat1?: string, cat2?: string): Promise<CategoryCode[]> => {
  try {
    const response = await apiClient.get<ApiResponse<{ items: CategoryCode[] }>>('/category-codes', {
      params: {
        cat1,
        cat2,
      },
    });

    if (response.data.success && response.data.data) {
      return response.data.data.items;
    } else {
      throw new Error(response.data.message || 'Failed to fetch category codes');
    }
  } catch (error: any) {
    console.error('getCategoryCodes error:', error);
    throw new Error(error.response?.data?.message || '카테고리 코드 조회에 실패했습니다.');
  }
};

// Kakao Map 유틸리티 함수들

/**
 * Kakao Map 스크립트 로드
 */
export const loadKakaoMapScript = (): Promise<void> => {
  return new Promise((resolve, reject) => {
    if (window.kakao && window.kakao.maps) {
      resolve();
      return;
    }

    const script = document.createElement('script');
    script.src = `//dapi.kakao.com/v2/maps/sdk.js?appkey=${process.env.NEXT_PUBLIC_KAKAO_MAP_KEY}&autoload=false`;
    script.async = true;

    script.onload = () => {
      window.kakao.maps.load(() => {
        resolve();
      });
    };

    script.onerror = () => {
      reject(new Error('Failed to load Kakao Map script'));
    };

    document.head.appendChild(script);
  });
};

/**
 * 현재 위치 조회 (Geolocation API)
 */
export const getCurrentLocation = (): Promise<{ lat: number; lng: number }> => {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation is not supported by this browser.'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
      },
      (error) => {
        console.error('Geolocation error:', error);
        reject(new Error('Failed to get current location.'));
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  });
};

/**
 * 두 좌표 사이의 거리 계산 (Haversine formula, km 단위)
 */
export const calculateDistance = (
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number => {
  const R = 6371; // 지구 반지름 (km)
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;

  return Math.round(distance * 100) / 100; // 소수점 2자리
};

const toRad = (value: number): number => {
  return (value * Math.PI) / 180;
};

/**
 * 거리 포맷팅 (km 또는 m)
 */
export const formatDistance = (distanceKm: number): string => {
  if (distanceKm < 1) {
    return `${Math.round(distanceKm * 1000)}m`;
  }
  return `${distanceKm.toFixed(1)}km`;
};
