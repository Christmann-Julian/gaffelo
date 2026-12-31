import { chessCom } from './chess_com.js'
import { lichess } from './lichess.js'
import type { Platform, PlatformClient } from './types.js'

const clients: Record<Platform, PlatformClient> = { lichess, chess_com: chessCom }

/** Client de la plateforme demandée. */
export function platformClient(platform: Platform): PlatformClient {
  return clients[platform]
}
