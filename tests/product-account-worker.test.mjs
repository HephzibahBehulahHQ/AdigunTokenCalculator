import assert from "node:assert/strict";
import { test, mock } from "node:test";
import worker from "../cloudflare/account.mjs";

const origin = "https://preview.example.com";
const userId="11111111-1111-4111-8111-111111111111";
const email = "reader@example.com";
const password = "A TokenCalculator-only password";
const env = {
  SUPABASE_URL: "https://example.supabase.co",
  SUPABASE_PUBLISHABLE_KEY: "test-key",
  ACCOUNT_SECRET: "test-encryption-key",
  ACCOUNT_RPC_PROOF: "test-rpc-proof",
  ACCOUNT_LIMITER: { limit: async () => ({ success: true }) },
};

function post(data, cookie = "", from = origin) {
  return worker.fetch(
    new Request(origin + "/api/account", {
      method: "POST",
      headers: {
        Origin: from,
        Cookie: cookie,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    }),
    env,
  );
}
const begin = (mode, value = password) =>
  post({ step: "begin", mode, email, password: value });
const verify = (cookie, code = "123456") =>
  post({ step: "verify", code }, cookie);
const cookieFrom = (response) =>
  response.headers.get("Set-Cookie").split(";")[0];

test("product registration and every sign-in require email OTP before releasing a session", async () => {
  let account;
  let sent = 0;
  const mocked = mock.method(globalThis, "fetch", async (url, init) => {
    if(url.pathname==='/auth/v1/user')return Response.json({id:userId,email,email_confirmed_at:'2026-11-22',is_anonymous:false});
    const payload = JSON.parse(init.body);
    if(url.pathname.endsWith('_has_verified_product_session')||url.pathname.endsWith('_revoke_own_product_session'))return Response.json(true);
    if (url.pathname === "/auth/v1/otp") {
      assert.equal(url.searchParams.get("redirect_to"), origin);
      assert.equal(payload.email, email);
      assert.equal(payload.create_user, !account);
      sent++;
      return Response.json({});
    }
    if (url.pathname === "/auth/v1/verify") {
      assert.equal(payload.email, email);
      if (payload.token !== "123456") return Response.json({}, { status: 403 });
      return Response.json({
        access_token: "auth-access", expires_in: 36000,
        refresh_token: "auth-refresh",
        user: { id: userId, email, email_confirmed_at: "2026-11-22" },
      });
    }
    assert.equal(init.headers["Content-Profile"], "public");
    assert.equal(payload.worker_proof, env.ACCOUNT_RPC_PROOF);
    assert.match(payload.password_proof, /^[a-f0-9]{64}$/);
    if (url.pathname.endsWith("/adiguntokencalculator_check_product_password")) {
      assert.equal(init.headers.Authorization, undefined);
      return Response.json(account === payload.password_proof);
    }
    assert.equal(init.headers.Authorization, "Bearer auth-access");
    if (url.pathname.endsWith("/adiguntokencalculator_activate_product_account")) {
      account = payload.password_proof;
      return Response.json(true);
    }
    if (url.pathname.endsWith("/adiguntokencalculator_reset_product_password")) {
      account = payload.password_proof;
      return Response.json(true);
    }
    assert.ok(url.pathname.endsWith("/adiguntokencalculator_verify_product_session"));
    return Response.json(account === payload.password_proof);
  });
  try {
    assert.equal(
      (await post({ step: "begin" }, "", "https://another-product.example.com"))
        .status,
      403,
    );
    assert.equal((await begin("sign-in")).status, 401);
    assert.equal(sent, 0);
    assert.equal((await verify("")).status, 400);

    const crossOrigin = await post(
      { step: "begin", mode: "register", email, password },
      "",
      "https://other.example.com",
    );
    assert.equal(crossOrigin.status, 403);
    const registration = await begin("register");
    assert.deepEqual(await registration.json(), { step: "verify" });
    assert.match(
      registration.headers.get("Set-Cookie"),
      /Secure; HttpOnly; SameSite=Lax/,
    );
    assert.equal(account, undefined);
    const challenge = cookieFrom(registration);
    const tampered =
      challenge.slice(0, -1) + (challenge.endsWith("0") ? "1" : "0");
    assert.equal((await verify(tampered)).status, 400);
    assert.equal((await verify(challenge, "000000")).status, 401);
    const activated = await verify(challenge);
    assert.deepEqual(await activated.json(), { step: "registered" });
    assert.ok(account);

    assert.equal((await begin("sign-in", "An unrelated password")).status, 401);
    assert.equal(sent, 1);
    const login = await begin("sign-in");
    assert.deepEqual(await login.json(), { step: "verify" });
    assert.equal(sent, 2);
    const signedIn = await verify(cookieFrom(login));
    assert.equal(signedIn.headers.get("Cache-Control"), "no-store");
    assert.match(signedIn.headers.get("Set-Cookie"), /Max-Age=0/);
    const signedLease = await signedIn.json();
    assert.ok(Number.isSafeInteger(signedLease.serverNow));
    assert.deepEqual(signedLease, {step:"signed-in",userId,privateSessionReady:true,privateStorageReady:false,remainingMs:28_800_000,serverNow:signedLease.serverNow,expiresAt:signedLease.serverNow+28_800_000});
    const sessionCookie = signedIn.headers.getSetCookie()[1].split(";")[0];
    assert.match(sessionCookie, /^__Host-adiguntokencalculator-session=/);
    assert.equal((await (await post({ step: "guest" }, sessionCookie)).json()).step, "signed-in");
    assert.match((await post({ step: "sign-out" }, sessionCookie)).headers.get("Set-Cookie"),
      /^__Host-adiguntokencalculator-session=;.*Max-Age=0/);
    const replacement = "New product password 222";
    const recovery = await begin("reset-password", replacement);
    assert.deepEqual(await recovery.json(), { step: "verify" });
    assert.equal((await verify(cookieFrom(recovery), "000000")).status, 401);
    assert.deepEqual(await (await verify(cookieFrom(recovery))).json(), {
      step: "password-reset",
    });
    assert.equal((await begin("sign-in")).status, 401);
    assert.equal((await begin("sign-in", replacement)).status, 200);
  } finally {
    mocked.mock.restore();
  }
});

test("guest cookies retain one immutable four-minute deadline without Supabase", async () => {
  let now = 1_800_000_000_000;
  const clock = mock.method(Date, "now", () => now);
  try {
    const opened = await post({ step: "guest", allowStart: true });
    assert.equal(opened.headers.get("Cache-Control"), "no-store");
    assert.match(
      opened.headers.get("Set-Cookie"),
      /^__Host-adiguntokencalculator-trial=.*; Secure; HttpOnly; SameSite=Lax$/,
    );
    assert.deepEqual(await opened.json(), {
      step: "guest",
      remainingMs: 240000, expiresAt: now + 240000, serverNow: now,
    });
    const saved = cookieFrom(opened);
    now += 239999;
    const resumed = await post({ step: "guest", allowStart: true }, saved);
    assert.deepEqual(await resumed.json(), { step: "guest", remainingMs: 1, trialAvailable: false, expiresAt: 1_800_000_240_000, serverNow: now });
    assert.equal(resumed.headers.get("Set-Cookie"), null);
    now++;
    assert.deepEqual(
      await (await post({ step: "guest", allowStart: true }, saved)).json(),
      { step: "guest", remainingMs: 0, trialAvailable: false, expiresAt: 1_800_000_240_000, serverNow: now },
    );
    assert.deepEqual(
      await (await post({ step: "guest", allowStart: false })).json(),
      { step: "guest", remainingMs: 0, trialAvailable: true },
    );
    assert.deepEqual(
      await (
        await post(
          { step: "guest", allowStart: true },
          "__Host-adiguntokencalculator-trial=invalid",
        )
      ).json(),
      { step: "guest", remainingMs: 0, trialAvailable: false },
    );
  } finally {
    clock.mock.restore();
  }
});

test('a challenge replaced in another tab cannot verify or transfer the original guest attempt',async()=>{let verifiedCalls=0;const m=mock.method(globalThis,'fetch',async(url,init)=>{if(url.pathname.endsWith('_check_product_password'))return Response.json(true);if(url.pathname==='/auth/v1/otp')return Response.json({});if(url.pathname==='/auth/v1/verify'){verifiedCalls++;throw Error('Wrong challenge must be rejected before provider verification');}throw Error('Unexpected provider request')});try{const a='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',b='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';const first=await post({step:'begin',mode:'sign-in',email,password,attemptId:a});assert.equal((await first.json()).attemptId,a);const second=await post({step:'begin',mode:'sign-in',email:'b@example.test',password,attemptId:b});const replaced=cookieFrom(second);const rejected=await post({step:'verify',code:'123456',attemptId:a},replaced);assert.equal(rejected.status,409);assert.equal((await rejected.json()).error,'account-challenge-changed');assert.equal(verifiedCalls,0);const staleCancel=await post({step:'cancel',attemptId:a},replaced);assert.equal(staleCancel.status,409);assert.equal(staleCancel.headers.get('Set-Cookie'),null);assert.equal((await post({step:'cancel',attemptId:b},replaced)).status,200);}finally{m.mock.restore()}});
test('provider Retry-After is preserved without inventing a delay or changing email limits',async()=>{for(const retry of['17','Sun, 20 Dec 2026 12:00:00 GMT',null]){const m=mock.method(globalThis,'fetch',async(url)=>url.pathname.endsWith('_check_product_password')?Response.json(true):Response.json({},{status:429,headers:retry?{'Retry-After':retry}:{}}));try{const result=await begin('sign-in');assert.equal(result.status,429);assert.equal(result.headers.get('Retry-After'),retry);}finally{m.mock.restore()}}});
test('logout still expires browser cookies when the separate logout limiter rejects or configuration is unavailable',async()=>{const request=()=>new Request(origin+'/api/account',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:JSON.stringify({step:'sign-out'})});for(const bindings of[{...env,ACCOUNT_LIMITER:{limit:async({key})=>{assert(key.startsWith('sign-out:'));return{success:false}}}},{}]){const result=await worker.fetch(request(),bindings);assert.equal(result.status,200);assert.equal((await result.json()).serverSessionRevoked,false);assert.equal(result.headers.getSetCookie().length,2);assert(result.headers.getSetCookie().every(value=>value.includes('Max-Age=0')));}});
