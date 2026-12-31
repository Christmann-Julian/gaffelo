import { spawn, type ChildProcessWithoutNullStreams } from 'node:child_process'
import { createInterface, type Interface } from 'node:readline'
import { validateFen } from 'chess.js'
import type { Evaluation } from '#services/chess/position'

/**
 * Dialogue avec un processus Stockfish, une position à la fois.
 * Le budget est un nombre de positions calculées, sur un seul fil.
 * Les résultats sont les mêmes sur toutes les machines.
 */
export class Stockfish {
  version = 'unknown'
  #process: ChildProcessWithoutNullStreams
  #lines: Interface
  #onLine: (line: string) => void = () => {}
  #onExit: (error: Error) => void = () => {}

  constructor(path: string) {
    this.#process = spawn(path, [], { stdio: 'pipe' })
    this.#lines = createInterface({ input: this.#process.stdout })
    this.#lines.on('line', (line) => this.#onLine(line))
    this.#process.on('error', (error) => this.#onExit(error))
    this.#process.on('exit', () => this.#onExit(new Error('Stockfish stopped')))
    this.#process.stdin.on('error', () => {})
  }

  /** Envoie des commandes et lit les réponses, jusqu'à celle attendue. */
  #request<T>(commands: string[], read: (line: string) => T | undefined): Promise<T> {
    return new Promise((resolve, reject) => {
      this.#onExit = reject
      this.#onLine = (line) => {
        const result = read(line)
        if (result !== undefined) resolve(result)
      }
      this.#process.stdin.write(commands.join('\n') + '\n')
    })
  }

  /** Démarre le moteur et attend qu'il soit prêt. */
  async start() {
    await this.#request(['uci'], (line) => {
      if (line.startsWith('id name ')) this.version = line.slice(8)
      return line === 'uciok' ? true : undefined
    })

    await this.#request(
      ['setoption name Threads value 1', 'setoption name Hash value 32', 'isready'],
      (line) => (line === 'readyok' ? true : undefined)
    )
  }

  /**
   * Meilleures suites d'une position, la meilleure d'abord.
   * Les évaluations sont du point de vue des Blancs.
   */
  async evaluate(fen: string, nodes: number, lines = 1): Promise<Evaluation[]> {
    if (!validateFen(fen).ok) throw new Error('Invalid position')
    const sign = fen.split(' ')[1] === 'w' ? 1 : -1
    const found: Evaluation[] = []

    return this.#request(
      [
        'ucinewgame',
        `setoption name MultiPV value ${lines}`,
        `position fen ${fen}`,
        `go nodes ${nodes}`,
      ],
      (line) => {
        if (line.startsWith('bestmove')) return found.filter(Boolean)

        const score = line.match(/ score (cp|mate) (-?\d+)/)
        const pv = line.match(/ pv (.+)$/)

        if (!line.startsWith('info') || !score || !pv) return undefined

        const rank = Number(line.match(/ multipv (\d+)/)?.[1] ?? 1)
        const value = Number(score[2]) * sign

        found[rank - 1] = {
          cp: score[1] === 'cp' ? value : null,
          mate: score[1] === 'mate' ? value : null,
          pv: pv[1].split(' ').slice(0, 8),
        }

        return undefined
      }
    )
  }

  /** Arrête le processus de force et fait échouer l'évaluation en cours. */
  kill() {
    this.#process.kill('SIGKILL')
  }

  /** Arrête le moteur normalement. */
  stop() {
    this.#onExit = () => {}
    this.#lines.close()
    this.#process.kill()
  }
}
