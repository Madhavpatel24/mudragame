"use client"

import { useEffect, useRef, useState } from "react"
import { AnimatePresence, motion } from "framer-motion"

// The opening film: the temple doors open when the site loads, then it fades into the choice screen.
// It plays once per visit; coming back from the games goes straight to the choice.

const KEY = "nn-intro-seen"
const SRC = "/entrance/gate.mp4"

export type IntroPhase = "unknown" | "playing" | "done"

export function useIntro() {
  const [phase, setPhase] = useState<IntroPhase>("unknown")
  // true from the moment the film ends (or is skipped), so the choice screen can start to appear as it fades.
  const [revealed, setRevealed] = useState(false)
  useEffect(() => {
    let seen = false
    try {
      seen = sessionStorage.getItem(KEY) === "1"
    } catch {}
    setPhase(seen ? "done" : "playing")
    setRevealed(seen)
  }, [])
  const finish = () => {
    try {
      sessionStorage.setItem(KEY, "1")
    } catch {}
    setRevealed(true)
    setPhase("done")
  }
  return { phase, revealed, finish }
}

export function Intro({ phase, onFinish }: { phase: IntroPhase; onFinish: () => void }) {
  const video = useRef<HTMLVideoElement>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (phase !== "playing") return
    // If the film cannot play (slow connection, blocked autoplay), do not leave anyone waiting.
    const t = setTimeout(() => {
      if (!ready) onFinish()
    }, 8000)
    return () => clearTimeout(t)
  }, [phase, ready, onFinish])

  return (
    <AnimatePresence>
      {phase !== "done" && (
        <motion.div key="intro" className="fixed inset-0 z-50 overflow-hidden bg-[#0a0705]" exit={{ opacity: 0 }} transition={{ duration: 1.1, ease: "easeInOut" }}>
          {phase === "playing" && (
            <video
              ref={video}
              src={SRC}
              className="h-full w-full origin-top-left scale-[1.15] object-cover"
              autoPlay
              muted
              playsInline
              preload="auto"
              onPlaying={() => setReady(true)}
              onEnded={onFinish}
              onError={onFinish}
              aria-hidden
            />
          )}
          {phase === "playing" && (
            <button
              type="button"
              onClick={onFinish}
              className="absolute bottom-5 right-5 rounded-full border border-white/25 bg-black/40 px-4 py-1.5 text-xs uppercase tracking-widest text-white/80 backdrop-blur transition hover:bg-white/15"
            >
              Skip
            </button>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  )
}
