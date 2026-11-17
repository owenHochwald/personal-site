'use client'
import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { ArrowLeft, ArrowRight, ArrowUpRight, Expand, X } from 'lucide-react'
import { PROJECTS } from '@/app/data'
import { ProjectLens } from './project-lens'
import {
  MorphingDialog,
  MorphingDialogTrigger,
  MorphingDialogContainer,
  MorphingDialogContent,
  MorphingDialogClose,
} from './ui/morphing-dialog'

function Preview({
  src,
  name,
  enlarged = false,
}: {
  src: string
  name: string
  enlarged?: boolean
}) {
  const video = useRef<HTMLVideoElement>(null)
  const [failed, setFailed] = useState(false)
  const reduced = useReducedMotion()
  useEffect(() => {
    const element = video.current
    if (!element) return
    let visible = false
    const update = () => {
      if (visible && !document.hidden && (!reduced || enlarged))
        void element.play().catch(() => {})
      else element.pause()
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting && entry.intersectionRatio > 0.15
        update()
      },
      { threshold: [0.15, 0.5] },
    )
    observer.observe(element)
    document.addEventListener('visibilitychange', update)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', update)
      element.pause()
    }
  }, [reduced, enlarged])
  return failed ? (
    <div className="video-fallback">
      <span>{name}</span>
      <p>Preview unavailable. Explore the project details below.</p>
    </div>
  ) : (
    <video
      ref={video}
      src={`/${src.replace(/^\//, '')}`}
      muted
      loop
      playsInline
      controls={enlarged}
      preload="metadata"
      onError={() => setFailed(true)}
      aria-label={`${name} ${enlarged ? 'demo' : 'video preview'}`}
      className="project-video"
    />
  )
}

function cardPosition(
  card: HTMLElement,
  viewport: HTMLDivElement,
  pinned: boolean,
) {
  const first = card.parentElement?.firstElementChild as HTMLElement | null
  const desired = pinned
    ? card.offsetLeft - (first?.offsetLeft ?? 0)
    : card.offsetLeft - (viewport.clientWidth - card.offsetWidth) / 2
  return Math.max(
    0,
    Math.min(
      desired,
      (card.parentElement?.scrollWidth ?? 0) - viewport.clientWidth,
    ),
  )
}

