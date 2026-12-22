import type { ReactNode } from 'react';
import Seo from '../components/Seo';
import ScrollToTop from '../components/ScrollToTop';
import { Icon, InstagramIcon, LinkedInIcon } from '../components/icons';
import { CONTACT_EMAIL, EIN, INSTAGRAM_HANDLE, INSTAGRAM_URL, LINKEDIN_URL } from '../data/org';
import logoIcon from '../assets/rtb-icon.webp';
import logo from '../assets/links/rtb-logo.svg';
import logoGlow from '../assets/links/rtb-logo-glow.svg';
import confetti from '../assets/links/confetti.svg';
import floor from '../assets/links/floor.svg';
import piecesLeft from '../assets/links/pieces-left.svg';
import piecesRight from '../assets/links/pieces-right.svg';

/*
 * The link-in-bio page (/links), for the Instagram profile. Phone first.
 *
 * It sits outside Layout on purpose: no nav and no footer, just the links. The
 * blue sky, board floor, pieces, and confetti are the same flat scene the
 * approved Instagram posts use, so this is the one page where a brand color
 * fills the background.
 *
 * To add, remove, or reorder a button, edit `links` below. The build fails if
 * a button points at a page on this site that no longer exists.
 */
type LinkItem = {
  label: string;
  note: string;
  icon: ReactNode;
  /** Button fill plus its lift edge. */
  look: string;
  /** Fill of the small square behind the icon. */
  well: string;
  href: string;
};

const WHITE = 'white-lift bg-white text-primary';

/*
 * The form on /scholars doesn't send its answers anywhere yet, so Apply opens
 * an email to us with the same questions already in it.
 * TODO(RTB): once that form really submits, set this button's href to '/scholars'
 * and its note to 'Open to students in grades K-12'.
 */
