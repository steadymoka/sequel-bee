import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { MainLayout } from '@/components/layouts'
import { WelcomePage, DatabaseBrowserPage } from '@/pages'
import { useTheme } from '@/hooks'

function AppContent() {
  // Initialize theme
  useTheme()

  return (
    <MainLayout>
      <Routes>
        <Route path="/" element={<WelcomePage />} />
        <Route path="/connection/:connectionId" element={<DatabaseBrowserPage />} />
      </Routes>
    </MainLayout>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  )
}

export default App
