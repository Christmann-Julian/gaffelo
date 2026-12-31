import { usePage } from '@inertiajs/react'
import en from '../../resources/lang/en/ui.json'
import fr from '../../resources/lang/fr/ui.json'

type Paths<T> = {
  [K in keyof T & string]: T[K] extends string ? K : `${K}.${Paths<T[K]>}`
}[keyof T & string]

type WithoutPlural<T> = T extends `${infer Base}_one` | `${infer Base}_other` ? Base : T

export type TextKey = WithoutPlural<Paths<typeof fr>>
export type Translate = (key: TextKey, params?: Record<string, string | number>) => string

function find(texts: unknown, key: string) {
  let value = texts
  for (const part of key.split('.')) value = (value as Record<string, unknown> | undefined)?.[part]
  return value as string | undefined
}

function frenchSpaces(text: string) {
  return text.replace(/ ([?!:;»€])/g, '\u00a0$1').replace(/« /g, '«\u00a0')
}

/**
 * "{name}" is replaced by the parameter. With a "count", the "_one" or
 * "_other" version of the text is used when there is one.
 */
export function useT() {
  const { locale } = usePage().props
  const texts = locale === 'en' ? en : fr
  const t: Translate = (key, params = {}) => {
    const isOne = locale === 'en' ? params.count === 1 : Number(params.count) < 2
    const text = find(texts, key) ?? find(texts, `${key}_${isOne ? 'one' : 'other'}`) ?? key
    const filled = text.replace(/\{(\w+)\}/g, (_, name) => String(params[name] ?? ''))
    return locale === 'en' ? filled : frenchSpaces(filled)
  }
  const day = (iso: string, options: Intl.DateTimeFormatOptions = {}) =>
    new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', ...options }).format(
      new Date(iso)
    )

  return { t, locale, day }
}