const APPLY_EMAIL = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('Scholarship application')}&body=${encodeURIComponent(
  [
    'Fill in your answers and press send.',
    'Student full name:',
    'Grade:',
    'School:',
    'Parent or guardian name:',
    'Parent or guardian email:',
    'Parent or guardian phone:',
    'Why does the student want to join Rule the Board?',
    '',
  ].join('\r\n\r\n'),
)}`;

const links: LinkItem[] = [
  {
    label: 'Apply for the scholarship',
    note: 'Grades K-12. Opens an email to us',
    icon: <Icon name="edit_document" className="text-[22px]" />,
    look: 'coral-lift bg-secondary-strong text-white',
    well: 'bg-white text-secondary-strong',
    href: APPLY_EMAIL,
  },
  {
    label: 'Donate',
    note: 'Pays for coaching and entry fees',
    icon: <Icon name="favorite" filled className="text-[22px]" />,
    look: 'navy-lift bg-primary text-white',
    well: 'bg-white text-primary',
    href: '/get-involved#donate',
  },
  {
    label: 'Visit our website',
    note: 'ruletheboard.org',
    icon: <img src={logoIcon} alt="" width={320} height={539} loading="eager" className="h-11 w-auto" />,
    look: WHITE,
    well: '' /* our own logo, straight on the white: no box behind it */,
    href: '/',
  },
  {
    label: 'First tournament?',
    note: 'Read our guide before you go',
    icon: <Icon name="menu_book" filled className="text-[22px]" />,
    look: WHITE,
    well: 'bg-accent-orange text-white',
    href: '/tournament-guide',
  },
  {
    label: 'Instagram',
    note: INSTAGRAM_HANDLE,
    icon: <InstagramIcon className="w-[26px] h-[26px]" />,
    look: WHITE,
    well: 'links-instagram text-white',
    href: INSTAGRAM_URL,
  },
  {
    label: 'LinkedIn',
    note: 'Rule the Board',
    icon: <LinkedInIcon className="w-[26px] h-[26px]" />,
    look: WHITE,
    well: 'links-linkedin text-white',
    href: LINKEDIN_URL,
  },
];

function LinkButton({ item }: { item: LinkItem }) {
  const className = `lift-button focus-ring-invert ${item.look} flex items-center gap-3.5 w-full min-h-[62px] rounded-2xl pl-3 pr-4 py-2.5`;
  const inner = (
    <>
      <span className={`${item.well} w-10 h-10 rounded-xl flex items-center justify-center shrink-0`}>{item.icon}</span>
      <span className="flex-1 min-w-0">
        <span className="block font-headline-md text-[18px] leading-[23px] font-bold">{item.label}</span>
        <span className="block font-body-md text-[13px] leading-[18px] font-medium">{item.note}</span>
      </span>
      <Icon name="chevron_right" className="text-[22px]" />
    </>
  );
  // A plain link even for our own pages: a full page load is what makes
  // #donate land on the donation form instead of the top of the page.
  return <a href={item.href} className={className}>{inner}</a>;
}

const smallLink =
  'focus-ring-invert inline-flex items-center gap-2 min-h-11 px-1 font-label-bold text-label-bold text-white hover:underline underline-offset-4';

export default function Links() {
  return (
    <div className="links-sky relative min-h-dvh overflow-hidden flex flex-col">
      <Seo />
      <ScrollToTop />
      <img
        src={confetti} alt="" width={1800} height={760} loading="eager" decoding="async"
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 max-w-none w-[1800px]"
      />

      <main className="relative flex-grow w-full max-w-[460px] mx-auto px-5 pt-8 sm:pt-12 flex flex-col">
        {/* The original logo, never recolored. The white behind it is its own
            shape blurred until it has no edge, as in the approved posts. */}
        <div className="relative w-[212px] mx-auto">
          <img src={logoGlow} alt="" width={269} height={132} loading="eager" className="links-glow links-glow-wide" />
          <img src={logoGlow} alt="" width={269} height={132} loading="eager" className="links-glow links-glow-near" />
          <img src={logo} alt="Rule the Board" width={240} height={103} loading="eager" className="relative w-full h-auto" />
        </div>

        <h1 className="mt-6 text-center text-balance font-headline-lg text-[25px] leading-[30px] font-extrabold tracking-[-0.02em] text-white">
          Free chess coaching for students
        </h1>
        <p className="mt-2 text-center text-balance font-body-md text-body-md text-white">
          We cover tournament entries and a chess set too.
        </p>

        <ul className="mt-6 flex flex-col gap-3.5">
          {links.map((item) => (
            <li key={item.label}>
              <LinkButton item={item} />
            </li>
          ))}
        </ul>
      </main>

      {/* The board the pieces stand on, with the email link on top of it. */}
      <div className="relative mt-6 h-[246px] shrink-0">
        <div
          aria-hidden
          className="absolute inset-x-0 bottom-0 h-[200px] bg-top bg-no-repeat"
          style={{ backgroundImage: `url("${floor}")`, backgroundSize: 'auto 100%' }}
        />
        <div className="relative h-full max-w-[640px] mx-auto">
          <img
            src={piecesLeft} alt="" width={250} height={330} loading="eager"
            className="pointer-events-none absolute left-0 bottom-12 w-[118px] h-auto"
          />
          <img
            src={piecesRight} alt="" width={250} height={330} loading="eager"
            className="pointer-events-none absolute right-0 bottom-12 w-[118px] h-auto"
          />
          <div className="absolute inset-x-0 bottom-[72px] flex justify-center">
            <a href={`mailto:${CONTACT_EMAIL}`} className={smallLink}>
              <Icon name="mail" className="text-[20px]" />
              Email us
            </a>
          </div>
          <p className="absolute inset-x-0 bottom-3 px-4 text-center text-balance font-label-sm text-label-sm text-white">
            Rule the Board Inc. is a registered 501(c)(3) nonprofit. <span className="whitespace-nowrap">EIN: {EIN}</span>
          </p>
        </div>
      </div>
    </div>
  );
}
