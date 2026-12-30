import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
const db = new PGlite();
try {
  await db.exec(
    "create schema auth;create table auth.users(id uuid primary key);create role anon;create role authenticated;create function auth.uid() returns uuid language sql as $$ select current_setting('test.uid')::uuid $$;",
  );
  await db.exec(
    readFileSync(
      "supabase/migrations/20261227_private_squads.sql",
      "utf8",
    ).replace(/^\uFEFF/, ""),
  );
  const a = randomUUID(),
    b = randomUUID(),
    c = randomUUID();
  for (const id of [a, b, c])
    await db.query("insert into auth.users values ($1)", [id]);
  async function login(id) {
    await db.exec(
      "reset role; set role authenticated; set test.uid='" + id + "'",
    );
  }
  async function rpc(action, room = null, target = null, n = 0) {
    return (
      await db.query("select public.bm_team($1,$2,$3,$4) as result", [
        action,
        room,
        target,
        n,
      ])
    ).rows[0].result;
  }
  await login(a);
  const room = await rpc("create", null, null, 7),
    invite = (await rpc("view", room)).invite;
  const pick=track=>db.query("select public.bm_team_pick($1,$2)",[room,track]);
  await login(b);
  await assert.rejects(db.query("select * from public.bm_squad_members"));
  await rpc("join", null, invite);
  await assert.rejects(pick("a".repeat(22)));
  await assert.rejects(rpc("view", room));
  await login(a);
  const alias = (await rpc("view", room)).members.find((m) => !m.me).alias;
  await rpc("accept", room, alias);
  await login(b);
  let team = await rpc("score", room, null, 4);
  assert.equal(team.invite, null);
  await assert.rejects(pick("https://example.com"));
  await pick("a".repeat(22));
  assert.equal((await rpc("view",room)).members.find(m=>m.me).track,"a".repeat(22));
  await pick(null);
  assert.equal((await rpc("view",room)).members.find(m=>m.me).track,null);
  assert.equal(team.streak,0);
  assert.equal((await rpc("checkin",room)).streak,1);
  assert.equal((await rpc("checkin",room)).streak,1);
  assert.equal(team.members.find((m) => m.me).days, 4);
  const mine = team.members.find((m) => !m.me).alias;
  assert.equal(
    (await rpc("cheer", room, mine)).members.find((m) => !m.me).cheers,
    1,
  );
  assert.equal(
    (await rpc("cheer", room, mine)).members.find((m) => !m.me).cheers,
    0,
  );
  await login(a);
  assert.ok((await rpc("event", room, null, 2)).event);
  await login(c);
  await assert.rejects(rpc("checkin",room));
  await assert.rejects(rpc("view", room));
  await assert.rejects(rpc("accept", room, alias));
  await login(a);
  await rpc("rotate", room);
  await rpc("remove", room, alias);
  await login(b);
  await assert.rejects(rpc("view", room));
  await assert.rejects(rpc("join", null, invite));
  await login(a);
  await rpc("leave", room);
  assert.deepEqual(await rpc("list"), []);
  console.log("Private group checks OK");
} finally {
  await db.close();
}
