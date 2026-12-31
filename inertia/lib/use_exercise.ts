import { useState } from 'react'
import { type Arrow, type Idea, ideaArrows, type Mark, play, toMove } from '~/lib/chess'

export interface Outcome {
  correct: boolean
  answer: string
  idea: Idea | null
  isSolution?: boolean
  sameAsGame?: boolean
}

export function useExercise(initial: { fen: string; lastMove: string | null }) {
  const [position, setPosition] = useState(initial)
  const [pending, setPending] = useState<string | null>(null)
  const [outcome, setOutcome] = useState<Outcome | null>(null)
  const [hint, setHint] = useState<string | null>(null)

  function reset(next = position) {
    setPosition(next)
    setPending(null)
    setOutcome(null)
    setHint(null)
  }

  return {
    ...view(position, outcome, hint),
    position,
    pending,
    outcome,
    hint,
    setPending,
    setOutcome,
    setHint,
    reset,
    advance(move: string, reply: string) {
      reset({ fen: play(position.fen, move, reply), lastMove: reply })
    },
  }
}

function view(
  position: { fen: string; lastMove: string | null },
  outcome: Outcome | null,
  hint: string | null
): { fen: string; lastMove: string | null; marks: Mark[]; arrows: Arrow[] } {
  if (!outcome) {
    return { ...position, marks: hint ? [{ square: hint, tone: 'hint' }] : [], arrows: [] }
  }

  const { answer, correct, idea } = outcome
  const tone = correct ? 'good' : 'bad'

  if (answer.length === 2) {
    const arrows = idea
      ? [{ from: toMove(idea.uci).from, to: toMove(idea.uci).to, tone: 'bad' as const }]
      : []
    return { ...position, marks: [{ square: answer, tone }], arrows }
  }

  const fen = play(position.fen, answer)
  const marks: Mark[] = [{ square: toMove(answer).to, tone }]

  if (correct || !idea) {
    const arrows = idea?.kind === 'fork' ? ideaArrows(idea, 'good') : []
    return { fen, lastMove: answer, marks, arrows }
  }

  return {
    fen: play(fen, idea.uci),
    lastMove: idea.uci,
    marks: marks.filter((mark) => mark.square !== toMove(idea.uci).to),
    arrows: idea.kind === 'fork' ? ideaArrows(idea, 'bad') : [],
  }
}
