import { useEffect } from 'react';
import logo from '../assets/links/rtb-logo.svg';
import glow from '../assets/links/rtb-logo-glow.svg';
import pawn from '../assets/nav/pawn-big.webp';

/**
 * Shown when a page breaks or its file won't download. Nothing here needs the 3D board or the router, since either may
 * be what broke. "Try again" loads the page fresh: React remembers a failed download, so re-rendering can never fix it.
 */
export default function ErrorPage({ alone = false }: { alone?: boolean }) {
  useEffect(() => {
    if (!alone) return;
    // with the whole app down, the browser's back button would change the address and nothing else
    const back = () => window.location.reload();
    addEventListener('popstate', back);
    return () => removeEventListener('popstate', back);
  }, [alone]);
  return (
    <section className={alone ? 'message alone' : 'message'} role="alert">
      {alone && <a href="/" className="logo" aria-label="Rule the Board, home"><img className="glow" src={glow} alt="" width={269} height={131} /><img className="glow b" src={glow} alt="" width={269} height={131} /><img src={logo} alt="" width={240} height={103} /></a>}
      <div className="say">
        <h1 className="big">This page didn’t load</h1>
        <p className="lead">That’s on us, not you. Try again, and if it keeps happening, email us at <a href="mailto:RuleTheBoardInc@gmail.com">RuleTheBoardInc@gmail.com</a>.</p>
        <p className="row"><button type="button" className="btn" onClick={() => window.location.reload()}>Try again</button><a className="btn ghost" href="/">Go to the homepage</a></p>
      </div>
      <img className="fallen" src={pawn} alt="" />
    </section>
  );
}
