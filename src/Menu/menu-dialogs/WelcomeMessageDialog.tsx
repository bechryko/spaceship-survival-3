import { Dialog } from 'spaceship-survival-3/components';

interface Props {
  open: boolean;
  onClose: () => void;
}

export function WelcomeMessageDialog({ open, onClose }: Props) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Welcome to Spaceship Survival 3, Captain!"
      closeLabel="Everyone to their places!"
    >
      <p>Hurry up! The asteroid field is getting closer as we speak! We need you, Captain!</p>
      <p>
        Head into a Normal Game, choose spaceship and a special ability that will come very handy, and see how long we
        can survive!
      </p>
    </Dialog>
  );
}
