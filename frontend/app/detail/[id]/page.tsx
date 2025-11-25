'use client';

import { useState, useEffect } from 'react';
import { useParams, useSearchParams, useRouter } from 'next/navigation';
import { getPlaceDetail } from '@/lib/api';
import type { PlaceDetail } from '@/types';
import { CONTENT_TYPE_MAP } from '@/types';

export default function DetailPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();

  const contentId = params.id as string;
  const contentTypeId = searchParams.get('contentTypeId') || undefined;

  const [detail, setDetail] = useState<PlaceDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  useEffect(() => {
    const fetchDetail = async () => {
      if (!contentId) return;

      setLoading(true);
      setError(null);

      try {
        const data = await getPlaceDetail(contentId, contentTypeId);
        setDetail(data);
        setSelectedImage(data.common.firstimage || data.images[0]?.originimgurl || null);
      } catch (err: any) {
        console.error('Failed to fetch place detail:', err);
        setError(err.message || '상세 정보를 불러오는데 실패했습니다.');
      } finally {
        setLoading(false);
      }
    };

    fetchDetail();
  }, [contentId, contentTypeId]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary-600"></div>
          <p className="mt-4 text-gray-600">로딩 중...</p>
        </div>
      </div>
    );
  }

  if (error || !detail) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">오류가 발생했습니다</h1>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={() => router.back()}
            className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700"
          >
            돌아가기
          </button>
        </div>
      </div>
    );
  }

  const contentType = CONTENT_TYPE_MAP[detail.common.contenttypeid as keyof typeof CONTENT_TYPE_MAP] || '기타';

  // HTML 태그 제거 함수
  const stripHtml = (html: string) => {
    const tmp = document.createElement('DIV');
    tmp.innerHTML = html;
    return tmp.textContent || tmp.innerText || '';
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 헤더 */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
          <button
            onClick={() => router.back()}
            className="inline-flex items-center text-gray-600 hover:text-gray-900"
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
                d="M10 19l-7-7m0 0l7-7m-7 7h18"
              />
            </svg>
            돌아가기
          </button>
        </div>
      </header>

      {/* 메인 컨텐츠 */}
      <main className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* 왼쪽: 이미지 갤러리 */}
          <div className="space-y-4">
            {/* 메인 이미지 */}
            <div className="bg-white rounded-lg shadow-md overflow-hidden">
              {selectedImage ? (
                <img
                  src={selectedImage}
                  alt={detail.common.title}
                  className="w-full h-96 object-cover"
                />
              ) : (
                <div className="w-full h-96 bg-gray-200 flex items-center justify-center">
                  <svg
                    className="w-24 h-24 text-gray-400"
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
            </div>

            {/* 썸네일 목록 */}
            {detail.images.length > 0 && (
              <div className="grid grid-cols-4 gap-2">
                {detail.images.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImage(image.originimgurl)}
                    className={`rounded-md overflow-hidden border-2 ${
                      selectedImage === image.originimgurl
                        ? 'border-primary-600'
                        : 'border-transparent'
                    }`}
                  >
                    <img
                      src={image.smallimageurl || image.originimgurl}
                      alt={`${detail.common.title} ${index + 1}`}
                      className="w-full h-20 object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* 오른쪽: 상세 정보 */}
          <div className="space-y-6">
            {/* 제목 및 카테고리 */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-start justify-between mb-4">
                <h1 className="text-3xl font-bold text-gray-900">
                  {detail.common.title}
                </h1>
                <span className="ml-4 px-3 py-1 bg-primary-600 text-white text-sm font-semibold rounded-full flex-shrink-0">
                  {contentType}
                </span>
              </div>

              {/* 기본 정보 */}
              <div className="space-y-3 text-gray-700">
                {detail.common.addr1 && (
                  <div className="flex items-start">
                    <svg
                      className="w-5 h-5 mr-3 mt-0.5 text-gray-400 flex-shrink-0"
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
                    <div>
                      <p>{detail.common.addr1}</p>
                      {detail.common.addr2 && (
                        <p className="text-sm text-gray-500">{detail.common.addr2}</p>
                      )}
                    </div>
                  </div>
                )}

                {detail.common.tel && (
                  <div className="flex items-center">
                    <svg
                      className="w-5 h-5 mr-3 text-gray-400 flex-shrink-0"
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
                    <a href={`tel:${detail.common.tel}`} className="hover:text-primary-600">
                      {detail.common.tel}
                    </a>
                  </div>
                )}

                {detail.common.homepage && (
                  <div className="flex items-center">
                    <svg
                      className="w-5 h-5 mr-3 text-gray-400 flex-shrink-0"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9"
                      />
                    </svg>
                    <div
                      dangerouslySetInnerHTML={{ __html: detail.common.homepage }}
                      className="text-primary-600 hover:text-primary-700"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* 소개정보 */}
            {detail.intro && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">이용 안내</h2>
                <div className="space-y-2 text-sm text-gray-700">
                  {Object.entries(detail.intro).map(([key, value]) => {
                    if (!value || typeof value !== 'string') return null;

                    const labels: Record<string, string> = {
                      restdate: '쉬는날',
                      usetime: '이용시간',
                      parking: '주차시설',
                      infocenter: '문의 및 안내',
                      restdatefood: '쉬는날',
                      opentimefood: '영업시간',
                      firstmenu: '대표메뉴',
                      treatmenu: '취급메뉴',
                    };

                    const label = labels[key];
                    if (!label) return null;

                    return (
                      <div key={key} className="flex">
                        <span className="font-medium w-24 flex-shrink-0">{label}:</span>
                        <span className="flex-1">{stripHtml(value)}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 개요 */}
            {detail.common.overview && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">상세 정보</h2>
                <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                  {stripHtml(detail.common.overview)}
                </p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
