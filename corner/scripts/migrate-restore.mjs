// Move Corner's data to a new host (e.g. Railway -> Render) from a verified offsite backup.
//
//   node scripts/migrate-restore.mjs pull [backups/<stamp>/]
//     Run on the NEW host. Downloads the newest complete offsite snapshot (or the
//     one named) into $DATA_DIR/restore-pending, checking every file's SHA-256
//     against the snapshot manifest. The live database is not touched.
//
//   node scripts/migrate-restore.mjs boot
//     Runs from the container start command BEFORE the server starts. If
//     $DATA_DIR/restore-pending/manifest.json exists, restores it with
//     scripts/restore.mjs, then renames the folder to restore-done-<time> so it
//     never runs twice. With nothing pending it does nothing.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const MANIFEST=/^backups\/\d{4}-\d{2}-\d{2}T[\d-]+Z\/manifest\.json$/;
const safeEntry=(name)=>typeof name==='string'&&name.length>0&&!name.startsWith('/')&&!name.includes('\\')&&!name.split('/').includes('..');
const log=(event,fields={})=>console.log(JSON.stringify({event:'corner.migrate.'+event,...fields}));

export const dataDirFromEnv=(env=process.env)=>path.resolve(env.DATA_DIR||path.join(ROOT,'data'));

// Read only the completed manifest and object size metadata; no live data is changed.
export async function inspectSnapshotCapacity({storage,dataDir,prefix=null,freeBytes,reserveBytes=64*1024*1024}){
  const complete=(await storage.list('backups/')).filter(key=>MANIFEST.test(key)).sort();
  const marker=prefix?prefix.replace(/\/?$/,'/')+'manifest.json':complete.at(-1);
  if(!marker||!complete.includes(marker))throw Error('No complete offsite snapshot found');
  const snapshot=marker.slice(0,-'manifest.json'.length);
  const manifestBytes=await storage.get(marker);
  const manifest=JSON.parse(manifestBytes.toString('utf8'));
  if(manifest.format!=='vamsis-corner-backup-v1'||!manifest.files||Array.isArray(manifest.files)||typeof manifest.files!=='object')throw Error('Invalid snapshot manifest');
  const entries=Object.entries(manifest.files);
  if(!Object.hasOwn(manifest.files,'corner.sqlite'))throw Error('Snapshot has no database');
  let snapshotBytes=manifestBytes.length;
  for(const [name,hash] of entries){
    if(!safeEntry(name)||name.split('/').some(part=>part===''||part==='.')||!(name==='corner.sqlite'||name.startsWith('uploads/')||name.startsWith('command-private/'))||typeof hash!=='string'||!(/^[a-f0-9]{64}$/i.test(hash)))throw Error('Unsafe or invalid snapshot entry');
    const bytes=await storage.headSize(snapshot+name);
    if(!Number.isSafeInteger(bytes)||bytes<0)throw Error('Invalid snapshot object size');
    snapshotBytes+=bytes;
    if(!Number.isSafeInteger(snapshotBytes))throw Error('Snapshot exceeds supported size');
  }
  if(freeBytes===undefined){const fsInfo=fs.statfsSync(dataDir);freeBytes=fsInfo.bavail*fsInfo.bsize;}
  if(!Number.isSafeInteger(freeBytes)||freeBytes<0||!Number.isSafeInteger(reserveBytes)||reserveBytes<0)throw Error('Invalid disk capacity');
  // Pending/archive copy + restored files + conservative WAL and filesystem headroom.
  const requiredFreeBytes=snapshotBytes*2+reserveBytes;
  if(!Number.isSafeInteger(requiredFreeBytes))throw Error('Snapshot exceeds supported size');
  return {snapshot,createdAt:manifest.createdAt||null,files:entries.length,snapshotBytes,freeBytes,requiredFreeBytes,fits:freeBytes>=requiredFreeBytes,checksumsVerified:false};
}

