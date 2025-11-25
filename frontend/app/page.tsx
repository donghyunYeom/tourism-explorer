'use client';

import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import FilterPanel from '@/components/FilterPanel';
import PlaceList from '@/components/PlaceList';
import {
  searchLocationBased,
  searchAreaBased,
  getCurrentLocation,
  loadKakaoMapScript,
} from '@/lib/api';
import type { Place, FilterOptions, Coordinates } from '@/types';

// 동적 import (SSR 방지)
const Map = dynamic(() => import('@/components/Map'), { ssr: false });

export default function Home() {
  const [places, setPlaces] = useState<Place[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [center, setCenter] = useState<Coordinates>({ lat: 37.5665, lng: 126.978 }); // 서울 기본값
  const [currentLocation, setCurrentLocation] = useState<Coordinates | null>(null);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [searchMode, setSearchMode] = useState<'location' | 'area'>('location');
  const [filters, setFilters] = useState<FilterOptions>({});

  // Kakao Map 스크립트 로드
  useEffect(() => {
    loadKakaoMapScript()
      .then(() => {
        console.log('Kakao Map loaded successfully');
        setMapLoaded(true);
      })
      .catch((err) => {
        console.error('Failed to load Kakao Map:', err);
        setError('지도를 불러오는데 실패했습니다.');
      });
  }, []);

  // 현재 위치 조회
  const handleGetCurrentLocation = async () => {
    setLoading(true);
    setError(null);

    try {
      const location = await getCurrentLocation();
      setCurrentLocation(location);
      setCenter(location);
      setSearchMode('location');

      // 현재 위치 기반 검색
      await performLocationSearch(location.lat, location.lng, filters);
    } catch (err: any) {
      console.error('Failed to get current location:', err);
      setError('현재 위치를 가져올 수 없습니다. 위치 권한을 확인해주세요.');
      setLoading(false);
    }
  };

  // 위치 기반 검색
  const performLocationSearch = async (lat: number, lng: number, options?: FilterOptions) => {
    setLoading(true);
    setError(null);

    try {
      const data = await searchLocationBased(lng, lat, {
        radius: options?.radius || 5000,
        contentTypeId: options?.contentTypeId,
        numOfRows: 30,
      });

      setPlaces(data.items);

      if (data.items.length === 0) {
        setError('주변에 검색 결과가 없습니다.');
      }
    } catch (err: any) {
      console.error('Location search error:', err);
      setError(err.message || '검색에 실패했습니다.');
      setPlaces([]);
    } finally {
      setLoading(false);
    }
  };

  // 지역 기반 검색
  const performAreaSearch = async (filterOptions: FilterOptions) => {
    setLoading(true);
    setError(null);
    setSearchMode('area');

    try {
      const data = await searchAreaBased(filterOptions, {
        numOfRows: 30,
      });

      setPlaces(data.items);

      if (data.items.length === 0) {
        setError('검색 결과가 없습니다.');
      }

      // 첫 번째 장소로 지도 이동
      if (data.items.length > 0 && data.items[0].mapy && data.items[0].mapx) {
        setCenter({
          lat: parseFloat(data.items[0].mapy),
          lng: parseFloat(data.items[0].mapx),
        });
      }
    } catch (err: any) {
      console.error('Area search error:', err);
      setError(err.message || '검색에 실패했습니다.');
      setPlaces([]);
    } finally {
      setLoading(false);
    }
  };

  // 필터 변경 핸들러
  const handleFilterChange = (newFilters: FilterOptions) => {
    setFilters(newFilters);

    if (Object.keys(newFilters).length === 0) {
      // 필터 초기화 - 현재 위치로 다시 검색
      if (currentLocation) {
        performLocationSearch(currentLocation.lat, currentLocation.lng);
      } else {
        setPlaces([]);
      }
    } else if (newFilters.areaCode || newFilters.sigunguCode) {
      // 지역 필터가 있으면 지역 기반 검색
      performAreaSearch(newFilters);
    } else {
      // 카테고리만 있으면 현재 위치 기반 검색에 카테고리 적용
      if (currentLocation) {
        performLocationSearch(currentLocation.lat, currentLocation.lng, newFilters);
      }
    }
  };

  // 마커 클릭 핸들러
  const handleMarkerClick = (place: Place) => {
    const lat = parseFloat(place.mapy);
    const lng = parseFloat(place.mapx);
    if (!isNaN(lat) && !isNaN(lng)) {
      setCenter({ lat, lng });
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* 헤더 */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-gray-900">
              주변 관광지 & 맛집 탐색
            </h1>
            <button
              onClick={handleGetCurrentLocation}
              disabled={loading}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <svg
                className="w-5 h-5 mr-2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                />
              </svg>
              내 주변 찾기
            </button>
          </div>
        </div>
      </header>

      {/* 메인 컨텐츠 */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-6 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-[calc(100vh-180px)]">
          {/* 필터 패널 */}
          <div className="lg:col-span-1 h-fit">
            <FilterPanel onFilterChange={handleFilterChange} />
          </div>

          {/* 지도 및 결과 */}
          <div className="lg:col-span-3 flex flex-col gap-6 h-full overflow-hidden">
            {/* 지도 */}
            <div className="bg-white rounded-lg shadow-md overflow-hidden h-1/2">
              {mapLoaded ? (
                <Map
                  center={center}
                  places={places}
                  onMarkerClick={handleMarkerClick}
                  className="w-full h-full"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gray-100">
                  <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">지도 로딩 중...</p>
                  </div>
                </div>
              )}
            </div>

            {/* 검색 결과 */}
            <div className="bg-white rounded-lg shadow-md p-6 h-1/2 overflow-y-auto">
              {error && (
                <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-md">
                  <p className="text-red-800">{error}</p>
                </div>
              )}
              <PlaceList
                places={places}
                loading={loading}
                onPlaceClick={handleMarkerClick}
              />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
