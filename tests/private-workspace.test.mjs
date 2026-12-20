// Node 24, PGlite ESM. No live database, storage or account calls.
import assert from "node:assert/strict";
import {readFile} from 'node:fs/promises';
import {parseLoadV2Profile,serializeLoadV2Profile} from '../src/tools/loadProfileStorage.js';
const {PGlite}=await import(process.env.PGLITE_RUNTIME || '@electric-sql/pglite');
const profileJSON=serializeLoadV2Profile([{name:"Workshop fan", watts:150, quantity:2,hoursPerDay:6}],{currency:'EUR',voltage:230});
const original={schemaVersion:1,kind:'electrical-load',id:crypto.randomUUID(),name:"Workshop",data:JSON.parse(profileJSON)};
const sql=await readFile(new URL('../supabase/migrations/20261220131500_tokencalculator_private_workspace.sql',import.meta.url),'utf8');
const avatar='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
const db=new PGlite();
const [a,b,sa,sb]=[1,2,3,4].map(n=>String(n).repeat(8)+'-'+String(n).repeat(4)+'-4'+String(n).repeat(3)+'-8'+String(n).repeat(3)+'-'+String(n).repeat(12));
const second=crypto.randomUUID();
const prefixes=['adiguntokencalculator'];
const claim = async (sub, session_id) =>
  db.query("select set_config('request.jwt.claims', $1,false)", [
    JSON.stringify({
      sub,
      session_id,
      exp: Math.floor(Date.now() / 1000) + 3600,
      is_anonymous: false,
    }),
  ]);
