import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: '주변 관광지 & 맛집 탐색',
  description: '한국관광공사 TourAPI를 활용한 관광지 및 맛집 검색 서비스',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko">
      <body className="min-h-screen bg-gray-50">
        {children}
      </body>
    </html>
  );
}
