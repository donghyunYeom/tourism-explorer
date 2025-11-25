'use client';

import Link from 'next/link';
import type { Place } from '@/types';
import { CONTENT_TYPE_MAP } from '@/types';

interface PlaceCardProps {
  place: Place;
  onClick?: () => void;
}

const PlaceCard = ({ place, onClick }: PlaceCardProps) => {
  const contentType = CONTENT_TYPE_MAP[place.contenttypeid as keyof typeof CONTENT_TYPE_MAP] || '기타';

  return (
    <div
      onClick={onClick}
      className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow cursor-pointer"
    >
      {/* 이미지 */}
      <div className="relative h-48 bg-gray-200">
        {place.firstimage ? (
          <img
            src={place.firstimage}
            alt={place.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400">
            <svg
              className="w-16 h-16"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
          </div>
        )}
        {/* 카테고리 뱃지 */}
        <div className="absolute top-2 left-2">
          <span className="bg-primary-600 text-white text-xs font-semibold px-2 py-1 rounded">
            {contentType}
          </span>
        </div>
      </div>

      {/* 정보 */}
      <div className="p-4">
        <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-1">
          {place.title}
        </h3>

        <div className="space-y-1 text-sm text-gray-600">
          {/* 주소 */}
          {place.addr1 && (
            <div className="flex items-start">
              <svg
                className="w-4 h-4 mr-1 mt-0.5 flex-shrink-0"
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
              <span className="line-clamp-1">{place.addr1}</span>
            </div>
          )}

          {/* 전화번호 */}
          {place.tel && (
            <div className="flex items-center">
              <svg
                className="w-4 h-4 mr-1 flex-shrink-0"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                />
              </svg>
              <span>{place.tel}</span>
            </div>
          )}

          {/* 거리 */}
          {place.dist && (
            <div className="flex items-center text-primary-600">
              <svg
                className="w-4 h-4 mr-1 flex-shrink-0"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
                />
              </svg>
              <span className="font-medium">약 {Math.round(parseFloat(place.dist) / 1000)}km</span>
            </div>
          )}
        </div>

        {/* 상세보기 링크 */}
        <Link
          href={`/detail/${place.contentid}?contentTypeId=${place.contenttypeid}`}
          className="mt-3 inline-block text-primary-600 hover:text-primary-700 text-sm font-medium"
          onClick={(e) => e.stopPropagation()}
        >
          상세보기 →
        </Link>
      </div>
    </div>
  );
};

export default PlaceCard;
