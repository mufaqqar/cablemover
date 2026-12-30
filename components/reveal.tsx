'use client'

import { m } from 'motion/react'
import type { ReactNode } from 'react'
import { MotionFeatures } from '@/components/motion-features'
import { usePrefersReducedMotion } from '@/components/use-prefers-reduced-motion'

type RevealProps = {
  children: ReactNode
  className?: string
  delay?: number
  y?: number
  once?: boolean
}

/**
 * Fades below-the-fold content in as it scrolls into view using GPU-friendly
 * opacity/transform only. Reduced-motion users (and no-JS visitors) see the
 * content immediately with no hidden state.
 */
export function Reveal({
  children,
  className,
  delay = 0,
  y = 22,
  once = true,
}: RevealProps) {
  const reduceMotion = usePrefersReducedMotion()

  return (
    <MotionFeatures>
      <m.div
        data-reveal={reduceMotion ? undefined : ''}
        className={className}
        initial={reduceMotion ? false : { opacity: 0, y }}
        whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
        animate={reduceMotion ? { opacity: 1, y: 0 } : undefined}
        viewport={{ once, amount: 0.15, margin: '0px 0px -40px 0px' }}
        transition={{
          duration: reduceMotion ? 0 : 0.55,
          delay: reduceMotion ? 0 : delay,
          ease: [0.22, 1, 0.36, 1],
        }}
      >
        {children}
      </m.div>
    </MotionFeatures>
  )
}
