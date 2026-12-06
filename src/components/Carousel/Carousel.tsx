import './Carousel.css';

import {
  Children,
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type FocusEvent,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode
} from 'react';

interface Props {
  /** Each child is one slide. */
  children: ReactNode;
  /** Whether the carousel moves on by itself when nobody is using it. On by default. */
  autoPlay?: boolean;
  /** How long each slide is shown while the carousel moves on by itself, in milliseconds. */
  intervalMs: number;
  /**
   * How long after the player last used the carousel (clicked an arrow or a dot, pressed a key, or moved the cursor
   * off it) before it starts moving on by itself again, in milliseconds. It never moves while the cursor is on it.
   */
  resumeDelayMs: number;
  initialIndex?: number;
  /** Called with the new slide's index whenever the slide changes, whether the player or the timer changed it. */
  onChange?: (index: number) => void;
  className?: string;
}

/**
 * How many slides a slide is to the right of the current one (negative: to the left), going round the shortest way,
 * so the slides seem to be in a ring. With one or two slides there is nothing to go round.
 */
function getSlideOffset(slide: number, current: number, count: number): number {
  if (count <= 2) {
    return slide - current;
  }

  const half = Math.floor(count / 2);
  return ((((slide - current + half) % count) + count) % count) - half;
}

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

function subscribeToReducedMotion(onChange: () => void): () => void {
  const query = window.matchMedia(REDUCED_MOTION_QUERY);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}

function getReducedMotion(): boolean {
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

function getReducedMotionOnServer(): boolean {
  return false;
}

function clampIndex(index: number, count: number): number {
  return count === 0 ? 0 : Math.min(Math.max(index, 0), count - 1);
}

/**
 * A glass panel that shows one slide at a time and slides between them. The player moves between slides with the
 * arrows at the sides, the dots at the bottom, or the left and right arrow keys.
 *
 * It also moves on by itself, every `intervalMs`, unless the cursor is on it or keyboard focus is inside it. After the
 * player has used it, it waits `resumeDelayMs` before starting to move again. It doesn't move on its own at all if the
 * player has asked their system for reduced motion.
 */
export function Carousel({
  children,
  autoPlay = true,
  intervalMs,
  resumeDelayMs,
  initialIndex = 0,
  onChange,
  className
}: Props) {
  const slides = Children.toArray(children);
  const count = slides.length;

  // The slide that is showing, and the one that was showing before it, which tells which slides have to jump round the ring
  const [position, setPosition] = useState({ index: initialIndex, previous: initialIndex });
  const [isHovered, setIsHovered] = useState(false);
  const [hasKeyboardFocus, setHasKeyboardFocus] = useState(false);
  // Goes up whenever the player uses the carousel, so the wait before it moves on by itself starts again
  const [interactions, setInteractions] = useState(0);
  const prefersReducedMotion = useSyncExternalStore(
    subscribeToReducedMotion,
    getReducedMotion,
    getReducedMotionOnServer
  );

  const current = clampIndex(position.index, count);
  const previous = clampIndex(position.previous, count);
  // Whether the player, rather than the timer, made the last change: the timer waits longer after the player
  const lastChangeWasByPlayer = useRef(false);
  const onChangeRef = useRef(onChange);

  useEffect(() => {
    onChangeRef.current = onChange;
  });

  const goTo = useCallback(
    (target: number, byPlayer: boolean) => {
      if (count === 0) {
        return;
      }

      const next = ((target % count) + count) % count;
      lastChangeWasByPlayer.current = byPlayer;
      if (byPlayer) {
        setInteractions(value => value + 1);
      }

      if (next !== current) {
        setPosition({ index: next, previous: current });
        onChangeRef.current?.(next);
      }
    },
    [count, current]
  );

  const canMoveByItself = autoPlay && count > 1 && !prefersReducedMotion && !isHovered && !hasKeyboardFocus;

  // Move on by itself: after `intervalMs`, or after `resumeDelayMs` if the player has just used the carousel
  useEffect(() => {
    if (!canMoveByItself) {
      return;
    }

    const wait = lastChangeWasByPlayer.current ? resumeDelayMs : intervalMs;
    const timeout = window.setTimeout(() => goTo(current + 1, false), wait);
    return () => window.clearTimeout(timeout);
  }, [canMoveByItself, current, interactions, intervalMs, resumeDelayMs, goTo]);

  function handlePointerEnter(event: PointerEvent<HTMLElement>) {
    if (event.pointerType === 'mouse') {
      setIsHovered(true);
    }
  }

  function handlePointerLeave(event: PointerEvent<HTMLElement>) {
    if (event.pointerType === 'mouse') {
      lastChangeWasByPlayer.current = true;
      setIsHovered(false);
    }
  }

  // Only focus that came from the keyboard stops it: after a mouse click on an arrow the button keeps focus,
  // and that shouldn't stop the carousel for good
  function handleFocus(event: FocusEvent<HTMLElement>) {
    setHasKeyboardFocus((event.target as HTMLElement).matches(':focus-visible'));
  }

  function handleBlur(event: FocusEvent<HTMLElement>) {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      lastChangeWasByPlayer.current = true;
      setHasKeyboardFocus(false);
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLElement>) {
    // Leave the arrow keys alone inside anything the player types in
    if ((event.target as HTMLElement).closest('input, textarea, select, [contenteditable="true"]')) {
      return;
    }

    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      goTo(current - 1, true);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      goTo(current + 1, true);
    }
  }

  return (
    <section
      className={className ? `carousel ${className}` : 'carousel'}
      aria-roledescription="carousel"
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      onFocus={handleFocus}
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
    >
      {/* Screen readers are told about each change, except while it keeps moving by itself */}
      <div className="carousel-viewport" aria-live={canMoveByItself ? 'off' : 'polite'}>
        {slides.map((slide, i) => {
          const offset = getSlideOffset(i, current, count);
          // A slide going round to the other side of the ring has to jump, not slide across the others
          const jumps = Math.abs(offset - getSlideOffset(i, previous, count)) > 1;

          return (
            <div
              key={i}
              className="carousel-slide"
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${count}`}
              data-current={i === current}
              data-jump={jumps}
              style={{ '--offset': offset } as CSSProperties}
            >
              {slide}
            </div>
          );
        })}
      </div>

      {count > 1 && (
        <>
          <button
            type="button"
            className="carousel-arrow carousel-arrow-previous"
            aria-label="Previous"
            onClick={() => goTo(current - 1, true)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M14.5 5.5L8 12l6.5 6.5" />
            </svg>
          </button>

          <button
            type="button"
            className="carousel-arrow carousel-arrow-next"
            aria-label="Next"
            onClick={() => goTo(current + 1, true)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M9.5 5.5L16 12l-6.5 6.5" />
            </svg>
          </button>

          <div className="carousel-dots">
            {slides.map((_, i) => (
              <button
                key={i}
                type="button"
                className="carousel-dot"
                aria-label={`Go to slide ${i + 1}`}
                aria-current={i === current}
                onClick={() => goTo(i, true)}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
