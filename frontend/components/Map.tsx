'use client';

import { useEffect, useRef, useState } from 'react';
import type { Place, Coordinates } from '@/types';

interface MapProps {
  center: Coordinates;
  places: Place[];
  onMarkerClick?: (place: Place) => void;
  className?: string;
}

const Map = ({ center, places, onMarkerClick, className = '' }: MapProps) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const markersRef = useRef<any[]>([]);
  const selectedInfoWindowRef = useRef<any>(null);
  const selectedMarkerRef = useRef<any>(null);

  // 지도 초기화
  useEffect(() => {
    if (!mapRef.current || !window.kakao) return;

    const mapOption = {
      center: new window.kakao.maps.LatLng(center.lat, center.lng),
      level: 5,
    };

    mapInstanceRef.current = new window.kakao.maps.Map(mapRef.current, mapOption);
  }, []);

  // 지도 중심 이동
  useEffect(() => {
    if (!mapInstanceRef.current || !window.kakao) return;

    const moveLatLon = new window.kakao.maps.LatLng(center.lat, center.lng);
    mapInstanceRef.current.setCenter(moveLatLon);
  }, [center]);

  // 마커 업데이트
  useEffect(() => {
    if (!mapInstanceRef.current || !window.kakao) return;

    // 인포윈도우 닫기 함수를 전역으로 등록
    (window as any).closeSelectedInfoWindow = () => {
      if (selectedInfoWindowRef.current) {
        selectedInfoWindowRef.current.close();
        selectedInfoWindowRef.current = null;
      }
      selectedMarkerRef.current = null;
    };

    // 기존 마커 제거
    markersRef.current.forEach((marker) => marker.setMap(null));
    markersRef.current = [];

    // 기존 선택된 인포윈도우 제거
    if (selectedInfoWindowRef.current) {
      selectedInfoWindowRef.current.close();
      selectedInfoWindowRef.current = null;
    }
    selectedMarkerRef.current = null;

    // 새 마커 추가
    places.forEach((place) => {
      const lat = parseFloat(place.mapy);
      const lng = parseFloat(place.mapx);

      if (isNaN(lat) || isNaN(lng)) return;

      const markerPosition = new window.kakao.maps.LatLng(lat, lng);
      const marker = new window.kakao.maps.Marker({
        position: markerPosition,
        map: mapInstanceRef.current,
      });

      // 클릭용 인포윈도우 생성 (닫기 버튼 포함)
      const clickInfoWindow = new window.kakao.maps.InfoWindow({
        content: `
          <div style="padding:12px 35px 12px 12px;font-size:14px;position:relative;min-width:150px;background:white;border-radius:8px;box-shadow:0 2px 8px rgba(0,0,0,0.15);">
            <div style="font-weight:500;color:#333;">${place.title}</div>
            <button
              onclick="window.closeSelectedInfoWindow && window.closeSelectedInfoWindow()"
              style="position:absolute;top:8px;right:8px;background:#f0f0f0;border:none;font-size:16px;cursor:pointer;color:#666;line-height:1;padding:0;width:24px;height:24px;border-radius:50%;display:flex;align-items:center;justify-content:center;transition:all 0.2s;"
              onmouseover="this.style.background='#e0e0e0';this.style.color='#333';"
              onmouseout="this.style.background='#f0f0f0';this.style.color='#666';"
              aria-label="닫기"
            >×</button>
          </div>
        `,
      });

      // 마커 클릭 이벤트
      window.kakao.maps.event.addListener(marker, 'click', () => {
        // 같은 마커를 다시 클릭한 경우 (토글)
        if (selectedMarkerRef.current === marker && selectedInfoWindowRef.current) {
          selectedInfoWindowRef.current.close();
          selectedInfoWindowRef.current = null;
          selectedMarkerRef.current = null;
          return;
        }

        // 기존에 열린 인포윈도우 닫기
        if (selectedInfoWindowRef.current) {
          selectedInfoWindowRef.current.close();
        }

        // 새 인포윈도우 열기
        clickInfoWindow.open(mapInstanceRef.current, marker);
        selectedInfoWindowRef.current = clickInfoWindow;
        selectedMarkerRef.current = marker;

        // 지도 중심을 마커 위치로 이동
        mapInstanceRef.current.setCenter(markerPosition);

        // 부모 컴포넌트 콜백 호출
        if (onMarkerClick) {
          onMarkerClick(place);
        }
      });

      // 인포윈도우
      const infowindow = new window.kakao.maps.InfoWindow({
        content: `<div style="padding:5px;font-size:12px;white-space:nowrap;">${place.title}</div>`,
      });

      // 마커 hover 이벤트
      window.kakao.maps.event.addListener(marker, 'mouseover', () => {
        infowindow.open(mapInstanceRef.current, marker);
      });

      window.kakao.maps.event.addListener(marker, 'mouseout', () => {
        infowindow.close();
      });

      markersRef.current.push(marker);
    });

    // 마커가 있으면 지도 범위 조정
    if (places.length > 0) {
      const bounds = new window.kakao.maps.LatLngBounds();

      places.forEach((place) => {
        const lat = parseFloat(place.mapy);
        const lng = parseFloat(place.mapx);
        if (!isNaN(lat) && !isNaN(lng)) {
          bounds.extend(new window.kakao.maps.LatLng(lat, lng));
        }
      });

      mapInstanceRef.current.setBounds(bounds);
    }

    // cleanup 함수
    return () => {
      // 전역 함수 제거
      if ((window as any).closeSelectedInfoWindow) {
        delete (window as any).closeSelectedInfoWindow;
      }
    };
  }, [places, onMarkerClick]);

  return <div ref={mapRef} className={`w-full h-full ${className}`} />;
};

export default Map;
