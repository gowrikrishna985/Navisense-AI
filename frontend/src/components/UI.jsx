import { useEffect, useRef, useState } from 'react'

export function AnimatedCounter({ end, duration = 2000, suffix = '', prefix = '', decimals = 0 }) {
  const [count, setCount] = useState(0)
  const ref = useRef(null)
  const started = useRef(false)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started.current) {
          started.current = true
          const startTime = Date.now()
          const animate = () => {
            const elapsed = Date.now() - startTime
            const progress = Math.min(elapsed / duration, 1)
            const eased = 1 - Math.pow(1 - progress, 3)
            setCount(eased * end)
            if (progress < 1) requestAnimationFrame(animate)
          }
          animate()
        }
      },
      { threshold: 0.3 }
    )
    if (ref.current) observer.observe(ref.current)
    return () => observer.disconnect()
  }, [end, duration])

  return (
    <span ref={ref} className="stat-number">
      {prefix}{count.toFixed(decimals)}{suffix}
    </span>
  )
}

export function GlowCard({ children, className = '', glowColor = 'green', ...props }) {
  const colors = {
    green: 'hover:shadow-[0_0_30px_rgba(0,245,160,0.1)]',
    blue: 'hover:shadow-[0_0_30px_rgba(0,217,245,0.1)]',
    purple: 'hover:shadow-[0_0_30px_rgba(168,85,247,0.1)]',
    orange: 'hover:shadow-[0_0_30px_rgba(245,158,11,0.1)]',
  }
  return (
    <div className={`glass-card p-6 ${colors[glowColor]} ${className}`} {...props}>
      {children}
    </div>
  )
}

export function StatusBadge({ status, children }) {
  const styles = {
    good: 'bg-neon-green/10 text-neon-green border-neon-green/20',
    warning: 'bg-neon-orange/10 text-neon-orange border-neon-orange/20',
    caution: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
    danger: 'bg-red-500/10 text-red-400 border-red-500/20',
    info: 'bg-neon-blue/10 text-neon-blue border-neon-blue/20',
  }
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${styles[status] || styles.info}`}>
      {children}
    </span>
  )
}

export function SectionHeader({ title, subtitle, badge }) {
  return (
    <div className="mb-8">
      {badge && (
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-neon-green/5 border border-neon-green/20 text-neon-green text-xs font-mono mb-4">
          <div className="w-1.5 h-1.5 bg-neon-green rounded-full animate-pulse" />
          {badge}
        </div>
      )}
      <h2 className="text-3xl font-bold text-white">{title}</h2>
      {subtitle && <p className="text-white/50 mt-2 text-lg">{subtitle}</p>}
    </div>
  )
}

export function LoadingSpinner() {
  return (
    <div className="flex items-center justify-center py-12">
      <div className="relative w-12 h-12">
        <div className="absolute inset-0 border-2 border-neon-green/20 rounded-full" />
        <div className="absolute inset-0 border-2 border-transparent border-t-neon-green rounded-full animate-spin" />
      </div>
    </div>
  )
}

export function MetricCard({ icon: Icon, label, value, change, changeType = 'positive', color = 'green' }) {
  const colorMap = {
    green: { bg: 'bg-neon-green/10', text: 'text-neon-green', icon: 'text-neon-green' },
    blue: { bg: 'bg-neon-blue/10', text: 'text-neon-blue', icon: 'text-neon-blue' },
    purple: { bg: 'bg-neon-purple/10', text: 'text-neon-purple', icon: 'text-neon-purple' },
    orange: { bg: 'bg-neon-orange/10', text: 'text-neon-orange', icon: 'text-neon-orange' },
    pink: { bg: 'bg-neon-pink/10', text: 'text-neon-pink', icon: 'text-neon-pink' },
  }
  const c = colorMap[color] || colorMap.green

  return (
    <GlowCard glowColor={color}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-white/50 text-sm">{label}</p>
          <p className={`text-2xl font-bold mt-1 ${c.text}`}>{value}</p>
          {change && (
            <p className={`text-xs mt-1 ${changeType === 'positive' ? 'text-neon-green' : 'text-red-400'}`}>
              {changeType === 'positive' ? '↑' : '↓'} {change}
            </p>
          )}
        </div>
        <div className={`p-3 rounded-xl ${c.bg}`}>
          <Icon className={`w-5 h-5 ${c.icon}`} />
        </div>
      </div>
    </GlowCard>
  )
}
