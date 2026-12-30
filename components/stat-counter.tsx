'use client'

import { animate, useInView } from 'motion/react'
import { useEffect, useRef } from 'react'
import { usePrefersReducedMotion } from '@/components/use-prefers-reduced-motion'

export function StatCounter({
  value,
  prefix = '',
  suffix = '',
  duration = 1.6,
}: {
  value: number
  prefix?: string
  suffix?: string
  duration?: number
}) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.6 })
  const reduceMotion = usePrefersReducedMotion()

  useEffect(() => {
    const node = ref.current
    if (!node || !inView) return

    function render(latest: number) {
      if (node) {
        node.textContent = `${prefix}${Math.round(latest).toLocaleString('en-US')}${suffix}`
      }
    }

    if (reduceMotion) {
      render(value)
      return
    }

    render(0)
    const controls = animate(0, value, {
      duration,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: render,
    })

    return () => controls.stop()
  }, [duration, inView, prefix, reduceMotion, suffix, value])

  return (
    <span ref={ref}>
      {prefix}
      {value.toLocaleString('en-US')}
      {suffix}
    </span>
  )
}
