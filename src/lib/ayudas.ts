import { HELPS, type HelpId } from '../data/ayudas'
import { Deck } from './deck'

const decks = new Map<HelpId, Deck<string>>()

/** Una ayuda al azar, sin repetir hasta que hayan salido todas. */
export function drawHelp(id: HelpId): string {
  let deck = decks.get(id)
  if (!deck) decks.set(id, (deck = new Deck(HELPS[id].items)))
  return deck.draw()
}