export async function pullLatestSnapshot({storage,dataDir,prefix=null,sha256}){
  const keys=await storage.list('backups/');
  const complete=keys.filter(key=>MANIFEST.test(key)).sort();
  const marker=prefix?prefix.replace(/\/?$/,'/')+'manifest.json':complete.at(-1);
  if(!marker||!complete.includes(marker))throw Error(prefix?'No complete snapshot at '+prefix:'No complete offsite snapshot found');
  const folder=marker.slice(0,-'manifest.json'.length);
  const manifestBytes=await storage.get(marker);
  const manifest=JSON.parse(manifestBytes.toString('utf8'));
  if(manifest.format!=='vamsis-corner-backup-v1')throw Error('Unsupported snapshot manifest');
  const names=Object.keys(manifest.files||{}).sort();
  if(!names.includes('corner.sqlite'))throw Error('Snapshot has no database');

  const target=path.join(dataDir,'restore-pending');
  const staging=path.join(dataDir,'restore-staging');
  if(fs.existsSync(target))throw Error('A restore is already pending at '+target);
  fs.rmSync(staging,{recursive:true,force:true});
  fs.mkdirSync(staging,{recursive:true});
  let bytes=0;
  try{
    for(const name of names){
      if(!safeEntry(name))throw Error('Unsafe snapshot entry');
      const body=await storage.get(folder+name);
      if(sha256(body)!==manifest.files[name])throw Error('Checksum mismatch for '+name);
      const dest=path.join(staging,name);
      fs.mkdirSync(path.dirname(dest),{recursive:true});
      fs.writeFileSync(dest,body,{flag:'wx'});
      bytes+=body.length;
    }
    // Manifest last: a folder without one is never treated as ready.
    fs.writeFileSync(path.join(staging,'manifest.json'),manifestBytes,{flag:'wx'});
    fs.renameSync(staging,target);
  }catch(error){fs.rmSync(staging,{recursive:true,force:true});throw error}
  return {snapshot:folder,files:names.length,bytes,target};
}

export function restorePendingOnBoot({dataDir,now=new Date(),env=process.env}){
  const pending=path.join(dataDir,'restore-pending');
  if(!fs.existsSync(path.join(pending,'manifest.json')))return {restored:false};
  // The server is not running yet, so --force is safe here.
  const out=execFileSync(process.execPath,['--no-warnings',path.join(ROOT,'scripts','restore.mjs'),pending,'--confirm','--force'],{
    cwd:ROOT,env:{...env,DATA_DIR:dataDir,DB_PATH:path.join(dataDir,'corner.sqlite')},encoding:'utf8',timeout:600000,
  });
  const done=path.join(dataDir,'restore-done-'+now.toISOString().replace(/[:.]/g,'-'));
  fs.renameSync(pending,done);
  return {restored:true,archivedAs:done,output:out.trim().split('\n').at(-1)};
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
  const mode=process.argv[2];
  const dataDir=dataDirFromEnv();
  if(mode==='inspect'||mode==='pull'){
    const {bucketFromEnv,sha256}=await import('../src/s3-client.mjs');
    const storage=bucketFromEnv();
    const capacity=await inspectSnapshotCapacity({storage,dataDir,prefix:process.argv[3]||null});
    log('capacity',capacity);
    if(!capacity.fits)throw Error('Insufficient free disk space for a safe restore');
    if(mode==='pull'){
    const result=await pullLatestSnapshot({storage,dataDir,prefix:capacity.snapshot,sha256});
    log('pulled',result);
    log('next',{message:'Restart the service. The snapshot is restored before the server starts.'});
    }
  }else if(mode==='boot'){
    const result=restorePendingOnBoot({dataDir});
    if(result.restored)log('restored',result);
  }else{
    console.error('Usage: node scripts/migrate-restore.mjs inspect|pull [backups/<stamp>/] | boot');
    process.exit(2);
  }
}
