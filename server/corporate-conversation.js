import {TrackError,assertSameOrigin,json} from '../api/lib/track.js';
export const CORPORATE_INTAKE='https://kraviaprivatelimited.com/api/enquiries';
export async function submitCorporate(req,res,entry,transport=fetch){
 try{assertSameOrigin(req);const response=await transport(CORPORATE_INTAKE,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},redirect:'error',signal:AbortSignal.timeout(12000),body:JSON.stringify({requestId:entry.requestId,name:entry.name,email:entry.email,category:entry.reason,organisation:entry.answers.organisation||entry.answers.fund||undefined,message:'Purpose: '+entry.spec.name+'\n\n'+entry.message,privacyAcknowledged:'true'})});
 const result=await response.json().catch(()=>({}));
 if(!response.ok||!/^KRV-[A-F0-9]{24}$/.test(result.reference||''))return json(res,response.status===429?429:503,{ok:false,message:'KRAVIA intake could not confirm receipt. Please retry or use the official company contact page.'});
 return json(res,201,{ok:true,referenceId:result.reference,channel:'kravia',confirmationSent:null,message:'KRAVIA has recorded your enquiry. Keep the reference for follow-up.'});
 }catch(error){return json(res,error instanceof TrackError?error.status:503,{ok:false,message:'KRAVIA intake could not confirm receipt. Please retry or use the official company contact page.'})}
}