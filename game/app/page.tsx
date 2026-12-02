"use client"

import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { motion, useReducedMotion } from "framer-motion"
import { AlertCircle, ArrowRight, Hand, Loader2, RotateCw } from "lucide-react"
import { SamyuktaServerError } from "@switcher"
import { MODE_INFO, SAMYUKTA_URL, type ModeInfo } from "@/lib/modes"
import { useMode } from "@/components/mode-provider"
import { Intro, useIntro } from "@/components/entrance/gate"

const cn = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ")

// Put a photo of a dancer at these paths and it fill// The two dancers, cut out so they stand on the dark card.
const PHOTO: Record<string, string> = {
  asamyukta: "/entrance/dancer-asamyukta.png",
  samyukta: "/entrance/dancer-samyukta.png",
}
const CARD_TITLE: Record<string, string> = { asamyukta: "One Hand Mudras", samyukta: "Two Hand Mudras" }

export default function ModeScreen() {
  const router = useRouter()
  const { manager, state, waking } = useMode()
  const chose = useRef(false)
  const intro = useIntro()
  const still = !!useReducedMotion()
  const hall = useRef<HTMLDivElement>(null)

  // The mode is chosen here and only here. Arriving back at this screen releases the old model.
  useEffect(() => {
    chose.current = false
    void manager.dispose()
  }, [manager])

  useEffect(() => {
    if (chose.current && state.status === "ready") router.push("/play")
  }, [state.status, router])

  // While the film plays, nothing behind it can be reached with the keyboard.
  useEffect(() => {
    const el = hall.current
    if (!el) return
    if (intro.phase === "done") el.removeAttribute("inert")
    else el.setAttribute("inert", "")
  }, [intro.phase])

  const choose = (id: string) => {
    chose.current = true
    void manager.select(id)
  }

  const modes = Object.values(MODE_INFO)
  const loadingId = state.status === "loading" ? state.mode : null
  const errorId = state.status === "error" ? state.mode : null
  const revealed = intro.revealed

  return (
    <>
      <Backdrop />
      <Intro phase={intro.phase} onFinish={intro.finish} />
      <main ref={hall} className="relative mx-auto flex min-h-dvh max-w-6xl flex-col px-4 py-3 md:h-dvh md:px-10 md:py-4">
        <motion.header className="flex shrink-0 items-center gap-3" initial={false} animate={{ opacity: revealed ? 1 : 0 }} transition={{ duration: 0.8 }}>
          <span className="grid h-9 w-9 place-items-center rounded-full bg-accent font-serif text-lg text-accent-foreground" aria-hidden>
            ॐ
          </span>
          <span className="font-serif text-xl">
            Nritya<span className="text-accent">Netra</span>
          </span>
        </motion.header>

        <motion.section
          className="shrink-0 pt-1 text-center md:pt-0"
          initial={false}
          animate={revealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
          transition={{ duration: 0.9, delay: still ? 0 : 0.5 }}
        >
          <h1 className="font-serif text-[clamp(1.9rem,min(7vw,7vh),3.6rem)] leading-tight">Explore Mudras</h1>
          <p className="mt-1 text-base text-muted-foreground short:hidden md:text-lg">Choose a category to begin</p>
        </motion.section>

        <div role="group" aria-label="Mudra type" className="mt-4 grid min-h-0 flex-1 grid-cols-1 gap-5 md:grid-cols-2 md:gap-8">
          {modes.map((m, i) => (
            <motion.div
              key={m.id}
              className="min-h-0"
              initial={false}
              animate={revealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 50 }}
              transition={{ duration: 0.9, delay: still ? 0 : 0.7 + i * 0.2, ease: [0.22, 1, 0.36, 1] }}
            >
              <ModeCard
                mode={m}
                loading={loadingId === m.id}
                error={errorId === m.id ? state.error : null}
                elapsedMs={loadingId === m.id && m.runsOn === "server" ? (waking?.elapsedMs ?? 0) : 0}
                onChoose={() => choose(m.id)}
              />
            </motion.div>
          ))}
        </div>
      </main>
    </>
  )
}

/** A deep, quiet backdrop with a soft warm light high in the middle. */
function Backdrop() {
  return <div aria-hidden className="pointer-events-none fixed inset-0 -z-0" style={{ background: "radial-gradient(ellipse 80% 55% at 50% 0%, rgba(230,106,0,0.16), transparent 70%), #0e0a07" }} />
}

