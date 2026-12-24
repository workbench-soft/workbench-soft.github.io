// Sends the order form in place and shows the result beside its button.
import { email } from '../data/studio';

const form = document.querySelector<HTMLFormElement>('#order')!;
const send = form.querySelector<HTMLButtonElement>('[type=submit]')!;
const sendLabel = send.querySelector<HTMLElement>('.wbs-button-label')!;
const ok = form.querySelector<HTMLElement>('.ok')!;
const err = form.querySelector<HTMLElement>('.err')!;

form.message.addEventListener('keydown', (e: KeyboardEvent) => {
  if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) form.requestSubmit();
});

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  ok.hidden = err.hidden = true;
  send.disabled = true;
  sendLabel.textContent = send.dataset.busy!;
  const data = Object.fromEntries(new FormData(form));
  // FormSubmit mails the post to the studio address. See specs/feedback.md.
  const body = {
    ...data,
    _replyto: data.email,
    _subject: 'Order from workbench-soft.com',
    _template: 'table',
    _captcha: 'false',
    lang: form.dataset.lang,
    page: location.href,
  };
  try {
    const res = await fetch(`https://formsubmit.co/ajax/${email}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(body),
      // A stalled reply shows the error with the address after 20 seconds, in place of a button stuck on "Sending".
      signal: AbortSignal.timeout(20_000),
    });
    const json = (await res.json()) as { success?: string | boolean };
    if (!res.ok || String(json.success) !== 'true') throw new Error(JSON.stringify(json));
    form.reset();
    ok.hidden = false;
  } catch (x) {
    console.error('Order failed', x);
    err.hidden = false;
  } finally {
    send.disabled = false;
    sendLabel.textContent = send.dataset.idle!;
  }
});