export function ProjectShowcase() {
  const section = useRef<HTMLElement>(null)
  const viewport = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const [pinned, setPinned] = useState(false)
  const [travel, setTravel] = useState(0)
  const [active, setActive] = useState(0)
  const { scrollYProgress } = useScroll({
    target: section,
    offset: ['start start', 'end end'],
  })
  const x = useTransform(scrollYProgress, [0, 1], [0, -travel])
  useEffect(() => {
    const query = matchMedia('(min-width: 1000px) and (min-height: 760px)')
    const update = () => {
      setPinned(query.matches && !reduced)
      setTravel(
        Math.max(
          0,
          (track.current?.scrollWidth ?? 0) -
            (viewport.current?.clientWidth ?? 0),
        ),
      )
    }
    const observer = new ResizeObserver(update)
    if (track.current) observer.observe(track.current)
    if (viewport.current) observer.observe(viewport.current)
    query.addEventListener('change', update)
    const media = track.current
    media?.addEventListener('loadedmetadata', update, true)
    window.addEventListener('resize', update)
    update()
    return () => {
      observer.disconnect()
      query.removeEventListener('change', update)
      window.removeEventListener('resize', update)
      media?.removeEventListener('loadedmetadata', update, true)
    }
  }, [reduced])
  useEffect(
    () =>
      scrollYProgress.on('change', (value) => {
        if (!pinned || !track.current || !viewport.current) return
        const scroller = viewport.current
        const cards = Array.from(track.current.children) as HTMLElement[]
        setActive(
          cards.reduce(
            (closest, card, i) =>
              Math.abs(cardPosition(card, scroller, true) - value * travel) <
              Math.abs(
                cardPosition(cards[closest], scroller, true) - value * travel,
              )
                ? i
                : closest,
            0,
          ),
        )
      }),
    [pinned, scrollYProgress, travel],
  )
  function goTo(index: number) {
    const target = Math.max(0, Math.min(PROJECTS.length - 1, index))
    const card = track.current?.children[target] as HTMLElement | undefined
    if (!card || !section.current || !viewport.current) return
    if (pinned) {
      const top = section.current.getBoundingClientRect().top + window.scrollY
      window.scrollTo({
        top: top + cardPosition(card, viewport.current, true),
        behavior: reduced ? 'instant' : 'smooth',
      })
    } else
      viewport.current.scrollTo({
        left: cardPosition(card, viewport.current, false),
        behavior: reduced ? 'instant' : 'smooth',
      })
    setActive(target)
  }
  return (
    <section
      id="projects"
      ref={section}
      className={`project-section ${pinned ? 'is-pinned' : ''}`}
      style={pinned ? { height: `calc(100svh + ${travel}px)` } : undefined}
      aria-labelledby="projects-title"
    >
      <div className="project-sticky">
        <div className="showcase-heading">
          <div>
            <p className="section-kicker">Selected work</p>
            <h2 id="projects-title">Built to be used.</h2>
          </div>
          <div className="showcase-navigation">
            <span aria-live="polite">
              {String(active + 1).padStart(2, '0')}{' '}
              <span className="text-zinc-400">/ 06</span>
            </span>
            <button
              onClick={() => goTo(active - 1)}
              disabled={active === 0}
              aria-label="Previous project"
            >
              <ArrowLeft size={18} />
            </button>
            <button
              onClick={() => goTo(active + 1)}
              disabled={active === PROJECTS.length - 1}
              aria-label="Next project"
            >
              <ArrowRight size={18} />
            </button>
          </div>
        </div>
        <div className="project-stage">
          <ProjectLens enabled={pinned && !reduced} />
          <div
            ref={viewport}
            className="project-viewport"
            tabIndex={0}
            aria-label="Selected projects"
            onScroll={() => {
              if (!pinned && viewport.current && track.current) {
                const left = viewport.current.scrollLeft
                const cards = Array.from(
                  track.current.children,
                ) as HTMLElement[]
                setActive(
                  cards.reduce(
                    (closest, card, i) =>
                      Math.abs(
                        cardPosition(card, viewport.current!, false) - left,
                      ) <
                      Math.abs(
                        cardPosition(cards[closest], viewport.current!, false) -
                          left,
                      )
                        ? i
                        : closest,
                    0,
                  ),
                )
              }
            }}
          >
            <motion.div
              ref={track}
              className="project-track"
              style={{ x: pinned ? x : 0 }}
            >
              {PROJECTS.map((project, index) => (
                <article
                  className="project-card"
                  key={project.id}
                  onFocusCapture={() => {
                    if (pinned && active !== index) goTo(index)
                    else if (!pinned) goTo(index)
                  }}
                >
                  <MorphingDialog
                    transition={
                      reduced
                        ? { duration: 0 }
                        : { type: 'spring', bounce: 0, duration: 0.35 }
                    }
                  >
                    <MorphingDialogTrigger
                      className="project-media"
                      label={`Enlarge ${project.name} video`}
                    >
                      {project.video && (
                        <Preview src={project.video} name={project.name} />
                      )}
                      <span className="video-expand">
                        <Expand size={16} />
                        <span>View demo</span>
                      </span>
                    </MorphingDialogTrigger>
                    <MorphingDialogContainer>
                      <MorphingDialogContent
                        className="project-dialog"
                        label={`${project.name} video demo`}
                      >
                        {project.video && (
                          <Preview
                            src={project.video}
                            name={project.name}
                            enlarged
                          />
                        )}
                        <MorphingDialogClose className="dialog-close">
                          <X size={20} />
                        </MorphingDialogClose>
                      </MorphingDialogContent>
                    </MorphingDialogContainer>
                  </MorphingDialog>
                  <div className="project-details">
                    <div className="project-title">
                      <h3>
                        {project.link ? (
                          <a
                            href={project.link}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            {project.name}
                            <ArrowUpRight size={21} />
                          </a>
                        ) : (
                          project.name
                        )}
                      </h3>
                      <span>{String(index + 1).padStart(2, '0')}</span>
                    </div>
                    <p>{project.description}</p>
                    <ul className="technology-list" aria-label="Technologies">
                      {project.technologies?.map((tech) => (
                        <li key={tech}>{tech}</li>
                      ))}
                    </ul>
                  </div>
                </article>
              ))}
            </motion.div>
          </div>
        </div>
        <p className="showcase-caption">
          {pinned ? 'Scroll to explore' : 'Swipe or use the arrows to explore'}
          <span>Independent projects · 2023—2026</span>
        </p>
      </div>
    </section>
  )
}
