import vine from '@vinejs/vine'
import { ADVERSARIES } from '#services/detection/types'
import { LEVELS, PUZZLE_THEMES } from '#services/puzzles'

export const profileLinkValidator = vine.create({
  platform: vine.enum(['lichess', 'chess_com'] as const),
  username: vine
    .string()
    .trim()
    .minLength(2)
    .maxLength(30)
    .regex(/^[\w-]+$/),
})

export const pgnValidator = vine.create({
  pgn: vine.string().trim().minLength(10).maxLength(20_000),
  color: vine.enum(['white', 'black'] as const),
})

export const gamesFilterValidator = vine.create({
  filter: vine.enum(['all', 'losses', ...ADVERSARIES] as const).optional(),
  opening: vine.string().maxLength(160).optional(),
  page: vine.number().positive().withoutDecimals().max(1000).optional(),
})

export const adversaryValidator = vine.create({ adversary: vine.enum(ADVERSARIES) })

/** A move (g5f7, e7e8q) or a square (f7) */
export const answerValidator = vine.create({
  answer: vine.string().regex(/^[a-h][1-8]([a-h][1-8][qrbn]?)?$/),
  step: vine.number().min(0).max(40).withoutDecimals().optional(),
})

export const puzzleFilterValidator = vine.create({
  theme: vine.enum(PUZZLE_THEMES).optional(),
  level: vine.enum(LEVELS).optional(),
})
