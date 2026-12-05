export {};

const buttons = document.querySelectorAll<HTMLButtonElement>('[data-runner-copy]');
for (const button of buttons) {
  button.addEventListener('click', async () => {
    const id = button.dataset.runnerCopy;
    const code = document.getElementById(`${id}-command`);
    const status = document.getElementById(`${id}-status`);
    if (!code || !status) return;
    try {
      await navigator.clipboard.writeText(code.textContent ?? '');
      status.textContent = 'Copied. Paste into your terminal and press Enter.';
      button.textContent = 'Copied';
    } catch {
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(code);
      selection?.removeAllRanges();
      selection?.addRange(range);
      code.parentElement?.focus();
      status.textContent = 'Clipboard unavailable. The command is selected; copy it with your keyboard.';
    }
  });
}

const check = document.querySelector<HTMLButtonElement>('[data-runner-check]');
const status = document.getElementById('enrollment-status');
const panel = document.getElementById('enrollment-panel');
async function checkEnrollment() {
  if (!check || !status || !panel || check.disabled) return;
  check.disabled = true;
  panel.setAttribute('aria-busy', 'true');
  status.textContent = 'Checking enrollment availability…';
  try {
    const response = await fetch('https://runners.workbench-soft.com/health', {
      credentials: 'omit',
      redirect: 'error',
      signal: AbortSignal.timeout(6000),
    });
    const result = await response.json();
    const ready = response.ok && result?.ready === true;
    panel.dataset.state = ready ? 'ready' : 'pending';
    status.textContent = ready
      ? 'Enrollment is ready. Sign in with an active workbench-soft membership.'
      : 'Owner setup is pending. The command stops before installing tools until enrollment is enabled.';
  } catch {
    panel.dataset.state = 'unavailable';
    status.textContent =
      'Enrollment could not be reached. Check again shortly. The installer also checks before making changes.';
  } finally {
    check.disabled = false;
    panel.removeAttribute('aria-busy');
  }
}
check?.addEventListener('click', checkEnrollment);
void checkEnrollment();
