import { test } from '@japa/runner'
import { openingFromUrl } from '#services/openings'

/** Les noms d'ouvertures tirés des adresses de Chess.com. */
test.group('Openings of Chess.com', () => {
  /**
   * Chaque adresse donne le nom utilisé par Lichess, sans les coups qui la terminent.
   * Une ouverture inconnue garde son nom.
   */
  test('{slug}')
    .with([
      { slug: 'Caro-Kann-Defense-Modern-Variation', name: 'Caro-Kann Defense: Modern Variation' },
      {
        slug: 'Queens-Pawn-Opening-Horwitz-Defense...3.g3-Nf6',
        name: "Queen's Pawn Game: Horwitz Defense",
      },
      {
        slug: 'Queens-Gambit-Declined-Chigorin-Defense',
        name: "Queen's Gambit Declined: Chigorin Defense",
      },
      { slug: 'Reti-Opening', name: 'Réti Opening' },
      { slug: 'Modern-Defense-with-1-e4', name: 'Modern Defense' },
      { slug: 'Italian-Game-4.d3', name: 'Italian Game' },
      { slug: 'Borg-Defense-Some-Line', name: 'Borg Defense: Some Line' },
      { slug: 'Undefined', name: 'Undefined' },
    ])
    .run(({ assert }, { slug, name }) => {
      assert.equal(openingFromUrl(`https://www.chess.com/openings/${slug}`), name)
    })
})
