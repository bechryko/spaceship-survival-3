import { withAlpha } from 'spaceship-survival-3/Game/utils';

export const overlayConstants = {
  overlayColor: withAlpha('#121b2d', 0.5),
  mutedTextColor: withAlpha('#e8f1f2', 0.7),
  gameStatusText: {
    fontSize: 36,
    height: 44
  },
  hint: {
    fontSize: 16,
    height: 22
  }
} as const;
