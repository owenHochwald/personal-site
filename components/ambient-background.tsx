'use client'
import { useReducedMotion } from 'motion/react'
import { Particles } from './ui/particles'
export function AmbientBackground() {
  const reduced = useReducedMotion()
  return (
    <div className="ambient-background fixed inset-0 -z-10" aria-hidden="true">
      {reduced ? (
        <div className="static-stars absolute inset-0" />
      ) : (
        <Particles className="absolute h-full w-full" />
      )}
    </div>
  )
}
