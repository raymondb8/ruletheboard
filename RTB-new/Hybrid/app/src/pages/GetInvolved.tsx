import { useEffect, useRef, useState, type FormEvent } from 'react';
import PageTop from '../components/PageTop';

// Donations run through Givebutter. The widget id is on their dashboard: campaign, Sharing, Widgets, Donation Form, Embed.
const WIDGET_ID = 'j2Oel2';
const WIDGET_SCRIPT = 'https://widgets.givebutter.com/latest.umd.cjs?acct=AlaEdn26Mo4i7pPd&p=other';

// Their library, only on this page, so the other pages don't load it.
function useWidgetScript() {
  useEffect(() => {
    if (document.querySelector(`script[src="${WIDGET_SCRIPT}"]`)) return;
    const s = document.createElement('script');
    s.src = WIDGET_SCRIPT; s.async = true;
    document.head.append(s);
  }, []);
}

/* The form is Givebutter's page in a frame. Only its color can be changed, on their dashboard. The frame around it is ours:
   centered, no gray outline, no gray strip, one round white card. If they change their markup, the form still works. */
function Widget({ amount, monthly }: { amount: number; monthly: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let tries = 0;
    const css = new CSSStyleSheet();
    css.replaceSync('iframe{border:0!important;border-radius:0!important;margin:0 auto!important;max-width:none!important}iframe~div{border:0!important;background:#fff!important;border-radius:0!important;margin:0 auto!important;max-width:none!important;padding:0 0 24px!important}');
    // they swap the whole box while it loads, so keep looking for the first 12 seconds
    const t = window.setInterval(() => {
      const root = box.current?.querySelector('givebutter-widget')?.shadowRoot?.querySelector('givebutter-giving-form')?.shadowRoot?.querySelector('givebutter-iframe')?.shadowRoot;
      if (++tries > 200) window.clearInterval(t);
      if (!root || root.adoptedStyleSheets.includes(css)) return;
      root.adoptedStyleSheets = [...root.adoptedStyleSheets, css];
    }, 60);
    return () => window.clearInterval(t);
  }, []);
  // React doesn't know this tag, so it goes in as text. The id and the numbers are ours, nothing typed ends up in it.
  return <div ref={box} dangerouslySetInnerHTML={{ __html: `<givebutter-widget id="${WIDGET_ID}" amount="${amount}" frequency="${monthly ? 'monthly' : 'once'}"></givebutter-widget>` }} />;
}

// Our campaign's own page, for when the form is blocked or slow. It reads the amount and how often from the link.
// The amounts match the ones set up there.
const CAMPAIGN_URL = 'https://givebutter.com/fund-strategic-chess-programs-for-local-youth-nm4ldz';
const AMOUNTS = { once: [25, 50, 100, 250, 500, 1000], monthly: [5, 15, 25, 50, 100, 250] };
const usd = (n: number) => `$${n.toLocaleString('en-US')}`;

/* You choose here, then Givebutter's form opens in a card on this page with the choice filled in. */
function Give() {
  const [monthly, setMonthly] = useState(false), [amount, setAmount] = useState(50), [open, setOpen] = useState(false);
  const [form, setForm] = useState<'loading' | 'ready' | 'stuck'>('loading');
  const box = useRef<HTMLDivElement>(null);
  useWidgetScript();
  const [spot, setSpot] = useState<{ x: number; y: number } | null>(null);
  const grid = useRef<HTMLFieldSetElement>(null);
  const list = AMOUNTS[monthly ? 'monthly' : 'once'], every = monthly ? ' a month' : '';
  const to = `${CAMPAIGN_URL}?amount=${amount}&frequency=${monthly ? 'monthly' : 'once'}`;
  useEffect(() => { if (open) { box.current?.focus({ preventScroll: true }); document.getElementById('donate')?.scrollIntoView(); } }, [open]);
  // A blocked frame looks just like a slow one from here. A working one sends messages, so none after a while means it
  // isn't coming. If it turns up late, it still takes over.
  useEffect(() => {
    if (!open) return;
    setForm('loading');
    const heard = (e: MessageEvent) => { if (e.origin === 'https://givebutter.com') setForm('ready'); };
    const late = () => setForm((f) => (f === 'ready' ? f : 'stuck'));
    addEventListener('message', heard);
    const noScript = setTimeout(() => { if (!customElements.get('givebutter-widget')) late(); }, 4000), noForm = setTimeout(late, 9000);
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
  // pressing Enter in the amount does the same as the button
  const go = (e: FormEvent) => { e.preventDefault(); if (amount) setOpen(true); };
  if (open) return (
    <div className={`pay ${form}`} ref={box} tabIndex={-1} aria-label="Payment form">
      <h2>{usd(amount)}{every}</h2>
      <div role="status" className="pay-note">
        {form === 'loading' && <p>Loading the payment form…</p>}
        {form === 'ready' && <p>Your amount is filled in. Press Continue to pay.</p>}
        {form === 'stuck' && <p>The payment form isn’t loading. An ad blocker or a slow connection can stop it. You can donate on our Givebutter page instead.</p>}
      </div>
      {form === 'stuck'
        ? <a className="btn" href={to} target="_blank" rel="noopener noreferrer">Donate on Givebutter<span className="sr-only"> (opens in a new tab)</span></a>
        : null}
      <div className="pay-card"><i aria-hidden="true" /><div><Widget amount={amount} monthly={monthly} /></div></div>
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

// Only donating lives here. Sponsoring came off the site; the scholarship and coaching have their own pages, and contact is in the footer.
export default function GetInvolved() {
  return (
    <>
      <PageTop world="gold" behind="students" title="Donate to Rule the Board">
        <p className="lead">Donations pay for our coaching, our boards, and the entry fees that get students into rated tournaments.</p>
        <p className="row"><a className="btn" href="#donate">Choose an amount</a></p>
      </PageTop>
      <div className="page solid t-gold">
        <section id="donate" className="giving" aria-label="Donate">
          <Give />
          <ul className="covers"><li>Fund a student’s US Chess membership and gear</li><li>Cover a tournament entry fee</li></ul>
          <p className="note">You pay through Givebutter, so your card details never touch our site. The money comes straight to us. Form not loading? <a href={CAMPAIGN_URL} target="_blank" rel="noopener noreferrer">Donate on Givebutter<span className="sr-only"> (opens in a new tab)</span></a>.</p>
        </section>
      </div>
    </>
  );
}
