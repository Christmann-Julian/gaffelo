import { UserTrophySchema } from '#database/schema'

export type Trophy = 'first_win' | 'good_eye' | 'fine_catch'

export default class UserTrophy extends UserTrophySchema {
  declare trophy: Trophy
}
