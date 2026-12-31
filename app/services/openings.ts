import { readFileSync } from 'node:fs'

/** Familles d'ouvertures en anglais, nommées comme sur Lichess. */
const FAMILIES = Object.keys(
  JSON.parse(readFileSync(new URL('../../content/openings.json', import.meta.url), 'utf8'))
)

/** Familles que Chess.com nomme autrement. */
const ALIASES: Record<string, string> = {
  'Alekhines Defense': 'Alekhine Defense',
  'Birds Opening': 'Bird Opening',
  'Budapest Gambit': 'Budapest Defense',
  'Giuoco Piano': 'Italian Game',
  'Indian Game': 'Indian Defense',
  'Kings Fianchetto Opening': 'Hungarian Opening',
  'Kings Pawn Opening': "King's Pawn Game",
  'Nimzowitsch Larsen Attack': 'Nimzo-Larsen Attack',
  'Owens Defense': 'Owen Defense',
  'Queens Pawn Opening': "Queen's Pawn Game",
  'Ruy Lopez Opening': 'Ruy Lopez',
  'Van t Kruijs Opening': "Van't Kruijs Opening",
}

/**
 * Simplifie un nom comme dans les adresses de Chess.com donc sans accent, apostrophe, point ni trait
 * d'union.
 */
const plain = (name: string) =>
  name
    .normalize('NFD')
    .replace(/[\u0300-\u036F'.]/g, '')
    .replaceAll('-', ' ')
    .toLowerCase()

/**
 * Noms reconnus, du plus long au plus court donc « Queen's Gambit Declined » passe avant « Queen's
 * Gambit ».
 */
const KNOWN = [...FAMILIES.map((name) => [name, name]), ...Object.entries(ALIASES)]
  .map(([from, family]) => ({ start: plain(from), family }))
  .sort((a, b) => b.start.length - a.start.length)

/**
 * Trouve le nom d'une ouverture dans une adresse de Chess.com.
 * « .../openings/Caro-Kann-Defense-Modern-Variation-4...Bc5 » donne « Caro-Kann Defense: Modern
 * Variation ».
 * Le nom est écrit comme sur Lichess avec la famille, puis la variante.
 */
export function openingFromUrl(url?: string) {
  const slug = url?.split('/openings/')[1]
  if (!slug) return null
  const words = slug
    .replace(/(\.{3}|-\d).*$/, '')
    .replaceAll('-', ' ')
    .replace(/ with$/, '')

  const known = KNOWN.find(({ start }) => `${plain(words)} `.startsWith(`${start} `))
  const length = known
    ? known.start.length
    : (words.match(/^.+? (Attack|Defense|Gambit|Game|Opening|System)\b/)?.[0].length ??
      words.length)
  const variation = words.slice(length).trim()
  const family = known?.family ?? words.slice(0, length)
  return variation ? `${family}: ${variation}` : family
}
