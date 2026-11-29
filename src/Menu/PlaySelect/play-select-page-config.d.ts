import { Page } from 'spaceship-survival-3/hooks';

export interface PlaySelectPageConfig {
  title: string;
  description?: string;
  entries: PlayModeEntry[];
}

interface PlayModeEntry {
  name: string;
  imgSrc: string;
  imgAlt: string;
  description: string;
  navigationTo: Page;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  navigationState?: any;
}
