import type { Translate } from '~/lib/i18n'
import { Chess, type PieceSymbol, type Square } from 'chess.js'

export type Idea = {
  kind: 'mate' | 'fork' | 'capture' | 'check' | 'quiet'
  uci: string
  san: string
  piece: PieceSymbol
  captured: PieceSymbol | null
  targets: { square: string; piece: PieceSymbol }[]
}

export interface Arrow {
  from: string
  to: string
  tone?: 'bad' | 'good'
}

export interface Mark {
  square: string
  tone: 'good' | 'bad' | 'hint'
}

const FRENCH_LETTERS: Record<string, string> = { K: 'R', Q: 'D', R: 'T', B: 'F', N: 'C' }

export function localSan(san: string, locale: string) {
  const text = san.replaceAll('O', '0')
  return locale === 'en' ? text : text.replace(/[KQRBN]/g, (letter) => FRENCH_LETTERS[letter])
}

export function toMove(uci: string) {
  return {
    from: uci.slice(0, 2) as Square,
    to: uci.slice(2, 4) as Square,
    promotion: uci[4],
  }
}

export function play(fen: string, ...moves: string[]) {
  const chess = new Chess(fen)
  for (const uci of moves) chess.move(toMove(uci))
  return chess.fen()
}

export function sanOf(fen: string, uci: string, locale: string) {
  return localSan(new Chess(fen).move(toMove(uci)).san, locale)
}

export function sideToMove(fen: string) {
  return fen.split(' ')[1] === 'w' ? 'white' : 'black'
}

export function ideaArrows(idea: Idea, tone: Arrow['tone']): Arrow[] {
  const { from, to } = toMove(idea.uci)
  if (idea.kind !== 'fork') return [{ from, to, tone }]

  return idea.targets.map((target) => ({ from: to, to: target.square, tone }))
}

export function explain(idea: Idea, t: Translate, locale: string) {
  const name = (target: { square: string; piece: PieceSymbol }) =>
    t(`piece.${target.piece}`, { square: target.square })
  const san = localSan(idea.san, locale)

  if (idea.kind === 'fork') {
    return t('idea.fork', { san, first: name(idea.targets[0]), second: name(idea.targets[1]) })
  }

  if (idea.kind === 'capture') {
    return t('idea.capture', {
      san,
      piece: name({ piece: idea.captured!, square: toMove(idea.uci).to }),
    })
  }

  return t(`idea.${idea.kind}`, { san })
}
