import type { Episode } from '@/content/types';
import type { CSSProperties, ReactElement } from 'react';
import { buildDeck, type DeckSlide, type Primitive } from '@/lib/deck-model';
export { buildDeck, type DeckSlide };

/** Wraps a node that arrives or moves. Without hints the node is returned untouched. */
function withMotion(node: Primitive, key: number, staticBuild: boolean, element: ReactElement) {
  const arrives = node.enter ?? (node.step ? { dx: 0, dy: 28 } : undefined);
  if (!arrives && !node.motion) return element;
  const classes = [
    arrives && (arrives === 'draw' ? 'deck-draw' : 'deck-enter'),
    node.motion && `deck-${node.motion}`,
  ].filter(Boolean);
  // Outside Live mode the same build plays by itself, one step after another.
  const delay = (node.delay ?? 0) + (staticBuild ? (node.step ?? 0) * 0.45 : 0);
  const style = {
    animationDelay: `${delay}s`,
    ...(typeof arrives === 'object' ? { '--deck-dx': `${arrives.dx}px`, '--deck-dy': `${arrives.dy}px` } : {}),
  } as CSSProperties;
  return <g key={key} className={classes.join(' ')} style={style}>{element}</g>;
}

export function SlideFrame({
  ep,
  slide,
  index,
  total,
  step = Infinity,
  animate = false,
}: {
  ep: Episode;
  slide: DeckSlide;
  index: number;
  total: number;
  step?: number;
  /** Play arrivals and motion. Off for thumbnails and exports. */
  animate?: boolean;
}) {
  return <svg className="deck-slide" viewBox="0 0 1920 1080" width="1920" height="1080" role="img" aria-label={`EP${ep.number}: ${slide.title}, slide ${index + 1} of ${total}`}>
    {slide.nodes.map((node, i) => {
      if ((node.step ?? 0) > step || (node.until !== undefined && step >= node.until)) return null;
      const element = draw(node, i);
      return animate ? withMotion(node, i, step === Infinity, element) : element;
    })}
  </svg>;

  function draw(node: Primitive, i: number) {
      if (node.kind === 'rect') return <rect key={i} x={node.x} y={node.y} width={node.width} height={node.height} fill={`var(--deck-${node.ink})`} />;
      if (node.kind === 'image') return <image key={i} href={node.src} x={node.x} y={node.y} width={node.width} height={node.height} preserveAspectRatio="xMidYMid meet" />;
      if (node.kind === 'link') return <a key={i} href={node.url} target="_blank" rel="noopener noreferrer" aria-label={node.label}><rect x={node.x} y={node.y} width={node.width} height={node.height} fill="transparent" className="deck-link-target" /></a>;
      if (node.kind === 'path') return <path key={i} d={node.d} pathLength={animate && node.enter === 'draw' ? 1 : undefined} transform={node.scale ? `translate(${node.tx ?? 0} ${node.ty ?? 0}) scale(${node.scale})` : undefined} fill={node.fill ? `var(--deck-${node.fill})` : 'none'} stroke={node.stroke ? `var(--deck-${node.stroke})` : undefined} strokeWidth={node.stroke ? node.strokeWidth ?? 2 : undefined} strokeDasharray={node.dash?.join(' ')} strokeLinecap={node.round ? 'round' : undefined} strokeLinejoin={node.round ? 'round' : undefined} opacity={node.opacity} />;
      return <text key={i} x={node.x} y={node.y} xmlSpace={ep.livePolls?.[slide.id]?.challenge ? 'preserve' : undefined} fill={`var(--deck-${node.ink})`} fontSize={node.size} fontFamily={`Deck${node.font}`} dominantBaseline="hanging">{node.lines.map((line, j) => <tspan key={j} x={node.x} dy={j ? node.size * 1.3 : 0}>{line || ' '}</tspan>)}</text>;
  }
}
