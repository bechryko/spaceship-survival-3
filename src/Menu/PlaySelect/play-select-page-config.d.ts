import { SS3Event } from 'spaceship-survival-3/events';
import { Page } from 'spaceship-survival-3/hooks';

export interface PlaySelectPageConfig {
  title: string;
  description?: string;
  entries: PlayModeEntry[];
}

interface PlayModeEntry {
  name: string;
  event?: SS3Event;
  isLimited?: boolean;
  imgName: string;
  imgAlt: string;
  description: string;
  navigationTo: Page;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  navigationState?: any;
  isHighlighted?: boolean;
}
