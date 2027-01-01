import type { GameState } from '../core';

const ABILITY_USE_SCORE = -0.75;
const GIFT_COLLECT_SCORE = 5;

const KNOWLEDGE_SCORE_BULK = 15;
const KNOWLEDGE_SCORE_AMOUNT = 2;

export function calculateScore(state: GameState): number {
  const { statistics, players } = state;

  const scoreFromAsteroidSpawning = statistics.asteroidsSpawned;
  const scoreFromAbilitiesUsed = statistics.abilitiesUsed * ABILITY_USE_SCORE;
  const scoreFromGiftsCollected = statistics.giftsCollected * GIFT_COLLECT_SCORE;

  let scoreFromKnowledge = 0;
  players.forEach(player => {
    scoreFromKnowledge += Math.floor(player.asteroidKnowledge / KNOWLEDGE_SCORE_BULK) * KNOWLEDGE_SCORE_AMOUNT;
  });

  return Math.floor(
    statistics.bonusScore.asteroidsDestroyed +
      statistics.bonusScore.cargo +
      scoreFromAsteroidSpawning +
      scoreFromAbilitiesUsed +
      scoreFromGiftsCollected +
      scoreFromKnowledge
  );
}
