'use client'
import Link from 'next/link'
import dynamic from 'next/dynamic'
import { GlitchText } from '@/components/ui/glitch-text'
import { TextLoop } from '@/components/ui/text-loop'
const WireframeOrb = dynamic(
  () =>
    import('@/components/ui/wireframe-orb').then((m) => ({
      default: m.WireframeOrb,
    })),
  { ssr: false },
)
import { useEffect, useId, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import {
  ArrowUpRight,
  Github,
  Linkedin,
  Mail,
  Plus,
  Search,
} from 'lucide-react'
import { EMAIL, SOCIAL_LINKS } from './data'

export function Header() {
  const [open, setOpen] = useState(false)
  const [isMac, setIsMac] = useState(true)
  const reduced = useReducedMotion()
  const root = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const id = useId()
  const [spark, setSpark] = useState<{
    x: number
    y: number
    id: number
  } | null>(null)
  useEffect(() => {
    setIsMac(/mac|iphone|ipad|ipod/i.test(navigator.platform))
  }, [])
  useEffect(() => {
    if (!open) return
    const outside = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false)
    }
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false)
        trigger.current?.focus()
      }
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('keydown', escape)
    }
  }, [open])
  const contacts = [
    { label: 'Email', href: `mailto:${EMAIL}`, icon: Mail },
    { label: 'GitHub', href: SOCIAL_LINKS[0].link, icon: Github },
    { label: 'LinkedIn', href: SOCIAL_LINKS[1].link, icon: Linkedin },
  ]
  return (
    <header className="original-header mb-8 flex items-center justify-between gap-4">
      <div>
        <Link href="/" className="font-medium text-black dark:text-white">
          {reduced ? 'Owen Hochwald' : <GlitchText>Owen Hochwald</GlitchText>}
        </Link>
        <p className="text-zinc-600 dark:text-zinc-500">
          Building{' '}
          {reduced ? (
            <span>distributed systems</span>
          ) : (
            <TextLoop
              interval={2.5}
              transition={{ duration: 0.3, ease: 'easeInOut' }}
              className="text-zinc-600 dark:text-zinc-500"
            >
              <span>distributed systems</span>
              <span>terminal tooling</span>
              <span>ML pipelines</span>
              <span>things that ship</span>
            </TextLoop>
          )}
        </p>
        <div className="header-actions mt-2">
          <button
            className="command-hint"
            aria-label="Open command palette"
            onClick={() =>
              document.dispatchEvent(
                new KeyboardEvent('keydown', {
                  key: 'k',
                  metaKey: isMac,
                  ctrlKey: !isMac,
                  bubbles: true,
                }),
              )
            }
          >
            <span className="command-keys">
              <kbd>{isMac ? '⌘' : 'Ctrl'}</kbd> K
            </span>
            <Search className="command-search" size={15} />
          </button>
          <div className="contact-anchor" ref={root}>
            <motion.div
              layout={!reduced}
              transition={{ type: 'spring', stiffness: 370, damping: 32 }}
              className={`contact-shell ${open ? 'is-open' : ''}`}
            >
              <button
                ref={trigger}
                className="contact-trigger"
                aria-expanded={open}
                aria-controls={id}
                onClick={() => setOpen((v) => !v)}
                onPointerMove={(event) => {
                  if (reduced || event.pointerType !== 'mouse') return
                  const rect = event.currentTarget.getBoundingClientRect()
                  setSpark({
                    x: event.clientX - rect.left,
                    y: event.clientY - rect.top,
                    id: Date.now(),
                  })
                }}
                onPointerLeave={() => setSpark(null)}
              >
                <span>Contact me</span>
                <Plus size={16} className={open ? 'rotate-45' : ''} />
                {!reduced && spark && (
                  <motion.span
                    key={Math.floor(spark.id / 100)}
                    className="contact-spark"
                    style={{ left: spark.x, top: spark.y }}
                    initial={{ opacity: 0.8, scale: 0.4 }}
                    animate={{ opacity: 0, scale: 2 }}
                    transition={{ duration: 0.55 }}
                    aria-hidden="true"
                  />
                )}
              </button>
              <AnimatePresence initial={false}>
                {open && (
                  <motion.div
                    id={id}
                    className="contact-links"
                    initial={{
                      opacity: reduced ? 1 : 0,
                    }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={
                      reduced
                        ? { duration: 0 }
                        : { type: 'spring', stiffness: 370, damping: 32 }
                    }
                  >
                    {contacts.map(({ label, href, icon: Icon }, index) => (
                      <motion.a
                        key={label}
                        href={href}
                        target={label === 'Email' ? undefined : '_blank'}
                        rel={
                          label === 'Email' ? undefined : 'noopener noreferrer'
                        }
                        initial={reduced ? false : { opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          delay: reduced ? 0 : 0.1 + index * 0.055,
                        }}
                      >
                        <Icon size={17} />
                        <span>{label}</span>
                        <ArrowUpRight size={15} />
                      </motion.a>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </div>
        </div>
      </div>
      <div className="header-orb">
        {reduced ? (
          <svg
            width="96"
            height="96"
            viewBox="0 0 96 96"
            fill="none"
            stroke="currentColor"
            strokeWidth=".7"
            aria-hidden="true"
          >
            <circle cx="48" cy="48" r="34" />
            <ellipse cx="48" cy="48" rx="17" ry="34" />
            <ellipse cx="48" cy="48" rx="34" ry="14" />
            <path d="M14 48h68M48 14v68" />
          </svg>
        ) : (
          <WireframeOrb />
        )}
      </div>
    </header>
  )
}
