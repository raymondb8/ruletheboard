import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import logo from '../assets/links/rtb-logo.svg';

/** Shell for the 404, privacy and error screens. No 3D and no Nav needed, so it still works when something else broke. */
export default function MessagePage({ title, body, children, showLogo = false }: { eyebrow?: string; title: string; body: ReactNode; children: ReactNode; piece?: 'knight' | 'queen'; showLogo?: boolean }) {
  return (
    <section className="message">
      <div className="wrap">
        {showLogo && <Link to="/"><img src={logo} alt="Rule the Board, home" width={240} height={103} loading="eager" /></Link>}
        <h1 className="big">{title}</h1>
        <div className="front"><div className="lead">{body}</div><div className="row">{children}</div></div>
      </div>
    </section>
  );
}
