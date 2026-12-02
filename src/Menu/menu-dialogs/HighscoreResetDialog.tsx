import { Dialog } from 'spaceship-survival-3/components';

interface Props {
  open: boolean;
  onClose: () => void;
}

export function HighscoreResetDialog({ open, onClose }: Props) {
  return (
    <Dialog open={open} onClose={onClose} title="Your Highscore Has Been Reset!" closeLabel="Got it...">
      <p>Due to changes that affect the game's balance, your highscores has been reset.</p>
      <p>Head into a game and set up a new record, see if it's easier or harder now!</p>
    </Dialog>
  );
}
