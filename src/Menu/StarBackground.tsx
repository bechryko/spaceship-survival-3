import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { isEventActive, SS3Event } from 'spaceship-survival-3/events';
import { createStars, drawStars, Star } from 'spaceship-survival-3/Game/background';
import { GameBackgroundStarsConfig } from 'spaceship-survival-3/Game/game-config';

const STAR_DENSITY = 1 / 3000;

const BACKGROUND_COLOR = '#0b103c';

function getStarTints(): string[] {
  if (isEventActive(SS3Event.CHRISTMAS)) {
    return ['#ffffff', '#ffaaaa', '#ff5555', '#ff0000'];
  }

  return ['#ffffff', '#fffadf'];
}

export default function StarBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d')!;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    let width = 0;
    let height = 0;
    let stars: Star[] = [];

    const drawBackground = (width: number, height: number) => {
      ctx.fillStyle = BACKGROUND_COLOR;
      ctx.fillRect(0, 0, width, height);
    };

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const day = Math.floor(Date.now() / 1000 / 60 / 60 / 24);
      const config: GameBackgroundStarsConfig = {
        count: Math.round(width * height * STAR_DENSITY),
        tints: getStarTints()
      };
      stars = createStars(config, width, height, day);

      if (reducedMotion.matches) {
        drawBackground(width, height);
        drawStars(ctx, stars);
      }
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    let rafId = 0;

    const frame = () => {
      for (const star of stars) {
        star.phaseChange = Date.now() / 1000;
      }
      drawBackground(width, height);
      drawStars(ctx, stars);
      rafId = requestAnimationFrame(frame);
    };

    if (!reducedMotion.matches) {
      rafId = requestAnimationFrame(frame);
    }

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, []);

  // Rendered into <body> so no ancestor (a transform, filter or fixed-size wrapper) can shrink it,
  // and with explicit resets so global `canvas { ... }` rules can't cap its size.
  return createPortal(
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        width: '100%',
        height: '100%',
        maxWidth: 'none',
        maxHeight: 'none',
        aspectRatio: 'auto',
        margin: 0,
        border: 0,
        borderRadius: 0,
        display: 'block',
        zIndex: 0,
        pointerEvents: 'none'
      }}
    />,
    document.body
  );
}
