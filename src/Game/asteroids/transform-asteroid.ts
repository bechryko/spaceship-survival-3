import { HSLColor, Range } from '../models';
import { getNumberOrRangeValue } from '../utils';
import type { Asteroid, AsteroidData, AsteroidType } from './asteroid';
import { AsteroidShape } from './asteroid-hitbox';

interface AsteroidTransform {
  type?: AsteroidType;
  velocity?: number | Range;
  color?: HSLColor<number | Range>;
  r?: number;
  shape?: AsteroidShape;
  data?: AsteroidData;
}

export function transformAsteroid(asteroid: Asteroid, transform: AsteroidTransform): void {
  if (transform.type !== undefined) {
    asteroid.type = transform.type;
  }
  if (transform.velocity !== undefined) {
    asteroid.velocity = getNumberOrRangeValue(transform.velocity);
  }
  if (transform.color) {
    asteroid.color = {
      hue: getNumberOrRangeValue(transform.color.hue),
      saturation: getNumberOrRangeValue(transform.color.saturation),
      lightness: getNumberOrRangeValue(transform.color.lightness)
    };
  }
  if (transform.r) {
    asteroid.r = transform.r;
  }
  if (transform.shape) {
    asteroid.shape = transform.shape;
  }
  if (transform.data) {
    asteroid.data = transform.data;
  }
}
