/**
 * The organization's own contact details and public identifiers, in one place
 * because they appear in at least three: the footer, the Get Involved page,
 * and the structured data in src/seo/schema.ts. A change to the email or a new
 * social account should be a one-line edit here, not a grep.
 */

export const CONTACT_EMAIL = 'RuleTheBoardInc@gmail.com';

/** Federal EIN, supplied by the board. Shown in the footer and as schema.org taxID. */
export const EIN = '42-4153412';

export const INSTAGRAM_URL = 'https://www.instagram.com/ruletheboardinc';
export const INSTAGRAM_HANDLE = '@ruletheboardinc';
export const LINKEDIN_URL = 'https://www.linkedin.com/company/rule-the-board/';

/** Odyssey Atlanta hosts Checkmate Your Summer; linked from both program cards. */
export const ODYSSEY_URL = 'https://www.odysseyatlanta.com';

/** Every profile we want crawlers to tie back to the Organization node. */
export const SOCIAL_PROFILES = [INSTAGRAM_URL, LINKEDIN_URL];

/** The published annual report, served from public/. Linked from About and the footer. */
export const IMPACT_REPORT_PDF = '/rule-the-board-25-26-impact-report.pdf';

/** The two program documents, served from public/. Linked from the footer and under each Programs card. */
export const SCHOLARSHIP_DOC_PDF = '/rule-the-board-scholarship.pdf';
export const CYS_DOC_PDF = '/checkmate-your-summer.pdf';

/**
 * An email to us that already has questions in it. The site has no form
 * backend, so applications go through email: a form that sends nowhere loses
 * people's answers. If a real form is added, point the Apply buttons at it.
 */
function emailWith(subject: string, questions: string[]) {
  const body = ['Fill in your answers and press send.', ...questions, ''].join('\r\n\r\n');
  return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export const STUDENT_APPLY_EMAIL = emailWith('Scholarship application', [
  'Student full name:',
  'Grade:',
  'School:',
  'Parent or guardian name:',
  'Parent or guardian email:',
  'Parent or guardian phone:',
  'Why does the student want to join Rule the Board?',
]);

export const TRAINER_APPLY_EMAIL = emailWith('Trainer application', [
  'Full name:',
  'Grade, if you are in school:',
  'Phone:',
  'US Chess rating, or Chess.com / Lichess username:',
  'When you are free each week:',
  'Any teaching you have done:',
  'Why do you want to coach with us?',
]);
