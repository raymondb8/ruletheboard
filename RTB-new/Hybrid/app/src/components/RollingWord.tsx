import { useEffect, useState } from 'react';

// Our five values, in the first site's order. It starts on resilience, the word the board picked.
const words = ['excellence', 'resilience', 'integrity', 'passion', 'service'];
const start = words.indexOf('resilience');

/* The last word of the headline rolls through the values, like on the first site. Twice round, then it stays on resilience,
   so nothing is moving while someone reads. It waits while you are further down the page. With reduced motion it never moves. */
export default function RollingWord({ on }: { on: boolean }) {
  const [n, setN] = useState(0);
  const done = n >= words.length * 2;
  useEffect(() => {
    if (!on || done || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setTimeout(() => setN(n + 1), n ? 1900 : 2600);
    return () => clearTimeout(t);
  }, [n, on, done]);
  const at = (k: number) => words[(start + k) % words.length];
  return (
    <>
      <span className="rolling" aria-hidden="true">
        {n > 0 && <span key={n - 1} className="out">{at(n - 1)}</span>}
        <span key={n} className={n ? 'in' : undefined}>{at(n)}</span>
      </span>
      <span className="sr-only">excellence, resilience, integrity, passion, and service</span>
    </>
  );
}
