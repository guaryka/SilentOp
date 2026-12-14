/**
 * Soft click ripple from the pointer, for any element with the `press` class.
 * Plain DOM (no React state), so clicking around never re-renders anything.
 * Use as `onPointerDown={ripple}`.
 */
export function ripple(e: React.PointerEvent<HTMLElement>) {
  if (e.button !== 0 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const el = e.currentTarget
  const r = el.getBoundingClientRect()
  const host = document.createElement('span')
  host.className = 'cal-ripple'
  const dot = document.createElement('span')
  const size = Math.hypot(r.width, r.height) * 2
  dot.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - r.left - size / 2}px;top:${e.clientY - r.top - size / 2}px`
  host.appendChild(dot)
  el.appendChild(host)
  dot.addEventListener('animationend', () => host.remove(), { once: true })
}
