import { Link } from 'react-router-dom';
import PageTop from '../components/PageTop';

/** Holds the place of /privacy until Rule the Board has a real policy. Says so instead of showing made-up legal text. */
export default function LegalPending({ title }: { title: string }) {
  return (
    <PageTop world="teal" behind="queen" title={title}>
      <p className="lead">We’re still working on this page. If you have a question about it, email us and we’ll answer.</p>
      <p className="row"><a className="btn" href="mailto:RuleTheBoardInc@gmail.com">Email us</a><Link className="btn ghost" to="/">Go to the homepage</Link></p>
    </PageTop>
  );
}
