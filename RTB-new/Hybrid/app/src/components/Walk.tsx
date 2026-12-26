import { useEffect, useRef, useState } from 'react';

/**
 * A short list told as three squares: the pawn hops to the next one as you scroll.
 * Every word is there and dark from the start, so nothing depends on the script.
 */
export default function Walk({ items }: { items: string[][] }) {
  const list = useRef<HTMLOListElement>(null);
  const [at, setAt] = useState(0);
  const [spot, setSpot] = useState<{ x: number; y: number } | null>(null); // the middle of the row he is on

  useEffect(() => {
    const el = list.current!;
    let raf = 0;
    const look = () => {
      raf = 0;
      const rows = [...el.children] as HTMLElement[], line = innerHeight * 0.6;
      let n = 0;
      rows.forEach((r, i) => { const b = r.getBoundingClientRect(); if (b.top + b.height / 2 < line) n = i; });
      setAt(n);
      const x = rows[n].offsetLeft, y = rows[n].offsetTop + rows[n].offsetHeight / 2;
      setSpot((was) => (was && was.x === x && was.y === y ? was : { x, y }));
    };
    const ask = () => { raf ||= requestAnimationFrame(look); };
    look();
    const size = new ResizeObserver(ask);
    size.observe(el);
    addEventListener('scroll', ask, { passive: true });
    return () => { cancelAnimationFrame(raf); size.disconnect(); removeEventListener('scroll', ask); };
  }, []);

  return (
    <div className="walk">
      <ol ref={list}>
        {items.map(([title, text], i) => (
          <li key={title} className={i === at ? 'on' : i < at ? 'been' : undefined}>
            <span className="tile" aria-hidden="true" />
            <h3>{title}</h3>
            <p>{text}</p>
          </li>
        ))}
      </ol>
      {spot && <span className="walker" aria-hidden="true" style={{ transform: `translate(${spot.x}px, ${spot.y}px)` }}><i key={at} /></span>}
    </div>
  );
}
