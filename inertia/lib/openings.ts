import openings from '../../content/openings.json'

const FRENCH: Record<string, string> = openings

const KINDS: Record<string, string> = {
  Attack: 'Attaque',
  Defense: 'Défense',
  Gambit: 'Gambit',
  Game: 'Partie',
  Opening: 'Ouverture',
  System: 'Système',
}

function inFrench(family: string) {
  if (FRENCH[family]) return FRENCH[family]

  const [, name, kind] = family.match(/^(.+) (\w+)$/) ?? []

  return KINDS[kind] ? `${KINDS[kind]} ${name}` : family
}

/** Family of an opening, without its variation */
export function openingFamily(name: string | null, locale: string) {
  const family = name?.split(':')[0].trim() ?? ''

  return locale === 'en' ? family : inFrench(family)
}
