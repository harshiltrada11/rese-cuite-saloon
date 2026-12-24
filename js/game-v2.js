// Load Three.js with a backup CDN so a single CDN/network issue does not leave the game on its loading screen.
let THREE;
try {
  THREE = await import('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js');
} catch (primaryError) {
  console.warn('Primary Three.js CDN failed; trying backup CDN.', primaryError);
  try {
    THREE = await import('https://unpkg.com/three@0.160.0/build/three.module.js');
  } catch (backupError) {
    console.error('Both Three.js CDNs failed.', primaryError, backupError);
    const bootScreen = document.querySelector('#boot');
    if (bootScreen) {
      bootScreen.innerHTML = '<h2>ગેમ લોડ થઈ શકી નથી</h2><p style="max-width:560px;margin:16px auto">Three.js લાઇબ્રેરી લોડ થઈ નથી. ઇન્ટરનેટ કનેક્શન તપાસો, VPN / ad-blocker બંધ કરીને Ctrl + Shift + R દબાવો.</p><pre style="white-space:pre-wrap;color:#ffb4a8"></pre>';
      bootScreen.querySelector('pre').textContent = String(backupError?.message || primaryError?.message || 'CDN load failed');
    }
    throw backupError;
  }
}

const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const state={money:500,earned:0,customers:0,rep:0,device:'pc',role:'barber',name:'દક્ષ',tool:'scissors',cutting:false,cutProgress:0,current:null,muted:false,day:1,hour:9,minute:0,food:0,room:null,user:null,channel:null,peer:null,pc:null,localStream:null};
const names=['મનસુખભાઈ','જગદીશ કાકા','ભીખુભાઈ','રમેશભાઈ','પ્રવિણ કાકા','કાંતાબેન','હેતલબેન','ચિંતન','જયદીપ','મિતલબેન','હર્ષ','મયૂર','નિલેશભાઈ','કોકિલાબેન','ધ્રુવ','કીર્તિબેન','વિપુલભાઈ','પાર્થ','રીનાબેન','મોન્ટુ'];
const specs=[['👨🏽','કાકા','અરે દક્ષ, જરા સરસ મજાનો ફેડ મારી દેજે. કાલે સગાઈમાં જવાનું છે!','ફેડ કટ'],['👴🏽','વડીલ','બેટા, સાઈડથી ટૂંકા ને ઉપરથી થોડા રાખજે. છાપું વાંચવાનું છે હજી.','સાઈડ પાર્ટિંગ'],['👨🏻','યુવાન','ભાઈ, એકદમ હીરો જેવો લુક જોઈએ. પૈસા પૂરા આપીશ!','સ્ટાઈલિશ કટ'],['👩🏽','બેન','કૃપાલભાઈ, લેયર્સ કરી આપજો અને પછી ફેશિયલ પણ કરાવું છે.','ફેશિયલ + મસાજ'],['🧔🏽','ભાઈ','દાઢી જરા શાર્પ કરી દેજે. ઘરે જમવાનું છે, મોડું થાય છે.','દાઢી સેટ'],['👨🏽‍🦱','છોકરો','અંકલ, વાળમાં સ્પાઇક્સ કરી આપો ને પ્લીઝ!','દેશી કટ']];
let scene,camera,renderer,clock,player,barberA,barberB,customers=[],salonGroup,raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2(),keys={},look={x:0,y:0},audioCtx;
const mat=(c,r=.85,m=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
function box(parent,x,y,z,w,h,d,material,tag){let o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;if(tag)o.userData.tag=tag;parent.add(o);return o}
function cyl(parent,x,y,z,rt,rb,h,material,tag){let o=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,20),material);o.position.set(x,y,z);o.castShadow=true;if(tag)o.userData.tag=tag;parent.add(o);return o}
function sphere(parent,x,y,z,r,material,tag){let o=new THREE.Mesh(new THREE.SphereGeometry(r,20,16),material);o.position.set(x,y,z);o.castShadow=true;if(tag)o.userData.tag=tag;parent.add(o);return o}
function person(parent,x,z,shirt,skin,hair,scale=1,tag='npc'){let g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(scale);parent.add(g);let body=box(g,0,.86,0,.48,.78,.3,mat(shirt),tag);body.userData.root=g;let head=sphere(g,0,1.48,0,.27,mat(skin));head.userData.root=g;let hairm=sphere(g,0,1.64,-.015,.28,mat(hair));hairm.scale.set(1,.48,1);let legs=box(g,0,.27,0,.4,.5,.27,mat('#263a2e'));return {group:g,body,head};}
function makeSalon(){scene=new THREE.Scene();scene.background=new THREE.Color('#9bb6a1');scene.fog=new THREE.Fog('#9bb6a1',16,42);camera=new THREE.PerspectiveCamera(58,1,.1,100);camera.position.set(0,5.2,9);renderer=new THREE.WebGLRenderer({canvas:$('#game'),antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.25;clock=new THREE.Clock();scene.add(new THREE.HemisphereLight('#e5ffe9','#485744',2));let sun=new THREE.DirectionalLight('#fff0d2',3);sun.position.set(-5,10,6);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);scene.add(sun);salonGroup=new THREE.Group();scene.add(salonGroup);
// room shell, floor and desi frontage
box(salonGroup,0,-.16,0,13,.3,11,mat('#8d795c'));box(salonGroup,0,2.3,-5.35,13,4.7,.3,mat('#b9a98b'));box(salonGroup,-6.35,2.3,0,.3,4.7,11,mat('#b9a98b'));box(salonGroup,6.35,2.3,0,.3,4.7,11,mat('#b9a98b'));box(salonGroup,0,4.65,0,13,.25,11,mat('#6b4930'));
// green walls and striped sign
box(salonGroup,0,3.65,-5.13,6.5,.8,.12,mat('#174d2c'));box(salonGroup,0,3.67,-5.04,5.9,.5,.06,mat('#1c6a37'));let signText=makeText('RESE CUITE SALOON','#d9ffdf');signText.position.set(-2.05,3.55,-4.94);salonGroup.add(signText);
// mirrors, workstations, chairs
for(let x of [-3.6,0,3.6]){box(salonGroup,x,2.35,-4.98,2.5,1.6,.09,mat('#24352c'));box(salonGroup,x,2.35,-4.91,2.25,1.35,.05,mat('#92b7a4',.2,.4));box(salonGroup,x,1.35,-4.3,2.5,.12,.8,mat('#69462b'));cyl(salonGroup,x,1.05,-3.9,.12,.12,.6,mat('#333b35'));cyl(salonGroup,x,1.62,-3.9,.48,.48,.18,mat('#202b25'));box(salonGroup,x,1.25,-3.9,.55,.65,.55,mat('#263d2e'));}
// windows, clock, shelves
box(salonGroup,-5.9,2.8,-1.1,.08,2.2,2.4,mat('#397d75',.3));box(salonGroup,5.9,2.8,-1.1,.08,2.2,2.4,mat('#397d75',.3));cyl(salonGroup,0,3.65,-4.82,.34,.34,.08,mat('#e8e4c7'));box(salonGroup,4.9,2.1,-4.9,1.2,1.8,.3,mat('#69452c'));for(let i=0;i<3;i++)box(salonGroup,4.9,1.5+i*.5,-4.7,.9,.06,.2,mat('#c49a59'));
// fan, tube lights, AC
cyl(salonGroup,0,4.3,0,.22,.22,.18,mat('#4c554f'));for(let a=0;a<3;a++){let blade=box(salonGroup,Math.cos(a*2.094)*.65,4.28,Math.sin(a*2.094)*.65,1.1,.06,.2,mat('#7c887e'));blade.rotation.y=-a*2.094;}box(salonGroup,-4.9,4.05,-4.95,1.5,.35,.35,mat('#e9eee9'));box(salonGroup,-2,4.3,-2,3,.08,.22,mat('#fff3c9'));box(salonGroup,2,4.3,-2,3,.08,.22,mat('#fff3c9'));
// newspaper uncle, chai counter, entrance and outdoor lane
let uncle=person(salonGroup,-4.4,1.4,'#b56b37','#a66b4b','#403126',.92);uncle.group.rotation.y=-.5;box(salonGroup,-4.15,1.2,1.15,.7,.05,.5,mat('#e6ddc7'));box(salonGroup,-4.15,1.24,1.15,.55,.03,.4,mat('#f5f0df'));
box(salonGroup,4.7,1.15,1.8,2.2,1.7,1.1,mat('#754d2c'));box(salonGroup,4.7,2,1.8,2.4,.12,1.2,mat('#c99a53'));for(let i=0;i<3;i++)cyl(salonGroup,4+i*.65,2.25,1.7,.12,.12,.25,mat('#e4e0ca'));
box(salonGroup,0,2.25,5.45,13,4.5,.2,mat('#657c59'));box(salonGroup,0,.02,6,13,.1,7,mat('#9b987b'));for(let i=0;i<4;i++){let tree=cyl(salonGroup,-7+i*4,.8,7,.12,.15,1.6,mat('#64442a'));sphere(salonGroup,-7+i*4,1.8,7,.8,mat('#4c7b4d'));}
// barber players and customer
barberA=person(salonGroup,-1.5,1.1,'#1b5b38','#b87d5a','#211b17',1,'barber');barberB=person(salonGroup,1.5,1.1,'#273f69','#9e684e','#171514',1,'barber');player=person(salonGroup,0,3.3,'#1c6a40','#b87d5a','#201b16',.8,'player');
}
function makeText(text,color){let c=document.createElement('canvas');c.width=1024;c.height=128;let ctx=c.getContext('2d');ctx.fillStyle=color;ctx.font='bold 72px Arial';ctx.fillText(text,15,90);let tex=new THREE.CanvasTexture(c);let m=new THREE.Mesh(new THREE.PlaneGeometry(4,0.5),new THREE.MeshBasicMaterial({map:tex,transparent:true}));return m;}
function spawnCustomer(){if(customers.length>=4)return;let i=state.customers%names.length,sp=specs[i%specs.length],p=person(salonGroup,(Math.random()-.5)*6, -1.7, ['#8a4b35','#426c4e','#405c83','#7a4a76'][i%4],i%2?'#9b654c':'#c18a68',['#211b16','#4b3020','#292323'][i%3],.95,'customer');p.group.userData={name:names[i],emoji:sp[0],kind:sp[1],line:sp[2],request:sp[3],target:true};customers.push(p);setTask(names[i]+' સલૂનમાં આવ્યા છે',sp[2]);say(names[i],sp[2],sp[0]);toast('નવા ગ્રાહક આવ્યા: '+names[i]);}
function setTask(a,b){$('#task').innerHTML='<span>💈</span><div><b>'+a+'</b><small>'+b+'</small></div>';}
function toast(t){let e=$('#toast');e.textContent=t;e.classList.add('show');setTimeout(()=>e.classList.remove('show'),2400)}
function say(name,line,emoji='👨🏽'){if(state.muted)return;$('#speaker').textContent=name;$('#words').textContent=line;$('#portrait').textContent=emoji;$('#dialogue').classList.remove('hidden');if('speechSynthesis'in window){speechSynthesis.cancel();let u=new SpeechSynthesisUtterance(line);u.lang='gu-IN';u.rate=.92;u.pitch=.85+Math.random()*.45;let voices=speechSynthesis.getVoices();let v=voices.find(x=>x.lang.toLowerCase().startsWith('gu'))||voices.find(x=>x.lang.toLowerCase().startsWith('hi'));if(v)u.voice=v;speechSynthesis.speak(u);}}
function interact(){if(state.cutting){finishCut();return}let nearest=customers.sort((a,b)=>a.group.position.distanceTo(player.group.position)-b.group.position.distanceTo(player.group.position))[0];if(nearest&&nearest.group.position.distanceTo(player.group.position)<5){state.current=nearest;let d=nearest.group.userData;say(d.name,d.line,d.emoji);$('#cutCustomer').textContent=d.name+': “'+d.request+' કરાવવું છે.”';$('#cutModal').classList.remove('hidden');return}say('જગદીશ કાકા','દક્ષ, ધંધો ધીમો છે પણ ચા સરસ છે હો!');}
function startCut(){if(!state.current){toast('પહેલા ગ્રાહક પાસે જાઓ');return}state.cutting=true;state.cutProgress=0;$('#cutModal').classList.add('hidden');setTask('કટિંગ ચાલુ છે…','ગ્રાહકના માથા પાસે ક્લિક કરો અથવા E દબાવો.');toast('સાધન પસંદ કરો અને ગ્રાહક પર ક્લિક કરો!')}
function finishCut(){if(!state.cutting)return;state.cutting=false;let d=state.current.group.userData;let btn=$('[data-cut].chosen')||null;let price=state.pendingPrice||100;state.money+=price;state.earned+=price;state.customers++;state.rep++;$('#money').textContent='₹'+state.money;$('#earned').textContent='₹'+state.earned;$('#customers').textContent=state.customers;$('#rep').textContent=state.rep;$('#rating').textContent='★ '+Math.min(5,3.8+state.rep*.06).toFixed(1);say(d.name,'વાહ ભાઈ વાહ! એકદમ જક્કાસ કટિંગ કર્યું. આ લો તમારા પૈસા.');toast('₹'+price+' મળ્યા! ગ્રાહક ખુશ થયો.');salonGroup.remove(state.current.group);customers=customers.filter(c=>c!==state.current);state.current=null;setTask('આગળના ગ્રાહકની રાહ જુઓ','સલૂનનો ધંધો જોરમાં છે!');save();setTimeout(spawnCustomer,4500)}
function chooseTool(t){state.tool=t;$$('.tool').forEach(b=>b.classList.toggle('active',b.dataset.tool===t));toast(({scissors:'કાતર તૈયાર ✂',clipper:'મશીન ચાલુ ⚡',comb:'કાંસકો હાથમાં 🪮',razor:'રેઝર તૈયાર 🪒'})[t])}
function action(a){if(a==='chai'||a==='snack'){let cost=a==='chai'?20:65;if(state.money<cost){toast('ખિસ્સામાં પૈસા ઓછા છે!');return}state.money-=cost;$('#money').textContent='₹'+state.money;say(a==='chai'?'રમેશ ચા વાળા':'નાસ્તાવાળા ભાઈ',a==='chai'?'લો દક્ષભાઈ, કડક મસાલા ચા! દસ મિનિટે ફરી આવીશ.':'આ લો ગરમ ગાંઠિયા, ખમણ ને જલેબી. મજા પડી જાય!', '☕');toast((a==='chai'?'ચા':'ગુજરાતી નાસ્તો')+' માટે ₹'+cost+' કપાયા.');save()}else if(a==='phone')$('#phoneModal').classList.remove('hidden');else if(a==='home'){say('ઘરે મમ્મી','બેટા, રાત પડી ગઈ. દુકાન બંધ કરીને ઘરે આવી જજે. કાલે વહેલા ઊઠવાનું છે.');toast('રાતે ઘરે જઈને આરામ કરો.')}else if(a==='car'){toast('ગાડી બહાર પાર્ક છે.');say('કૃપાલ','દક્ષ, ગાડીની ચાવી મારી પાસે છે. સાંજે ઘરે સાથે જઈશું!')}else if(a==='massage'){state.pendingPrice=220;state.current=customers[0]||null;if(state.current){$('#cutCustomer').textContent='ફેશિયલ અને મસાજ સર્વિસ પસંદ કરો.';$('#cutModal').classList.remove('hidden')}else toast('ફેશિયલ માટે ગ્રાહક આવવા દો!')}}
function save(){localStorage.setItem('reseCuiteSave',JSON.stringify({money:state.money,earned:state.earned,customers:state.customers,rep:state.rep,day:state.day}))}
function load(){try{let s=JSON.parse(localStorage.getItem('reseCuiteSave'));if(s)Object.assign(state,s)}catch{}$('#money').textContent='₹'+state.money;$('#earned').textContent='₹'+state.earned;$('#customers').textContent=state.customers;$('#rep').textContent=state.rep;}
function resize(){let w=$('#world').clientWidth,h=$('#world').clientHeight;if(!w||!h)return;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false)}
function animate(){requestAnimationFrame(animate);let dt=Math.min(clock.getDelta(),.04);if(player){let dx=0,dz=0;if(keys.KeyW||keys.ArrowUp||keys.forward)dz-=1;if(keys.KeyS||keys.ArrowDown||keys.back)dz+=1;if(keys.KeyA||keys.ArrowLeft||keys.left)dx-=1;if(keys.KeyD||keys.ArrowRight||keys.right)dx+=1;let l=Math.hypot(dx,dz)||1;player.group.position.x=THREE.MathUtils.clamp(player.group.position.x+dx/l*dt*3.3,-5.4,5.4);player.group.position.z=THREE.MathUtils.clamp(player.group.position.z+dz/l*dt*3.3,-3.7,4.7);camera.position.lerp(new THREE.Vector3(player.group.position.x,5.1,player.group.position.z+7.4),.055);camera.lookAt(player.group.position.x,1,player.group.position.z-1);if(state.cutting){state.cutProgress+=dt;if(state.cutProgress>6)finishCut()}}syncMyPosition();renderer.render(scene,camera)}
function pointerClick(e){let r=$('#game').getBoundingClientRect();pointer.x=((e.clientX-r.left)/r.width)*2-1;pointer.y=-((e.clientY-r.top)/r.height)*2+1;raycaster.setFromCamera(pointer,camera);let hits=raycaster.intersectObjects(scene.children,true);if(!hits.length)return;let obj=hits[0].object,root=obj.userData.root;if(state.cutting&&root){let target=customers.find(c=>c.group===root);if(target){state.cutProgress+=1.6;toast('કટિંગ પ્રોગ્રેસ '+Math.min(100,Math.round(state.cutProgress/6*100))+'%');if(state.cutProgress>=6)finishCut();return}}if(obj.userData.tag==='customer')interact()}
function setupUI(){load();$('#startModal').classList.remove('hidden');$$('[data-device]').forEach(b=>b.onclick=()=>{$$('[data-device]').forEach(x=>x.classList.remove('selected'));b.classList.add('selected');state.device=b.dataset.device});$$('[data-role]').forEach(b=>b.onclick=()=>{$$('[data-role]').forEach(x=>x.classList.remove('selected'));b.classList.add('selected');state.role=b.dataset.role});$('#startGame').onclick=()=>{state.name=$('#playerName').value.trim()||'દક્ષ';$('#startModal').classList.add('hidden');if(state.device==='mobile')$('#mobileControls').classList.remove('hidden');else $('#mobileControls').classList.add('hidden');if(state.role==='customer')say('કૃપાલ','આવો સાહેબ, બેસો. કેવા વાળ કાપવાના છે?');setTimeout(spawnCustomer,2500)};$('#menuBtn').onclick=()=>$('#menuModal').classList.remove('hidden');$('#onlineOpen').onclick=()=>{$('#menuModal').classList.add('hidden');$('#onlineModal').classList.remove('hidden')};$$('[data-close]').forEach(b=>b.onclick=()=>$('#'+b.dataset.close).classList.add('hidden'));$('#closeDialogue').onclick=()=>$('#dialogue').classList.add('hidden');$('#beginCut').onclick=startCut;$$('.tool').forEach(b=>b.onclick=()=>chooseTool(b.dataset.tool));$$('[data-cut]').forEach(b=>b.onclick=()=>{$$('[data-cut]').forEach(x=>x.classList.remove('chosen'));b.classList.add('chosen');state.pendingPrice=Number(b.dataset.price);$('#cutCustomer').textContent='પસંદગી: '+b.dataset.cut+' — ₹'+state.pendingPrice});$$('[data-action]').forEach(b=>b.onclick=()=>action(b.dataset.action));$$('[data-call]').forEach(b=>b.onclick=()=>{$('#callText').textContent='📞 '+b.dataset.call+' ને ફોન લાગી રહ્યો છે…';say(b.dataset.call,'હા બોલો, શું કામ હતું?')});$('#voiceBtn').onclick=toggleMic;$('#loginBtn').onclick=login;$('#joinRoomBtn').onclick=joinRoom;$('#soundToggle').onclick=()=>{state.muted=!state.muted;toast(state.muted?'અવાજ બંધ':'અવાજ ચાલુ')};$('#resetSave').onclick=()=>{localStorage.removeItem('reseCuiteSave');location.reload()};$('#game').addEventListener('click',pointerClick);window.addEventListener('keydown',e=>{keys[e.code]=true;if(e.code==='KeyE')interact();if('1234'.includes(e.key))chooseTool(['scissors','clipper','comb','razor'][Number(e.key)-1]);if(e.code==='Escape'){$$('.modal').forEach(m=>m.classList.add('hidden'))}});window.addEventListener('keyup',e=>keys[e.code]=false);$$('[data-move]').forEach(b=>{let k=b.dataset.move;b.addEventListener('pointerdown',e=>{e.preventDefault();keys[k]=true});['pointerup','pointerleave','pointercancel'].forEach(ev=>b.addEventListener(ev,()=>keys[k]=false))});$('#mobileInteract').onclick=interact;window.addEventListener('resize',resize);}
// Supabase Realtime multiplayer + WebRTC voice. Two players per private room.
let sb=null, roomChannel=null, myUid=null, remotePlayers=new Map(), lastPositionSent=0, voicePeers=new Map(), pendingMic=false;
const rtcConfig={iceServers:[{urls:'stun:stun.l.google.com:19302'}]};
async function supa(){
  if(sb)return sb;
  try{const c=await import('./config.js');if(!c.SUPABASE_URL||!c.SUPABASE_ANON_KEY||c.SUPABASE_URL.includes('YOUR-PROJECT'))return null;
    sb=window.supabase.createClient(c.SUPABASE_URL,c.SUPABASE_ANON_KEY);return sb;
  }catch(e){console.error('Supabase config missing',e);return null}
}
function onlineMsg(t){const e=$('#onlineStatus');if(e)e.textContent=t;}
async function login(){
  sb=await supa();if(!sb){onlineMsg('js/config.js માં Supabase URL અને public anon/publishable key મૂકો.');return}
  const {data:{session}}=await sb.auth.getSession();
  if(session){myUid=session.user.id;onlineMsg('લોગિન થયું: '+(session.user.email||myUid));return}
  const {error}=await sb.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin+location.pathname}});
  if(error)onlineMsg('લોગિન ભૂલ: '+error.message);
}
async function joinRoom(){
  sb=await supa();if(!sb){onlineMsg('પહેલા js/config.js માં Supabase URL અને public key સેટ કરો.');return}
  const {data:{session},error:se}=await sb.auth.getSession();
  if(se||!session){onlineMsg('પહેલા Google login કરો.');return}
  myUid=session.user.id;const code=($('#roomCode')?.value||'').trim().toUpperCase().replace(/[^A-Z0-9-]/g,'').slice(0,20);
  if(code.length<4){onlineMsg('4 કે તેથી વધુ અક્ષરનો રૂમ કોડ લખો.');return}
  if(roomChannel){await sb.removeChannel(roomChannel);roomChannel=null}
  state.room='saloon-'+code;state.user=session.user;
  roomChannel=sb.channel(state.room,{config:{presence:{key:myUid},broadcast:{self:false}}});state.channel=roomChannel;
  roomChannel.on('presence',{event:'sync'},handlePresence)
    .on('broadcast',{event:'player'},({payload})=>receivePlayer(payload))
    .on('broadcast',{event:'signal'},({payload})=>receiveSignal(payload))
    .subscribe(async status=>{if(status==='SUBSCRIBED'){
      await roomChannel.track({uid:myUid,name:state.name,x:player.group.position.x,z:player.group.position.z,role:state.role});
      onlineMsg('રૂમ '+code+' સાથે જોડાયા. મિત્રને આ જ કોડ આપો.');toast('મલ્ટિપ્લેયર રૂમ જોડાઈ ગયો!');
      setTimeout(()=>{for(const [uid] of Object.entries(roomChannel.presenceState()))if(uid!==myUid)ensurePeer(uid,true)},800);
    }else if(status==='CHANNEL_ERROR'||status==='TIMED_OUT')onlineMsg('રૂમ કનેક્શન નિષ્ફળ. Supabase Realtime ચાલુ છે કે તપાસો.');});
}
function handlePresence(){
  if(!roomChannel)return;const pres=roomChannel.presenceState();
  for(const [key,entries] of Object.entries(pres)){if(key===myUid)continue;const info=entries[0]||{};receivePlayer(info);ensurePeer(key,myUid<key)}
  for(const [uid,obj] of remotePlayers){if(!pres[uid]){salonGroup.remove(obj.group);remotePlayers.delete(uid);closePeer(uid)}}
}
function receivePlayer(p){if(!p||!p.uid||p.uid===myUid)return;let r=remotePlayers.get(p.uid);if(!r){r=person(salonGroup,Number(p.x)||0,Number(p.z)||3,'#a35b32','#b87d5a','#201b16',.9,'remote');remotePlayers.set(p.uid,r)}
  if(Number.isFinite(p.x)&&Number.isFinite(p.z)){r.group.userData.targetX=p.x;r.group.userData.targetZ=p.z}if(p.name)r.group.userData.remoteName=p.name;
}
function syncMyPosition(){if(!roomChannel||!player)return;const now=performance.now();if(now-lastPositionSent<80)return;lastPositionSent=now;const pos=player.group.position;roomChannel.send({type:'broadcast',event:'player',payload:{uid:myUid,name:state.name,x:pos.x,z:pos.z,role:state.role}}).catch(()=>{});
  for(const r of remotePlayers.values()){const u=r.group.userData;if(Number.isFinite(u.targetX)){r.group.position.x+=(u.targetX-r.group.position.x)*.25;r.group.position.z+=(u.targetZ-r.group.position.z)*.25}}
}
function closePeer(uid){const pc=voicePeers.get(uid);if(pc){pc.close();voicePeers.delete(uid)}}
async function ensurePeer(uid,initiator){
  if(!roomChannel||!uid||uid===myUid||voicePeers.has(uid))return;const pc=new RTCPeerConnection(rtcConfig);voicePeers.set(uid,pc);
  if(state.localStream)state.localStream.getTracks().forEach(t=>pc.addTrack(t,state.localStream));
  pc.ontrack=e=>{let a=document.getElementById('audio-'+uid);if(!a){a=document.createElement('audio');a.id='audio-'+uid;a.autoplay=true;a.playsInline=true;document.body.appendChild(a)}a.srcObject=e.streams[0];a.play().catch(()=>{})};
  pc.onicecandidate=e=>{if(e.candidate)sendSignal(uid,{type:'candidate',candidate:e.candidate})};
  pc.onconnectionstatechange=()=>{if(['failed','closed','disconnected'].includes(pc.connectionState)){} };
  if(initiator){try{const offer=await pc.createOffer();await pc.setLocalDescription(offer);await sendSignal(uid,{type:'offer',sdp:pc.localDescription})}catch(e){console.error('Offer failed',e)}}
}
async function sendSignal(to,data){if(roomChannel)await roomChannel.send({type:'broadcast',event:'signal',payload:{from:myUid,to,...data}})}
async function receiveSignal(p){if(!p||p.to!==myUid||!p.from)return;let pc=voicePeers.get(p.from);if(!pc)await ensurePeer(p.from,false);pc=voicePeers.get(p.from);if(!pc)return;
  try{if(p.type==='offer'){await pc.setRemoteDescription(p.sdp);const answer=await pc.createAnswer();await pc.setLocalDescription(answer);await sendSignal(p.from,{type:'answer',sdp:pc.localDescription})}
    else if(p.type==='answer'&&pc.signalingState==='have-local-offer')await pc.setRemoteDescription(p.sdp);
    else if(p.type==='candidate'&&p.candidate)await pc.addIceCandidate(p.candidate);
  }catch(e){console.error('Voice signaling error',e)}
}
async function toggleMic(){
  if(!roomChannel){toast('પહેલા મલ્ટિપ્લેયર રૂમમાં જોડાઓ.');return}
  if(state.localStream){state.localStream.getAudioTracks().forEach(t=>t.enabled=!t.enabled);const on=state.localStream.getAudioTracks().some(t=>t.enabled);$('#voiceBtn').textContent=on?'🎙 માઇક ચાલુ':'🔇 માઇક બંધ';toast(on?'વોઇસ ચાલુ':'માઇક મ્યૂટ');return}
  if(!navigator.mediaDevices?.getUserMedia){toast('માઇક માટે HTTPS અને સપોર્ટેડ બ્રાઉઝર જરૂરી છે.');return}
  try{state.localStream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});$('#voiceBtn').textContent='🎙 માઇક ચાલુ';
    for(const [uid] of Object.entries(roomChannel.presenceState()))if(uid!==myUid){let pc=voicePeers.get(uid);if(!pc){await ensurePeer(uid,myUid<uid);pc=voicePeers.get(uid)}if(pc)state.localStream.getTracks().forEach(t=>{if(!pc.getSenders().some(x=>x.track&&x.track.kind===t.kind))pc.addTrack(t,state.localStream)})}toast('વોઇસ ચેટ ચાલુ!');
  }catch(e){toast('માઇક પરવાનગી આપો: '+(e.name||'permission error'));console.error(e)}
}
async function boot(){try{makeSalon();setupUI();resize();animate();$('#boot').classList.add('hidden');$('#app').classList.remove('hidden');$('#startModal').classList.remove('hidden');setInterval(()=>{state.minute+=5;if(state.minute>=60){state.minute=0;state.hour++;}if(state.hour>=24){state.hour=7;state.day++}$('#clock').textContent=(state.hour<12?'સવાર':'સાંજ')+' '+(state.hour%12||12)+':'+String(state.minute).padStart(2,'0');if(state.hour===21&&state.minute===0)toast('દુકાન બંધ કરવાનો સમય! ઘરે જાઓ.');},3000);setTimeout(()=>{let s=localStorage.getItem('reseCuiteSave');if(s)toast('તમારી જૂની ગેમ લોડ થઈ ગઈ!')},800)}catch(err){console.error('RESE CUITE startup failed:',err);const boot=document.querySelector('#boot');if(boot){boot.innerHTML='<h2>ગેમ લોડ કરવામાં મુશ્કેલી આવી</h2><p style="max-width:560px;margin:16px auto">ઇન્ટરનેટ કનેક્શન તપાસો અને પેજ ફરી ખોલો. જો સમસ્યા ચાલુ રહે તો Console માં error જુઓ.</p><pre style="white-space:pre-wrap;color:#ffb4a8"></pre>';boot.querySelector('pre').textContent=String(err?.stack||err)}}}
boot();
