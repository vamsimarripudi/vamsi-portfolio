import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {DatabaseSync} from 'node:sqlite';
import {fileURLToPath} from 'node:url';
import {Client} from '@neondatabase/serverless';

export const SCHEMA='corner_import_v1';
const MAX_ROWS=1_000_000,MAX_BYTES=512*1024*1024;
const digest=bytes=>createHash('sha256').update(bytes).digest('hex');
const identifier=name=>{
 if(typeof name!=='string'||!/^[a-z_][a-z0-9_]{0,62}$/i.test(name))throw Error('Unsupported SQLite identifier');
 return '"'+name+'"';
};
const tableName=name=>identifier(SCHEMA)+'.'+identifier(name);
function safeFile(name){
 if(typeof name!=='string'||name.includes('\\')||name.split('/').some(x=>!x||x==='.'||x==='..')||
 !(name==='corner.sqlite'||name.startsWith('uploads/')||name.startsWith('command-private/')))throw Error('Unsafe backup entry');
 return name;
}
export async function verifyBackup(folder){
 const root=fs.realpathSync(folder),mf=path.join(root,'manifest.json');
 const stat=fs.lstatSync(mf);
 if(!stat.isFile()||stat.size>4*1024*1024)throw Error('Invalid backup manifest');
 const manifestBytes=fs.readFileSync(mf),manifest=JSON.parse(manifestBytes);
 if(manifest.format!=='vamsis-corner-backup-v1'||!manifest.files||typeof manifest.files!=='object'||Array.isArray(manifest.files)||!Object.hasOwn(manifest.files,'corner.sqlite'))throw Error('Invalid backup manifest');
 const created=Date.parse(manifest.createdAt);
 if(!Number.isFinite(created)||created>Date.now())throw Error('Invalid backup timestamp');
 let bytes=0;
 for(const [name,hash] of Object.entries(manifest.files)){
  safeFile(name);
  if(typeof hash!=='string'||!/^[0-9a-f]{64}$/.test(hash))throw Error('Invalid manifest checksum');
  const file=path.join(root,name),info=fs.lstatSync(file);
  if(!info.isFile()||fs.realpathSync(file)!==file)throw Error('Backup file must be a regular file inside the snapshot');
  bytes+=info.size;if(bytes>MAX_BYTES)throw Error('Backup exceeds migration byte budget');
  const h=createHash('sha256');
  for await(const chunk of fs.createReadStream(file))h.update(chunk);
  if(h.digest('hex')!==hash)throw Error('Backup checksum mismatch');
 }
 const file=path.join(root,'corner.sqlite');
 for(const suffix of ['-wal','-shm','-journal'])if(fs.existsSync(file+suffix))throw Error('Snapshot contains live SQLite sidecar');
 const db=new DatabaseSync(file,{readOnly:true});
 try{
  if(db.prepare('PRAGMA integrity_check').get().integrity_check!=='ok')throw Error('SQLite integrity check failed');
  if(db.prepare('PRAGMA foreign_key_check').all().length)throw Error('SQLite foreign keys invalid');
 }finally{db.close()}
 return {folder:root,file,manifestHash:digest(manifestBytes),sqliteHash:manifest.files['corner.sqlite'],createdAt:manifest.createdAt,files:Object.keys(manifest.files).length,bytes};
}
function pgType(type){
 const t=String(type||'').trim().toUpperCase();
 if(/^(INT|INTEGER|BIGINT|SMALLINT)$/.test(t))return 'bigint';
 if(/^(REAL|DOUBLE|DOUBLE PRECISION|FLOAT)$/.test(t))return 'double precision';
 if(/^(TEXT|VARCHAR(?:\(\d+\))?|CHAR(?:\(\d+\))?|CLOB)$/.test(t))return 'text';
 if(t==='BLOB')return 'bytea';
 throw Error('Unsupported SQLite declared column type: '+t);
}
export function inspectDatabase(db){
 const listed=db.prepare('PRAGMA main.table_list').all();
 const tables=listed.filter(x=>x.type==='table'&&!x.name.startsWith('sqlite_')).map(x=>{
  identifier(x.name);
  if(x.name==='__migration_manifest'||x.name==='__migration_tables')throw Error('Reserved migration table');
  const cols=db.prepare('PRAGMA main.table_xinfo('+identifier(x.name)+')').all().map(c=>{
   if(c.hidden!==0)throw Error('Generated/hidden column requires explicit migration');
   return {name:c.name,type:pgType(c.type),sqliteType:c.type,pk:c.pk,notNull:!!c.notnull,defaultValue:c.dflt_value};
  });
  for(const c of cols)identifier(c.name);
  if(!cols.length)throw Error('Table has no columns');
  const foreignKeys=db.prepare('PRAGMA main.foreign_key_list('+identifier(x.name)+')').all();
  const ddl=db.prepare("SELECT type,name,sql FROM sqlite_schema WHERE tbl_name=? AND sql IS NOT NULL ORDER BY type,name").all(x.name);
  return {name:x.name,columns:cols,foreignKeys,ddl};
 }).sort((a,b)=>a.name.localeCompare(b.name));
 const virtual=listed.filter(x=>x.type==='virtual');
 for(const v of virtual)if(v.name!=='corner_v6_search'||!(/\bUSING\s+fts5\s*\(/i.test(db.prepare("SELECT sql FROM sqlite_schema WHERE name=?").get(v.name)?.sql||'')))throw Error('Unsupported virtual table');
 const excluded=listed.filter(x=>x.type==='shadow'||x.type==='virtual').map(x=>x.name).sort();
 if(excluded.some(n=>n!=='corner_v6_search'&&!n.startsWith('corner_v6_search_')))throw Error('Unexpected shadow table');
 return {tables,excluded};
}
function normalize(value,type,fromPg=false){
 if(value===null)return null;
 if(type==='text'){
  if(typeof value!=='string'||value.includes('\u0000'))throw Error('Unsupported text value');
  return value;
 }
 if(type==='bigint'){
  if(fromPg){
   if(typeof value==='bigint')return value.toString();
   if(typeof value==='number'&&Number.isSafeInteger(value))return String(value);
   if(typeof value==='string'&&/^-?\d+$/.test(value))return BigInt(value).toString();
  }else if(typeof value==='bigint')return value.toString();
  throw Error('SQLite integer storage class mismatch or unsafe integer');
 }
 if(type==='double precision'){
  if(typeof value==='bigint'&&value>=-9007199254740991n&&value<=9007199254740991n)value=Number(value);
  if(typeof value!=='number'||!Number.isFinite(value))throw Error('Unsupported real value');
  return value;
 }
 if(type==='bytea'){
  if(fromPg&&typeof value==='string')return value.replace(/\s/g,'');
  if(value instanceof Uint8Array)return Buffer.from(value).toString('base64');
  throw Error('Unsupported blob value');
 }
 throw Error('Unsupported column type');
}
const rowHash=row=>digest(JSON.stringify(row));
const setHash=hashes=>digest(hashes.sort().join('\n'));
function projection(columns){
 return columns.map(c=>c.type==='bigint'?identifier(c.name)+'::text AS '+identifier(c.name):c.type==='bytea'?"encode("+identifier(c.name)+",'base64') AS "+identifier(c.name):identifier(c.name)).join(',');
}
export async function importSnapshot({client,snapshot}){
 const verified=await verifyBackup(snapshot);
 const db=new DatabaseSync(verified.file,{readOnly:true});
 let began=false;
 try{
  const {tables,excluded}=inspectDatabase(db);
  if(!tables.length)throw Error('Snapshot has no records schema');
  await client.query('BEGIN');began=true;
  await client.query("SET LOCAL lock_timeout='10s'");
  await client.query('CREATE SCHEMA '+identifier(SCHEMA));
  await client.query('REVOKE ALL ON SCHEMA '+identifier(SCHEMA)+' FROM PUBLIC');
  await client.query('CREATE TABLE '+tableName('__migration_manifest')+' (manifest_hash text PRIMARY KEY, sqlite_hash text NOT NULL, created_at text NOT NULL, file_count bigint NOT NULL, byte_count bigint NOT NULL, excluded_derived jsonb NOT NULL)');
  await client.query('CREATE TABLE '+tableName('__migration_tables')+' (table_name text PRIMARY KEY, row_count bigint NOT NULL, row_digest text NOT NULL, source_schema jsonb NOT NULL)');
  let total=0;
  const reports=[];
  for(const table of tables){
   const {name,columns}=table;
   const primary=columns.filter(c=>c.pk).sort((a,b)=>a.pk-b.pk);
   const definitions=columns.map(c=>identifier(c.name)+' '+c.type+(c.notNull?' NOT NULL':''));
   if(primary.length)definitions.push('PRIMARY KEY('+primary.map(c=>identifier(c.name)).join(',')+')');
   await client.query('CREATE TABLE '+tableName(name)+' ('+definitions.join(',')+')');
   const names=columns.map(c=>identifier(c.name)).join(',');
   const stmt=db.prepare('SELECT '+names+' FROM '+identifier(name));stmt.setReadBigInts(true);
   const expected=[],batchSize=Math.max(1,Math.min(100,Math.floor(10000/columns.length)));
   let batch=[];
   async function flush(){
    if(!batch.length)return;
    const values=batch.flat();
    const rows=batch.map((row,i)=>'('+row.map((_,j)=>{
     const p='$'+(i*columns.length+j+1);
     return columns[j].type==='bytea'?"decode("+p+"::text,'base64')":p+'::'+columns[j].type;
    }).join(',')+')').join(',');
    await client.query('INSERT INTO '+tableName(name)+' ('+names+') VALUES '+rows,values);
    batch=[];
   }
   for(const record of stmt.iterate()){
    if(++total>MAX_ROWS)throw Error('Snapshot exceeds migration row budget');
    const row=columns.map(c=>normalize(record[c.name],c.type));
    expected.push(rowHash(row));batch.push(row);
    if(batch.length>=batchSize)await flush();
   }
   await flush();
   const count=await client.query('SELECT COUNT(*)::text AS n FROM '+tableName(name));
   if(Number(count.rows[0].n)!==expected.length)throw Error('PostgreSQL row count mismatch');
   const actual=[],order=primary.length?primary.map(c=>identifier(c.name)).join(','):'ctid';
   for(let offset=0;offset<expected.length;offset+=250){
    const result=await client.query('SELECT '+projection(columns)+' FROM '+tableName(name)+' ORDER BY '+order+' LIMIT 250 OFFSET $1',[offset]);
    for(const row of result.rows)actual.push(rowHash(columns.map(c=>normalize(row[c.name],c.type,true))));
   }
   const hash=setHash(expected);
   if(actual.length!==expected.length||setHash(actual)!==hash)throw Error('PostgreSQL row checksum mismatch');
   await client.query('INSERT INTO '+tableName('__migration_tables')+' VALUES ($1,$2,$3,$4::jsonb)',[name,expected.length,hash,JSON.stringify(table)]);
   reports.push({table:name,rows:expected.length,checksumVerified:true});
  }
  const after=await verifyBackup(snapshot);
  if(after.manifestHash!==verified.manifestHash||after.sqliteHash!==verified.sqliteHash)throw Error('Source snapshot changed during import');
  await client.query('INSERT INTO '+tableName('__migration_manifest')+' VALUES ($1,$2,$3,$4,$5,$6::jsonb)',[verified.manifestHash,verified.sqliteHash,verified.createdAt,verified.files,verified.bytes,JSON.stringify(excluded)]);
  await client.query('COMMIT');began=false;
  return {schema:SCHEMA,createdAt:verified.createdAt,manifestHash:verified.manifestHash,tableCount:tables.length,rowCount:total,tables:reports,excludedDerived:excluded,mediaTransferred:false,operational:false};
 }catch(error){
  if(began)try{await client.query('ROLLBACK')}catch{/* keep original failure */}
  throw error;
 }finally{db.close()}
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 const [mode,folder,confirmation]=process.argv.slice(2);
 if(!folder||!['inspect','import'].includes(mode))throw Error('Usage: node corner/scripts/import-neon.mjs inspect|import /verified/snapshot [--confirm-isolated-schema]');
 try{
  if(mode==='inspect'){
   const verified=await verifyBackup(folder),db=new DatabaseSync(verified.file,{readOnly:true});
   try{
    const {tables,excluded}=inspectDatabase(db);
    console.log(JSON.stringify({createdAt:verified.createdAt,files:verified.files,bytes:verified.bytes,manifestHash:verified.manifestHash,tables:tables.map(t=>({name:t.name,rows:db.prepare('SELECT COUNT(*) AS n FROM '+identifier(t.name)).get().n})),excludedDerived:excluded}));
   }finally{db.close()}
  }else{
   if(confirmation!=='--confirm-isolated-schema'||!process.env.CORNER_MIGRATION_DATABASE_URL)throw Error('Explicit isolated target connection and confirmation required');
   const client=new Client({connectionString:process.env.CORNER_MIGRATION_DATABASE_URL});
   await client.connect();
   try{console.log(JSON.stringify(await importSnapshot({client,snapshot:folder})))}finally{await client.end()}
  }
 }catch{
  console.error('Corner Neon migration failed; no successful import has been confirmed. Inspect source integrity, supported types, target privileges and transaction state.');
  process.exitCode=1;
 }
}
