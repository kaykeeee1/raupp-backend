import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, Printer, Package, Ticket,
  TrendingUp, LogOut, Settings, ChevronRight,
} from 'lucide-react'
import { useAuth } from '../lib/auth'

const nav = [
  { to: '/dashboard',   label: 'Dashboard',    icon: LayoutDashboard },
  { to: '/impressoras', label: 'Impressoras',   icon: Printer },
  { to: '/toners',      label: 'Toners',        icon: Package },
  { to: '/chamados',    label: 'Chamados',      icon: Ticket },
  { to: '/lucro',       label: 'Simulação',     icon: TrendingUp },
]

export function Sidebar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <aside className="fixed left-0 top-0 bottom-0 w-[220px] flex flex-col border-r border-white/[0.06] bg-[#050506] z-40">
      {/* Logo */}
      <div className="h-14 flex items-center px-5 border-b border-white/[0.06]">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-[#5E6AD2] shadow-accent-glow flex items-center justify-center">
            <Printer size={14} className="text-white" />
          </div>
          <span className="text-[#EDEDEF] font-semibold text-sm tracking-tight">Raupp</span>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-3 px-2">
        {nav.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => [
              'flex items-center gap-3 px-3 py-2 rounded-lg text-sm mb-0.5 group transition-all duration-200',
              isActive
                ? 'bg-[#5E6AD2]/15 text-[#EDEDEF] shadow-[inset_0_0_0_1px_rgba(94,106,210,0.25)]'
                : 'text-[#8A8F98] hover:text-[#EDEDEF] hover:bg-white/[0.05]',
            ].join(' ')}
          >
            {({ isActive }) => (
              <>
                <Icon size={15} className={isActive ? 'text-[#5E6AD2]' : 'text-current'} />
                <span>{label}</span>
                {isActive && <ChevronRight size={12} className="ml-auto text-[#5E6AD2] opacity-60" />}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Bottom */}
      <div className="p-3 border-t border-white/[0.06]">
        {/* User */}
        <div className="flex items-center gap-2.5 px-3 py-2 mb-1">
          <div className="w-7 h-7 rounded-full bg-[#5E6AD2]/20 border border-[#5E6AD2]/30 flex items-center justify-center text-[#5E6AD2] text-xs font-semibold">
            {user?.nome?.charAt(0).toUpperCase() ?? 'U'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs text-[#EDEDEF] truncate font-medium">{user?.nome ?? 'Usuário'}</p>
            <p className="text-[10px] text-[#8A8F98] truncate capitalize">{user?.role ?? 'admin'}</p>
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-[#8A8F98] hover:text-red-400 hover:bg-red-500/[0.07] transition-all duration-200"
        >
          <LogOut size={15} />
          <span>Sair</span>
        </button>
      </div>
    </aside>
  )
}
