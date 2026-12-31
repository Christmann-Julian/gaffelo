import type { Locale } from '#models/user'
import { readFile } from 'node:fs/promises'
import app from '@adonisjs/core/services/app'

export type LegalTopic = 'notice' | 'privacy' | 'terms'

interface LegalText {
  intro: string
  sections: { title: string; text: string[] }[]
}

/**
 * Lit un texte légal dans la langue demandée.
 * Les textes sont dans content/legal, un fichier par page avec les deux langues.
 */
export async function legalText(topic: LegalTopic, locale: Locale) {
  const file = JSON.parse(await readFile(app.makePath(`content/legal/${topic}.json`), 'utf8'))
  const { updated, ...texts } = file as { updated: string } & Record<Locale, LegalText>
  return { updated, ...texts[locale] }
}
