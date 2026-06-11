import { Construction } from 'lucide-react'

export default function Placeholder({ title }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center text-center p-8">
      <div className="w-12 h-12 rounded-xl bg-white/[0.05] border border-white/[0.08] flex items-center justify-center mb-4">
        <Construction size={22} className="text-[#8A8F98]" />
      </div>
      <h2 className="text-xl font-semibold text-gradient tracking-tight">{title}</h2>
      <p className="text-sm text-[#8A8F98] mt-2">Esta tela está em desenvolvimento.</p>
    </div>
  )
}
