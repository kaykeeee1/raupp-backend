export function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  className = '',
  ...props
}) {
  const base = 'inline-flex items-center justify-center gap-2 font-medium rounded-lg transition-all duration-200 focus-visible:ring-2 focus-visible:ring-[#5E6AD2]/50 disabled:opacity-50 disabled:pointer-events-none active:scale-[0.98]'

  const variants = {
    primary: [
      'bg-[#5E6AD2] text-white',
      'shadow-accent-glow',
      'hover:bg-[#6872D9] hover:shadow-[0_0_0_1px_rgba(94,106,210,0.6),0_6px_20px_rgba(94,106,210,0.4),inset_0_1px_0_0_rgba(255,255,255,0.2)]',
    ].join(' '),
    secondary: [
      'bg-white/[0.05] text-[#EDEDEF] shadow-inner-highlight',
      'hover:bg-white/[0.09] hover:shadow-[0_0_0_1px_rgba(255,255,255,0.10),inset_0_1px_0_rgba(255,255,255,0.10)]',
    ].join(' '),
    ghost: 'bg-transparent text-[#8A8F98] hover:bg-white/[0.05] hover:text-[#EDEDEF]',
    danger: 'bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20',
  }

  const sizes = {
    sm: 'h-8 px-3 text-xs',
    md: 'h-9 px-4 text-sm',
    lg: 'h-11 px-6 text-base',
  }

  return (
    <button
      className={[base, variants[variant], sizes[size], className].join(' ')}
      disabled={loading || props.disabled}
      {...props}
    >
      {loading && (
        <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
      )}
      {children}
    </button>
  )
}
