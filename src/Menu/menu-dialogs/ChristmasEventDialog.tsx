import { Dialog } from 'spaceship-survival-3/components';
import { getEventDescription, SS3Event } from 'spaceship-survival-3/events';
import { getImgSrc } from 'spaceship-survival-3/utility';

interface Props {
  open: boolean;
  onClose: () => void;
}

export function ChristmasEventDialog({ open, onClose }: Props) {
  const eventDescription = getEventDescription(SS3Event.CHRISTMAS);

  return (
    <Dialog open={open} onClose={onClose} title="It's Christmas time!" closeLabel="Hurray!" width="55%">
      <p>
        Welcome to <span className={eventDescription.id}>{eventDescription.name}</span>! Explore the snowy season,
        discover beautiful cosmic phenomena and test your skills in the exclusive game mode, Santa's Cosmic Gifts!
      </p>
      <img
        className="gameplay-preview"
        src={getImgSrc('gameplay-images', 'cosmic-gifts-gameplay')}
        alt="Santa's Cosmic Gifts Gameplay"
      />
    </Dialog>
  );
}
