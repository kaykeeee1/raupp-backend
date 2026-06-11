import { useState, useEffect } from 'react'
import {
  Printer, Package, Ticket, TrendingUp,
  RefreshCw, AlertTriangle, Clock, CheckCircle2,
} from 'lucide-react'
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  BarChart, Bar, Cell, PieChart, Pie,
} from 'recharts'
import { StatCard } from '../components/Card'
import { Card } from '../components/Card'
import { api } from '../lib/api'
import { useAuth } from '../lib/auth'

// ─── Mock data (used while API isn't returning data) ─────────────────────────
const mockRevenue = [
  { mes: 'Jan', valor: 4200 }, { mes: 'Fev', valor: 5100 },
  { mes: 'Mar', valor: 4800 }, { mes: 'Abr', valor: 6300 },
  { mes: 'Mai', valor: 5900 }, { mes: 'Jun', valor: 7200 },
  { mes: 'Jul', valor: 6800 }, { mes: 'Ago', valor: 7900 },
]

const mockTickets = [
  { status: 'Aberto',     total: 12, color: '#f59e0b' },
  { status: 'Em andamento', total: 7, color: '#5E6AD2' },
  { status: 'Resolvido',  total: 34, color: '#34d399' },
]

const mockKpis = {
  impressoras: 42,
  toners: 18,
  chamadosAbertos: 12,
  receitaMes: 7200,
  impressorasOnline: 38,
}
// ─────────────────────────────────────────────────────────────────────────────

const fmt = (v) => v?.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-[#0a0a0c] border border-white/[0.10] rounded-xl px-4 py-3 shadow-card text-xs">
      <p className="text-[#8A8F98] mb-1">{label}</p>
      <p className="text-[#EDEDEF] font-semibold text-sm">{fmt(payload[0].value)}</p>
    </div>
  )
}

