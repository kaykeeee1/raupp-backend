import { Outlet } from 'react-router-dom'
import { Sidebar } from './Sidebar'

export function AppLayout() {
  return (
    <div className="min-h-screen bg-[#050506] relative overflow-hidden">
      {/* Ambient blobs */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        <div className="blob blob-1 w-[600px] h-[500px] bg-[#5E6AD2]/[0.12] top-[-100px] left-[180px]" />
        <div className="blob blob-2 w-[400px] h-[350px] bg-purple-600/[0.08] bottom-[10%] right-[5%]" />
        <div className="blob blob-3 w-[350px] h-[300px] bg-indigo-600/[0.07] top-[40%] left-[30%]" />
      </div>

      {/* Grid overlay */}
      <div className="pointer-events-none fixed inset-0 bg-grid z-0" />

      <Sidebar />

      <main className="ml-[220px] min-h-screen relative z-10">
        <Outlet />
      </main>
    </div>
  )
}
