import User from '#models/user'
import { DateTime } from 'luxon'
import Game from '#models/game'
import Puzzle from '#models/puzzle'
import { readFile } from 'node:fs/promises'
import type { Role } from '#models/user'
import app from '@adonisjs/core/services/app'
import AnalysisRun from '#models/analysis_run'
import db from '@adonisjs/lucid/services/db'
import ChessProfile from '#models/chess_profile'
import UserAdversary from '#models/user_adversary'
import { BaseSeeder } from '@adonisjs/lucid/seeders'
import type { GameEvaluation } from '#services/engine/evaluate_game'
import { finalizeRun, grantGames, linkProfile, saveAnalysis } from '#services/analysis_service'
import {
  finishSession,
  revealSolution,
  startSession,
  localToday,
} from '#services/training/training_service'

interface DemoGame {
  color: 'white' | 'black'
  result: 'win' | 'loss' | 'draw'
  eco: string
  opening: string
  moves: string[]
  evaluation: GameEvaluation
}

interface DemoGames {
  engine: string
  free: DemoGame[]
  before: DemoGame[]
  after: DemoGame[]
}

const OPPONENTS = [
  'tour_de_nuit',
  'PionPresse',
  'Roque_Fort',
  'le_petit_roque',
  'gambit_du_soir',
  'FouFurieux',
  'CavalierSeul',
  'dame_de_pique',
]

/** Too long to exist on Lichess: a sync never brings the games of a real person */
const USERNAMES = { free: 'partie_de_demonstration_1', premium: 'partie_de_demonstration_2' }

/**
 * Accounts to try the site. Running it again starts these three accounts afresh.
 */
export default class DemoSeeder extends BaseSeeder {
  static environment = ['development', 'test']

  async run() {
    const games = await this.read<DemoGames>('games')
    await this.addPuzzles()

    await this.addUser('admin', 'Admin', 'admin')
    const free = await this.addUser('freeuser', 'Camille')
    await this.addGames(free, USERNAMES.free, games.free, games.engine, 1)

    const premium = await this.addUser('subuser', 'Sacha')
    await premium.related('subscription').create({ status: 'active' })
    await this.addGames(premium, USERNAMES.premium, games.before, games.engine, 24)
    await this.addSessions(premium)
    await this.addGames(premium, USERNAMES.premium, games.after, games.engine, 1)
  }

  private async read<T>(name: string): Promise<T> {
    return JSON.parse(await readFile(app.makePath(`database/fixtures/${name}.json`), 'utf8'))
  }

  /** A few puzzles, until the complete import with "puzzles:import" */
  private async addPuzzles() {
    if (await Puzzle.first()) return
    const puzzles = await this.read<Record<string, unknown>[]>('puzzles')
    await db
      .table('puzzles')
      .multiInsert(puzzles.map((puzzle) => ({ ...puzzle, moves: JSON.stringify(puzzle.moves) })))
  }

  private async addUser(name: string, firstName: string, role: Role = 'user') {
    const email = `${name}@gaffelo.com`
    await User.query().where('email', email).delete()
    const user = await User.create({
      email,
      password: name,
      firstName,
      role,
      termsAcceptedAt: DateTime.now(),
      emailVerifiedAt: DateTime.now(),
    })
    return user.refresh()
  }

  private async addGames(
    user: User,
    username: string,
    games: DemoGame[],
    engine: string,
    daysAgo: number
  ) {
    const profile = await ChessProfile.updateOrCreate(
      { platform: 'lichess', username },
      { rating: 1120, lastSyncedAt: DateTime.now() }
    )
    await linkProfile(user, profile)

    const ids: string[] = []
    for (const [index, item] of games.entries()) {
      const externalId = `demo-${daysAgo}-${index}`
      await Game.query().where({ chess_profile_id: profile.id, external_id: externalId }).delete()
      const game = await Game.create({
        chessProfileId: profile.id,
        externalId,
        color: item.color,
        result: item.result,
        opponentName: OPPONENTS[index % OPPONENTS.length],
        timeClass: 'rapid',
        eco: item.eco,
        openingName: item.opening,
        moves: item.moves,
        playedAt: DateTime.now().minus({ days: daysAgo, hours: index * 13 }),
      })
      await game.refresh()
      await saveAnalysis(game, item.evaluation, engine)
      ids.push(game.id)
    }

    await grantGames(user, ids)
    const run = await AnalysisRun.create({
      userId: user.id,
      chessProfileId: profile.id,
      status: 'analyzing',
      gameIds: ids,
    })
    await finalizeRun(run.id)
  }

  private async addSessions(user: User) {
    await UserAdversary.query()
      .where('user_id', user.id)
      .where('status', 'current')
      .update({ started_at: DateTime.now().minus({ days: 20 }).toJSDate() })
    for (const [daysAgo, hinted] of [
      [6, 3],
      [2, 1],
    ]) {
      const session = await startSession(user)
      for (const exercise of await session.related('exercises').query()) {
        await revealSolution(exercise)
        await exercise.merge({ solutionSeen: false, firstTry: exercise.position > hinted }).save()
      }
      await finishSession(session)
      const date = localToday(user).minus({ days: daysAgo })
      await session.merge({ localDate: date, finishedAt: date }).save()
    }
  }
}