export default function Dashboard() {
  const { user } = useAuth()
  const [kpis, setKpis] = useState(mockKpis)
  const [revenue, setRevenue] = useState(mockRevenue)
  const [tickets, setTickets] = useState(mockTickets)
  const [loading, setLoading] = useState(false)

  const load = async () => {
    setLoading(true)
    try {
      // Real endpoints — will fall back to mock if unavailable
      const [dashData] = await Promise.allSettled([api.get('/dashboard')])
      if (dashData.status === 'fulfilled' && dashData.value) {
        const d = dashData.value
        if (d.kpis) setKpis(d.kpis)
        if (d.revenue) setRevenue(d.revenue)
        if (d.tickets) setTickets(d.tickets)
      }
    } catch { /* keep mock */ }
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const now = new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })

  return (
    <div className="min-h-screen p-8">

      {/* Header */}
      <div className="flex items-start justify-between mb-8 fade-up fade-up-1">
        <div>
          <p className="text-xs font-mono tracking-widest uppercase text-[#8A8F98] mb-1">{now}</p>
          <h1 className="text-2xl font-semibold text-gradient tracking-tight">
            Bom dia, {user?.nome?.split(' ')[0] ?? 'Admin'}
          </h1>
          <p className="text-sm text-[#8A8F98] mt-1">Visão geral do sistema</p>
        </div>
        <button
          onClick={load}
          className="flex items-center gap-2 text-xs text-[#8A8F98] hover:text-[#EDEDEF] transition-colors px-3 py-2 rounded-lg hover:bg-white/[0.04]"
        >
          <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
          Atualizar
        </button>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6 fade-up fade-up-2">
        <StatCard
          label="Impressoras"
          value={kpis.impressoras}
          delta={{ positive: true, text: `${kpis.impressorasOnline} online` }}
          icon={Printer}
          accent
        />
        <StatCard
          label="Toners baixos"
          value={kpis.toners}
          delta={{ positive: false, text: 'requer atenção' }}
          icon={Package}
        />
        <StatCard
          label="Chamados abertos"
          value={kpis.chamadosAbertos}
          icon={Ticket}
        />
        <StatCard
          label="Receita do mês"
          value={fmt(kpis.receitaMes)}
          delta={{ positive: true, text: '+8% vs mês anterior' }}
          icon={TrendingUp}
          accent
        />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 fade-up fade-up-3">

        {/* Revenue chart — spans 2 cols */}
        <Card spotlight className="lg:col-span-2 p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <p className="text-xs font-mono tracking-widest uppercase text-[#8A8F98]">Receita mensal</p>
              <p className="text-2xl font-semibold text-gradient tracking-tight mt-1">{fmt(kpis.receitaMes)}</p>
            </div>
            <span className="text-xs text-emerald-400 bg-emerald-400/10 border border-emerald-400/20 rounded-full px-2.5 py-1">
              +8% este mês
            </span>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={revenue} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#5E6AD2" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#5E6AD2" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis
                dataKey="mes"
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 11, fill: '#8A8F98' }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 11, fill: '#8A8F98' }}
                tickFormatter={v => `R$${v/1000}k`}
              />
              <Tooltip content={<CustomTooltip />} cursor={{ stroke: 'rgba(255,255,255,0.06)', strokeWidth: 1 }} />
              <Area
                type="monotone"
                dataKey="valor"
                stroke="#5E6AD2"
                strokeWidth={2}
                fill="url(#revenueGrad)"
                dot={false}
                activeDot={{ r: 4, fill: '#5E6AD2', stroke: '#050506', strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </Card>

        {/* Tickets by status */}
        <Card spotlight className="p-6">
          <p className="text-xs font-mono tracking-widest uppercase text-[#8A8F98] mb-5">Status chamados</p>
          <div className="flex justify-center mb-4">
            <PieChart width={160} height={160}>
              <Pie
                data={mockTickets}
                cx={75}
                cy={75}
                innerRadius={48}
                outerRadius={70}
                paddingAngle={3}
                dataKey="total"
                strokeWidth={0}
              >
                {mockTickets.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Pie>
            </PieChart>
          </div>
          <div className="space-y-2.5">
            {tickets.map((t, i) => {
              const icons = [
                <AlertTriangle size={12} key="a" className="text-amber-400" />,
                <Clock size={12} key="b" className="text-[#5E6AD2]" />,
                <CheckCircle2 size={12} key="c" className="text-emerald-400" />,
              ]
              const total = tickets.reduce((s, x) => s + x.total, 0)
              return (
                <div key={i} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    {icons[i]}
                    <span className="text-[#8A8F98] text-xs">{t.status}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-16 h-1 rounded-full bg-white/[0.06] overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-700"
                        style={{ width: `${(t.total / total) * 100}%`, background: t.color }}
                      />
                    </div>
                    <span className="text-[#EDEDEF] text-xs font-medium w-5 text-right">{t.total}</span>
                  </div>
                </div>
              )
            })}
          </div>
        </Card>

      </div>

      {/* Recent activity placeholder */}
      <div className="mt-4 fade-up fade-up-4">
        <Card className="p-6">
          <p className="text-xs font-mono tracking-widest uppercase text-[#8A8F98] mb-4">Atividade recente</p>
          <div className="space-y-3">
            {[
              { label: 'Chamado #47 resolvido — HP LaserJet 401', time: 'há 12 min', color: 'text-emerald-400' },
              { label: 'Toner crítico — Epson L3150 (sala 2)',     time: 'há 38 min', color: 'text-amber-400' },
              { label: 'Nova impressora cadastrada — Canon G3110', time: 'há 2h',     color: 'text-[#5E6AD2]' },
              { label: 'Chamado #46 aberto — Brother DCP-L2540',  time: 'há 3h',     color: 'text-[#8A8F98]' },
            ].map((item, i) => (
              <div key={i} className="flex items-center justify-between py-2 border-b border-white/[0.04] last:border-0">
                <div className="flex items-center gap-3">
                  <div className={`w-1.5 h-1.5 rounded-full ${item.color} bg-current shrink-0`} />
                  <span className="text-sm text-[#EDEDEF]">{item.label}</span>
                </div>
                <span className="text-xs text-[#8A8F98] shrink-0 ml-4">{item.time}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

    </div>
  )
}
