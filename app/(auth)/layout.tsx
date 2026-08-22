import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'SilentOp — Sign In',
}

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="relative flex items-center justify-center overflow-hidden"
      style={{
        minHeight: '100vh',
        backgroundColor: '#070c14'
      }}
    >
      {/* Animated background orbs - Ocean Blue */}
      <div className="absolute overflow-hidden" style={{ inset: 0, pointerEvents: 'none' }}>
        <div
          className="absolute animate-pulse-glow"
          style={{
            top: '-10rem',
            left: '-10rem',
            width: '24rem',
            height: '24rem',
            borderRadius: '50%',
            opacity: 0.15,
            filter: 'blur(64px)',
            background: 'radial-gradient(circle, #0284c7, transparent)'
          }}
        />
        <div
          className="absolute animate-pulse-glow"
          style={{
            bottom: '-10rem',
            right: '-10rem',
            width: '24rem',
            height: '24rem',
            borderRadius: '50%',
            opacity: 0.15,
            filter: 'blur(64px)',
            background: 'radial-gradient(circle, #06b6d4, transparent)',
            animationDelay: '1s'
          }}
        />
      </div>
      {/* Grid pattern */}
      <div
        className="absolute"
        style={{
          inset: 0,
          opacity: 0.03,
          backgroundImage: `linear-gradient(rgba(56, 189, 248, 0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(56, 189, 248, 0.5) 1px, transparent 1px)`,
          backgroundSize: '60px 60px',
        }}
      />
      <div className="relative flex justify-center w-full" style={{ zIndex: 10, padding: '0 1rem' }}>
        {children}
      </div>
    </div>
  )
}
