import { useState, useEffect } from 'react'
import {
  Ticket, Plus, X, ChevronRight, Clock, AlertTriangle,
  CheckCircle2, Circle, Printer, Calendar, User,
  AlertCircle, ArrowRight, Search, Filter,
} from 'lucide-react'
import { api } from '../lib/api'
import { Card } from '../components/Card'
import { Button } from '../components/Button'

// ── helpers ──────────────────────────────────────────────────────────────────

const STATUS = {
  aberto:       { label: 'Aberto',        color: 'text-amber-400',  bg: 'bg-amber-400/10 border-amber-400/20',  icon: Circle },
  em_andamento: { label: 'Em andamento',  color: 'text-[#5E6AD2]',  bg: 'bg-[#5E6AD2]/10 border-[#5E6AD2]/20', icon: Clock },
  resolvido:    { label: 'Resolvido',     color: 'text-emerald-400',bg: 'bg-emerald-400/10 border-emerald-400/20', icon: CheckCircle2 },
  fechado:      { label: 'Fechado',       color: 'text-[#8A8F98]',  bg: 'bg-white/5 border-white/10',           icon: X },
}

const PRIORIDADE = {
  baixa:   { label: 'Baixa',   color: 'text-[#8A8F98]' },
  normal:  { label: 'Normal',  color: 'text-blue-400'  },
  alta:    { label: 'Alta',    color: 'text-amber-400' },
  urgente: { label: 'Urgente', color: 'text-red-400'   },
}

const fmtDate = (d) => d
  ? new Date(d).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
  : '—'

// mock para quando API não estiver pronta
const MOCK = [
  { id: '1', titulo: 'Papel preso na bandeja',    descricao: 'Papel preso na bandeja 2, impressora não responde.',   status: 'aberto',       prioridade: 'alta',   impressora_modelo: 'HP LaserJet M401', localizacao: 'Sala 1',   criado_em: new Date().toISOString() },
  { id: '2', titulo: 'Toner acabando',            descricao: 'Toner preto abaixo do nível mínimo, precisa repor.',   status: 'em_andamento', prioridade: 'normal', impressora_modelo: 'Epson L3150',      localizacao: 'Sala 2',   criado_em: new Date(Date.now()-3600000).toISOString() },
  { id: '3', titulo: 'Impressora offline',        descricao: 'Não aparece na rede após reinicialização do roteador.',status: 'aberto',       prioridade: 'urgente',impressora_modelo: 'Brother DCP-L2540',localizacao: 'Recepção', criado_em: new Date(Date.now()-7200000).toISOString() },
  { id: '4', titulo: 'Manutenção preventiva',     descricao: 'Revisão semestral concluída com sucesso.',             status: 'resolvido',    prioridade: 'baixa',  impressora_modelo: 'HP LaserJet M401', localizacao: 'Sala 1',   criado_em: new Date(Date.now()-86400000).toISOString(), resolvido_em: new Date().toISOString() },
  { id: '5', titulo: 'Erro de calibração',        descricao: 'Impressora imprimindo com cores descalibradas.',       status: 'fechado',      prioridade: 'normal', impressora_modelo: 'Canon G3110',      localizacao: 'TI',       criado_em: new Date(Date.now()-172800000).toISOString() },
]

