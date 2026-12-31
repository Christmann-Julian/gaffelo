import vine from '@vinejs/vine'
import type { FieldContext } from '@vinejs/vine/types'

const COMMON_PASSWORDS = new Set([
  '12345678',
  '123456789',
  '1234567890',
  '11111111',
  '00000000',
  'password',
  'password1',
  'motdepasse',
  'azertyuiop',
  'azerty123',
  'qwertyuiop',
  'qwerty123',
  'iloveyou',
  'jetaime1',
  'football',
  'princess',
  'sunshine',
  'gaffelo1',
  'trompelo',
])

const notCommon = vine.createRule((value: unknown, _: undefined, field: FieldContext) => {
  if (typeof value === 'string' && COMMON_PASSWORDS.has(value.toLowerCase())) {
    field.report('The password is too common', 'notCommon', field)
  }
})

const email = () => vine.string().trim().toLowerCase().email().maxLength(254)
const newPassword = () => vine.string().minLength(8).maxLength(128).use(notCommon())
const timezone = () =>
  vine
    .string()
    .maxLength(64)
    .transform((value) => {
      try {
        new Intl.DateTimeFormat('fr', { timeZone: value })
        return value
      } catch {
        return 'Europe/Paris'
      }
    })
    .optional()

export const signupValidator = vine.create({
  email: email(),
  password: newPassword(),
  terms: vine.accepted(),
  marketing: vine.boolean().optional(),
  timezone: timezone(),
})

export const loginValidator = vine.create({
  email: email(),
  password: vine.string(),
})

export const emailValidator = vine.create({ email: email() })

export const resetPasswordValidator = vine.create({
  password: newPassword(),
  passwordConfirmation: vine.string().sameAs('password'),
})

export const profileValidator = vine.create({
  firstName: vine.string().trim().maxLength(60).nullable(),
  email: email(),
})

export const changePasswordValidator = vine.create({
  currentPassword: vine.string(),
  password: newPassword(),
  passwordConfirmation: vine.string().sameAs('password'),
})

export const preferencesValidator = vine.create({
  weeklyDigest: vine.boolean(),
  marketing: vine.boolean(),
})

export const deleteAccountValidator = vine.create({ password: vine.string() })

export const localeValidator = vine.create({ locale: vine.enum(['fr', 'en'] as const) })
