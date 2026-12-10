// Host migration (Railway -> Render): pull a verified offsite snapshot onto the
// new disk, then restore it at boot before the server starts.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import { sha256 } from '../src/s3-client.mjs';
import { inspectSnapshotCapacity, pullLatestSnapshot, restorePendingOnBoot } from '../scripts/migrate-restore.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');

function memoryBucket(){
  const objects=new Map();
  return {objects,
    async put(key,body){objects.set(key,Buffer.from(body))},
    async get(key){if(!objects.has(key))throw Error('missing '+key);return Buffer.from(objects.get(key))},
    async headSize(key){if(!objects.has(key))throw Error('missing object');return objects.get(key).length},
    async list(prefix){return [...objects.keys()].filter(k=>k.startsWith(prefix)).sort()},
  };
}

function makeSnapshot(temp,title){
  const source=path.join(temp,'source-'+title.replace(/\W/g,''));
  fs.mkdirSync(path.join(source,'uploads'),{recursive:true});
  fs.writeFileSync(path.join(source,'uploads','photo.png'),'not-really-a-png-'+title);
  const db=new DatabaseSync(path.join(source,'corner.sqlite'));
  db.exec("CREATE TABLE marker(title TEXT)");db.prepare('INSERT INTO marker VALUES(?)').run(title);db.close();
  const snapshot=path.join(temp,'snap-'+title.replace(/\W/g,''));
  execFileSync(process.execPath,['--no-warnings',path.join(root,'scripts','backup.mjs'),snapshot],{cwd:root,env:{...process.env,DATA_DIR:source,DB_PATH:path.join(source,'corner.sqlite')}});
  return snapshot;
}

async function upload(bucket,snapshot,stamp,{withManifest=true}={}){
  const manifest=JSON.parse(fs.readFileSync(path.join(snapshot,'manifest.json'),'utf8'));
  for(const name of Object.keys(manifest.files))await bucket.put('backups/'+stamp+'/'+name,fs.readFileSync(path.join(snapshot,name)));
  if(withManifest)await bucket.put('backups/'+stamp+'/manifest.json',fs.readFileSync(path.join(snapshot,'manifest.json')));
}

const readMarker=(dataDir)=>{const db=new DatabaseSync(path.join(dataDir,'corner.sqlite'));try{return db.prepare('SELECT title FROM marker').get().title}finally{db.close()}};

test('pull takes the newest complete snapshot, boot restores it once before the server starts',async t=>{
  const temp=fs.mkdtempSync(path.join(os.tmpdir(),'corner-migrate-'));
  t.after(()=>{try{fs.rmSync(temp,{recursive:true,force:true})}catch{}});
  const bucket=memoryBucket();
  await upload(bucket,makeSnapshot(temp,'older'),'2026-12-01T02-30-00-000Z');
  await upload(bucket,makeSnapshot(temp,'newest'),'2026-12-06T02-30-00-000Z');
  await upload(bucket,makeSnapshot(temp,'partial'),'2026-12-07T02-30-00-000Z',{withManifest:false});

  const target=path.join(temp,'render-disk');
  fs.mkdirSync(target);
  assert.deepEqual(restorePendingOnBoot({dataDir:target}),{restored:false},'nothing pending: no-op');

  const pulled=await pullLatestSnapshot({storage:bucket,dataDir:target,sha256});
  assert.equal(pulled.snapshot,'backups/2026-12-06T02-30-00-000Z/','incomplete newer snapshot is ignored');
  assert.ok(fs.existsSync(path.join(target,'restore-pending','manifest.json')));
  assert.ok(!fs.existsSync(path.join(target,'restore-staging')));
  await assert.rejects(pullLatestSnapshot({storage:bucket,dataDir:target,sha256}),/already pending/);

  const booted=restorePendingOnBoot({dataDir:target,now:new Date('2026-12-07T10:00:00Z')});
  assert.equal(booted.restored,true);
  assert.equal(readMarker(target),'newest');
  assert.equal(fs.readFileSync(path.join(target,'uploads','photo.png'),'utf8'),'not-really-a-png-newest');
  assert.ok(!fs.existsSync(path.join(target,'restore-pending')),'pending folder archived');
  assert.ok(fs.existsSync(path.join(target,'restore-done-2026-12-07T10-00-00-000Z','manifest.json')));
  assert.deepEqual(restorePendingOnBoot({dataDir:target}),{restored:false},'second boot does not restore again');

  // A named older snapshot can be chosen explicitly.
  const second=path.join(temp,'second-disk');fs.mkdirSync(second);
  await pullLatestSnapshot({storage:bucket,dataDir:second,prefix:'backups/2026-12-01T02-30-00-000Z',sha256});
  restorePendingOnBoot({dataDir:second});
  assert.equal(readMarker(second),'older');
  await assert.rejects(pullLatestSnapshot({storage:bucket,dataDir:path.join(temp,'x'),prefix:'backups/2026-12-07T02-30-00-000Z/',sha256}),/No complete snapshot/);
});

test('a corrupted object is rejected and nothing is left pending',async t=>{
  const temp=fs.mkdtempSync(path.join(os.tmpdir(),'corner-migrate-bad-'));
  t.after(()=>{try{fs.rmSync(temp,{recursive:true,force:true})}catch{}});
  const bucket=memoryBucket();
  await upload(bucket,makeSnapshot(temp,'good'),'2026-12-06T02-30-00-000Z');
  bucket.objects.set('backups/2026-12-06T02-30-00-000Z/uploads/photo.png',Buffer.from('tampered'));
  const target=path.join(temp,'disk');fs.mkdirSync(target);
  await assert.rejects(pullLatestSnapshot({storage:bucket,dataDir:target,sha256}),/Checksum mismatch/);
  assert.ok(!fs.existsSync(path.join(target,'restore-pending')));
  assert.ok(!fs.existsSync(path.join(target,'restore-staging')));
  await assert.rejects(pullLatestSnapshot({storage:memoryBucket(),dataDir:target,sha256}),/No complete offsite snapshot/);
});

test('read-only capacity check ignores incomplete snapshots and accounts for two copies and headroom',async t=>{
  const temp=fs.mkdtempSync(path.join(os.tmpdir(),'corner-capacity-'));t.after(()=>fs.rmSync(temp,{recursive:true,force:true}));
  const bucket=memoryBucket();
  await upload(bucket,makeSnapshot(temp,'complete'),'2026-12-06T02-30-00-000Z');
  await upload(bucket,makeSnapshot(temp,'partial'),'2026-12-07T02-30-00-000Z',{withManifest:false});
  const target=path.join(temp,'disk');fs.mkdirSync(target);
  const ample=await inspectSnapshotCapacity({storage:bucket,dataDir:target,freeBytes:500_000_000});
  assert.equal(ample.snapshot,'backups/2026-12-06T02-30-00-000Z/');
  assert.equal(ample.requiredFreeBytes,2*ample.snapshotBytes+64*1024*1024);
  assert.equal(ample.fits,true);assert.equal(ample.checksumsVerified,false);
  const small=await inspectSnapshotCapacity({storage:bucket,dataDir:target,freeBytes:ample.requiredFreeBytes-1});
  assert.equal(small.fits,false);assert.deepEqual(fs.readdirSync(target),[]);
});
