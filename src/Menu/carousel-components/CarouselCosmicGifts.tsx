import { getImgSrc } from 'spaceship-survival-3/utility';

export default function CarouselHighscores() {
  return (
    <div className="cosmic-gifts">
      <h2>Santa's Cosmic Gifts</h2>
      <img
        src={getImgSrc('illustrations', 'christmas-gift-abilities')}
        alt="Exclusive gift abilities from the game mode"
      />
      <p>
        It's Christmas time! Play the exclusive Santa's Cosmic Gifts game mode and collect the special gift abilities
        available only there!
      </p>
    </div>
  );
}
