import { BrowserRouter, Link, Route, Routes } from 'react-router-dom'
import { Layout } from '@/components/layout'
import { EmptyState } from '@/components/common'
import { Button } from '@/components/ui/button'
import { ComparisonProvider } from '@/contexts/ComparisonContext'
import { OrientationProvider } from '@/contexts/OrientationContext'
import { HomePage } from '@/pages/HomePage'
import { ExplorePage } from '@/pages/ExplorePage'
import { ClubDetailPage } from '@/pages/ClubDetailPage'
import { OrientationPage } from '@/pages/OrientationPage'
import { RecommendationPage } from '@/pages/RecommendationPage'
import { ComparisonPage } from '@/pages/ComparisonPage'

function NotFound() {
  return <div className="wrap page"><EmptyState title="Không tìm thấy trang" text="Đường dẫn này đã thay đổi hoặc không tồn tại.">
    <Button asChild><Link to="/">Về trang chủ</Link></Button>
  </EmptyState></div>
}

export default function App() {
  return <BrowserRouter><OrientationProvider><ComparisonProvider>
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="explore" element={<ExplorePage />} />
        <Route path="clubs/:slug" element={<ClubDetailPage />} />
        <Route path="orientation" element={<OrientationPage />} />
        <Route path="recommendations" element={<RecommendationPage />} />
        <Route path="compare" element={<ComparisonPage />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  </ComparisonProvider></OrientationProvider></BrowserRouter>
}
