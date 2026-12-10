import {createHmac,createHash,randomBytes} from 'node:crypto';
import {query,TrackError,sendResend,emailShell,escapeHtml} from '../api/lib/track.js';
import {validateFeedback} from '../shared/experience.mjs';
const statuses=['NEW','REVIEW','PLANNED','RESOLVED','SPAM'],priorities=['NORMAL','HIGH','URGENT'];
export function screenshotValue(value,category){
 if(value==null||value==='')return null;
 if(category!=='bug'||typeof value!=='string'||value.length>420000||!/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(value))throw new TrackError(422,'Attach one JPEG screenshot under 300 KB.','FEEDBACK_IMAGE');
 const bytes=Buffer.from(value.slice(value.indexOf(',')+1),'base64');
 if(bytes.length>300000||bytes.length<4||bytes[0]!==255||bytes[1]!==216||bytes.at(-2)!==255||bytes.at(-1)!==217)throw new TrackError(422,'Screenshot format is not supported.','FEEDBACK_IMAGE');
 return value;
}
async function quota(req,sql){
 const secret=process.env.TRACK_SESSION_SECRET;if(!secret)throw new TrackError(503,'Feedback is temporarily unavailable.','FEEDBACK_CONFIG');
 const ip=req.headers['x-vercel-forwarded-for']||req.socket?.remoteAddress||'unknown',hash=createHmac('sha256',secret).update('portfolio-feedback:'+String(ip).slice(0,100)).digest('hex');
 const rows=await sql`INSERT INTO portfolio_feedback_throttle(key_hash,bucket_started_at,attempts) VALUES(${hash},NOW(),1) ON CONFLICT(key_hash) DO UPDATE SET attempts=CASE WHEN portfolio_feedback_throttle.bucket_started_at<NOW()-INTERVAL '1 hour' THEN 1 ELSE portfolio_feedback_throttle.attempts+1 END,bucket_started_at=CASE WHEN portfolio_feedback_throttle.bucket_started_at<NOW()-INTERVAL '1 hour' THEN NOW() ELSE portfolio_feedback_throttle.bucket_started_at END RETURNING attempts`;
 if(rows[0]?.attempts>6)throw new TrackError(429,'Please wait before submitting more feedback.','FEEDBACK_LIMIT');
}
export async function submitFeedback(req,payload,sql=query()){
 if(!payload||JSON.stringify(payload).length>450000)throw new TrackError(400,'Invalid feedback request.','FEEDBACK_INVALID');
 const checked=validateFeedback(payload);if(!checked.ok)throw new TrackError(422,'Please complete the feedback fields.','FEEDBACK_INVALID');
 const screenshot=screenshotValue(payload.screenshot,checked.spec.id);
 const existing=await sql`SELECT reference_id FROM portfolio_feedback WHERE submission_id=${checked.requestId}`;if(existing[0])return existing[0].reference_id;
 await quota(req,sql);
 const reference='VM-FB-'+new Date().getUTCFullYear()+'-'+randomBytes(6).toString('hex').toUpperCase();
 const rows=await sql`INSERT INTO portfolio_feedback(submission_id,reference_id,category,answers,name,email,page_path,device_group,screenshot) VALUES(${checked.requestId},${reference},${checked.spec.id},${JSON.stringify(checked.answers)}::jsonb,${checked.name},${checked.email},${checked.page},${checked.device},${screenshot}) ON CONFLICT(submission_id) DO NOTHING RETURNING reference_id`;
 if(rows[0])return rows[0].reference_id;
 const saved=await sql`SELECT reference_id FROM portfolio_feedback WHERE submission_id=${checked.requestId}`;if(!saved[0])throw new TrackError(503,'Feedback receipt could not be confirmed.','FEEDBACK_RETRY');return saved[0].reference_id;
}
export async function readFeedback({category='',status='',page=1,referenceId=''}={},sql=query()){
 if(referenceId){const rows=await sql`SELECT * FROM portfolio_feedback WHERE reference_id=${referenceId} LIMIT 1`;if(!rows[0])throw new TrackError(404,'Feedback not found.','FEEDBACK_NOT_FOUND');const activity=await sql`SELECT event_type,actor,detail,created_at FROM portfolio_feedback_activity WHERE feedback_id=${rows[0].id} ORDER BY created_at DESC LIMIT 100`;return {record:rows[0],activity}}
 const cat=String(category).slice(0,30),state=String(status).slice(0,30),p=Math.max(1,Math.min(10000,Number.parseInt(page,10)||1)),offset=(p-1)*25;
 const rows=await sql`SELECT reference_id,category,answers,page_path,status,priority,created_at,name,(email<>'') AS has_email,(screenshot IS NOT NULL) AS has_screenshot FROM portfolio_feedback WHERE (${cat}='' OR category=${cat}) AND (${state}='' OR status=${state}) ORDER BY created_at DESC LIMIT 25 OFFSET ${offset}`;
 const totals=await sql`SELECT COUNT(*)::int AS total,COUNT(*) FILTER(WHERE category='bug')::int AS issues,COUNT(*) FILTER(WHERE category='idea')::int AS ideas,COUNT(*) FILTER(WHERE status='NEW')::int AS new_count,AVG(CASE WHEN answers->>'rating' IN ('1','2','3','4','5') THEN (answers->>'rating')::numeric END)::float AS satisfaction,COUNT(*) FILTER(WHERE answers->>'rating' IN ('1','2','3','4','5'))::int AS rating_count FROM portfolio_feedback WHERE status<>'SPAM'`;
 const counts=await sql`SELECT category,COUNT(*)::int AS total FROM portfolio_feedback WHERE status<>'SPAM' GROUP BY category ORDER BY total DESC`;
 const pages=await sql`SELECT page_path,COUNT(*)::int AS total FROM portfolio_feedback WHERE status<>'SPAM' AND page_path IS NOT NULL GROUP BY page_path ORDER BY total DESC LIMIT 12`;
 const trends=await sql`SELECT to_char(date_trunc('month',created_at),'YYYY-MM') AS month,COUNT(*)::int AS total,AVG(CASE WHEN answers->>'rating' IN ('1','2','3','4','5') THEN (answers->>'rating')::numeric END)::float AS satisfaction FROM portfolio_feedback WHERE status<>'SPAM' AND created_at>=NOW()-INTERVAL '12 months' GROUP BY 1 ORDER BY 1`;
 const count=await sql`SELECT COUNT(*)::int AS total FROM portfolio_feedback WHERE (${cat}='' OR category=${cat}) AND (${state}='' OR status=${state})`;
 return {items:rows,metrics:totals[0],categories:counts,pages,trends,total:count[0]?.total||0,page:p};
}
export async function updateFeedback(payload,owner,sql=query()){
 const reference=String(payload?.referenceId||'');if(!/^VM-FB-\d{4}-[A-F0-9]{12}$/.test(reference))throw new TrackError(400,'Invalid feedback reference.','FEEDBACK_REF');
 const rows=await sql`SELECT * FROM portfolio_feedback WHERE reference_id=${reference} LIMIT 1`,record=rows[0];if(!record)throw new TrackError(404,'Feedback not found.','FEEDBACK_NOT_FOUND');
 if(payload.action==='reply'){
 const message=typeof payload.message==='string'?payload.message.trim():'';if(!record.email||message.length<2||message.length>4000)throw new TrackError(400,'A reply email and message are required.','FEEDBACK_REPLY');
 const sent=await sendResend({to:record.email,replyTo:'connect@vamsimarripudi.me',subject:'Re: Feedback '+reference,text:message+'\n\nReference: '+reference,html:emailShell({preheader:'Reply to your website feedback',body:'<tr><td style="padding:30px;white-space:pre-wrap">'+escapeHtml(message)+'</td></tr>'}),idempotencyKey:'feedback-reply-'+createHash('sha256').update(reference+message).digest('hex')});
 await sql`INSERT INTO portfolio_feedback_activity(feedback_id,event_type,actor,detail) VALUES(${record.id},'reply.accepted',${owner.owner_email},${JSON.stringify({providerMessageId:sent,message})}::jsonb)`;return {message:'Email provider accepted the reply; inbox delivery is not confirmed.'};
 }
 if(payload.action!=='update'||!statuses.includes(payload.status)||!priorities.includes(payload.priority))throw new TrackError(422,'Invalid status or priority.','FEEDBACK_STATE');
 await sql`WITH changed AS (UPDATE portfolio_feedback SET status=${payload.status},priority=${payload.priority},updated_at=NOW() WHERE id=${record.id} RETURNING id) INSERT INTO portfolio_feedback_activity(feedback_id,event_type,actor,detail) SELECT id,'feedback.updated',${owner.owner_email},${JSON.stringify({from:record.status,to:payload.status,priority:payload.priority})}::jsonb FROM changed`;return {message:'Feedback updated.'};
}
export async function cleanupFeedback(sql=query()){await sql`DELETE FROM portfolio_feedback WHERE created_at<NOW()-INTERVAL '12 months'`;await sql`DELETE FROM portfolio_feedback_throttle WHERE bucket_started_at<NOW()-INTERVAL '48 hours'`}
