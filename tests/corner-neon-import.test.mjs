import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {DatabaseSync} from 'node:sqlite';
import {PGlite} from '@electric-sql/pglite';
import {SCHEMA,verifyBackup,inspectDatabase,importSnapshot} from '../corner/scripts/import-neon.mjs';
function fixture(t,{badType=false}={}){
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'corner-neon-'));
 t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
 const db=new DatabaseSync(path.join(root,'corner.sqlite'));
 db.exec("CREATE TABLE users (id TEXT PRIMARY KEY,email TEXT NOT NULL UNIQUE); CREATE TABLE posts (id TEXT PRIMARY KEY,user_id TEXT REFERENCES users(id),body TEXT,seq INTEGER NOT NULL,ratio REAL,blob BLOB); INSERT INTO users VALUES ('u1','synthetic@example.test');");
 db.prepare('INSERT INTO posts VALUES(?,?,?,?,?,?)').run('p1','u1','తెలుగు test',9007199254740993n,0.125,Buffer.from([0,255,127]));
 db.prepare('INSERT INTO posts VALUES(?,?,?,?,?,?)').run('p2','u1',null,42,1,null);
 db.exec("CREATE VIRTUAL TABLE corner_v6_search USING fts5(title); INSERT INTO corner_v6_search(title) VALUES ('derived');");
 if(badType)db.exec("CREATE TABLE z_bad(id INTEGER); INSERT INTO z_bad VALUES('not-integer')");
 db.close();
 fs.mkdirSync(path.join(root,'uploads'));fs.writeFileSync(path.join(root,'uploads','example.png'),Buffer.from([1,2,3]));
 const files=Object.fromEntries(['corner.sqlite','uploads/example.png'].map(n=>[n,createHash('sha256').update(fs.readFileSync(path.join(root,n))).digest('hex')]));
 fs.writeFileSync(path.join(root,'manifest.json'),JSON.stringify({format:'vamsis-corner-backup-v1',createdAt:'2026-01-01T00:00:00Z',files}));
 return root;
}
test('verified backup imports typed data, row digests and schema metadata into isolated real PostgreSQL',async t=>{
 const snapshot=fixture(t),pg=new PGlite();t.after(()=>pg.close());await pg.waitReady;
 await pg.exec("CREATE TABLE public.track_enquiries(id text); INSERT INTO public.track_enquiries VALUES ('keep');");
 const r=await importSnapshot({client:pg,snapshot});
 assert.equal(r.schema,SCHEMA);assert.equal(r.tableCount,2);assert.equal(r.rowCount,3);
 assert.ok(r.tables.every(x=>x.checksumVerified));assert.equal(r.operational,false);assert.equal(r.mediaTransferred,false);
 assert.ok(r.excludedDerived.includes('corner_v6_search'));
 const got=await pg.query("SELECT body,seq::text,ratio,encode(blob,'hex') AS blob FROM corner_import_v1.posts ORDER BY id");
 assert.deepEqual(got.rows,[{body:'తెలుగు test',seq:'9007199254740993',ratio:0.125,blob:'00ff7f'},{body:null,seq:'42',ratio:1,blob:null}]);
 assert.equal((await pg.query('SELECT id FROM public.track_enquiries')).rows[0].id,'keep');
 assert.equal((await pg.query('SELECT row_count::int AS n FROM corner_import_v1.__migration_tables WHERE table_name=$1',['posts'])).rows[0].n,2);
 await assert.rejects(importSnapshot({client:pg,snapshot}),/already exists/);
 assert.equal((await pg.query('SELECT count(*)::int n FROM corner_import_v1.posts')).rows[0].n,2);
});
test('type mismatch rolls back the whole import without modifying public schema',async t=>{
 const snapshot=fixture(t,{badType:true}),pg=new PGlite();t.after(()=>pg.close());await pg.waitReady;
 await assert.rejects(importSnapshot({client:pg,snapshot}),/integer storage class mismatch/);
 assert.equal((await pg.query("SELECT count(*)::int n FROM pg_namespace WHERE nspname='corner_import_v1'")).rows[0].n,0);
});
test('tampered media, unsafe paths and live sidecars block import before writes',async t=>{
 const root=fixture(t);
 await verifyBackup(root);
 fs.writeFileSync(path.join(root,'uploads','example.png'),'tampered');
 await assert.rejects(verifyBackup(root),/checksum mismatch/);
 const next=fixture(t);fs.writeFileSync(path.join(next,'corner.sqlite-wal'),'untrusted');
 await assert.rejects(verifyBackup(next),/sidecar/);
 const bad=fixture(t),mf=path.join(bad,'manifest.json'),m=JSON.parse(fs.readFileSync(mf));m.files['../secret']='0'.repeat(64);fs.writeFileSync(mf,JSON.stringify(m));
 await assert.rejects(verifyBackup(bad),/Unsafe backup entry/);
});
test('unknown virtual table is rejected rather than silently discarded',t=>{
 const root=fixture(t),db=new DatabaseSync(path.join(root,'corner.sqlite'));t.after(()=>db.close());
 db.exec('CREATE VIRTUAL TABLE arbitrary_fts USING fts5(body)');
 assert.throws(()=>inspectDatabase(db),/Unsupported virtual table/);
});
