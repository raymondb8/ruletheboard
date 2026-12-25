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
  const [monthly, setMonthly] = useState(false), [amount, setAmount] = useState(50), [open, setOpen] = useState(false);
  const [spot, setSpot] = useState<{ x: number; y: number } | null>(null);
  const [form, setForm] = useState<'loading' | 'ready' | 'stuck'>('loading');
  const box = useRef<HTMLDivElement>(null), grid = useRef<HTMLFieldSetElement>(null);
  const list = AMOUNTS[monthly ? 'monthly' : 'once'], every = monthly ? ' a month' : '';
  useEffect(() => { if (open) box.current?.focus({ preventScroll: true }); }, [open]);
  // The form is Givebutter's page in a frame, and a blocked frame looks just like a slow one from here. A working one
  // sends messages, so none after a while means it isn't coming. If it turns up late, it still takes over.
  useEffect(() => {
    if (!open) return;
    setForm('loading');
    const heard = (e: MessageEvent) => { if (e.origin === 'https://givebutter.com') setForm('ready'); };
    const late = () => setForm((f) => (f === 'ready' ? f : 'stuck'));
    addEventListener('message', heard);
    const noScript = setTimeout(() => { if (!customElements.get('givebutter-widget')) late(); }, 3000), noForm = setTimeout(late, 9000);
    return () => { removeEventListener('message', heard); clearTimeout(noScript); clearTimeout(noForm); };
  }, [open]);
  // the pawn stands on the amount you picked, like it does in the menu, and steps off when you type your own
  useEffect(() => {
    const el = grid.current;
    if (!el) return;
    const put = () => { const a = el.querySelector<HTMLElement>('input:checked')?.parentElement; setSpot(a ? { x: a.offsetLeft + a.offsetWidth / 2, y: a.offsetTop } : null); };
    const see = new ResizeObserver(put);
    see.observe(el);
    put();
    return () => see.disconnect();
  }, [amount, monthly, open]);
  const go = (e: FormEvent) => { e.preventDefault(); if (amount >= 1) { setOpen(true); document.getElementById('donate')?.scrollIntoView(); } };

  if (open) return (
    <div className={`give-form ${form}`} ref={box} tabIndex={-1} aria-label="Payment form">
      <h2>{usd(amount)}{every}</h2>
      <div role="status">
        {form === 'loading' && <p className="text">Loading the payment form…</p>}
        {form === 'ready' && <p className="text">Your amount is filled in. Press Continue to pay.</p>}
        {form === 'stuck' && <p className="text">The payment form isn’t loading. An ad blocker or a slow connection can stop it. You can donate on our Givebutter page instead, and pick your amount there.</p>}
      </div>
      {form === 'stuck' && <a className="btn" href={CAMPAIGN_URL} target="_blank" rel="noopener noreferrer">Donate on Givebutter<span className="sr-only"> (opens in a new tab)</span></a>}
      <GivebutterWidget widgetId={GIVEBUTTER_WIDGET_ID} amount={amount} monthly={monthly} />
      <button type="button" className="btn ghost" onClick={() => setOpen(false)}>Change amount</button>
    </div>
  );
  const shown = amount ? amount.toLocaleString('en-US') : '';
  return (
    <form className="give" onSubmit={go}>
      <h2 className="sr-only">Choose an amount</h2>
      <fieldset className="often"><legend className="sr-only">How often</legend>
        {[false, true].map((m) => <label key={String(m)}><input type="radio" name="often" checked={monthly === m} onChange={() => setMonthly(m)} /><span>{m ? 'Monthly' : 'One time'}</span></label>)}
      </fieldset>
      <div><label className={shown.length > 3 ? 'much long' : 'much'}><b aria-hidden="true">$</b><span><i aria-hidden="true">{shown || '0'}</i>
        <input aria-label="Amount in dollars" inputMode="numeric" autoComplete="off" value={shown} onChange={(e) => setAmount(Number(e.target.value.replace(/\D/g, '').slice(0, 6)))} /></span></label></div>
      <p className="much-note">Pick an amount or type your own.</p>
      <fieldset className="amounts" ref={grid}><legend className="sr-only">Amount</legend>
        {list.map((n) => <label key={n}><input type="radio" name="amount" checked={amount === n} onChange={() => setAmount(n)} /><span>{usd(n)}</span></label>)}
        {spot && <span className="stand" aria-hidden="true" style={{ transform: `translate(${spot.x}px, ${spot.y}px)` }}><i key={amount} /></span>}
      </fieldset>
      <button className="btn give-go" disabled={!amount}>Donate {amount ? usd(amount) : ''}{amount ? every : ''}</button>
    </form>
  );
}

// Only donating lives here. Sponsoring came off the site; applying has its own pages and contact is in the footer.
export default function GetInvolved() {
  return (
    <>
      <PageTop world="gold" behind="rook" title="Donate to Rule the Board">
        <p className="lead">Donations pay for our coaching, our boards, and the entry fees that get students into rated tournaments.</p>
        <p className="row"><a className="btn" href="#donate">Choose an amount</a></p>
      </PageTop>
      <div className="page solid t-gold">
        <section id="donate" className="giving" aria-label="Donate">
          <Give />
          <ul className="covers"><li>Fund a student’s US Chess membership and gear</li><li>Cover a tournament entry fee</li></ul>
          <p className="note">Giving runs through Givebutter, so your card details never touch our site. The money comes straight to us. Form not loading? <a href={CAMPAIGN_URL} target="_blank" rel="noopener noreferrer">Donate on Givebutter<span className="sr-only"> (opens in a new tab)</span></a>.</p>
        </section>
      </div>
    </>
  );
}
