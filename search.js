/* E&J billboard search: header icon + overlay, searches name/area, city, state, ID. Data: search-index.json */
(function(){
if(window.__ejSearch||window.top!==window.self)return;window.__ejSearch=1;
var BASE="https://ejbillboards.github.io/billboard-data/",D=null,loading=null,open=false,sel=-1,lastFocus=null;
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function norm(s){return String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase()}
function load(){if(D)return Promise.resolve(D);if(loading)return loading;loading=fetch(BASE+"search-index.json").then(function(r){return r.json()}).then(function(j){
 j.boards.forEach(function(b){var st=j.states[b.st]||{name:b.st};b._st=st.name;b._u=st.url;
  b._id=norm(b.id);b._city=norm(b.city);b._area=norm(b.area);b._loc=norm(b.loc);b._stn=norm(st.name);b._code=norm(b.st);b._t=norm(b.t.join(" "));
  b._all=[b._id,b._city,b._area,b._loc,b._stn,b._code,b._t].join(" | ")});D=j;return j});return loading}
function wp(h,t){return(" "+h).indexOf(" "+t)>-1}
function score(b,toks,raw){
 var s=0,i,t;
 for(i=0;i<toks.length;i++){t=toks[i];var h=0;
  if(b._id===t||b._id.replace(/^ej-/,"")===t)h=100;
  else if(/^\d+$/.test(t)&&b._id.slice(-4).replace(/^0+/,"")===t.replace(/^0+/,""))h=60;
  else if(b._code===t)h=40;
  else if(t.length<3)h=0;
  else if(b._id.indexOf(t)>-1)h=50;
  else if(b._city===t)h=45;else if(b._city.indexOf(t)===0)h=38;else if(wp(b._city,t))h=30;
  else if(b._stn===t)h=40;else if(wp(b._stn,t))h=30;
  else if(wp(b._area,t))h=24;else if(b._area.indexOf(t)>-1)h=18;
  else if(b._loc.indexOf(t)>-1)h=14;
  else if(b._t.indexOf(t)>-1)h=8;
  if(!h)return 0;s+=h}
 if(b._area.indexOf(raw)>-1&&raw.length>3)s+=20;
 return s}
function search(q){
 var raw=norm(q).trim().replace(/\s+/g," ");if(!raw)return[];
 var toks=raw.replace(/[,]/g," ").split(" ").filter(Boolean).map(function(t){var m=t.match(/^ej-?([a-z]{2})-?(\d{1,4})$/);return m?"ej-"+m[1]+"-"+("0000"+m[2]).slice(-4):t});
 var out=[];D.boards.forEach(function(b){var s=score(b,toks,raw);if(s)out.push([s,b])});
 out.sort(function(a,b){return b[0]-a[0]||(a[1].id<b[1].id?-1:1)});return out.map(function(x){return x[1]})}
var CSS='#ejs-btn{display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;margin:0 4px;padding:0;background:none!important;border:0;cursor:pointer;color:inherit!important;border-radius:50%}#ejs-btn:hover{background:rgba(127,127,127,.18)!important}#ejs-btn svg{width:22px;height:22px;stroke:currentColor;fill:none;stroke-width:2;stroke-linecap:round}#ejs-btn.ejs-float{position:fixed;left:14px;bottom:14px;z-index:99990;width:48px;height:48px;background:#0b0b0b!important;color:#fff!important;box-shadow:0 4px 16px rgba(0,0,0,.3)}'+
'#ejs{position:fixed;inset:0;z-index:2147483000;display:none;background:rgba(0,0,0,.62);font-family:"Instrument Sans",system-ui,-apple-system,Segoe UI,sans-serif}#ejs.on{display:block}#ejs *{box-sizing:border-box;opacity:1!important;transform:none!important;visibility:visible!important}'+
'#ejs .box{background:#fff;color:#0b0b0b!important;max-width:720px;margin:6vh auto 0;border-radius:16px;overflow:hidden;max-height:86vh;display:flex;flex-direction:column;box-shadow:0 20px 60px rgba(0,0,0,.4)}'+
'#ejs .top{display:flex;align-items:center;gap:10px;padding:14px 16px;border-bottom:1px solid #e3dfd6}#ejs .top svg{width:22px;height:22px;stroke:#5a5a5a;fill:none;stroke-width:2;stroke-linecap:round;flex:none}'+
'#ejs input{flex:1;min-width:0;border:0!important;outline:0!important;font:500 18px/1.2 inherit;font-family:inherit;color:#0b0b0b!important;background:transparent!important;padding:8px 0!important;margin:0!important;height:auto!important;box-shadow:none!important}'+
'#ejs .x{border:0;background:#f4f2ee!important;color:#0b0b0b!important;border-radius:99px;font:600 13px inherit;font-family:inherit;padding:8px 13px;cursor:pointer}'+
'#ejs .res{overflow:auto;padding:6px 8px 12px;-webkit-overflow-scrolling:touch}#ejs .hint,#ejs .none{padding:14px 10px;color:#5a5a5a!important;font-size:14px;line-height:1.5}'+
'#ejs .chips{display:flex;flex-wrap:wrap;gap:8px;padding:0 10px 8px}#ejs .chip{border:1px solid #e3dfd6;background:#fff!important;color:#0b0b0b!important;border-radius:99px;padding:8px 14px;font:600 14px inherit;font-family:inherit;cursor:pointer}#ejs .chip:hover{border-color:#c9971c}'+
'#ejs a.r{display:flex;gap:12px;align-items:center;padding:10px;border-radius:12px;text-decoration:none;color:#0b0b0b!important}#ejs a.r:hover,#ejs a.r.sel{background:#f4f2ee}#ejs .th{width:84px;height:62px;border-radius:8px;object-fit:cover;background:#e9e5dc;flex:none}'+
'#ejs .m{min-width:0;flex:1}#ejs .t{font:700 15px/1.25 inherit;font-family:inherit;margin:0 0 2px!important;color:#0b0b0b!important}#ejs .s{font-size:13px;color:#5a5a5a!important;line-height:1.35;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#ejs .id{display:inline-block;background:#0b0b0b;color:#e2b13c!important;font:700 11px inherit;font-family:ui-monospace,monospace;letter-spacing:.04em;padding:2px 7px;border-radius:5px;margin-right:6px}'+
'#ejs .pr{font:700 14px inherit;font-family:inherit;color:#0b0b0b!important;text-align:right;flex:none}#ejs .pr small{display:block;font-weight:500;color:#5a5a5a!important;font-size:11px}'+
'#ejs .ft{border-top:1px solid #e3dfd6;padding:11px 16px;font-size:13px;color:#5a5a5a!important;display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap}#ejs .ft a{color:#0b0b0b!important;font-weight:700}'+
'#ejs .cnt{padding:4px 10px 6px;font-size:12px;color:#5a5a5a!important;text-transform:uppercase;letter-spacing:.08em;font-weight:600}'+
'@media(max-width:560px){#ejs .box{margin:0;border-radius:0;max-height:100vh;height:100%}#ejs .th{width:64px;height:52px}#ejs .pr{display:none}}';
var ICON='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>';
var root,inp,res;
function build(){
 if(root)return;var st=document.createElement("style");st.textContent=CSS;document.head.appendChild(st);
 root=document.createElement("div");root.id="ejs";root.setAttribute("role","dialog");root.setAttribute("aria-modal","true");root.setAttribute("aria-label","Search billboards");
 root.innerHTML='<div class="box"><div class="top">'+ICON+'<input type="search" id="ejs-in" placeholder="Search by city, state, billboard name or ID (EJ-GA-0001)" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Search billboards"><button class="x" type="button">Close</button></div><div class="res" id="ejs-res" aria-live="polite"></div><div class="ft"><span>Pins and prices are starting rates. An agent confirms availability.</span><a href="/contact">Talk to an agent</a></div></div>';
 document.body.appendChild(root);inp=root.querySelector("#ejs-in");res=root.querySelector("#ejs-res");
 root.addEventListener("mousedown",function(e){if(e.target===root)close()});
 root.querySelector(".x").addEventListener("click",close);
 inp.addEventListener("input",render);
 inp.addEventListener("keydown",function(e){var rs=res.querySelectorAll("a.r");
  if(e.key==="ArrowDown"&&rs.length){e.preventDefault();sel=Math.min(sel+1,rs.length-1);mark(rs)}
  else if(e.key==="ArrowUp"&&rs.length){e.preventDefault();sel=Math.max(sel-1,0);mark(rs)}
  else if(e.key==="Enter"){var t=rs[sel>-1?sel:0];if(t){e.preventDefault();location.href=t.getAttribute("href")}}});
 res.addEventListener("click",function(e){var c=e.target.closest(".chip");if(c){inp.value=c.getAttribute("data-q");render();inp.focus()}});
 root.addEventListener("keydown",function(e){if(e.key==="Escape")close()})}
function mark(rs){for(var i=0;i<rs.length;i++)rs[i].classList.toggle("sel",i===sel);if(rs[sel])rs[sel].scrollIntoView({block:"nearest"})}
function money(n){return"$"+Number(n).toLocaleString("en-US")}
function render(){
 sel=-1;var q=inp.value;
 if(!D){res.innerHTML='<div class="hint">Loading billboards…</div>';return load().then(render).catch(function(){res.innerHTML='<div class="none">Search is unavailable right now. <a href="/contact">Talk to an agent</a> and we will find a board for you.</div>'})}
 if(!q.trim()){res.innerHTML='<div class="hint">Try a city, a state, a location name, or a board ID.</div><div class="chips">'+["Atlanta","Georgia","Baltimore","Maryland","Los Angeles","New York","Philadelphia","Mérida"].map(function(c){return'<button type="button" class="chip" data-q="'+esc(c)+'">'+esc(c)+'</button>'}).join("")+'</div>';return}
 var r=search(q);
 if(!r.length){res.innerHTML='<div class="none"><b>No boards match “'+esc(q)+'”.</b><br>We add boards all the time and can source one in almost any market. <a href="/contact">Tell an agent where you want to be seen</a>.</div>';return}
 var h='<div class="cnt">'+r.length+' billboard'+(r.length>1?"s":"")+'</div>';
 r.slice(0,25).forEach(function(b){
  var title=(b.t.join(" / ")||"Billboard")+" billboard · "+b.area;
  h+='<a class="r" href="'+esc(b._u)+'"><img class="th" loading="lazy" src="'+esc(b.ph)+'" alt="" onerror="this.style.visibility=\'hidden\'"><span class="m"><div class="t">'+esc(title)+'</div><div class="s"><span class="id">'+esc(b.id)+'</span>'+esc(b.city)+', '+esc(b._st)+'</div></span><span class="pr">'+(b.i||!b.p?'Ask for pricing':money(b.p)+'+<small>starting</small>')+'</span></a>'});
 if(r.length>25)h+='<div class="hint">Showing the first 25. Add a city or state to narrow it down.</div>';
 res.innerHTML=h}
function openS(pref){build();lastFocus=document.activeElement;root.classList.add("on");open=true;document.documentElement.style.overflow="hidden";if(typeof pref==="string")inp.value=pref;load().then(render).catch(render);render();setTimeout(function(){inp.focus();inp.select()},30)}
function close(){if(!root)return;root.classList.remove("on");open=false;document.documentElement.style.overflow="";if(lastFocus&&lastFocus.focus)try{lastFocus.focus()}catch(e){}}
window.EJSearch={open:openS,close:close};
function mountBtn(n){
 if(document.getElementById("ejs-btn"))return;
 var host=document.querySelector(".header-actions--right")||document.querySelector(".header-actions");
 var b=document.createElement("button");b.id="ejs-btn";b.type="button";b.setAttribute("aria-label","Search billboards");b.title="Search billboards";b.innerHTML=ICON;
 b.addEventListener("click",function(){openS()});
 if(!document.getElementById("ejs-btn-css")){var s=document.createElement("style");s.id="ejs-btn-css";s.textContent=CSS;document.head.appendChild(s)}
 if(host){host.insertBefore(b,host.firstChild)}
 else if(n>=15){b.className="ejs-float";document.body.appendChild(b)}
 else return setTimeout(function(){mountBtn(n+1)},400)}
function inline(){var els=document.querySelectorAll("[data-ej-search],#ej-search");for(var i=0;i<els.length;i++){(function(el){if(el.__ej)return;el.__ej=1;
 el.innerHTML='<form role="search" style="display:flex;gap:8px;max-width:640px;margin:0 auto"><input type="search" placeholder="Search billboards by city, state, name or ID" aria-label="Search billboards" style="flex:1;min-width:0;padding:14px 18px;font:500 16px system-ui;border:2px solid #0b0b0b;border-radius:99px;background:#fff;color:#0b0b0b"><button type="submit" style="padding:14px 24px;border:0;border-radius:99px;background:#c9971c;color:#000;font:700 15px system-ui;cursor:pointer">Search</button></form>';
 el.querySelector("form").addEventListener("submit",function(e){e.preventDefault();openS(el.querySelector("input").value)})})(els[i])}}
document.addEventListener("keydown",function(e){if(e.key==="/"&&!open&&!/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement||{}).tagName||"")&&!(document.activeElement||{}).isContentEditable){e.preventDefault();openS()}});
function init(){mountBtn(0);inline();setTimeout(inline,1500);setTimeout(function(){load()},2500)}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
