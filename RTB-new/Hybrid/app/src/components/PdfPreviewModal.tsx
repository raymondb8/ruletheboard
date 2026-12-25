import { useCallback, useEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react';
import { Icon } from './icons';
import Img, { type ResponsiveImage } from './Img';

const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * The report, page by page. The page's colour floods the screen from the button you pressed, the pages sit in a row
 * you can swipe, and the pawn stands on the page you are reading. A real <dialog>, so the browser keeps the keyboard
 * inside it and gives focus back afterwards. Pages are images made by scripts/resize-images.mjs.
 */
export default function PdfPreviewModal({ pages, downloadHref, title, from, onClose }: {
  pages: ResponsiveImage[];
  downloadHref: string;
  title: string;
  /** where the colour starts, in the window */
  from: { x: number; y: number };
  onClose: () => void;
}) {
  const box = useRef<HTMLDialogElement>(null), track = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState(0), [leaving, setLeaving] = useState(false);
  const last = pages.length - 1;

  const go = useCallback((i: number) => {
    const t = track.current!, s = t.children[Math.max(0, Math.min(last, i))] as HTMLElement;
    t.scrollTo({ left: s.offsetLeft + s.offsetWidth / 2 - t.clientWidth / 2, behavior: still() ? 'instant' : 'smooth' });
  }, [last]);

  useEffect(() => {
    const d = box.current!, root = document.documentElement, before = root.style.overflow;
    d.showModal();
    root.style.overflow = 'hidden';
    return () => { root.style.overflow = before; d.close(); };
  }, []);

  useEffect(() => {
    if (!leaving) return;
    const t = setTimeout(() => { box.current?.close(); onClose(); }, still() ? 0 : 340);
    return () => clearTimeout(t);
    // onClose is a new function on every render of the page behind
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [leaving]);

  const read = () => {
    const t = track.current!, mid = t.scrollLeft + t.clientWidth / 2;
    const off = [...t.children].map((s) => Math.abs((s as HTMLElement).offsetLeft + (s as HTMLElement).offsetWidth / 2 - mid));
    setPage(off.indexOf(Math.min(...off)));
  };
  // the colour around the pages closes it, like the space around any pop-up
  const outside = (e: MouseEvent) => { if (!(e.target as Element).closest('a, button, .sheet-page')) setLeaving(true); };

  return (
    <dialog
      ref={box}
      className={leaving ? 'reader leaving' : 'reader'}
      aria-label={title}
      style={{ '--x': `${from.x}px`, '--y': `${from.y}px`, '--n': pages.length } as CSSProperties}
      onCancel={(e) => { e.preventDefault(); setLeaving(true); }}
      onClick={outside}
      onKeyDown={(e) => {
        const to = e.key === 'ArrowRight' ? page + 1 : e.key === 'ArrowLeft' ? page - 1 : null;
        if (to !== null) { e.preventDefault(); go(to); }
      }}
    >
      <div className="reader-top">
        <h2>{title}</h2>
        <div className="reader-bar">
          <a href={downloadHref} target="_blank" rel="noopener noreferrer">Download<span className="sr-only"> the report (PDF, opens in a new tab)</span></a>
          <button type="button" onClick={() => setLeaving(true)}>Close</button>
        </div>
      </div>

      <div className="reader-track" ref={track} onScroll={read}>
        {pages.map((p, i) => (
          <div key={p.src} className={i === page ? 'sheet-page now' : 'sheet-page'} onClick={() => i !== page && go(i)}>
            <Img image={p} sizes="(min-width: 768px) 60vh, 86vw" alt={`${title}, page ${i + 1} of ${pages.length}`} loading={i < 2 ? 'eager' : 'lazy'} draggable={false} />
          </div>
        ))}
      </div>
      <button type="button" className="reader-turn back" onClick={() => go(page - 1)} disabled={page === 0} aria-label="Previous page"><Icon name="chevron_left" /></button>
      <button type="button" className="reader-turn next" onClick={() => go(page + 1)} disabled={page === last} aria-label="Next page"><Icon name="chevron_right" /></button>

      <div className="reader-pages" role="group" aria-label="Pages">
        <span className="reader-pawn" aria-hidden="true" style={{ '--at': page } as CSSProperties} />
        {pages.map((p, i) => <button key={p.src} type="button" aria-label={`Page ${i + 1}`} aria-current={i === page ? 'page' : undefined} onClick={() => go(i)}>{i + 1}</button>)}
      </div>
      <p className="sr-only" aria-live="polite">Page {page + 1} of {pages.length}</p>
    </dialog>
  );
}
