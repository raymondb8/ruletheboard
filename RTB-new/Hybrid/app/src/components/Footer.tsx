import { Link } from 'react-router-dom';
import logo from '../assets/links/rtb-logo.svg';
import { pages } from './Nav';
import { CONTACT_EMAIL, EIN, CYS_DOC_PDF, IMPACT_REPORT_PDF, INSTAGRAM_HANDLE, INSTAGRAM_URL, LINKEDIN_URL, SCHOLARSHIP_DOC_PDF } from '../data/org';

const files = [
  ['Rule the Board Scholarship', SCHOLARSHIP_DOC_PDF],
  ['Checkmate Your Summer', CYS_DOC_PDF],
  ['2025-26 Impact Report', IMPACT_REPORT_PDF],
];

export default function Footer() {
  return (
    <footer className="foot" id="contact">
      <div className="wrap">
        <div className="foot-top">
          <img src={logo} alt="Rule the Board" width={240} height={103} loading="lazy" />
          <a className="mail" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
        </div>
        <div className="foot-cols">
          {pages.map((p) => (
            <div key={p.to}>
              <Link className="p" to={p.to}>{p.label}</Link>
              <ul>{p.sections.map(([to, l]) => <li key={to}><Link to={to}>{l}</Link></li>)}</ul>
            </div>
          ))}
          <div>
            <Link className="p" to="/get-involved">Donate</Link>
          </div>
          <div>
            <span className="p">Documents</span>
            <ul>{files.map(([l, h]) => <li key={h}><a href={h} target="_blank" rel="noopener noreferrer">{l}<span className="sr-only"> (PDF, opens in a new tab)</span></a></li>)}</ul>
          </div>
          <div>
            <span className="p">Follow us</span>
            <ul>
              <li><a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">Instagram {INSTAGRAM_HANDLE}</a></li>
              <li><a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer">LinkedIn</a></li>
            </ul>
          </div>
        </div>
        <p className="fine">
          Rule the Board Inc. is a registered 501(c)(3) nonprofit. EIN: {EIN}. © 2026 Rule the Board Scholarship Program. All rights reserved. <Link to="/privacy">Privacy policy</Link>
        </p>
      </div>
    </footer>
  );
}
