import { svgIconShapes } from 'spaceship-survival-3/svg-icons';

const ICON_VIEWBOX_SIZE = 24;
const ICON_STROKE_WIDTH = 1.8;

export function drawSvgIcon(
  ctx: CanvasRenderingContext2D,
  iconId: string,
  x: number,
  y: number,
  size: number,
  color: string
): void {
  const shapes = svgIconShapes[iconId];
  if (!shapes) {
    console.error(`Cannot find SVG icon with id "${iconId}"!`);
    return;
  }

  ctx.save();
  ctx.translate(x - size / 2, y - size / 2);
  ctx.scale(size / ICON_VIEWBOX_SIZE, size / ICON_VIEWBOX_SIZE);
  ctx.strokeStyle = color;
  ctx.lineWidth = ICON_STROKE_WIDTH;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  for (const shape of shapes) {
    switch (shape.kind) {
      case 'path':
        ctx.stroke(getPath2D(shape.d));
        break;
      case 'circle':
        ctx.beginPath();
        ctx.arc(shape.cx, shape.cy, shape.r, 0, Math.PI * 2);
        ctx.stroke();
        break;
      case 'rect':
        ctx.beginPath();
        ctx.roundRect(shape.x, shape.y, shape.width, shape.height, shape.rx);
        ctx.stroke();
        break;
    }
  }

  ctx.restore();
}

const pathCache = new Map<string, Path2D>();

function getPath2D(d: string): Path2D {
  let cached = pathCache.get(d);
  if (!cached) {
    cached = new Path2D(d);
    pathCache.set(d, cached);
  }
  return cached;
}
