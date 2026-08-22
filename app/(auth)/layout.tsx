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
        backgroundColor: '#f4f8fb'
      }}
    >
      {/* Animated background orbs - Soft Ocean Blue Glow */}
      <div className="absolute overflow-hidden" style={{ inset: 0, pointerEvents: 'none' }}>
        <div
          className="absolute animate-pulse-glow"
          style={{
            top: '-10rem',
            left: '-10rem',
            width: '28rem',
            height: '28rem',
            borderRadius: '50%',
            opacity: 0.12,
            filter: 'blur(72px)',
            background: 'radial-gradient(circle, #0284c7, transparent)'
          }}
        />
        <div
          className="absolute animate-pulse-glow"
          style={{
            bottom: '-10rem',
            right: '-10rem',
            width: '28rem',
            height: '28rem',
            borderRadius: '50%',
            opacity: 0.12,
            filter: 'blur(72px)',
            background: 'radial-gradient(circle, #38bdf8, transparent)',
            animationDelay: '1s'
          }}
        />
      </div>
      {/* Subtle Grid pattern */}
      <div
        className="absolute"
        style={{
          inset: 0,
          opacity: 0.05,
          backgroundImage: `linear-gradient(rgba(2, 132, 199, 0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(2, 132, 199, 0.3) 1px, transparent 1px)`,
          backgroundSize: '40px 40px',
        }}
      />
      <div className="relative flex justify-center w-full" style={{ zIndex: 10, padding: '0 1rem' }}>
        {children}
      </div>
    </div>
  )
}
