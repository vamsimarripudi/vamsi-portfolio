// Approved corporate public catalogue: corporate repository ad0752e.
export const COMPANY_SITE='https://kraviaprivatelimited.com';
export const PRODUCTS=[{id:'vidyaluma',name:'VidyaLuma',status:'Active',description:'School intelligence and operations platform.'},{id:'nicerole',name:'Nice Role',status:'Public beta',description:'Recruitment operations software.'},{id:'yukta',name:'YUKTA',status:'Coming soon',description:'Healthcare operating platform.'},{id:'vorio',name:'VORIO',status:'Coming soon',description:'Field-service dispatch and execution.'}].map(p=>({...p,href:COMPANY_SITE+'/products/'+p.id}));
const f=(id,label,type='text',required=true,options=[],max=120)=>({id,label,type,required,options,max});
const name=f('name','Name','text',true,[],100),email=f('email','Email','email',true,[],254),optionalEmail=f('email','Email (optional)','email',false,[],254),optionalName=f('name','Name or nickname','text',false,[],100),org=f('organisation','Organization','text',true,[],160);
const detail=(id,label,required=true)=>f(id,label,'textarea',required,[],1000),choice=(id,label,options)=>f(id,label,'select',true,options),link=(id,label)=>f(id,label,'url',false,[],300),product=choice('product','Product',[...PRODUCTS.map(x=>x.name),'Not sure yet']);
export const CONVERSATIONS=[
 {id:'collaboration',channel:'personal',name:'Collaborate',icon:'handshake',reason:'Collaboration',intro:'Tell me what you are building.',fields:[name,email,f('project','Project or initiative'),choice('collabType','Collaboration type',['Open source','Product collaboration','Research','Other']),detail('contribution','Proposed contribution'),link('projectLink','Project link (optional)')]},
 {id:'technology',channel:'personal',name:'Talk technology',icon:'code',reason:'Technical conversation',intro:'Start with the technical problem.',fields:[name,email,f('topic','Technical topic'),f('stack','Technology stack (optional)','text',false),detail('question','Your question'),link('repository','Repository link (optional)')]},
 {id:'corner',channel:'personal',name:'Vamsi’s Corner',icon:'book',reason:'Vamsi’s Corner',intro:'Reflect on a story or journal.',fields:[optionalName,f('story','Story or Journal title (optional)','text',false),detail('thoughts','Your thoughts'),optionalEmail]},
 {id:'hello',channel:'personal',name:'Just say hello',icon:'coffee',reason:'Just say hello',intro:'A short note is enough.',fields:[optionalName,detail('message','Message'),optionalEmail]},
 {id:'pakkafollow',channel:'personal',name:'PakkaFollow',icon:'package',reason:'PakkaFollow Enquiry',intro:'Product, support or billing.',fields:[name,email,choice('kind','Enquiry type',['Product enquiry','Support','Billing']),f('reference','Reference (optional)','text',false),detail('issue','Issue or question')]},
 {id:'demo',channel:'kravia',name:'Request a demo',icon:'monitor',reason:'Product enquiry',intro:'Explore the right product for your organization.',fields:[name,email,org,product,f('preferredDate','Preferred demo date (optional)','date',false),detail('requirements','Business requirements')]},
 {id:'sales',channel:'kravia',name:'Product enquiry',icon:'layers',reason:'Product enquiry',intro:'Share the operational need and size.',fields:[name,email,org,product,choice('size','Organization size',['1–10','11–50','51–200','201–1000','1000+']),detail('problem','Business problem')]},
 {id:'partnership',channel:'kravia',name:'Strategic partnership',icon:'handshake',reason:'Partnership',intro:'Outline the partnership opportunity.',fields:[org,name,email,link('website','Company website (optional)'),choice('kind','Partnership type',['Technology','Distribution','Research','Integration','Other']),detail('proposal','Proposed opportunity')]},
 {id:'investment',channel:'kravia',name:'Investor relations',icon:'chart',reason:'Investor relations',intro:'Investment focus and discussion objective.',fields:[name,email,f('fund','Firm or fund'),choice('focus','Investment focus',['Seed / early stage','Growth','Strategic investment','Other']),detail('objective','Discussion objective')]},
 {id:'support',channel:'kravia',name:'Customer support',icon:'headphones',reason:'Customer support',intro:'Describe the issue without sensitive data.',fields:[name,email,product,choice('kind','Issue category',['Access','Technical issue','Billing','Other']),f('reference','Ticket reference (optional)','text',false),detail('issue','Issue description')]},
 {id:'media',channel:'kravia',name:'Media & events',icon:'mic',reason:'Media / corporate enquiry',intro:'Tell us about the publication or event.',fields:[name,email,f('publication','Publication or event'),choice('kind','Request type',['Interview','Speaking invitation','Company information','Other']),f('preferredDate','Proposed date (optional)','date',false),detail('details','Request details')]}
];
export function conversationFields(spec,answers={}){
 if(!spec)return [];
 return [...spec.fields,...(spec.channel==='kravia'&&['demo','sales'].includes(spec.id)&&answers.product==='VidyaLuma'?[choice('schoolSize','School size',['Under 250 students','250–500 students','501–1000 students','1000+ students']),choice('schoolNeed','Priority workflow',['Attendance','Academic records','Communication','School operations','Other'])]:[])];
}
export const FEEDBACK=[
 {id:'experience',name:'Experience',icon:'smile',fields:[choice('rating','Satisfaction',['1','2','3','4','5']),choice('navigation','Ease of navigation',['Difficult','Okay','Easy']),detail('suggestion','Suggestions (optional)',false)]},
 {id:'design',name:'Design & motion',icon:'palette',fields:[choice('rating','Visual rating',['1','2','3','4','5']),choice('motion','Animation quality',['Too much','Balanced','Too little']),detail('improvement','Preferred improvement')]},
 {id:'bug',name:'Report an issue',icon:'alert',fields:[choice('issueType','Issue type',['Layout','Broken link','Interaction','Performance','Other']),detail('description','What went wrong?'),detail('steps','Steps to reproduce (optional)',false)]},
 {id:'idea',name:'Suggest an idea',icon:'bulb',fields:[detail('feature','Proposed feature'),detail('benefit','Expected benefit'),choice('importance','Importance',['Nice to have','Useful','Important'])]},
 {id:'content',name:'Content',icon:'book',fields:[f('page','Page or article'),choice('rating','Relevance',['1','2','3','4','5']),detail('correction','Correction or suggestion')]},
 {id:'appreciation',name:'Appreciation',icon:'heart',fields:[detail('message','What did you enjoy?')]}
];
export const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export const validEmail=v=>typeof v==='string'&&v.length<=254&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)&&!/[\r\n]/.test(v);
export function validateFields(fields,answers){
 const errors={},clean={};
 if(!answers||typeof answers!=='object'||Array.isArray(answers))return {ok:false,errors:{form:'Invalid answers.'},answers:{}};
 const known=new Set(fields.map(x=>x.id));if(Object.keys(answers).some(k=>!known.has(k)))errors.form='Unexpected fields.';
 for(const field of fields){const v=typeof answers[field.id]==='string'?answers[field.id].trim():'';
 if(!v&&field.required)errors[field.id]='Please complete this field.';else if(v.length>field.max)errors[field.id]='Too long.';else if(v&&field.type==='email'&&!validEmail(v))errors[field.id]='Enter a valid email.';else if(v&&field.type==='select'&&!field.options.includes(v))errors[field.id]='Choose a listed option.';else if(v&&field.type==='textarea'&&v.length<3)errors[field.id]='Please add a little more detail.';else if(v&&field.type==='url'){try{const u=new URL(v);if(!['http:','https:'].includes(u.protocol)||u.username||u.password)throw Error()}catch{errors[field.id]='Enter an HTTP or HTTPS link.'}}else if(v&&field.type==='date'&&(!/^\d{4}-\d{2}-\d{2}$/.test(v)||Number.isNaN(Date.parse(v))||new Date(v).toISOString().slice(0,10)!==v))errors[field.id]='Choose a valid date.';
 if(v)clean[field.id]=v}
 return {ok:Object.keys(errors).length===0,errors,answers:clean};
}
export function validateConversation(payload){
 const spec=CONVERSATIONS.find(x=>x.id===payload?.purpose&&x.channel===payload?.channel);
 if(!spec||payload.schemaVersion!==1||payload.acknowledged!==true||!UUID.test(payload.requestId||'')||payload.company)return {ok:false,errors:{form:'Select a purpose and acknowledge the privacy notice.'}};
 const fields=conversationFields(spec,payload.answers),result=validateFields(fields,payload.answers);if(!result.ok)return result;
 const answers=result.answers,message=(answers.organisation?'Organization: '+answers.organisation+'\n\n':'')+fields.filter(x=>!['name','email','organisation'].includes(x.id)&&answers[x.id]).map(x=>x.label+': '+answers[x.id]).join('\n\n');
 const reason=spec.id==='pakkafollow'?'PakkaFollow '+(answers.kind==='Product enquiry'?'Enquiry':answers.kind):spec.reason;
 if(message.length<3||message.length>(spec.channel==='kravia'?3900:2000))return {ok:false,errors:{form:'Please shorten the combined answers.'}};
 if(spec.channel==='kravia'&&(answers.name||'').length<2)return {ok:false,errors:{name:'Enter at least two characters.'}};
 return {ok:true,spec,answers,reason,name:answers.name||'Anonymous visitor',email:answers.email||'',message,requestId:payload.requestId};
}
export function feedbackFields(spec,anonymous=true){return spec?[...spec.fields,...(anonymous?[]:[optionalName,optionalEmail])]:[]}
export function validateFeedback(payload){
 const spec=FEEDBACK.find(x=>x.id===payload?.category);
 if(!spec||payload.schemaVersion!==1||!UUID.test(payload.requestId||'')||payload.acknowledged!==true||payload.company||typeof payload.anonymous!=='boolean')return {ok:false,errors:{form:'Invalid feedback submission.'}};
 const result=validateFields(feedbackFields(spec,payload.anonymous),payload.answers);if(!result.ok)return result;
 const c=payload.context;let page=null,device=null;
 if(c?.include===true){if(typeof c.page==='string'&&/^\/(?:about|work(?:\/[a-z0-9-]+)?|now|kravia|uses|writing(?:\/[a-z0-9-]+)?|engineering|lab|resume|journey|contact|changelog|faq)?$/.test(c.page))page=c.page;if(['mobile','tablet','desktop'].includes(c.device))device=c.device}
 const {name,email,...answers}=result.answers;
 return {ok:true,spec,answers,name:payload.anonymous?'':name||'',email:payload.anonymous?'':email||'',page,device,requestId:payload.requestId};
}
