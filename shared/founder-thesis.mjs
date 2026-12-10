// CTO-approved public strategic thesis, 10 December 2026.
// Official company facts: KRAVIA corporate-content.ts, blob d230833edccff816255aaec97731468b363171f9.
// Product catalogue and original brand remain sourced from shared/experience.mjs.
import {COMPANY_SITE,PRODUCTS} from './experience.mjs';
import {CHARTER_CHAPTERS,CHARTER_QUESTIONS} from './kravia-charter.mjs';
export const THESIS={
 version:'4.5',date:'10 December 2026',author:'Vamsi Marripudi',
 legalName:'KRAVIA PRIVATE LIMITED',incorporation:'1 July 2026',
 title:'The KRAVIA Thesis',
 description:'A CTO-led explanation of why KRAVIA exists, its product and AI philosophy, and the strategic direction for 2026–2031.',
 target:'₹500 crore',targetDate:'November 2031',
 targetNote:'A company strategic valuation ambition, not the company’s present valuation, a financial forecast, a guarantee of returns or an investment offer.',
 schoolTarget:'100 schools',schoolNote:'Initial onboarding ambition for the first 12 months of the school adoption programme. Not a statement of existing customers.',
 scopeNote:'Company facts and the published catalogue come from the official corporate source. The CTO’s philosophy, roadmap and targets express intended direction. They are not claims of achieved performance.',
 companyUrl:COMPANY_SITE
};
export const ROADMAP=[
 {id:'foundation',year:'2026–2027',title:'Foundation & market validation',focus:'Prove usefulness before pursuing scale.',body:'Concentrate on a small number of well-defined workflows, led by school operations. Learn from real customers, establish onboarding and support, and prove that recurring product revenue can cover the direct cost of serving customers.',priorities:['Validate the first market','Deliver dependable product workflows','Build repeatable onboarding and feedback'],gate:'Evidence of repeat usage, customer willingness to pay and manageable delivery cost.'},
 {id:'commercial',year:'2027–2028',title:'Commercial expansion',focus:'Make adoption repeatable.',body:'Improve renewals, product reliability and customer acquisition efficiency. Develop a repeatable go-to-market motion and test appropriate distribution partnerships. Extend the catalogue only where an operating need and commercial case are established.',priorities:['Improve activation and retention','Strengthen support and distribution','Measure recurring revenue and unit economics'],gate:'Repeatable acquisition, improving retention and sustainable contribution margins.'},
 {id:'intelligence',year:'2028–2029',title:'Intelligence at scale',focus:'Turn validated AI use cases into reusable capabilities.',body:'Invest in evaluated intelligence layers that assist real workflows: contextual retrieval, bounded agents, structured extraction and multimodal interpretation where appropriate. Standardize permission checks, evaluation, failure handling and cost controls across products without mixing customer data.',priorities:['Reusable AI infrastructure','Measured quality and cost per successful task','Expand validated products and markets'],gate:'AI produces measurable improvements over a conventional baseline within defined risk and cost limits.'},
 {id:'international',year:'2029–2030',title:'International positioning',focus:'Compete through product value, not geography.',body:'Pursue international recurring product revenue only where customer demand, localization, support and compliance can be sustained. Develop partnerships that improve access to the right markets while preserving ownership of the core product.',priorities:['Validate international demand','Adapt pricing and market delivery','Establish appropriate enterprise partnerships'],gate:'Repeatable international sales, renewal evidence and viable local operating economics.'},
 {id:'institutional',year:'2030–2031',title:'Institutional maturity',focus:'Build a company that can endure beyond any individual leader.',body:'Aim for a sustainable multi-product business with clear leadership ownership, financial discipline, dependable infrastructure and mature governance. Review the ₹500 crore valuation ambition in the context of demonstrated commercial performance and market conditions, not a manufactured valuation calculation.',priorities:['Resilient leadership and governance','Sustainable growth and capital allocation','Evaluate the long-term valuation ambition'],gate:'Independent evidence of operating performance, durable revenue and credible enterprise value.'}
];
export const TARGETS=[
 {name:'School adoption',target:THESIS.schoolTarget,measurement:'Activated schools, verified onboarding completion and sustained usage.',note:THESIS.schoolNote},
 {name:'Company valuation',target:THESIS.target+' by '+THESIS.targetDate,measurement:'Review against operating results and appropriate independent valuation evidence.',note:THESIS.targetNote},
 {name:'Revenue',target:'Sustainable recurring revenue',measurement:'Monthly and annual recurring revenue, collections, renewals and revenue concentration.'},
 {name:'International business',target:'Recurring foreign-currency product revenue',measurement:'Revenue from validated international product customers; no assumed market share.'},
 {name:'Profitability',target:'Positive, sustainable unit economics',measurement:'Contribution margin, cost to serve, customer acquisition cost and payback.'},
 {name:'Customer retention',target:'Long-term customer value',measurement:'Cohort renewals, churn, activation and meaningful product usage.'},
 {name:'AI capability',target:'Reliable, useful intelligence',measurement:'Task-level quality, failure rate, cost and human-review outcomes against a baseline.'},
 {name:'Product reliability',target:'Dependable software operations',measurement:'Availability, recovery time, incident recurrence, security and accessibility.'},
 {name:'Intellectual property',target:'Proprietary platforms and reusable technology',measurement:'Owned product capabilities, tested reusable components and clear licensing boundaries.'}
];
export const AI_STEPS=[
 ['Understand the work','Observe the actual operational problem, users, inputs, exceptions and consequences.'],
 ['Build reliable foundations','Establish clear workflows, data quality, authorization, deterministic rules and recovery paths.'],
 ['Add bounded intelligence','Use evaluated AI to interpret information, retrieve context or automate a narrowly defined task where it adds value.'],
 ['Retain human oversight','Keep material decisions reviewable; require authorization for consequential actions and retain a correction path.'],
 ['Measure the outcome','Compare task success, time, cost, safety and customer value with a non-AI baseline. Improve or remove the feature if evidence is weak.']
];
export const BUSINESS_MODELS=[
 ['Software subscriptions','Recurring access to a maintained product, with pricing that reflects customer value and cost to serve.'],
 ['Enterprise licensing','License established capabilities to organizations whose security, support and deployment needs can be met.'],
 ['Premium intelligence','Offer additional AI capacity or specialist automation when measurable value justifies its cost.'],
 ['Product extensions','Provide optional modules, integrations and expansion capabilities within the product rather than unrelated one-off projects.'],
 ['International product sales','Adapt validated products to suitable markets with sustainable pricing, localization and compliance.']
];
export const CHAPTERS=[
 {id:'origin',title:'A letter from the CTO',nav:'The origin story',label:'CTO perspective',lead:'Not just a company. A long-term commitment.',paragraphs:[
 'I did not want to build a company that simply delivers software and moves on to the next project. I wanted to build a company that owns its technology, understands real operational problems, creates useful products and continuously improves them.',
 'KRAVIA was incorporated in India on 1 July 2026. Its creation marks a decision to build an enduring product business, rather than judge success by how much code is shipped. The difficult work is understanding why an institution struggles, designing a dependable solution, earning trust and supporting that solution over time.',
 'My role as CTO is to connect product direction with engineering, technology strategy and accountable operation. The ambition is not to build everything at once. It is to choose problems that matter, learn from evidence and invest in products that can continue serving customers beyond a single project or release.'
 ],quote:'Build what matters. Own what we build. Improve what people depend on.'},
 {id:'purpose',title:'Why KRAVIA exists',nav:'Why we exist',label:'CTO perspective',lead:'Make sophisticated technology practical.',paragraphs:[
 'Many operational problems are not caused by the absence of technology. They arise when information is scattered, repeated work is unavoidable, roles are unclear or existing tools do not match the way people actually work. Adding another dashboard does not necessarily solve those problems.',
 'KRAVIA’s product direction begins with the work itself: who is responsible, what information is needed, where errors occur and what a better result would look like. Software should reduce friction and make important decisions easier to understand and review.',
 'Owning proprietary platforms makes it possible to improve a common product over time. Feedback, reliability improvements, shared engineering and thoughtful pricing can benefit multiple customers, rather than being recreated from scratch for every engagement. Building from India is the starting point; competitive product quality and customer value are the ambition, wherever a validated market exists.'
 ],quote:'A product is useful when it improves the work, not merely when it looks advanced.'},
 {id:'vision',title:'Mission, vision & purpose',nav:'Mission and vision',label:'Official direction and CTO perspective',lead:'A scalable portfolio of independently branded products.',paragraphs:[
 'The official company mission is to develop and operate proprietary software platforms that simplify important work for the people using them. Its vision is a scalable portfolio of independently branded software products, built for long-term usefulness and accountable operation.',
 'The CTO’s long-term interpretation of that vision is a globally competitive technology company with useful products, intelligent infrastructure, durable commercial economics and governance capable of supporting growth. Global competitiveness does not mean announcing a global footprint before it exists. It means building to a standard that can earn trust in different markets.',
 'The purpose is practical: reduce operational complexity, give people clearer information, and deliver systems that remain useful as organizations evolve. Each product must justify its place through customer outcomes, responsible engineering and an economically viable model.'
 ],quote:'Usefulness, trust and durability are the tests of the vision.'},
 {id:'ai',title:'Why artificial intelligence?',nav:'AI philosophy',label:'CTO perspective',lead:'Intelligence is a capability, not a marketing label.',paragraphs:[
 'Conventional software is excellent at deterministic tasks: recording transactions, enforcing permissions, calculating results and following known business rules. AI is valuable when the task involves ambiguity, unstructured information, language, images or patterns that are difficult to express as fixed rules. The two approaches should complement each other.',
 'Contextual retrieval can help a user find relevant information; structured extraction can turn documents into usable inputs; multimodal models can interpret text and images; and bounded agents can coordinate approved actions. These are engineering tools, not proof that a product is intelligent or effective. Each use case needs a clear purpose, permissions, a baseline and a way to detect failure.',
 'A reliable AI system must handle uncertainty. It should not invent facts when information is unavailable, bypass tenant boundaries or make high-impact decisions without appropriate review. Material actions need authorization, traceability and recovery. Sensitive educational and institutional workflows require particular care; the human remains accountable for consequential decisions.',
 'The commercial test matters as much as the technical test. Model cost, latency, task quality and the burden of review can erase an apparent productivity gain. Measure cost per successful task and whether the customer’s work actually improves. If a conventional workflow is more reliable or economical, use it. If an AI feature does not improve the outcome, change it or remove it.'
 ],quote:'Use conventional software where it is sufficient. Use AI where it creates demonstrably better outcomes.'},
 {id:'products',title:'Why multiple products?',nav:'Product philosophy',label:'Published catalogue and proposed architecture',lead:'Independent products. Shared engineering principles.',paragraphs:[
 'KRAVIA currently presents VidyaLuma in this portfolio. Schools have distinct administrative and academic workflows, responsibilities and operating constraints. Focused product decisions allow a clear customer proposition and accountable operations. The broader strategy supports independent products when future demand and capability justify them.',
 'The rationale for a portfolio is not to accumulate product names. A new product should have a clearly evidenced problem, a reachable market, a sustainable price, the capacity to support it and a defensible reason to build. If those conditions are missing, the right decision may be to narrow scope, defer or discontinue the initiative.',
 'A proposed shared foundation can reduce repeated engineering effort: identity, observability, security controls, data infrastructure, delivery tooling and evaluated AI components. Reuse must respect tenant and product boundaries. Shared technology does not mean sharing private records between products or implying that a planned integration already exists.'
 ],quote:'Build distinct solutions around real work; share capabilities only where reuse is justified.'},
 {id:'business',title:'How the company creates commercial value',nav:'Business and revenue',label:'Intended commercial model',lead:'Product ownership and recurring revenue.',paragraphs:[
 'KRAVIA’s stated commercial direction is subscriptions and software licensing for its own products. Customers should pay for a capability that remains useful over time, with dependable updates and appropriate support. Revenue growth should be assessed alongside renewals, collections, cost to serve and operational capacity.',
 'Premium modules and AI capabilities can extend the value of an existing product when customers need them. Enterprise licensing and international product sales may provide additional paths, subject to validated demand, workable implementation and responsible contractual commitments. These are directions to evaluate, not claims that all revenue streams already exist.',
 'Sustainable unit economics mean accounting for more than infrastructure: onboarding, support, acquisition, human review, model usage, payment costs and ongoing development all matter. Pricing should be based on the value and total cost of the product, not temporary promotional cloud credits or unsupported revenue assumptions.'
 ],quote:'Recurring revenue must be earned repeatedly through recurring value.'},
 {id:'roadmap',title:'Five years of deliberate progress',nav:'Five-year roadmap',label:'Forward-looking strategic roadmap',lead:'2026–2031 · evidence before expansion.',paragraphs:[
 'The five-year horizon is a strategic sequence rather than a promise that every stage will be completed on a fixed date. Start with foundation and validation, then strengthen commercial delivery, evaluate reusable intelligence, pursue appropriate international markets and mature into an institution that can sustain its products.',
 'Each stage has a decision gate. Expansion should be supported by evidence of adoption, reliability, customer economics and team capacity, not by the desire to announce a larger roadmap. If evidence changes, the schedule and product investment should change with it.'
 ],quote:'The roadmap is a direction of travel. Evidence determines the pace.'},
 {id:'targets',title:'Targets, measurement & accountability',nav:'Targets and accountability',label:'Company ambitions — not achieved results',lead:'A ₹500 crore valuation ambition by November 2031.',paragraphs:[
 'The ₹500 crore valuation ambition is an aspirational five-year goal, not an assessment of what the company is worth today. An initial 100-school onboarding ambition is a target for the school adoption programme, not a claim of existing customers. The usefulness of both targets is to focus attention on the operating work required to build a durable business.',
 'Valuation is an outcome of operating performance, future expectations, risk and market conditions. It cannot be created by assigning an arbitrary multiple to an unverified revenue figure. We should track actual financial performance, retention, customer acquisition efficiency, product reliability and AI outcomes; set numerical operating commitments only after the underlying financial model and evidence are approved.',
 'Review progress using actual records and distinguish targets from results. A missed target should lead to an honest explanation and revised decisions, not invented milestones or inflated dashboards. No annual revenue, market-share, customer-count or profitability projection is asserted here beyond the approved ambitions.'
 ],quote:'Publish what can be substantiated. Label what is still an ambition.'},
 {id:'trust',title:'Technology, trust & institutional discipline',nav:'Technology and trust',label:'CTO principles',lead:'Reliability is part of the product.',paragraphs:[
 'A long-term software company has to treat security, privacy, accessibility and observability as product requirements. Design with clear access boundaries, least privilege, careful data handling, documented recovery and accountable changes. Verify those controls rather than relying on labels such as enterprise-grade or AI-powered.',
 'Build systems that can explain failures, support correction and survive change. Track useful engineering and customer outcomes, prioritize incidents by impact, and invest in maintainable interfaces and infrastructure. Avoid locking customers into unclear data practices; apply the actual terms and controls of the relevant product.',
 'A technology product company should gradually distribute decision-making, document ownership and establish clear financial and operational governance. The goal is to create a team that can challenge assumptions, learn from customers and operate responsibly without every routine decision requiring a single leader. These principles express an intended standard, not a certification or claim of completed controls.'
 ],quote:'Trust is earned through consistent behavior, transparent boundaries and accountable operations.'},
 {id:'questions',title:'Ask the CTO',nav:'CTO questions',label:'Reviewed explanatory library',lead:'Direct answers to the questions a company should be able to explain.',paragraphs:[
 'The questions below cover company identity, strategic purpose, AI, products, economics, competition, growth, governance, engineering, working culture, corporate values, human-centered technology, business impact and corporate responsibility. They explain the CTO’s direction and the published company model, not individualized investment advice or commitments to a specific customer.',
 'The official KRAVIA website and relevant product documentation remain the authoritative sources for current availability, commercial terms and company policies. Use the corporate Conversation Studio for specific business questions.'
 ]},
 ...CHARTER_CHAPTERS
];
const group=(id,title,items)=>({id,title,items:items.map(([question,answer],index)=>({id:id+'-'+(index+1),question,answer}))});
export const QUESTION_GROUPS=[
 group('company','Company identity',[
 ['What is KRAVIA PRIVATE LIMITED?','An independent Indian software product company incorporated on 1 July 2026. Its published direction is developing and operating its own technology platforms, led by VidyaLuma for schools.'],
 ['Why did you start KRAVIA?','To build and own technology that addresses operational problems, earns recurring value and can improve across successive releases. The aim is an enduring product company rather than a succession of unrelated software projects.'],
 ['Is KRAVIA a service company?','Its declared direction is product-based: proprietary platforms, subscriptions and software licensing. The CTO’s personal work remains separate. This is a description of company positioning, not a claim about every commercial arrangement.'],
 ['Why build from India?','The company’s ambition is to build globally competitive products from India. Location is the starting point; product quality, useful outcomes, reliability and commercial sustainability determine whether that ambition succeeds.'],
 ['What does KRAVIA own?','The direction is to develop and operate proprietary software products and reusable engineering capabilities. The specific rights, licenses and customer data obligations depend on the actual product and contractual terms.'],
 ['Is this page the official corporate website?','No. It is the CTO’s personal explanatory thesis. kraviaprivatelimited.com is the official corporate website; refer to it for current company information, product terms and official communications.']
 ]),
 group('purpose','Purpose and vision',[
 ['What problem is KRAVIA trying to solve?','Reduce operational complexity where scattered information, repetitive tasks and unclear responsibilities make important work difficult. Each product should start with a particular institution’s workflow and measurable outcome.'],
 ['What is the mission?','Develop and operate proprietary software platforms that simplify important work for the people using them.'],
 ['What is the long-term vision?','A scalable portfolio of independently branded software products, built for long-term usefulness and accountable operation. The company’s ambition is to become globally competitive through product value and commercial sustainability.'],
 ['Why focus on useful products rather than feature count?','A feature has value only when it improves a real task or outcome. Measure whether customers can complete meaningful work more reliably, more efficiently or with better understanding.'],
 ['What does success mean beyond revenue?','Useful products, durable customer relationships, reliable engineering, responsible decisions and a company capable of operating sustainably. Revenue is necessary but not a substitute for these outcomes.'],
 ['How should the company respond when assumptions fail?','Review the evidence, identify which assumption was wrong and decide whether to improve, narrow, reposition or discontinue the work. Do not protect a roadmap simply because it was announced.']
 ]),
 group('ai','AI and intelligence',[
 ['Why is AI important to KRAVIA?','Language, documents, images and uncertain inputs can be difficult to handle using only fixed rules. Evaluated AI can help interpret information, reduce repetitive work and assist decisions when reliable data and workflow foundations exist.'],
 ['Will every product use AI?','Not necessarily. Conventional software is preferable when deterministic rules solve the problem reliably. Add AI only when a specific use case can demonstrate better outcomes within acceptable cost and risk.'],
 ['What is an AI agent in the KRAVIA thesis?','A bounded software component that can use context and approved tools to complete a defined task. It should have explicit permissions, monitored actions, evaluation, human review where needed and a safe way to stop or correct work.'],
 ['How will KRAVIA evaluate AI?','Compare each use case with a conventional baseline using representative tasks, expected outputs, failure cases, task success, latency, model cost and the amount of human review needed. Avoid general accuracy claims without task-level evidence.'],
 ['What if the AI makes a mistake?','Design for uncertainty and failure: show limitations, preserve review and correction paths, restrict consequential actions and avoid treating a generated answer as proof. The appropriate controls depend on the actual product and risk.'],
 ['Will AI replace human decisions?','The stated direction is assistance and bounded automation, with human accountability for consequential decisions. Education and other sensitive institutional use cases deserve particular care around oversight, privacy and fairness.']
 ]),
 group('products','Product ecosystem',[
 ['Why does KRAVIA build multiple products?','Different industries have different workflows and risks. Independently branded products can solve a distinct problem with focused product decisions, while appropriate common engineering capabilities reduce repeated work.'],
 ['Which products are in the published catalogue?','VidyaLuma is the only product featured in this portfolio’s KRAVIA catalogue. Check the official VidyaLuma and KRAVIA websites for current features, commercial availability and terms.'],
 ['What is VidyaLuma?','The published school intelligence and operations platform, intended to help schools coordinate administrative and academic workflows. The initial onboarding ambition is 100 schools; this is not a current customer count.'],
 ['Why is VidyaLuma the current product focus?','A focused school operations platform allows engineering, onboarding and support to address a clearly defined institutional need. Future initiatives should be introduced only when their value and readiness can be demonstrated.'],
 ['Does the broader product strategy mean additional products are available now?','No. This portfolio currently showcases VidyaLuma only. Future product opportunities are evaluated on evidence and should not be presented as existing products before they are approved for publication.'],
 ['How does a product earn a place in the portfolio?','Establish a real problem, reachable customers, evidence of willingness to pay, a viable cost structure and the ability to maintain and support the product. A named initiative is not automatically a validated product.']
 ]),
 group('business','Business and economics',[
 ['How does KRAVIA intend to make money?','Primarily through recurring software subscriptions and licensing of its own products. Optional premium intelligence and product extensions are directions to evaluate where they improve the customer’s outcome.'],
 ['Why recurring revenue?','Useful software requires ongoing maintenance, security, support and improvements. A recurring model can align the company with long-term customer value, provided the price and service remain justified.'],
 ['What is the pricing philosophy?','Price around customer value and total cost to serve. Use the actual product pricing and contract for any purchase; this thesis does not establish a new rate or entitlement.'],
 ['How should KRAVIA measure unit economics?','Account for infrastructure, model usage, onboarding, payment costs, support, acquisition and the direct cost of delivering a successful outcome. Review contribution margin and acquisition payback against real evidence.'],
 ['Is profitability more important than growth?','The CTO’s direction is sustainable growth. Growth that depends on permanently unfavorable customer economics is not a durable business model; profitability and retention need to be considered alongside expansion.'],
 ['Are these revenue forecasts?','No. The thesis explains intended commercial models and measurement principles. It does not present annual revenue, profit, market share or customer projections without an approved financial model.']
 ]),
 group('competition','Competition and market strategy',[
 ['How will KRAVIA compete with established companies?','Focus on a clearly understood workflow, product usability, reliability and measurable customer value. Test differentiation with real customers rather than asserting superiority without evidence.'],
 ['What makes a product defensible?','Useful product knowledge, reliable engineering, sustained customer trust, responsible data practices and the ability to improve based on evidence. Defensibility is earned over time, not established by a slogan.'],
 ['Will KRAVIA compete on price?','Pricing is one part of the value proposition. Sustainable economics, the full cost of delivery and the customer’s outcomes matter more than being the lowest-priced option.'],
 ['How are new markets selected?','Evaluate the problem, demand, buyer, distribution path, competition, support burden, localization, legal requirements and achievable economics before committing to expansion.'],
 ['What is the role of partnerships?','Appropriate partnerships can strengthen distribution, integration or product reach. They should have clear roles, commercial value, data boundaries and accountability. This does not imply any unverified partnership is active.'],
 ['How will customer feedback influence the product?','Treat feedback as evidence alongside observed usage, reliability data and commercial results. Prioritize recurring problems by impact, validate proposed fixes and avoid promising every requested feature.']
 ]),
 group('future','Five-year direction',[
 ['What is the five-year roadmap?','Foundation and market validation in 2026–2027; commercial expansion in 2027–2028; intelligence at scale in 2028–2029; international positioning in 2029–2030; and institutional maturity in 2030–2031. These stages are contingent on evidence.'],
 ['What is the ₹500 crore ambition?','A company strategic valuation ambition for approximately November 2031. It is not the current company valuation, a forecast, an investment offer or a guarantee of returns. Actual valuation depends on demonstrated performance, risk and market conditions.'],
 ['What is the initial school target?','100 schools during the first 12 months of the school onboarding programme. It is an onboarding ambition, not a statement of customers already acquired, paid subscriptions or completed integrations.'],
 ['Will the company pursue international markets?','Yes, international product revenue is a strategic direction to validate. Expansion depends on customer demand, local compliance, localization, support capacity and sustainable commercial economics.'],
 ['What if the five-year roadmap changes?','Reassess the sequence using customer evidence, technical capability, commercial results and operating capacity. The roadmap guides decisions; it is not a commitment to dates irrespective of evidence.'],
 ['How will progress be reported?','Separate verified company facts and achieved results from planned stages and ambitions. Review recurring revenue, adoption, retention, reliability, AI evaluation, cost and governance using actual records rather than fabricated milestones.']
 ]),
 group('governance','Governance and trust',[
 ['How should customer data be handled?','Use appropriate purpose limitations, access boundaries, retention and security controls for the relevant product. Read the actual product policy and terms for current practices; the thesis states intended principles, not a certification.'],
 ['What does responsible AI mean?','A defined purpose, appropriate evaluation, clear limitations, controlled access, human review for consequential decisions and a correction path. Responsibility cannot be delegated to a model.'],
 ['How should security incidents be managed?','Detect, assess, contain and resolve incidents according to the applicable product process. Learn from failures and verify improvements. This describes an intended engineering standard, not a guarantee that incidents cannot occur.'],
 ['What about student and institutional privacy?','Sensitive information requires careful purpose and role boundaries, appropriate consent or legal authority where required, and controls proportionate to risk. Product-specific policies and applicable requirements must govern actual use.'],
 ['Will the company disclose every internal financial detail?','No. Public communication should explain the strategy and substantiated facts while protecting legitimate confidentiality, personal information and sensitive operational details. Appropriate disclosures belong in authorized channels.'],
 ['Is the CTO’s thesis an investment invitation?','No. It explains strategic ambitions and product direction. Investment or partnership discussions require appropriate due diligence, company authorization and relevant professional or legal review.']
 ]),
 group('engineering','Technology and engineering',[
 ['What technology principles guide KRAVIA?','Clear system boundaries, maintainability, reliability, security, accessibility and measured outcomes. Select architecture based on the problem and constraints rather than adopting a technology merely because it is popular.'],
 ['Why build shared engineering capabilities?','Reusable identity, security, observability, delivery and evaluated AI tooling can reduce repeated effort. Reuse is a proposed direction and must not compromise independent customer or product data boundaries.'],
 ['How should cloud and AI costs be managed?','Measure total cost to serve, including model usage, storage, network, compute, support and human review. Optimize for useful, reliable outcomes; do not assume promotional infrastructure credits are permanent margins.'],
 ['What does product reliability mean?','A system performs its intended work dependably, handles expected failures and supports recovery. Measure actual availability, incident recurrence and resolution time rather than claiming universal uptime.'],
 ['How will engineering quality be evaluated?','Use appropriate tests, reviews, performance checks, accessibility verification, security controls and observable production behavior. Prioritize risk and customer impact, not the quantity of code written.'],
 ['Why not automate everything?','Automation can magnify mistakes and create new dependencies. Retain straightforward deterministic workflows where they are sufficient and require appropriate review for actions whose consequences are material.']
 ]),
 group('culture','Technology leadership and team',[
 ['What is the CTO’s role?','Connect company strategy with technology direction, engineering decisions, product architecture and accountable operation. Build leadership and clear responsibilities so the company does not depend on one person for every routine decision.'],
 ['What kind of working culture is intended?','Evidence-led problem solving, ownership, respect for customers, clarity of responsibility and a willingness to revise assumptions. These are intended cultural principles rather than a claim about every existing team experience.'],
 ['How should the company prioritize its work?','Start with customer impact, evidence of demand, operational risk and capacity to deliver sustainably. Sequence work so important product foundations are not displaced by attractive but unvalidated ideas.'],
 ['How should the company learn?','Review real customer outcomes, incidents, delivery experiences and commercial results. Document the lessons and translate them into product or operational improvements.'],
 ['Are PakkaFollow and Vamsi’s Corner KRAVIA products?','No. They are presented as separate personal initiatives in this portfolio. KRAVIA’s published product ecosystem and corporate enquiries have their own identity and intake.'],
 ['How can someone discuss KRAVIA with the CTO?','Choose the KRAVIA channel in Conversation Studio for the appropriate purpose: product enquiry, demo request, partnership, investor relations, customer support or media. The official company website is the primary corporate source.']
 ]),
 ...CHARTER_QUESTIONS.map(([id,title,items])=>group(id,title,items))
];
export const ALL_QUESTIONS=QUESTION_GROUPS.flatMap(g=>g.items.map(q=>({...q,groupId:g.id,groupTitle:g.title})));
export function findQuestions(query='',groupId='all'){
 const tokenize=value=>String(value).toLowerCase().match(/[\p{L}\p{N}₹]+/gu)||[];
 const words=tokenize(query);
 return ALL_QUESTIONS.filter(q=>{if(groupId!=='all'&&q.groupId!==groupId)return false;const tokens=tokenize(q.question+' '+q.answer+' '+q.groupTitle);return words.every(word=>tokens.some(token=>token.startsWith(word)))});
}
export function chapterId(value){return CHAPTERS.some(c=>c.id===value)?value:null}
export const PUBLIC_PRODUCTS=PRODUCTS;
