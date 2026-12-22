const channels = [
 {id:"education",name:"UK Education & Policy",icon:"🎓",desc:"DfE, Ofsted, curriculum, exams, SEND, schools, colleges and universities.",priority:true},
 {id:"business",name:"Business & Entrepreneurship",icon:"💼",desc:"Start-ups, strategy, leadership, sales, finance and scaling.",priority:true},
 {id:"sport",name:"Sport & Football",icon:"⚽",desc:"Football, tactics, coaching, talent development, sport business and governance.",priority:true},
 {id:"performance",name:"Sports Science & Performance",icon:"🏋️",desc:"Strength, conditioning, endurance, recovery, biomechanics and performance research.",priority:true},
 {id:"investing",name:"Investing & Wealth",icon:"📈",desc:"ETFs, shares, pensions, portfolio construction, risk and wealth creation.",priority:true},
 {id:"property",name:"Property & Housing",icon:"🏡",desc:"UK housing, mortgages, first-time buyers, rental markets and planning.",priority:false},
 {id:"economics",name:"Economics & Financial Markets",icon:"📊",desc:"Inflation, interest rates, central banks, currencies and market movements.",priority:false},
 {id:"geopolitics",name:"Geopolitics & International Affairs",icon:"🌍",desc:"Global power, diplomacy, conflict, trade, elections and international relations.",priority:false},
 {id:"civic",name:"UK Politics, Local Government & Civic Affairs",icon:"🏛️",desc:"Parliament, legislation, London councils, transport, taxation and public services.",priority:false},
 {id:"health",name:"Health, Nutrition & Longevity",icon:"🧬",desc:"Nutrition, sleep, preventative health, wellbeing and medical research.",priority:false},
 {id:"science",name:"Science & Discovery",icon:"🔬",desc:"Neuroscience, biology, physics, genetics, space and climate.",priority:false},
 {id:"technology",name:"Technology, AI & Data",icon:"🤖",desc:"AI, automation, analytics, Power BI, SQL, Python and cybersecurity.",priority:false},
 {id:"careers",name:"Careers, Skills & Future of Work",icon:"🧭",desc:"Employment trends, qualifications, salaries, professional development and AI disruption.",priority:false},
 {id:"psychology",name:"Psychology & Relationships",icon:"🧠",desc:"Human behaviour, emotional intelligence, confidence and communication.",priority:false},
 {id:"culture",name:"Culture, History & Society",icon:"🏺",desc:"British, Ghanaian and African history, culture, literature and social change.",priority:false},
 {id:"faith",name:"Faith, Philosophy, Travel & Outdoors",icon:"🌿",desc:"Christianity, ethics, philosophy, geography, travel and exploration.",priority:false}
];
const pathways = [
 {title:"Understanding the UK education system",tag:"UK Education",desc:"A practical map of early years, schools, GCSEs, A-levels, T Levels, apprenticeships, further education and higher education.",time:"Foundation pathway"},
 {title:"How a business actually works",tag:"Business",desc:"Explore value propositions, customers, revenue, costs, cash flow, margins and sustainable growth.",time:"Foundation pathway"},
 {title:"Football: from performance to the business",tag:"Sport",desc:"Connect tactics, coaching, talent pathways, performance analysis, governance, media rights and club economics.",time:"Foundation pathway"},
 {title:"Investing fundamentals",tag:"Investing",desc:"Learn about asset classes, diversification, compounding, volatility, fees, time horizons and risk.",time:"Foundation pathway"},
 {title:"UK economy explained",tag:"Economics",desc:"Build a working understanding of inflation, Bank of England rates, employment, GDP and household finances.",time:"Foundation pathway"},
 {title:"Strength and conditioning principles",tag:"Sports Science",desc:"Understand progressive overload, adaptation, energy systems, recovery and programme design.",time:"Foundation pathway"}
];
const savedKey="kh_saved_v1";
let saved=JSON.parse(localStorage.getItem(savedKey)||"[]");
const $=s=>document.querySelector(s);
const today=new Date();
$("#todayLabel").textContent=today.toLocaleDateString("en-GB",{weekday:"long",day:"numeric",month:"long"});
$("#datePill").textContent=today.toLocaleDateString("en-GB",{day:"numeric",month:"short"});
function channelCard(c,priority=false){return priority?`<button class="priority-card" data-channel="${c.id}"><div class="priority-top"><span class="emoji">${c.icon}</span><span class="arrow">↗</span></div><div><h3>${c.name}</h3><p>${c.desc}</p></div></button>`:`<div class="channel-card" data-channel="${c.id}"><div class="channel-icon">${c.icon}</div><div class="channel-copy"><h3>${c.name}</h3><p>${c.desc}</p></div><span class="channel-arrow">›</span></div>`}
function renderChannels(){ $("#priorityGrid").innerHTML=channels.filter(c=>c.priority).map(c=>channelCard(c,true)).join(""); $("#channelList").innerHTML=channels.map(c=>channelCard(c)).join("");}
function renderLearning(){ $("#learningList").innerHTML=pathways.map((p,i)=>`<article class="learning-card"><span class="tag">${p.tag} · ${p.time}</span><h3>${p.title}</h3><p>${p.desc}</p><button data-save-path="${i}">${saved.includes("path:"+i)?"Saved to My Knowledge":"Save pathway"}</button></article>`).join("");}
function renderSaved(){ $("#savedCount").textContent=saved.length; const names=saved.map(x=>{if(x.startsWith("path:")){let p=pathways[+x.split(":")[1]];return {key:x,name:p?.title||"Learning pathway"};}let c=channels.find(c=>c.id===x);return {key:x,name:c?.name||x};});$("#savedList").innerHTML=names.length?names.map(x=>`<div class="saved-item"><span>✦ &nbsp;${x.name}</span><button data-remove="${x.key}">Remove</button></div>`).join(""):`<p class="empty">Save channels or learning pathways to build your personal library.</p>`;}
function toast(msg){let t=$("#toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),1800)}
function toggleSave(key){saved=saved.includes(key)?saved.filter(x=>x!==key):[...saved,key];localStorage.setItem(savedKey,JSON.stringify(saved));renderLearning();renderSaved();toast(saved.includes(key)?"Saved to My Knowledge":"Removed from My Knowledge");}
function showView(name){document.querySelectorAll(".tab").forEach(b=>b.classList.toggle("active",b.dataset.view===name));document.querySelectorAll(".view").forEach(v=>v.classList.toggle("active",v.id===name+"View"));window.scrollTo({top:0,behavior:"smooth"});}
document.addEventListener("click",e=>{
 const tab=e.target.closest("[data-view]");if(tab){showView(tab.dataset.view);return;}
 const channel=e.target.closest("[data-channel]");if(channel){const c=channels.find(x=>x.id===channel.dataset.channel);if(c){toggleSave(c.id);}return;}
 const save=e.target.closest("[data-save-path]");if(save){toggleSave("path:"+save.dataset.savePath);return;}
 const remove=e.target.closest("[data-remove]");if(remove){toggleSave(remove.dataset.remove);return;}
 const jump=e.target.closest("[data-jump]");if(jump){document.getElementById(jump.dataset.jump).scrollIntoView({behavior:"smooth"});}
});
$("#searchToggle").addEventListener("click",()=>{$("#searchPanel").classList.toggle("hidden");$("#searchInput").focus();});
$("#clearSearch").addEventListener("click",()=>{$("#searchInput").value="";filterSearch("");});
$("#searchInput").addEventListener("input",e=>filterSearch(e.target.value));
function filterSearch(q){let query=q.toLowerCase().trim();document.querySelectorAll(".channel-card,.priority-card,.learning-card").forEach(el=>{el.style.display=!query||el.textContent.toLowerCase().includes(query)?"":"none";});if(query){showView("briefing");$("#channels").scrollIntoView({behavior:"smooth"});}}
renderChannels();renderLearning();renderSaved();
if("serviceWorker" in navigator && location.protocol.startsWith("http"))navigator.serviceWorker.register("./sw.js").catch(()=>{});
