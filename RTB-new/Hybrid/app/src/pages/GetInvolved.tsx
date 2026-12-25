import { useEffect, useRef, useState, type FormEvent } from 'react';
import PageTop from '../components/PageTop';

/*
 * Donations run through Givebutter, embedded in the page. Both values come
 * from the Givebutter dashboard:
 *
 *   - GIVEBUTTER_ACCOUNT_ID: Givebutter Dashboard → Settings → Developers →
 *     Widgets. It's the "acct=" value in the script snippet shown there.
 *   - GIVEBUTTER_WIDGET_ID: your campaign's Sharing tab → Widgets → Embed
 *     on the widget you want (pick the "Form" widget for a full embedded
 *     donation form, not just a button). The id is in the snippet shown:
 *     <givebutter-widget id="THIS_PART">.
 */
// Account AlaEdn26Mo4i7pPd is set in the script tag in index.html.
const GIVEBUTTER_WIDGET_ID = 'j2Oel2';

// The widgets library itself is loaded once from index.html.
function GivebutterWidget({ widgetId, amount, monthly }: { widgetId: string; amount: number; monthly: boolean }) {
  const containerRef = useRef<HTMLDivElement>(null);

  // The form itself is Givebutter's page in a frame, so its inside can't be styled from here. The frame around it
  // can: wider, no grey line, round corners. If Givebutter changes its markup this does nothing and the form still works.
  useEffect(() => {
    let tries = 0;
    const t = window.setInterval(() => {
      const form = containerRef.current?.querySelector('givebutter-widget')?.shadowRoot?.querySelector('givebutter-giving-form');
      const root = form?.shadowRoot?.querySelector('givebutter-iframe')?.shadowRoot;
      if (++tries > 100 || root) window.clearInterval(t);
      if (!form || !root) return;
      form.setAttribute('max-width', '640px');
      const css = document.createElement('style');
      css.textContent = 'iframe{border:0!important;border-radius:44px 44px 0 0!important}iframe+div{max-width:640px!important;border:0!important;background:#fff!important;border-radius:0 0 44px 44px!important;padding-bottom:26px!important}';
      root.appendChild(css);
    }, 150);
    return () => window.clearInterval(t);
  }, []);

  return (
    <div
      ref={containerRef}
      // The widget library reads this tag from the DOM and hydrates it —
      // it isn't a known JSX element, so it's injected directly.
      dangerouslySetInnerHTML={{ __html: `<givebutter-widget id="${widgetId}" amount="${amount}" frequency="${monthly ? 'monthly' : 'once'}"></givebutter-widget>` }}
    />
  );
}

// The campaign's own page, in case the form is blocked or slow. The amounts match the ones set up on Givebutter.
const CAMPAIGN_URL = 'https://givebutter.com/fund-strategic-chess-programs-for-local-youth-nm4ldz';
const AMOUNTS = { once: [25, 50, 100, 250, 500, 1000], monthly: [5, 15, 25, 50, 100, 250] };
const usd = (n: number) => `$${n.toLocaleString('en-US')}`;

/* Givebutter's form can't be restyled, so choosing happens here and the choice is handed over. Card details only
   ever go into Givebutter's own form. */
function Give() {
  const [monthly, setMonthly] = useState(false), [pick, setPick] = useState(50), [other, setOther] = useState(''), [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const amount = other ? Number(other) : pick;
  useEffect(() => { if (open) box.current?.focus({ preventScroll: true }); }, [open]);
  const go = (e: FormEvent) => { e.preventDefault(); if (amount >= 1) { setOpen(true); document.getElementById('donate')?.scrollIntoView(); } };
  const every = monthly ? ' a month' : '';

  if (open) return (
    <div className="give-form" ref={box} tabIndex={-1} aria-label="Payment form">
      <h2>{usd(amount)}{every}</h2>
      <p className="text">Your amount is filled in. Press Continue to pay.</p>
      <GivebutterWidget widgetId={GIVEBUTTER_WIDGET_ID} amount={amount} monthly={monthly} />
      <button type="button" className="btn ghost" onClick={() => setOpen(false)}>Change amount</button>
    </div>
  );
  return (
    <form className="give" onSubmit={go}>
      <h2>Choose an amount</h2>
      <fieldset className="often"><legend className="sr-only">How often</legend>
        {[false, true].map((m) => <label key={String(m)}><input type="radio" name="often" checked={monthly === m} onChange={() => { setMonthly(m); if (!AMOUNTS[m ? 'monthly' : 'once'].includes(pick)) setPick(50); }} /><span>{m ? 'Monthly' : 'One time'}</span></label>)}
      </fieldset>
      <fieldset className="amounts"><legend className="sr-only">Amount</legend>
        {AMOUNTS[monthly ? 'monthly' : 'once'].map((n) => <label key={n}><input type="radio" name="amount" checked={!other && pick === n} onChange={() => { setPick(n); setOther(''); }} /><span>{usd(n)}</span></label>)}
      </fieldset>
      <label className="other"><span>Other amount</span><b aria-hidden="true">$</b><input inputMode="numeric" autoComplete="off" value={other} onChange={(e) => setOther(e.target.value.replace(/\D/g, '').replace(/^0+/, '').slice(0, 6))} /></label>
      <button className="btn give-go">Donate {usd(amount)}{every}</button>
    </form>
  );
}

// Only donating lives here. Sponsoring, applying and contact came off this page.
export default function GetInvolved() {
  return (
    <>
      <PageTop world="gold" behind="rook" title="Donate to Rule the Board">
        <p className="lead">Donations pay for our coaching, our boards and the entry fees that get students into rated tournaments.</p>
        <p className="row"><a className="btn" href="#donate">Choose an amount</a></p>
      </PageTop>
      <div className="page solid t-gold">
        <section id="donate" className="giving" aria-label="Donate">
          <Give />
          <p className="note">Giving runs through Givebutter, so your card details never touch our site. The money comes straight to us. Form not loading? <a href={CAMPAIGN_URL} target="_blank" rel="noopener noreferrer">Donate on Givebutter<span className="sr-only"> (opens in a new tab)</span></a>.</p>
        </section>
      </div>
    </>
  );
}
