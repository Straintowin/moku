import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const modulePath = process.argv[2];
if (!modulePath) throw new Error("Pass the path to the local PGlite ESM entry point.");
const { PGlite } = await import(pathToFileURL(resolve(modulePath)));
const db = new PGlite();

const clientA = "10000000-0000-4000-8000-000000000001";
const clientB = "10000000-0000-4000-8000-000000000002";
const admin = "10000000-0000-4000-8000-000000000003";
async function authenticate(uid) {
  await db.exec("reset role");
  await db.query("select set_config('request.jwt.claim.sub', $1, false)", [uid ?? ""]);
  await db.exec(uid ? "set role authenticated" : "set role anon");
}

try {
  await db.exec(`
    create role anon;
    create role authenticated;
    create schema auth;
    create table auth.users (id uuid primary key);
    grant usage on schema auth to anon, authenticated;
    create function auth.uid() returns uuid language sql stable
      as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  `);
  const migration = await readFile(new URL("../../supabase/migrations/20261217000100_moku_requests.sql", import.meta.url), "utf8");
  await db.exec(migration);
  for (const uid of [clientA, clientB, admin]) await db.query("insert into auth.users (id) values ($1)", [uid]);
  await db.query("update public.profiles set role = 'admin' where id = $1", [admin]);

  await authenticate(null);
  assert.equal((await db.query("select id from public.lamps")).rows.length, 2);
  await assert.rejects(db.query("select id from public.requests"), { code: "42501" });

  await authenticate(clientB);
  const { rows: [other] } = await db.query("insert into public.requests (name, lamp_id) values ('Тест Б', 'yuhi') returning id");
  await authenticate(clientA);
  assert.deepEqual((await db.query("select id from public.requests where id = $1", [other.id])).rows, []);
  assert.deepEqual((await db.query("update public.requests set comment = 'чужая' where id = $1 returning id", [other.id])).rows, []);
  assert.deepEqual((await db.query("delete from public.requests where id = $1 returning id", [other.id])).rows, []);
  await assert.rejects(db.query("update public.profiles set role = 'admin'"), { code: "42501" });
  await assert.rejects(db.query("insert into public.requests (owner_id, lamp_id, name) values ($1, 'yuhi', 'А')", [clientB]), { code: "42501" });
  await assert.rejects(db.query("insert into public.requests (lamp_id, name, status) values ('yuhi', 'А', 'closed')"), { code: "42501" });
  await assert.rejects(db.query("update public.requests set status = 'closed'"), { code: "42501" });
  await assert.rejects(db.query("select public.set_request_status($1, 'closed')", [other.id]), { code: "42501" });
  await assert.rejects(db.query("insert into public.requests (lamp_id, name) values ('yuhi', '   ')"), { code: "23514" });
  await assert.rejects(db.query("insert into public.requests (lamp_id, name) values ('unknown', 'А')"), { code: "23503" });

  const { rows: [own] } = await db.query("insert into public.requests (name, lamp_id) values ('Тест А', 'shoji') returning id, owner_id, status");
  assert.equal(own.owner_id, clientA);
  assert.equal(own.status, "new");
  await assert.rejects(db.query("update public.requests set comment = repeat('a', 1001) where id = $1", [own.id]), { code: "23514" });
  assert.equal((await db.query("update public.requests set lamp_id = 'yuhi' where id = $1 returning lamp_id", [own.id])).rows[0].lamp_id, "yuhi");

  await authenticate(admin);
  assert.equal((await db.query("select id from public.requests")).rows.length, 2);
  assert.deepEqual((await db.query("update public.requests set name = 'Админ' where id = $1 returning id", [own.id])).rows, []);
  await assert.rejects(db.query("select public.set_request_status($1, 'invalid')", [own.id]), { code: "23514" });
  await db.query("select public.set_request_status($1, 'reviewing')", [own.id]);

  await authenticate(clientB);
  assert.deepEqual((await db.query("select name, comment from public.requests where id = $1", [other.id])).rows, [{ name: "Тест Б", comment: "" }]);

  await authenticate(clientA);
  assert.equal((await db.query("select status from public.requests where id = $1", [own.id])).rows[0].status, "reviewing");
  assert.equal((await db.query("delete from public.requests where id = $1 returning id", [own.id])).rows.length, 1);
  assert.deepEqual((await db.query("select id from public.requests")).rows, []);
  console.log("Локальная SQL-проверка: схема, CRUD, RLS, защита роли/статуса и ограничения прошли.");
} finally {
  await db.close();
}
