import { PuzzleAttemptSchema } from '#database/schema'

export default class PuzzleAttempt extends PuzzleAttemptSchema {
  declare context: 'free' | 'survival'
}
