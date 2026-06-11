import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, ProtectedRoute } from './lib/auth'
import { AppLayout } from './components/AppLayout'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Chamados from './pages/Chamados'
import Placeholder from './pages/Placeholder'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />

          <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
            <Route path="/dashboard"   element={<Dashboard />} />
            <Route path="/impressoras" element={<Placeholder title="Impressoras" />} />
            <Route path="/toners"      element={<Placeholder title="Toners" />} />
            <Route path="/chamados"    element={<Chamados />} />
            <Route path="/lucro"       element={<Placeholder title="Simulação de Lucro" />} />
          </Route>

          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
