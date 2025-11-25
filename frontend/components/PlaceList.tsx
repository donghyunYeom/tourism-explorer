'use client';

import PlaceCard from './PlaceCard';
import type { Place } from '@/types';

interface PlaceListProps {
  places: Place[];
  loading?: boolean;
  onPlaceClick?: (place: Place) => void;
  className?: string;
}

const PlaceList = ({ places, loading = false, onPlaceClick, className = '' }: PlaceListProps) => {
  if (loading) {
    return (
      <div className={`flex items-center justify-center py-12 ${className}`}>
        <div className="flex flex-col items-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
          <p className="mt-4 text-gray-600">검색 중...</p>
        </div>
      </div>
    );
  }

  if (places.length === 0) {
    return (
      <div className={`flex items-center justify-center py-12 ${className}`}>
        <div className="text-center">
          <svg
            className="mx-auto h-12 w-12 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <h3 className="mt-2 text-sm font-medium text-gray-900">검색 결과가 없습니다</h3>
          <p className="mt-1 text-sm text-gray-500">
            다른 검색 조건을 시도해보세요.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={className}>
      <div className="mb-4 text-sm text-gray-600">
        총 <span className="font-semibold text-primary-600">{places.length}</span>개의 결과
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {places.map((place) => (
          <PlaceCard
            key={place.contentid}
            place={place}
            onClick={() => onPlaceClick && onPlaceClick(place)}
          />
        ))}
      </div>
    </div>
  );
};

export default PlaceList;
