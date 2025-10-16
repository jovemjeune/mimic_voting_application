/**
 * PageBanner Component
 * Hermetic and mystical banners for each page
 */

export default function PageBanner({ 
  variant = 'default',
  title,
  subtitle,
  children 
}) {
  const variants = {
    home: {
      gradient: 'from-purple-900 via-indigo-900 to-blue-900',
      accent: 'text-purple-300',
      glow: 'shadow-purple-500/50',
      pattern: 'bg-[url("/patterns/constellation.svg")]'
    },
    proposal: {
      gradient: 'from-blue-900 via-cyan-900 to-teal-900',
      accent: 'text-cyan-300',
      glow: 'shadow-cyan-500/50',
      pattern: 'bg-[url("/patterns/waves.svg")]'
    },
    governance: {
      gradient: 'from-violet-900 via-purple-900 to-fuchsia-900',
      accent: 'text-violet-300',
      glow: 'shadow-violet-500/50',
      pattern: 'bg-[url("/patterns/geometric.svg")]'
    },
    admin: {
      gradient: 'from-red-900 via-rose-900 to-pink-900',
      accent: 'text-rose-300',
      glow: 'shadow-rose-500/50',
      pattern: 'bg-[url("/patterns/grid.svg")]'
    }
  }

  const config = variants[variant] || variants.home

  return (
    <div className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${config.gradient} mb-8 shadow-2xl ${config.glow}`}>
      {/* Animated background overlay */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent animate-shimmer"></div>
      </div>
      
      {/* Mystical particles */}
      <div className="absolute inset-0">
        <div className="absolute top-10 left-10 w-2 h-2 bg-white rounded-full animate-pulse opacity-60"></div>
        <div className="absolute top-20 right-20 w-1 h-1 bg-white rounded-full animate-pulse opacity-40 animation-delay-300"></div>
        <div className="absolute bottom-10 left-1/4 w-1.5 h-1.5 bg-white rounded-full animate-pulse opacity-50 animation-delay-600"></div>
        <div className="absolute top-1/2 right-1/3 w-1 h-1 bg-white rounded-full animate-pulse opacity-30 animation-delay-900"></div>
      </div>

      {/* Gradient orbs */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-cyan-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
      
      {/* Content */}
      <div className="relative px-8 py-12">
        <div className="max-w-6xl mx-auto">
          {/* Decorative top border */}
          <div className="flex items-center gap-4 mb-6">
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-white/30 to-transparent"></div>
            <div className="flex gap-2">
              <div className="w-2 h-2 rounded-full bg-white/40"></div>
              <div className="w-2 h-2 rounded-full bg-white/60"></div>
              <div className="w-2 h-2 rounded-full bg-white/40"></div>
            </div>
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-white/30 to-transparent"></div>
          </div>

          {/* Title */}
          <h1 className="text-5xl md:text-6xl font-bold text-white mb-4 tracking-tight">
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-white via-white/90 to-white/70">
              {title}
            </span>
          </h1>

          {/* Subtitle */}
          {subtitle && (
            <p className={`text-xl ${config.accent} font-light mb-6 max-w-2xl`}>
              {subtitle}
            </p>
          )}

          {/* Additional content */}
          {children}

          {/* Decorative bottom border */}
          <div className="flex items-center gap-4 mt-6">
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-white/20 to-transparent"></div>
            <div className="text-white/40 text-xs font-mono tracking-widest">✧ • ✧</div>
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-white/20 to-transparent"></div>
          </div>
        </div>
      </div>
    </div>
  )
}







