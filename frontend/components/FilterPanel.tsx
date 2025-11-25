'use client';

import { useState, useEffect } from 'react';
import { getAreaCodes } from '@/lib/api';
import type { FilterOptions, AreaCode } from '@/types';
import { AREA_CODE_MAP, CONTENT_TYPE_MAP } from '@/types';

interface FilterPanelProps {
  onFilterChange: (filters: FilterOptions) => void;
  className?: string;
}

const FilterPanel = ({ onFilterChange, className = '' }: FilterPanelProps) => {
  const [areaCode, setAreaCode] = useState<string>('');
  const [sigunguCode, setSigunguCode] = useState<string>('');
  const [contentTypeId, setContentTypeId] = useState<string>('');
  const [sigunguList, setSigunguList] = useState<AreaCode[]>([]);
  const [loading, setLoading] = useState(false);

  // 시/도 변경 시 시/군/구 목록 불러오기
  useEffect(() => {
    const fetchSigungu = async () => {
      if (!areaCode) {
        setSigunguList([]);
        setSigunguCode('');
        return;
      }

      setLoading(true);
      try {
        const data = await getAreaCodes(areaCode);
        setSigunguList(data);
      } catch (error) {
        console.error('Failed to fetch sigungu codes:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchSigungu();
  }, [areaCode]);

  // 필터 적용
  const handleApply = () => {
    const filters: FilterOptions = {};

    if (areaCode) filters.areaCode = areaCode;
    if (sigunguCode) filters.sigunguCode = sigunguCode;
    if (contentTypeId) filters.contentTypeId = contentTypeId;

    onFilterChange(filters);
  };

  // 필터 초기화
  const handleReset = () => {
    setAreaCode('');
    setSigunguCode('');
    setContentTypeId('');
    setSigunguList([]);
    onFilterChange({});
  };

  return (
    <div className={`bg-white rounded-lg shadow-md p-4 ${className}`}>
      <h3 className="text-lg font-semibold mb-4">필터</h3>

      {/* 지역 선택 */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          시/도
        </label>
        <select
          value={areaCode}
          onChange={(e) => setAreaCode(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
        >
          <option value="">전체</option>
          {Object.entries(AREA_CODE_MAP).map(([code, name]) => (
            <option key={code} value={code}>
              {name}
            </option>
          ))}
        </select>
      </div>

      {/* 시/군/구 선택 */}
      {areaCode && (
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            시/군/구
          </label>
          <select
            value={sigunguCode}
            onChange={(e) => setSigunguCode(e.target.value)}
            disabled={loading || sigunguList.length === 0}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 disabled:bg-gray-100"
          >
            <option value="">전체</option>
            {sigunguList.map((sigungu) => (
              <option key={sigungu.code} value={sigungu.code}>
                {sigungu.name}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* 카테고리 선택 */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          카테고리
        </label>
        <select
          value={contentTypeId}
          onChange={(e) => setContentTypeId(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
        >
          <option value="">전체</option>
          <option value="12">관광지</option>
          <option value="39">음식점</option>
          <option value="14">문화시설</option>
          <option value="15">축제공연행사</option>
          <option value="32">숙박</option>
          <option value="38">쇼핑</option>
        </select>
      </div>

      {/* 버튼 */}
      <div className="flex gap-2">
        <button
          onClick={handleApply}
          className="flex-1 bg-primary-600 text-white py-2 px-4 rounded-md hover:bg-primary-700 transition-colors"
        >
          적용
        </button>
        <button
          onClick={handleReset}
          className="flex-1 bg-gray-200 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-300 transition-colors"
        >
          초기화
        </button>
      </div>
    </div>
  );
};

export default FilterPanel;
