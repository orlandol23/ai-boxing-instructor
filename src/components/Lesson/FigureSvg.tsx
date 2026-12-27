import type { FigureRole, FigureShape } from '../../engine/lesson/demoFigure';

const COLORS: Record<FigureRole, string> = {
  ink: '#0d1b3a',
  body: '#e9edf6',
  shade: '#c3cde2',
  glove: '#e2213a',
  gloveDark: '#a30f24',
  shorts: '#e2213a',
  shoe: '#ffc21a',
  mark: '#ffffff',
  ghost: '#9db7ee',
};

interface FigureSvgProps {
  shapes: FigureShape[];
  width: number;
  height: number;
  label: string;
}

/** Paints the figure's shapes; the drawing itself lives in the engine. */
export function FigureSvg({ shapes, width, height, label }: FigureSvgProps) {
  return (
    <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={label} className="block h-auto w-full">
      {shapes.map((shape, i) => (
        <Shape key={i} shape={shape} />
      ))}
    </svg>
  );
}

function Shape({ shape }: { shape: FigureShape }) {
  const color = COLORS[shape.role];
  switch (shape.kind) {
    case 'line':
      return (
        <line
          x1={shape.x1}
          y1={shape.y1}
          x2={shape.x2}
          y2={shape.y2}
          stroke={color}
          strokeWidth={shape.width}
          strokeLinecap="round"
          strokeDasharray={shape.dashed ? '1 9' : undefined}
        />
      );
    case 'poly':
      return (
        <polygon
          points={shape.points.map((p) => p.join(',')).join(' ')}
          fill={color}
          stroke={color}
          strokeWidth={shape.width}
          strokeLinejoin="round"
        />
      );
    case 'oval': {
      const outline = shape.hollow ? color : shape.outline && COLORS[shape.outline];
      return (
        <ellipse
          cx={shape.cx}
          cy={shape.cy}
          rx={shape.rx}
          ry={shape.ry}
          transform={shape.rotate ? `rotate(${shape.rotate} ${shape.cx} ${shape.cy})` : undefined}
          fill={shape.hollow ? 'none' : color}
          stroke={outline}
          strokeWidth={shape.hollow ? 3 : 2}
        />
      );
    }
  }
}
