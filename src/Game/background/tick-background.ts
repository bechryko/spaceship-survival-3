import { Star } from './background';

export function tickStars(stars: Star[], deltaTime: number): void {
  for (const star of stars) {
    star.phaseChange += star.speed * deltaTime;
  }
}
