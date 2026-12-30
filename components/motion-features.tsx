'use client'

import { LazyMotion, domAnimation } from 'motion/react'
import type { ReactNode } from 'react'

/**
 * Loads Motion's compact DOM animation feature set for `m` components.
 * Excludes layout projection, drag, and gesture features so the animation
 * runtime stays small and only ships on pages that actually animate.
 */
export function MotionFeatures({ children }: { children: ReactNode }) {
  return (
    <LazyMotion features={domAnimation} strict>
      {children}
    </LazyMotion>
  )
}
