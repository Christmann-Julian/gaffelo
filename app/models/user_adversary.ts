import { UserAdversarySchema } from '#database/schema'
import type { Adversary } from '#services/detection/types'
import type { AdversaryStatus } from '#services/gauge/gauge'

export default class UserAdversary extends UserAdversarySchema {
  declare adversary: Adversary
  declare status: AdversaryStatus
}