try {
  // Reuse product baseline, real session helper and seeded test identities.
  const fixture=await readFile(new URL('./account-identity-isolation.sql',import.meta.url),'utf8');
  for(const line of fixture.split('set role anon;')[0].split('\n')){
    const stmt=line.startsWith('\\i /work/') ? await readFile(new URL('../'+line.slice(9),import.meta.url),'utf8') : line.replace('create extension pgcrypto schema extensions;','');
    if(stmt.trim()) await db.exec(stmt);
  }
  await db.query('insert into auth.sessions values ($1,$2,null)',[second,a]);
  await db.exec(sql);
  for (const prefix of prefixes) {
    const call = async (op, payload = {}, uid = a, sid = sa) =>
      (
        await db.query(
          "select public." + prefix + "_workspace($1,$2,$3,$4) as answer",
          [op, uid, sid, JSON.stringify(payload)],
        )
      ).rows[0].answer;
    const { id } = original;
    const create = { id, document: original, expectedRevision: null };
    await claim(a, sa);
    await db.exec("set role anon");
    await assert.rejects(call("project-list"), /permission denied/);
    await db.exec("set role authenticated");
    for (const name of ["projects", "profiles"])
      await assert.rejects(
        db.query("select * from " + prefix + "_private.workspace_" + name),
        /permission denied/,
      );
    assert.deepEqual(await call("project-list"), { ok: true, projects: [] });
    assert.equal(
      (await call("project-save", { ...create, id: "different" })).error,
      "invalid",
    );
    assert.equal(
      (
        await call("project-save", {
          ...create,
          document: { ...original, notes: "x".repeat(5242880) },
        })
      ).error,
      "invalid",
    );
    for(const data of [null,{}, {...original.data,version:3},{...original.data,devices:null}]){
      assert.equal((await call('project-save',{...create,document:{...original,data}})).error,'invalid');
    }
    const first = (await call("project-save", create)).project;
    assert.deepEqual(first.document, original);
    assert.ok(Number.isSafeInteger(first.revision));
    assert.equal((await call("project-save", create)).error, "conflict");
    const list = (await call("project-list")).projects;
    assert.equal(list.length, 1);
    assert.equal("document" in list[0], false);
    const updated = {
      ...original,
      name: "Workshop after maintenance",
      data: JSON.parse(serializeLoadV2Profile([{name:"Workshop fan",watts:110,quantity:2,hoursPerDay:6}],{currency:"EUR",voltage:230})),
    };
    const edit = { id, document: updated, expectedRevision: first.revision };
    const saved = (await call("project-save", edit)).project;
    assert.ok(saved.revision > first.revision);
    assert.equal((await call("project-save", edit)).error, "conflict");
    assert.equal((await call("project-delete", edit)).error, "conflict");
    const profile = {
      displayName: "Engineer A",
      avatar: null,
      expectedRevision: null,
    };
    assert.equal(
      (
        await call("profile-save", {
          ...profile,
          avatar: "data:image/svg+xml;base64,QQ==",
        })
      ).error,
      "invalid",
    );
    assert.equal(
      (
        await call("profile-save", {
          ...profile,
          avatar: "data:image/png;base64,QQ==",
        })
      ).error,
      "invalid",
    );
    const pa = (await call("profile-save", profile)).profile;
    assert.equal(pa.displayName, profile.displayName);
    assert.equal((await call("profile-save", profile)).error, "conflict");
    const editedProfile = (
      await call("profile-save", {
        ...profile,
        avatar,
        expectedRevision: pa.revision,
      })
    ).profile;
    assert.equal(editedProfile.avatar, avatar);
    assert.ok(editedProfile.revision > pa.revision);
    assert.equal(
      (await call("profile-delete", { expectedRevision: pa.revision })).error,
      "conflict",
    );
    await claim(b, sb);
    for (const op of [
      "project-list",
      "project-read",
      "project-save",
      "project-delete",
      "profile-read",
      "profile-save",
      "profile-delete",
    ])
      assert.equal((await call(op, edit)).error, "unauthorized");
    const asB = (op, body) => call(op, body, b, sb);
    assert.equal((await asB("project-read", { id })).error, "not-found");
    assert.equal(
      (await asB("project-delete", { id, expectedRevision: saved.revision }))
        .error,
      "conflict",
    );
    assert.equal((await asB("profile-read", {})).profile, null);
    assert.equal(
      (
        await asB("profile-delete", {
          expectedRevision: editedProfile.revision,
        })
      ).error,
      "conflict",
    );
    assert.equal(
      (
        await asB("project-save", {
          ...create,
          document: { ...original, name: "Independent B" },
        })
      ).ok,
      true,
    );
    await claim(a, second);
    assert.equal((await call("project-read", { id })).error, "unauthorized");
    await claim(a, sa);
    const reopened = (await call("project-read", { id })).project.document;
    assert.deepEqual(reopened, updated);
    assert.deepEqual(parseLoadV2Profile(JSON.stringify(reopened.data)),parseLoadV2Profile(JSON.stringify(updated.data)));
    assert.equal(
      (await call("profile-read")).profile.displayName,
      "Engineer A",
    );
    assert.equal(
      (
        await call("profile-delete", {
          expectedRevision: editedProfile.revision,
        })
      ).ok,
      true,
    );
    assert.equal(
      (await call("project-delete", { id, expectedRevision: saved.revision }))
        .ok,
      true,
    );
    assert.equal((await call("project-read", { id })).error, "not-found");
    for (let n = 0; n < 25; n++) {
      const id = "electrical-load-quota-" + n;
      assert.equal(
        (
          await call("project-save", {
            id,
            document: { ...original, id },
            expectedRevision: null,
          })
        ).ok,
        true,
      );
    }
    assert.equal((await call("project-save", create)).error, "limit");
    assert.equal((await call("project-list")).projects.length, 25);
    await db.query("select public." + prefix + "_revoke_own_product_session(repeat('p',72))");
    assert.equal((await call("project-save", create)).error, "unauthorized");
    await claim(b, sb);
    assert.equal(
      (await asB("project-read", { id })).project.name,
      "Independent B",
    );
    await db.exec("reset role");
    console.log(
      prefix,
      "PASS native round-trip, isolated A/B/A, profile, conflicts and revocation",
    );
  }
} finally {
  await db.close();
}
