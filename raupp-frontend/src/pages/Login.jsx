import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Printer, Eye, EyeOff, AlertCircle } from 'lucide-react'
import { useAuth } from '../lib/auth'
import { Button } from '../components/Button'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [showPwd, setShowPwd] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!email || !senha) { setError('Preencha e-mail e senha'); return }
    setLoading(true)
    setError('')
    try {
      const user = await login(email, senha)
      navigate(user.role === 'admin' ? '/dashboard' : '/chamados', { replace: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#050506] flex items-center justify-center relative overflow-hidden px-4">

      {/* Ambient blobs */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="blob blob-1 w-[700px] h-[600px] bg-[#5E6AD2]/[0.18] top-[-200px] left-1/2 -translate-x-1/2" />
        <div className="blob blob-2 w-[400px] h-[350px] bg-purple-700/[0.12] bottom-0 left-0" />
        <div className="blob blob-3 w-[300px] h-[280px] bg-indigo-500/[0.10] top-[10%] right-[10%]" />
      </div>

      {/* Grid */}
      <div className="pointer-events-none absolute inset-0 bg-grid" />

      {/* Radial fade center */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{ background: 'radial-gradient(ellipse 80% 60% at 50% 40%, rgba(94,106,210,0.06) 0%, transparent 70%)' }}
      />

      {/* Card */}
      <div className="relative w-full max-w-[400px] fade-up fade-up-1">
        <div className="rounded-2xl border border-white/[0.08] bg-gradient-to-b from-white/[0.07] to-white/[0.02] shadow-[0_0_0_1px_rgba(255,255,255,0.06),0_20px_60px_rgba(0,0,0,0.5),0_0_80px_rgba(94,106,210,0.08)] p-8 backdrop-blur-sm">

          {/* Logo */}
          <div className="flex flex-col items-center mb-8 fade-up fade-up-2">
            <div className="w-12 h-12 rounded-xl bg-[#5E6AD2] shadow-accent-glow flex items-center justify-center mb-4">
              <Printer size={22} className="text-white" />
            </div>
            <h1 className="text-xl font-semibold text-gradient tracking-tight">Raupp</h1>
            <p className="text-sm text-[#8A8F98] mt-1">Gestão de Impressoras</p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4 fade-up fade-up-3">
            <div>
              <label className="block text-xs text-[#8A8F98] mb-1.5 font-medium">E-mail</label>
              <input
                type="email"
                autoComplete="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="seu@email.com"
                className="w-full h-10 px-3 rounded-lg bg-[#0F0F12] border border-white/[0.10] text-[#EDEDEF] text-sm placeholder:text-[#8A8F98]/50 transition-all duration-200 focus:outline-none focus:border-[#5E6AD2] focus:shadow-[0_0_0_3px_rgba(94,106,210,0.15)]"
              />
            </div>

            <div>
              <label className="block text-xs text-[#8A8F98] mb-1.5 font-medium">Senha</label>
              <div className="relative">
                <input
                  type={showPwd ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={senha}
                  onChange={e => setSenha(e.target.value)}
                  placeholder="••••••••"
                  className="w-full h-10 px-3 pr-10 rounded-lg bg-[#0F0F12] border border-white/[0.10] text-[#EDEDEF] text-sm placeholder:text-[#8A8F98]/50 transition-all duration-200 focus:outline-none focus:border-[#5E6AD2] focus:shadow-[0_0_0_3px_rgba(94,106,210,0.15)]"
                />
                <button
                  type="button"
                  onClick={() => setShowPwd(v => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8A8F98] hover:text-[#EDEDEF] transition-colors"
                  tabIndex={-1}
                >
                  {showPwd ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2.5">
                <AlertCircle size={13} className="shrink-0" />
                {error}
              </div>
            )}

            <Button type="submit" variant="primary" size="lg" loading={loading} className="w-full mt-2">
              {loading ? 'Entrando…' : 'Entrar'}
            </Button>
          </form>

        </div>

        {/* Bottom label */}
        <p className="text-center text-xs text-[#8A8F98]/50 mt-5 fade-up fade-up-4">
          Sistema interno Raupp · Acesso restrito
        </p>
      </div>
    </div>
  )
}
