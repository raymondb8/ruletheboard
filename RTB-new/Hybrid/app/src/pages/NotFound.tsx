import { Link } from 'react-router-dom';
import PageTop from '../components/PageTop';

/** Any address that has no page. Inside Layout, so the menu and footer are still there. */
export default function NotFound() {
  return (
    <PageTop world="blue" behind="knight" title="We can’t find that page">
      <p className="lead">It may have moved, or there’s a typo in the link. You can start again from the homepage.</p>
      <p className="row"><Link className="btn" to="/">Go to the homepage</Link><Link className="btn ghost" to="/programs">See our programs</Link></p>
    </PageTop>
  );
}
