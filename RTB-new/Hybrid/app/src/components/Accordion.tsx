import { useRef, type MouseEvent } from 'react';

const EASE = 'cubic-bezier(.3, .9, .3, 1)';

/** Questions that slide open and shut. Still a plain <details>, so it works without JavaScript and with find-in-page. */
function Row({ q, a, first }: { q: string; a: string; first: boolean }) {
  const box = useRef<HTMLDetailsElement>(null), body = useRef<HTMLDivElement>(null), run = useRef<Animation | null>(null);
  const flip = (e: MouseEvent) => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    e.preventDefault();
    const d = box.current!, b = body.current!, opening = !d.open || d.classList.contains('closing');
    // start from wherever it is now, so a second tap halfway turns it around instead of jumping
    const from = d.open ? b.offsetHeight : 0;
    run.current?.cancel();
    d.open = true;
    d.classList.toggle('closing', !opening);
    const full = b.scrollHeight, move = b.animate(
      [{ height: `${from}px`, opacity: from / full }, { height: opening ? `${full}px` : '0px', opacity: opening ? 1 : 0 }],
      { duration: opening ? 340 : 260, easing: EASE },
    );
    run.current = move;
    move.onfinish = () => { run.current = null; if (!opening) { d.open = false; d.classList.remove('closing'); } };
  };
  return (
    <details ref={box} open={first}>
      <summary onClick={flip}><h3>{q}</h3><i aria-hidden="true" /></summary>
      <div className="answer" ref={body}><p>{a}</p></div>
    </details>
  );
}

export default function Accordion({ items }: { items: { q: string; a: string }[] }) {
  return <div className="faq">{items.map((f, i) => <Row key={f.q} q={f.q} a={f.a} first={i === 0} />)}</div>;
}