// ── Badge de status ───────────────────────────────────────────────────────────
function StatusBadge({ status }) {
  const s = STATUS[status] || STATUS.aberto
  const Icon = s.icon
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full border ${s.color} ${s.bg}`}>
      <Icon size={11} />
      {s.label}
    </span>
  )
}

// ── Modal novo chamado ────────────────────────────────────────────────────────
function NovoChamadoModal({ onClose, onSave, impressoras }) {
  const [form, setForm] = useState({ titulo: '', descricao: '', prioridade: 'normal', impressora_id: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSave = async () => {
    if (!form.titulo.trim()) { setError('Título é obrigatório'); return }
    setLoading(true); setError('')
    try {
      const novo = await api.post('/chamados', form)
      onSave(novo)
    } catch (err) {
      // fallback mock
      onSave({ ...form, id: Date.now().toString(), status: 'aberto', criado_em: new Date().toISOString(), impressora_modelo: 'N/A' })
    }
    setLoading(false)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-[#020203]/80 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-lg fade-up fade-up-1">
        <Card className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-[#5E6AD2]/20 border border-[#5E6AD2]/30 flex items-center justify-center">
                <Ticket size={14} className="text-[#5E6AD2]" />
              </div>
              <h2 className="text-base font-semibold text-[#EDEDEF]">Novo Chamado</h2>
            </div>
            <button onClick={onClose} className="text-[#8A8F98] hover:text-[#EDEDEF] transition-colors">
              <X size={16} />
            </button>
          </div>

          <div className="space-y-4">
            {/* Título */}
            <div>
              <label className="block text-xs text-[#8A8F98] mb-1.5 font-medium">Título *</label>
              <input
                value={form.titulo}
                onChange={e => set('titulo', e.target.value)}
                placeholder="Descreva o problema resumidamente"
                className="w-full h-10 px-3 rounded-lg bg-[#0F0F12] border border-white/[0.10] text-[#EDEDEF] text-sm placeholder:text-[#8A8F98]/50 focus:outline-none focus:border-[#5E6AD2] focus:shadow-[0_0_0_3px_rgba(94,106,210,0.15)] transition-all"
              />
            </div>

            {/* Descrição */}
            <div>
              <label className="block text-xs text-[#8A8F98] mb-1.5 font-medium">Descrição</label>
              <textarea
                value={form.descricao}
                onChange={e => set('descricao', e.target.value)}
                placeholder="Detalhes do problema..."
                rows={3}
                className="w-full px-3 py-2.5 rounded-lg bg-[#0F0F12] border border-white/[0.10] text-[#EDEDEF] text-sm placeholder:text-[#8A8F98]/50 focus:outline-none focus:border-[#5E6AD2] focus:shadow-[0_0_0_3px_rgba(94,106,210,0.15)] transition-all resize-none"
              />
            </div>

            {/* Prioridade + Impressora */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-[#8A8F98] mb-1.5 font-medium">Prioridade</label>
                <select
                  value={form.prioridade}
                  onChange={e => set('prioridade', e.target.value)}
                  className="w-full h-10 px-3 rounded-lg bg-[#0F0F12] border border-white/[0.10] text-[#EDEDEF] text-sm focus:outline-none focus:border-[#5E6AD2] transition-all"
                >
                  <option value="baixa">Baixa</option>
                  <option value="normal">Normal</option>
                  <option value="alta">Alta</option>
                  <option value="urgente">Urgente</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-[#8A8F98] mb-1.5 font-medium">Impressora</label>
                <select
                  value={form.impressora_id}
                  onChange={e => set('impressora_id', e.target.value)}
                  className="w-full h-10 px-3 rounded-lg bg-[#0F0F12] border border-white/[0.10] text-[#EDEDEF] text-sm focus:outline-none focus:border-[#5E6AD2] transition-all"
                >
                  <option value="">Nenhuma</option>
                  {impressoras.map(i => (
                    <option key={i.id} value={i.id}>{i.modelo}</option>
                  ))}
                </select>
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2.5">
                <AlertCircle size={13} /> {error}
              </div>
            )}

            <div className="flex gap-3 pt-2">
              <Button variant="secondary" onClick={onClose} className="flex-1">Cancelar</Button>
              <Button variant="primary" onClick={handleSave} loading={loading} className="flex-1">Abrir Chamado</Button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}

// ── Painel de detalhes ────────────────────────────────────────────────────────
function DetalhePanel({ chamado, onClose, onUpdate }) {
  const [status, setStatus] = useState(chamado.status)
  const [loading, setLoading] = useState(false)

  const handleUpdateStatus = async (novoStatus) => {
    setLoading(true)
    try {
      const updated = await api.put(`/chamados/${chamado.id}`, { ...chamado, status: novoStatus })
      setStatus(novoStatus)
      onUpdate({ ...chamado, status: novoStatus })
    } catch {
      setStatus(novoStatus)
      onUpdate({ ...chamado, status: novoStatus })
    }
    setLoading(false)
  }

  const proxStatus = {
    aberto:       'em_andamento',
    em_andamento: 'resolvido',
    resolvido:    'fechado',
    fechado:      null,
  }

  const prox = proxStatus[status]
  const s = STATUS[status] || STATUS.aberto

  return (
    <div className="flex flex-col h-full">
      {/* Header do painel */}
      <div className="flex items-start justify-between p-6 border-b border-white/[0.06]">
        <div className="flex-1 pr-4">
          <StatusBadge status={status} />
          <h2 className="text-base font-semibold text-[#EDEDEF] mt-2 leading-snug">{chamado.titulo}</h2>
        </div>
        <button onClick={onClose} className="text-[#8A8F98] hover:text-[#EDEDEF] transition-colors shrink-0 mt-1">
          <X size={15} />
        </button>
      </div>

      {/* Corpo */}
      <div className="flex-1 overflow-y-auto p-6 space-y-5">

        {/* Descrição */}
        {chamado.descricao && (
          <div>
            <p className="text-xs font-mono tracking-widest uppercase text-[#8A8F98] mb-2">Descrição</p>
            <p className="text-sm text-[#EDEDEF]/80 leading-relaxed">{chamado.descricao}</p>
          </div>
        )}

        {/* Metadados */}
        <div className="space-y-3">
          <p className="text-xs font-mono tracking-widest uppercase text-[#8A8F98]">Detalhes</p>

          <div className="space-y-2.5">
            {[
              { icon: AlertTriangle, label: 'Prioridade', value: PRIORIDADE[chamado.prioridade]?.label || chamado.prioridade, color: PRIORIDADE[chamado.prioridade]?.color },
              { icon: Printer,       label: 'Impressora', value: chamado.impressora_modelo || 'Não vinculada' },
              { icon: Calendar,      label: 'Aberto em',  value: fmtDate(chamado.criado_em) },
              ...(chamado.resolvido_em ? [{ icon: CheckCircle2, label: 'Resolvido em', value: fmtDate(chamado.resolvido_em), color: 'text-emerald-400' }] : []),
            ].map(({ icon: Icon, label, value, color }, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="w-7 h-7 rounded-lg bg-white/[0.04] border border-white/[0.06] flex items-center justify-center shrink-0">
                  <Icon size={12} className="text-[#8A8F98]" />
                </div>
                <div className="flex-1 flex items-center justify-between min-w-0">
                  <span className="text-xs text-[#8A8F98]">{label}</span>
                  <span className={`text-xs font-medium truncate ml-2 ${color || 'text-[#EDEDEF]'}`}>{value}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Linha do tempo de status */}
        <div>
          <p className="text-xs font-mono tracking-widest uppercase text-[#8A8F98] mb-3">Progresso</p>
          <div className="flex items-center gap-1">
            {['aberto', 'em_andamento', 'resolvido', 'fechado'].map((st, i, arr) => {
              const order = ['aberto','em_andamento','resolvido','fechado']
              const current = order.indexOf(status)
              const isActive = order.indexOf(st) <= current
              const s2 = STATUS[st]
              return (
                <div key={st} className="flex items-center flex-1">
                  <div className={`flex flex-col items-center flex-1 ${i === arr.length - 1 ? '' : ''}`}>
                    <div className={`w-2 h-2 rounded-full transition-all ${isActive ? 'bg-[#5E6AD2]' : 'bg-white/10'}`} />
                    <span className={`text-[10px] mt-1 text-center leading-tight ${isActive ? 'text-[#EDEDEF]' : 'text-[#8A8F98]/50'}`}>
                      {s2.label}
                    </span>
                  </div>
                  {i < arr.length - 1 && (
                    <div className={`h-px flex-1 mx-1 mb-3 transition-all ${isActive && order.indexOf(arr[i+1]) <= current ? 'bg-[#5E6AD2]' : 'bg-white/10'}`} />
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Ações */}
      {prox && (
        <div className="p-6 border-t border-white/[0.06]">
          <Button
            variant="primary"
            className="w-full"
            loading={loading}
            onClick={() => handleUpdateStatus(prox)}
          >
            <ArrowRight size={14} />
            Mover para {STATUS[prox]?.label}
          </Button>
        </div>
      )}
    </div>
  )
}

// ── Página principal ──────────────────────────────────────────────────────────
export default function Chamados() {
  const [chamados, setChamados] = useState([])
  const [impressoras, setImpressoras] = useState([])
  const [loading, setLoading] = useState(true)
  const [filtro, setFiltro] = useState('todos')
  const [busca, setBusca] = useState('')
  const [selecionado, setSelecionado] = useState(null)
  const [modalAberto, setModalAberto] = useState(false)

  const load = async () => {
    setLoading(true)
    try {
      const [c, i] = await Promise.allSettled([
        api.get('/chamados'),
        api.get('/impressoras'),
      ])
      setChamados(c.status === 'fulfilled' ? c.value : MOCK)
      setImpressoras(i.status === 'fulfilled' ? i.value : [])
    } catch {
      setChamados(MOCK)
    }
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const filtrados = chamados.filter(c => {
    const matchFiltro = filtro === 'todos' || c.status === filtro
    const matchBusca  = !busca || c.titulo.toLowerCase().includes(busca.toLowerCase())
    return matchFiltro && matchBusca
  })

  const contagem = {
    todos:        chamados.length,
    aberto:       chamados.filter(c => c.status === 'aberto').length,
    em_andamento: chamados.filter(c => c.status === 'em_andamento').length,
    resolvido:    chamados.filter(c => c.status === 'resolvido').length,
    fechado:      chamados.filter(c => c.status === 'fechado').length,
  }

  const handleNovo = (novo) => {
    setChamados(prev => [novo, ...prev])
    setModalAberto(false)
    setSelecionado(novo)
  }

  const handleUpdate = (updated) => {
    setChamados(prev => prev.map(c => c.id === updated.id ? updated : c))
    setSelecionado(updated)
  }

  const FILTROS = [
    { key: 'todos',        label: 'Todos'        },
    { key: 'aberto',       label: 'Abertos'      },
    { key: 'em_andamento', label: 'Em andamento' },
    { key: 'resolvido',    label: 'Resolvidos'   },
    { key: 'fechado',      label: 'Fechados'     },
  ]

  return (
    <div className="h-screen flex flex-col p-6 gap-4 overflow-hidden">

      {/* Header */}
      <div className="flex items-center justify-between shrink-0 fade-up fade-up-1">
        <div>
          <p className="text-xs font-mono tracking-widest uppercase text-[#8A8F98]">Suporte</p>
          <h1 className="text-2xl font-semibold text-gradient tracking-tight">Chamados</h1>
        </div>
        <Button variant="primary" onClick={() => setModalAberto(true)}>
          <Plus size={14} />
          Novo chamado
        </Button>
      </div>

      {/* Filtros */}
      <div className="flex items-center gap-2 shrink-0 fade-up fade-up-2">
        {FILTROS.map(f => (
          <button
            key={f.key}
            onClick={() => setFiltro(f.key)}
            className={[
              'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200',
              filtro === f.key
                ? 'bg-[#5E6AD2]/15 text-[#EDEDEF] shadow-[inset_0_0_0_1px_rgba(94,106,210,0.25)]'
                : 'text-[#8A8F98] hover:text-[#EDEDEF] hover:bg-white/[0.05]',
            ].join(' ')}
          >
            {f.label}
            <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${filtro === f.key ? 'bg-[#5E6AD2]/30 text-[#EDEDEF]' : 'bg-white/[0.06] text-[#8A8F98]'}`}>
              {contagem[f.key]}
            </span>
          </button>
        ))}

        {/* Busca */}
        <div className="ml-auto relative">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8A8F98]" />
          <input
            value={busca}
            onChange={e => setBusca(e.target.value)}
            placeholder="Buscar chamado..."
            className="h-8 pl-8 pr-3 rounded-lg bg-white/[0.04] border border-white/[0.08] text-[#EDEDEF] text-xs placeholder:text-[#8A8F98]/50 focus:outline-none focus:border-[#5E6AD2] transition-all w-48"
          />
        </div>
      </div>

      {/* Layout lista + painel */}
      <div className="flex-1 flex gap-4 overflow-hidden fade-up fade-up-3">

        {/* Lista */}
        <div className={`flex flex-col gap-2 overflow-y-auto transition-all duration-300 ${selecionado ? 'w-[55%]' : 'w-full'}`}>
          {loading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-20 rounded-2xl bg-white/[0.03] border border-white/[0.06] animate-pulse" />
            ))
          ) : filtrados.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-48 text-center">
              <Ticket size={28} className="text-[#8A8F98]/40 mb-3" />
              <p className="text-sm text-[#8A8F98]">Nenhum chamado encontrado</p>
            </div>
          ) : filtrados.map(c => {
            const isSelected = selecionado?.id === c.id
            const priorColor = PRIORIDADE[c.prioridade]?.color || 'text-[#8A8F98]'
            return (
              <button
                key={c.id}
                onClick={() => setSelecionado(isSelected ? null : c)}
                className={[
                  'w-full text-left rounded-2xl border p-4 transition-all duration-200 group',
                  isSelected
                    ? 'border-[#5E6AD2]/30 bg-[#5E6AD2]/[0.07] shadow-[0_0_0_1px_rgba(94,106,210,0.2)]'
                    : 'border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.05] hover:border-white/[0.10]',
                ].join(' ')}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1.5">
                      <StatusBadge status={c.status} />
                      <span className={`text-xs font-medium ${priorColor}`}>
                        {PRIORIDADE[c.prioridade]?.label}
                      </span>
                    </div>
                    <p className="text-sm font-medium text-[#EDEDEF] truncate">{c.titulo}</p>
                    <div className="flex items-center gap-3 mt-1.5">
                      {c.impressora_modelo && (
                        <span className="flex items-center gap-1 text-xs text-[#8A8F98]">
                          <Printer size={10} /> {c.impressora_modelo}
                        </span>
                      )}
                      <span className="text-xs text-[#8A8F98]/60">{fmtDate(c.criado_em)}</span>
                    </div>
                  </div>
                  <ChevronRight size={14} className={`shrink-0 mt-1 transition-all duration-200 ${isSelected ? 'text-[#5E6AD2] rotate-90' : 'text-[#8A8F98]/40 group-hover:text-[#8A8F98]'}`} />
                </div>
              </button>
            )
          })}
        </div>

        {/* Painel lateral */}
        {selecionado && (
          <div className="w-[45%] shrink-0">
            <Card className="h-full overflow-hidden">
              <DetalhePanel
                chamado={selecionado}
                onClose={() => setSelecionado(null)}
                onUpdate={handleUpdate}
              />
            </Card>
          </div>
        )}
      </div>

      {/* Modal novo chamado */}
      {modalAberto && (
        <NovoChamadoModal
          onClose={() => setModalAberto(false)}
          onSave={handleNovo}
          impressoras={impressoras}
        />
      )}
    </div>
  )
}
