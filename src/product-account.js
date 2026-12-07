import "./product-account.css";

async function accountRequest(data) {
  const started = performance.now();
  const response = await fetch("/api/account", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error);
  return { ...result, requestElapsedMs: Math.max(0, performance.now() - started) };
}

const errors = {
  "invalid-product-credentials": "Check your TokenCalculator email and password.",
  "invalid-or-expired-email-code": "That code is incorrect or expired.",
  "email-code-request-required": "Request a new email code to continue.",
  "product-account-not-authorized": "Try signing in or resetting your TokenCalculator password.",
  "wait-and-retry": "Too many requests. Wait a minute and try again.",
};

export function mountProductAccount({ requireAccess = false } = {}) {
  const workspace = document.querySelector("#main");
  const accountButton = document.createElement("button");
  accountButton.type = "button";
  accountButton.className = "theme-toggle product-account-launch";
  accountButton.innerHTML = `<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="8" r="3.5"/><path d="M5 21v-2a7 7 0 0 1 14 0v2"/></svg><span class="product-account-indicator" aria-hidden="true"></span>`;
  document.querySelector(".site-controls").append(accountButton);

  const dialog = document.createElement("dialog");
  dialog.className = "product-account";
  dialog.setAttribute("aria-labelledby", "product-account-title");
  dialog.innerHTML = `
    <h2 id="product-account-title">AdigunTokenCalculator account</h2>
    <p>${requireAccess ? "Use your own TokenCalculator account, or try the tools for four minutes on entering Studio. Your calculation stays here when access locks. Reconnect after an offline reload to verify access." : "Sign in, create an account, or reset your password."}</p>
    <form>
      <div data-credentials>
        <label>Action <select name="mode">
          <option value="sign-in">Sign in</option>
          <option value="register">Create account</option>
          <option value="reset-password">Reset password</option>
        </select></label>
        <label>Email <input name="email" type="email" autocomplete="email" required></label>
        <label data-password-label>Password <input name="password" type="password"
          autocomplete="current-password" minlength="12" maxlength="256" required></label>
      </div>
      <label data-code hidden>Email code <input name="code" inputmode="numeric"
        autocomplete="one-time-code" pattern="[0-9]{6,10}" disabled required></label>
      <button type="submit">Send email code</button>
      <button type="button" data-restart hidden>Start again</button>
    </form>
    <p role="status"></p>
    <div class="product-account-actions">
      <button type="button" data-guest>Start four-minute trial</button>
      <button type="button" data-close hidden>Back to tools</button>
      <button type="button" data-signout hidden>Sign out</button>
    </div>`;
  document.body.append(dialog);

  const find = (selector) => dialog.querySelector(selector);
  const form = find("form");
  const { email, password, code, mode } = form.elements;
  const submit = find('[type="submit"]');
  const message = find('[role="status"]');
  const guest = find("[data-guest]");
  const close = find("[data-close]");
  const signout = find("[data-signout]");
  const restart = find("[data-restart]");
  let timer;
  let trialAvailable = true;
  let signedIn = false;
  let verificationUnavailable = false;
  const updateAccountIndicator = () => {
    const online = signedIn && navigator.onLine;
    const state = verificationUnavailable ? "Reconnect to verify access" : signedIn ? (online ? "Online" : "Offline") : "Signed out";
    accountButton.dataset.online = String(online);
    accountButton.setAttribute("aria-label", `Account · ${state}`);
    accountButton.title = `Account · ${state}`;
  };
  updateAccountIndicator();
  window.addEventListener("online", updateAccountIndicator);
  window.addEventListener("offline", updateAccountIndicator);
  let verifying = false;

  function setVerification(active) {
    verifying = active;
    find("[data-credentials]").hidden = active;
    find("[data-code]").hidden = !active;
    email.disabled = active;
    password.disabled = active;
    mode.disabled = active;
    code.disabled = !active;
    password.value = "";
    code.value = "";
    restart.hidden = !active;
    submit.textContent = active ? "Verify email code" : "Send email code";
    if (active) code.focus();
  }

  function showAccount() {
    if(form.hidden!==signedIn)form.hidden=signedIn;
    if(signout.hidden===signedIn)signout.hidden=!signedIn;
    const hideGuest=!trialAvailable||!workspace.inert;
    if(guest.hidden!==hideGuest)guest.hidden=hideGuest;
    if(close.hidden)close.hidden=false;
    const label=workspace.inert?"Back to landing":"Back to tools";
    if(close.textContent!==label)close.textContent=label;
    if (!dialog.open) dialog.showModal();
  }

  let accessVersion = 0;
  let checked = false;
  let leaseDeadline = 0;
  let lastStudio = false;
  const inStudio = () => document.body.classList.contains('calculator-studio');
  const accountChannel = typeof BroadcastChannel === 'function'
    ? new BroadcastChannel('adiguntokencalculator-account') : null;
  const trialStatus = document.createElement('span');
  trialStatus.className = 'product-trial-status';
  trialStatus.hidden = true;
  accountButton.append(trialStatus);
  function syncWorkspace() {
    const active = inStudio();
    const allowed = leaseDeadline > performance.now();
    const locked = requireAccess && active && (!checked || !allowed);
    if(workspace.inert!==locked)workspace.inert=locked;
    const copilot = document.querySelector(".token-bot");
    if (copilot&&copilot.inert!==locked) copilot.inert=locked;
    trialStatus.hidden = !active || signedIn || !allowed;
    if (!trialStatus.hidden) {
      const seconds = Math.max(0, Math.ceil((leaseDeadline - performance.now()) / 1000));
      const text = `Guest · ${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
      if(trialStatus.textContent!==text)trialStatus.textContent=text;
    }
    if (active && workspace.inert && checked) showAccount();
  }
  function updateAccess(result, { closeDialog = true } = {}) {
    ++accessVersion;
    clearTimeout(timer);
    checked = true;
    if (typeof result.trialAvailable === 'boolean') trialAvailable = result.trialAvailable;
    const hasDeadline = result.expiresAt !== undefined || result.serverNow !== undefined;
    const authoritative = hasDeadline
      ? (Number.isFinite(result.expiresAt) && Number.isFinite(result.serverNow) ? result.expiresAt - result.serverNow : 0)
      : Number(result.remainingMs);
    const maximum = result.step === 'signed-in' ? 24 * 60 * 60 * 1000 : 240000;
    const rawRemaining = Number(result.remainingMs);
    const bounded = Number.isFinite(authoritative) && authoritative > 0 && authoritative <= maximum
      && Number.isFinite(rawRemaining) && rawRemaining > 0 && rawRemaining <= maximum
      ? Math.min(authoritative, rawRemaining) : 0;
    const remaining = Math.max(0, bounded - (Number(result.requestElapsedMs) || 0));
    verificationUnavailable = false;
    signedIn = result.step === 'signed-in' && remaining > 0;
    if (result.step === 'signed-in' && !signedIn) message.textContent = 'Your session expired before verification completed. Sign in again. Your project is kept here.';
    updateAccountIndicator();
    leaseDeadline = performance.now() + remaining;
    if (remaining > 0) {
      if (!signedIn) trialAvailable = false;
      timer = setTimeout(() => {
        message.textContent = signedIn ? 'Your session ended. Sign in to continue.'
          : 'Your guest trial ended. Sign in to continue. Your project is still here.';
        updateAccess({ step: 'guest', remainingMs: 0, trialAvailable: false });
      }, remaining);
    }
    syncWorkspace();
    if (!workspace.inert && dialog.open && closeDialog) dialog.close();
    else if (dialog.open) showAccount();
  }
  async function refreshAccess(allowStart = false) {
    if (!navigator.onLine && leaseDeadline > performance.now()) { syncWorkspace(); return; }
    const knownDeadline = leaseDeadline;
    const version = ++accessVersion;
    if (requireAccess && inStudio() && leaseDeadline <= performance.now()) { checked = false; syncWorkspace(); }
    try {
      const result = await accountRequest({ step: 'guest', allowStart });
      if (version !== accessVersion) return;
      updateAccess(result, { closeDialog: allowStart });
      if (allowStart && result.remainingMs > 0) accountChannel?.postMessage({ changed: true });
    } catch {
      if (version !== accessVersion) return;
      checked = true;
      leaseDeadline = knownDeadline > performance.now() ? knownDeadline : 0;
      verificationUnavailable = requireAccess && leaseDeadline <= performance.now();
      updateAccountIndicator();
      message.textContent = !navigator.onLine
        ? 'Reconnect to verify access. Your project is kept here and your account has not been signed out.'
        : 'Account verification unavailable. Your project is kept here. Retry when connected, or return to the landing page.';
      syncWorkspace();
    }
  }
  function studioTransition() {
    const active = inStudio();
    if (!active && lastStudio && dialog.open) dialog.close();
    if (active && !lastStudio) void refreshAccess(requireAccess);
    lastStudio = active;
    syncWorkspace();
  }
  new MutationObserver(studioTransition).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  accountChannel?.addEventListener('message', () => { if (inStudio()) void refreshAccess(false); });
  window.addEventListener('focus', () => { if (inStudio()&&!dialog.open) void refreshAccess(false); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && inStudio()) void refreshAccess(false); });
  setInterval(syncWorkspace, 1000);

  async function run(button, operation) {
    button.disabled = true;
    try {
      await operation();
    } catch (error) {
      message.textContent = errors[error.message] || "Account service unavailable. Try again.";
    } finally {
      button.disabled = false;
    }
  }

  workspace.inert = false;
  mode.addEventListener("change", () => {
    password.autocomplete = mode.value === "sign-in" ? "current-password" : "new-password";
  });
  accountButton.addEventListener("click", showAccount);
  close.addEventListener("click", () => { if (workspace.inert) location.hash = "landing"; dialog.close(); });
  dialog.addEventListener("cancel", (event) => {
    if (workspace.inert) event.preventDefault();
  });
  restart.addEventListener("click", () => {
    setVerification(false);
    message.textContent = "";
    email.focus();
  });
  guest.addEventListener("click", () => run(guest, async () => {
    const result = await accountRequest({ step: "guest", allowStart: true });
    trialAvailable = false;
    if (!result.remainingMs) message.textContent = "Your guest trial ended. Sign in to continue.";
    updateAccess(result);
  }));
  signout.addEventListener("click", () => run(signout, async () => {
    await accountRequest({ step: "sign-out" });
    await refreshAccess(false);
    accountChannel?.postMessage({ changed: true });
  }));
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    void run(submit, async () => {
      if (!verifying) {
        await accountRequest({ step: "begin", mode: mode.value, email: email.value, password: password.value });
        setVerification(true);
        message.textContent = "Enter the code sent to your email.";
        return;
      }
      const result = await accountRequest({ step: "verify", code: code.value });
      setVerification(false);
      mode.value = "sign-in";
      mode.dispatchEvent(new Event("change"));
      if (result.step === "signed-in") {
        message.textContent = "";
        updateAccess(result);
        accountChannel?.postMessage({ changed: true });
      } else {
        message.textContent = result.step === "registered"
          ? "Account verified. Sign in with your password and a new email code."
          : "Password updated. Sign in with your new password and email code.";
      }
    });
  });
  lastStudio = inStudio();
  void refreshAccess(requireAccess && lastStudio);
}
