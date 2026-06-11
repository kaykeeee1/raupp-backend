import { useRef, useState } from 'react'

export function Card({ children, className = '', spotlight = false, ...props }) {
  const ref = useRef(null)
  const [glow, setGlow] = useState({ x: 0, y: 0, opacity: 0 })

  const handleMouseMove = (e) => {
    if (!spotlight || !ref.current) return
    const rect = ref.current.getBoundingClientRect()
    setGlow({ x: e.clientX - rect.left, y: e.clientY - rect.top, opacity: 1 })
  }

  const handleMouseLeave = () => setGlow(g => ({ ...g, opacity: 0 }))

  return (
    <div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ position: 'relative', overflow: 'hidden' }}
      className={[
        'rounded-2xl border border-white/[0.06] bg-gradient-to-b from-white/[0.06] to-white/[0.02]',
        'shadow-card transition-shadow duration-300 hover:shadow-card-hover',
        className,
      ].join(' ')}
      {...props}
    >
      {spotlight && (
        <div
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: glow.opacity,
            background: `radial-gradient(300px circle at ${glow.x}px ${glow.y}px, rgba(94,106,210,0.13), transparent 70%)`,
          }}
        />
      )}
      {children}
    </div>
  )
}

export function StatCard({ label, value, delta, icon: Icon, accent = false, className = '' }) {
  return (
    <Card spotlight className={`p-6 ${className}`}>
      <div className="flex items-start justify-between mb-4">
        <span className="text-xs font-mono tracking-widest uppercase text-[#8A8F98]">{label}</span>
        {Icon && (
          <div className={`w-8 h-8 rounded-xl flex items-center justify-center border border-white/10 ${accent ? 'bg-[#5E6AD2]/20 text-[#5E6AD2]' : 'bg-white/5 text-[#8A8F98]'}`}>
            <Icon size={15} />
          </div>
        )}
      </div>
      <div className="mt-1">
        <span className={`text-3xl font-semibold tracking-tight ${accent ? 'text-gradient-accent' : 'text-gradient'}`}>
          {value}
        </span>
      </div>
      {delta && (
        <div className={`mt-2 text-xs font-medium ${delta.positive ? 'text-emerald-400' : 'text-red-400'}`}>
          {delta.positive ? '↑' : '↓'} {delta.text}
        </div>
      )}
    </Card>
  )
}
