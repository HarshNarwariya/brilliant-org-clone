import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import PathPage from './pages/PathPage'
import PathsHomePage from './pages/PathsHomePage'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<PathsHomePage />} />
        <Route path="/paths/:pathId" element={<PathPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}