function ModeCard({
  mode,
  loading,
  error,
  elapsedMs,
  onChoose,
}: {
  mode: ModeInfo
  loading: boolean
  error: Error | null
  elapsedMs: number
  onChoose: () => void
}) {
  const serverDown = error instanceof SamyuktaServerError
  const busy = loading || !!error
  return (
    <motion.div
      whileHover={busy ? undefined : { y: -6 }}
      transition={{ type: "spring", stiffness: 220, damping: 18 }}
      onClick={busy ? undefined : onChoose}
      className={cn(
        "group relative mx-auto h-full w-full max-w-[36rem] overflow-hidden rounded-[2rem] border bg-gradient-to-b from-[#241811] to-[#120c08] max-md:aspect-[1/1.02]",
        busy ? "cursor-default" : "cursor-pointer",
        loading ? "border-accent/70" : error ? "border-rose-400/50" : "border-white/10 hover:border-white/25"
      )}
      style={{ boxShadow: loading ? "0 0 70px -10px rgba(230,106,0,0.45)" : "0 30px 60px -30px rgba(0,0,0,0.8)" }}
    >
      {/* a soft light behind the dancer */}
      <div aria-hidden className="absolute inset-x-0 top-0 h-3/4 opacity-80 transition-opacity duration-500 group-hover:opacity-100" style={{ background: "radial-gradient(ellipse 60% 55% at 50% 38%, rgba(230,106,0,0.30), transparent 72%)" }} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={PHOTO[mode.id]} alt={`A dancer making a ${mode.handsNeeded === 1 ? "one-hand" : "two-hand"} mudra`} className="absolute inset-x-0 top-[2%] h-[80%] w-full object-contain object-top transition duration-700 group-hover:scale-[1.03]" draggable={false} />
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-[52%] bg-gradient-to-t from-[#120c08] via-[#120c08]/90 to-transparent" />

      <div className="absolute inset-x-0 bottom-[5%] flex flex-col items-center px-[6%] text-center">
        <h2 className="font-serif text-[clamp(1.5rem,min(4.6vw,4.8vh),2.5rem)] leading-tight">{CARD_TITLE[mode.id]}</h2>
        <p className="mt-0.5 text-[0.65rem] uppercase tracking-[0.25em] text-accent md:text-xs">
          {mode.title} · {mode.mudraCount} mudras
        </p>
        <span className="mt-1.5 flex items-center gap-1 text-muted-foreground short:hidden" aria-hidden>
          {Array.from({ length: mode.handsNeeded }, (_, i) => (
            <Hand key={i} className={cn("h-[clamp(1.3rem,3.6vh,2rem)] w-[clamp(1.3rem,3.6vh,2rem)]", i === 1 && "-scale-x-100")} strokeWidth={1.2} />
          ))}
        </span>

        <div className="mt-2 flex w-full items-start justify-center">
          {loading ? (
            <div role="status" aria-live="polite" className="flex items-start gap-2 rounded-2xl border border-white/15 bg-black/50 px-3 py-1.5 text-xs">
              <Loader2 className="mt-0.5 h-4 w-4 shrink-0 animate-spin text-accent" aria-hidden />
              <span className="text-left text-muted-foreground">
                <span className="max-md:hidden">{mode.loadingNote}</span>
                <span className="md:hidden">Loading…</span>
                {elapsedMs > 0 && <span className="block">Waiting for the server: {Math.round(elapsedMs / 1000)}s</span>}
              </span>
            </div>
          ) : error ? (
            <div role="alert" className="flex flex-col items-center gap-1.5">
              <p className="flex items-start gap-2 rounded-2xl border border-rose-400/50 bg-rose-950/70 px-3 py-1.5 text-left text-xs text-rose-100">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                <span title={serverDown ? `Server: ${SAMYUKTA_URL}` : undefined}>
                  {serverDown ? "The model server for this mode isn't available right now." : "This mode couldn't be loaded. Check your connection and try again."}
                </span>
              </p>
              <button type="button" onClick={onChoose} className="inline-flex items-center gap-2 rounded-full border border-white/30 px-4 py-1 text-sm transition hover:bg-white/10">
                <RotateCw className="h-4 w-4" aria-hidden /> Try again
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                onChoose()
              }}
              aria-label={`Choose ${mode.title}, ${CARD_TITLE[mode.id]}`}
              className="inline-flex items-center justify-center rounded-full border border-white/35 px-9 py-1.5 transition hover:border-accent hover:bg-accent hover:text-accent-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent group-hover:border-accent"
            >
              <ArrowRight className="h-5 w-5 transition group-hover:translate-x-1" aria-hidden />
            </button>
          )}
        </div>
      </div>
    </motion.div>
  )
}
