const T=THREE,$=s=>document.querySelector(s),cv=$('canvas'),V=(...a)=>new T.Vector3(...a),scene=new T.Scene(),cam=new T.PerspectiveCamera(56,1,.2,2400)
const themeButton=$('#theme')
function applyTheme(light){
 document.documentElement.classList.toggle('light',light)
 const label=light?'Dark mode':'Light mode'
 themeButton.querySelector('span').textContent=label
 themeButton.title=label+' toggle'
 themeButton.setAttribute('aria-label',themeButton.title)
}
let savedTheme
try{savedTheme=localStorage.getItem('demolition.theme')}catch{}
applyTheme(savedTheme==='light')
themeButton.onclick=()=>{
 const light=!document.documentElement.classList.contains('light')
 applyTheme(light)
 cityLighting(light)
 try{localStorage.setItem('demolition.theme',light?'light':'dark')}catch{}
}
let renderer
try{renderer=new T.WebGLRenderer({canvas:cv,antialias:true})}catch(e){$('output').textContent='Enable 3D acceleration in Edge or Chrome';throw e}
function resize(){renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}
window.onresize=resize;resize()
scene.add(cam,new T.HemisphereLight(0xfff0eb,0x999ace,1.65))
let sun=new T.DirectionalLight(0xffcf99,2.25);sun.position.set(-400,280,-220);scene.add(sun)
scene.fog=new T.FogExp2(0xffbc99,.00139)
scene.background=new T.Color(0xffbc99)
let sky=new T.Mesh(new T.SphereGeometry(1800,48,24),new T.ShaderMaterial({uniforms:{haze:{value:new T.Color()},zenith:{value:new T.Color()}},side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 v;void main(){v=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 haze,zenith; varying vec3 v; void main(){vec3 d=normalize(v);float s=distance(d,normalize(vec3(-.83,.015,-1.)));vec3 col=mix(haze,zenith,smoothstep(-.015,.36,d.y));gl_FragColor=vec4(col+vec3(1.,.65,.3)*(.34*exp(-6.*s)+1.-smoothstep(.051,.053,s)),1.);}' }));scene.add(sky)
let seed=42
function rnd(){seed=seed*16807%2147483647;return seed/2147483647}
function texture(w,h,paint){let a=document.createElement('canvas');a.width=w;a.height=h;paint(a.getContext('2d'));let t=new T.CanvasTexture(a);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t}
const cube=new T.BoxGeometry(),mat=color=>new T.MeshStandardMaterial({color}),basic=color=>new T.MeshBasicMaterial({color}),mesh=(geo,m,parent=scene)=>{let o=new T.Mesh(geo,m);parent.add(o);return o}
function box(x,y,z,w,h,d,m,parent){let o=mesh(cube,m,parent);o.scale.set(w,h,d);o.position.set(x,y,z);return o}
let street=texture(512,512,c=>{
 c.fillStyle='#313747';c.fillRect(0,0,512,512)
 c.fillStyle='#99969a';c.fillRect(48,48,416,416);c.fillStyle='#676972';c.fillRect(54,54,404,404)
 for(let j=0;j<4;j++){c.translate(512,0);c.rotate(Math.PI/2);c.fillStyle='#ffcf78';c.fillRect(52,0,408,2);c.fillStyle='#dedacf';for(let i=62;i<450;i+=28)c.fillRect(i,22,14,2);for(let i=4;i<44;i+=7)c.fillRect(52,i,13,4)
 for(let i=0;i<4;i++){c.fillStyle=['#dfdfef','#294761','#db6543','#e3a837'][i];c.fillRect(90+rnd()*300,6+22*(i%2),21,10)}}
 for(let i=0;i<9000;i++){c.fillStyle='#0001';c.fillRect(rnd()*512,rnd()*512,3,3)}
})
street.repeat.set(16,16)
let road=box(0,-4,0,1280,8,1280,new T.MeshStandardMaterial({map:street}))
road.receiveShadow=true;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-960,right:960,top:960,bottom:-960,near:1,far:2700});sun.position.multiplyScalar(2.7);sun.shadow.bias=-.0003;sun.shadow.camera.updateProjectionMatrix();renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;let sea=texture(256,256,c=>{c.fillStyle='#ffffff';c.fillRect(0,0,256,256);for(let i=0;i<1100;i++){c.fillStyle='#b4ffff28';c.fillRect(rnd()*256,rnd()*256,rnd()*22,1)}})
sea.repeat.set(26,26);let ocean=box(0,-12,0,3200,10,3200,new T.MeshStandardMaterial({map:sea}))
let dummy=new T.Object3D()
function batch(m,n){let o=new T.InstancedMesh(cube,m,n);o.frustumCulled=false;scene.add(o);return o}
function put(o,i,x,y,z,w,h,d){dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.updateMatrix();o.setMatrixAt(i,dummy.matrix);o.instanceMatrix.needsUpdate=true}
let sets=[],buildings=[],roofs=batch(mat(0x758091),6300),trees=batch(mat(0x31705c),7200),nt=0
for(let k=0;k<6;k++){
 let map=texture(256,512,c=>{
 c.fillStyle=['#324966','#486880','#b3a399','#334259','#778b99','#39566d'][k];c.fillRect(0,0,256,512)
 for(let y=4;y<510;y+=20)for(let x=3;x<255;x+=16){
 c.fillStyle=rnd()<.17?(rnd()<.5?'#ffd08d':'#fff1be'):['#172d4d','#283e57','#375575','#597594'][Math.floor(rnd()*4)]
 c.fillRect(x,y,k%2?14:11,k===2?10:16)}
 c.fillStyle='#bbc2c7';c.fillRect(0,0,256,6);for(let x=0;x<256;x+=64)c.fillRect(x,0,3,512)
 })
 let wall=new T.MeshStandardMaterial({map,roughness:.42,metalness:.16}),roof=mat(0x89909a)
 let group=batch([wall,wall,roof,roof,wall,wall],1024);group.castShadow=true;group.receiveShadow=true;group.count=0;sets.push(group)
}
const tiles=batch(road.material,720),bridges=batch(mat(0x8a8d94),160),hills=batch(mat(0x426858),60)
hills.geometry=new T.SphereGeometry(1,12,7)
road.visible=false;street.repeat.set(1,1)
const cities=[
 ['Seoul','Han River and foothills',0xffb995,0xffd0ac,0x326885,.00136],
 ['New York','Manhattan and the harbor',0xb8dafa,0xffedd1,0x245066,.00107],
 ['Tokyo','Tokyo Tower and Mt. Fuji',0x514578,0xf6a4b5,0x152742,.0016],
 ['Paris','Eiffel Tower and Seine',0xffdbb1,0xffe4bd,0x41818a,.0014],
 ['Dubai','Burj Khalifa and lake',0xffd4a3,0xffedcb,0x139caf,.00118],
 ['London','Thames and London Eye',0xc6d3e2,0xfff1cc,0x305567,.00058],
 ['Sydney','Opera House and harbor',0x9edaff,0xfff7e3,0x12688a,.00048],
 ['Toronto','CN Tower and Lake Ontario',0xf4bc9d,0xffdfbc,0x285a81,.0005],
 ['Shanghai','Oriental Pearl and Huangpu',0x997bb2,0xffadc7,0x232f58,.00062],
 ['Singapore','Marina Bay',0x98cbd9,0xffeabb,0x146f78,.00053],
 ['Rio de Janeiro','Beaches and Corcovado',0xffcca4,0xffeca9,0x137e96,.00058],
 ['Daegu','83 Tower and Suseong Lake',0xb2cef0,0xffebcd,0x2d7883,.00063],
 ['Busan','Gwangan Bridge and Marine City',0x97d4fa,0xfff3e0,0x116195,.00055],
 ['Taipei','Taipei 101 and Tamsui River',0xbad8d1,0xffeccc,0x2d7072,.00061],
 ['San Francisco','Golden Gate Bridge and the Bay',0xc1d6dc,0xffeacb,0x245884,.00065],
 ['Incheon','Songdo and Incheon Bridge',0xbfd6ec,0xffefcd,0x276c86,.00053],
 ['Osaka','Osaka Castle and Dotonbori',0xb6ceeb,0xffdeb6,0x336c72,.00057],
 ['Hong Kong','Victoria Harbour and Central',0xb7cdef,0xffdcae,0x185576,.00061],
 ['Beijing','Forbidden City and Temple of Heaven',0xd9d8dd,0xffe9bc,0x386e70,.00061],
 ['Washington DC','National Mall and Potomac',0xcfe8f4,0xfff3d5,0x416f87,.00053],
 ['Moscow','Red Square and Moskva River',0xc1cde0,0xffe6cb,0x325479,.0006],
 ['Rome','Colosseum and Tiber',0xf8c493,0xffe7c1,0x42797c,.00055],
 ['Istanbul','Bosphorus',0xe6a887,0xffdeb3,0x1a6288,.00055],
 ['Chicago','Lake Michigan and skyline',0xbcdffc,0xfff1df,0x16678b,.00049],
 ['Bangkok','Grand Palace and Chao Phraya',0xffb089,0xffe3b0,0x447476,.00061],
 ['Kuala Lumpur','Twin Towers and KLCC Park',0xaca3e2,0xffdfb9,0x235c73,.00058],
 ['Pyongyang','Taedong River and Ryugyong Hotel',0xcde1e8,0xffe0b7,0x356f83,.00056],
 ['Ansan','Lake Sihwa and Daebudo',0xb5d8ed,0xffead4,0x276d80,.00048]
]
const city=$('#city')
cities.forEach(([name,desc],i)=>city.add(new Option(name+'  ·  '+desc,i)))
const capital=new T.Group(),facades=[],landmark=new T.Group()
scene.add(capital);capital.add(landmark)
let seoulReady=false,hanSky
function river(z){return 122+34*Math.sin(z*.009)-Math.max(0,-z-140)*.56}
function span(z){return Math.max(0,Math.min(67,(180-z)*.95,(z+615)*.74))}
function localBatch(m,n){let o=batch(m,n);capital.add(o);o.count=0;return o}
function buildBackdrop(){
 seoulReady=true;seed=832
 hanSky=mesh(new T.SphereGeometry(3450,48,32),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`
 varying vec3 v;
 void main(){
 vec3 d=normalize(v);float y=d.y+.003*sin(d.x*21.)+.002*sin(d.x*72.);
 vec3 c=mix(vec3(1.,.79,.48),vec3(.88,.77,.79),smoothstep(.005,.037,y));
 c=mix(c,vec3(.63,.73,.89),smoothstep(.026,.125,y));
 c=mix(c,vec3(.22,.41,.71),smoothstep(.13,.54,y));
 gl_FragColor=vec4(c,1.);}`}),capital)
 let land=texture(2048,2048,c=>{
 c.fillStyle='#273349';c.fillRect(0,0,2048,2048)
 for(let x=0;x<2048;x+=48)for(let z=0;z<2048;z+=48)c.drawImage(street.image,x,z,48,48)
 for(let y=0;y<2048;y++){
 let z=y/1.6-640,r=span(z)*1.6,x=(river(z)+640)*1.6
 if(r<=0)continue
 c.fillStyle='#293751';c.fillRect(x-r-12,y,r*2+24,1)
 c.fillStyle='#ffb659';c.fillRect(x-r-6,y,r*2+12,1)
 c.fillStyle=['#8397bd','#aab8d5','#94accb'][Math.floor(rnd()*3)];c.fillRect(x-r,y,r*2,1)
 for(let i=0;i<6;i++){c.fillStyle='#ffeabc7a';c.fillRect(x-r+rnd()*2*r,y,rnd()*12,1)}
 }})
 let base=box(0,-3,0,1280,6,1280,new T.MeshStandardMaterial({map:land,emissiveMap:land,emissive:0x9295ac}),capital);maskSurface(base);base.receiveShadow=true
 let lamps=localBatch(basic(0xffb34a),6000),beams=localBatch(mat(0x26354e),1200)
 maskSurface(lamps);maskSurface(beams);for(let z of [64,-82,-242,-384]){
 let x=river(z),w=span(z)*2+26
 put(beams,beams.count++,x,6,z,w,2,8)
 for(let n=-w/2;n<w/2;n+=16){
 put(beams,beams.count++,x+n,2,z,2,8,6)
 for(let s of [-1,1]){
 put(beams,beams.count++,x+n+s*2,4,z,4,2,6)
 put(lamps,lamps.count++,x+n,7.4,z+s*4,16,.38,.38)}
 }}
 for(let z=-548;z<165;z+=1.6)for(let s of [-1,1]){
 put(lamps,lamps.count++,river(z)+s*(span(z)+5),1,z,.9,.48,1.2)}
 for(let k=0;k<7;k++){
 let map=texture(384,640,c=>{
 c.fillStyle=['#abb2bb','#647696','#b9b6aa','#46546a','#6d6f75','#d5d4ce','#38455c'][k];c.fillRect(0,0,384,640)
 for(let y=4;y<638;y+=15)for(let x=3;x<382;x+=11){
 let warm=rnd()<.125
 c.fillStyle=warm?['#ffb551','#fff3bd','#ffc371'][Math.floor(rnd()*3)]:['#203354','#344361','#64769a'][Math.floor(rnd()*3)]
 c.fillRect(x,y,k%2?9:6,k%2?11:7)}
 for(let x=0;x<384;x+=48){c.fillStyle='#16233d66';c.fillRect(x,0,4,640)}
 })
 let m=new T.MeshStandardMaterial({map,emissiveMap:map,emissive:0x85859f}),top=mat(0x59627a)
 let o=localBatch([m,m,top,top,m,m],1500);o.castShadow=o.receiveShadow=true;facades.push(o)
 }
 // Distant apartment belts and overlapping ridgelines
 let far=localBatch(facades[0].material[0],5000)
 for(let i=0;i<4800;i++){
 let x=rnd()*3300-1650,z=-1050-rnd()*760,h=12+rnd()*53
 if(Math.abs(x-98)<254&&z>-990||Math.abs(x-495)<190&&z>-1050||Math.abs(x+509)<167&&z>-958)continue;put(far,far.count++,x,h/2,z,13+rnd()*23,h,12+rnd()*11)
 }

 let summit=joint(capital);summit.userData={x:98,z:-739,base:95};summitObjects.push(summit)
 function pole(y,r,h,color){let o=mesh(new T.CylinderGeometry(r,r*1.04,h,16),basic(color),summit);o.position.set(98,y,-739)}
 pole(111,2.3,44,0xb5b4c2);pole(132,6.2,8,0x263753);pole(133,6.4,1,0xffbb57);pole(147,.85,26,0x334660);pole(161,1,2,0xff4747);pole(96,9,3,0xffcc80)
 for(let i=0;i<1200;i++){
 let z=rnd()*910-545,x=(Math.floor(rnd()*30)-15)*30+15
 if(i%5===0&&!inRoyalGrounds(x,z)&&Math.abs(x-river(z))>span(z)+14)put(lamps,lamps.count++,x,1.8,z,.65,.65,2.4)
 }
 // Tapered glass tower and split crown
 let glass=texture(512,1024,c=>{
 let gr=c.createLinearGradient(0,0,512,0)
 for(let i=0;i<=16;i++)gr.addColorStop(i/16,['#1c3253','#3a5378','#92aac1','#304365'][i%4])
 c.fillStyle=gr;c.fillRect(0,0,512,1024)
 for(let y=0;y<1024;y+=8){
 c.fillStyle='#101d3459';c.fillRect(0,y,512,2)
 for(let x=0;x<512;x+=5)if(rnd()<.14){c.fillStyle='#ffb754';c.fillRect(x,y,4,3)}
 }
 for(let y of [222,225,461,614,785,797,833,942,951]){c.fillStyle='#ffbe56';c.fillRect(0,y,512,3)}
 })
 for(let x=0;x<512;x+=3){let c=glass.image.getContext('2d');c.fillStyle='#d4eaff55';c.fillRect(x,0,1,1024)}
 let skin=new T.MeshStandardMaterial({map:glass,emissiveMap:glass,emissive:0xd8d5d9,metalness:.23})
 let body=mesh(new T.CylinderGeometry(7,16,149,40),skin,landmark);body.position.y=74.5;body.castShadow=true
 for(let s of [-1,1]){
 let tip=mesh(new T.CylinderGeometry(1.32,3.65,36,12),skin,landmark);tip.position.set(s*3.25,167,0);tip.rotation.z=s*.026
 box(s*2.8,185,0,1.4,.66,1.4,basic(0xff3b39),landmark)
 for(let i=0;i<3;i++){let line=box(s*(11.3-i*.22),74,1,.17,149,.17,basic(0x9fb0c9),landmark);line.rotation.z=s*.06}
 }
 landmark.scale.set(.86,.84,.86);landmark.position.set(68,0,222)
}
const royalSites=[]
const inRoyalGrounds=(x,z,margin=0)=>Math.abs(x+290)<40+margin&&z>=-123&&z<103+margin||Math.abs(x+290)<132+margin&&z< -121+margin&&z> -613-margin
function buildRoyalQuarter(){
 const colors=[],metal=(color,e=0x000000)=>{
 let m=new T.MeshStandardMaterial({color,roughness:.74,emissive:e,side:T.DoubleSide})
 colors.push(m);return m
 }
 const granite=metal(0xd5cbbb,0xe9b16b),cream=metal(0xffebbf,0xffb365),red=metal(0xa4382b,0xff4616),
 jade=metal(0x27755d,0x46c697),navy=metal(0x163c59),black=metal(0x241c26),ochre=metal(0xd69934,0xffb135),
 tile=metal(0x394654,0x435c83),azure=metal(0x1466a6,0x148dda),trim=metal(0x6b7684,0x829eb6),
 pane=metal(0xf9e4ba,0xffb864),glass=metal(0x344956,0xffd596),wood=metal(0x713733,0x943a1e)
 for(let m of colors){
 let glow=m===pane?.91:m===glass?.46:m===azure?.24:m===tile?.2:m===granite?.17:.23
 m.onBeforeCompile=shader=>{
 shader.uniforms.night=nightUniform
 shader.uniforms.flood={value:glow}
 shader.fragmentShader='uniform float night,flood;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance*=night*flood;')
 }
 }
 const part=(x,z,w,d,h)=>{
 let g=joint(capital,x,0,z)
 royalSites.push({g,x,z,w,d,h});return g
 }
 const bar=(g,m,x,y,z,w,h,d)=>box(x,y,z,w,h,d,m,g)
 function post(g,x,z,y,h,r,m){
 let o=mesh(new T.CylinderGeometry(r*.91,r,h,10),m,g);o.position.set(x,y+h*.5,z)
 bar(g,granite,x,y+.34,z,2.4*r,.68,2.4*r)
 bar(g,jade,x,y+h-.5,z,3*r,1,3*r)
 }
 function beam(g,m,a,b,w){
 let p=V(...a),q=V(...b),d=q.clone().sub(p),o=bar(g,m,0,0,0,w,w,d.length())
 o.position.lerpVectors(p,q,.5);o.quaternion.setFromUnitVectors(V(0,0,1),d.normalize())
 }
 // Swept eaves, curved hips, ceramic ridge caps and exposed painted rafters.
 function roof(g,x,y,z,w,d,h,blue=false){
 let cover=blue?azure:tile,edge=blue?navy:trim
 let N=Math.max(12,Math.round(w/2))
 function vertex(side,u,t){
 let front=side<2,sign=side%2?-1:1
 let r=(w-d*.81)*.5
 let X=front?u*(w*.5*(1-t)+r*t):sign*(w*.5*(1-t)+r*t)
 let Z=front?sign*d*.5*(1-t):u*d*.5*(1-t)
 let Y=h*(Math.pow(t,1.54)+.24*Math.pow(Math.abs(u),4)*(1-.74*t))
 return [x+X,y+Y,z+Z]
 }
 for(let side=0;side<4;side++){
 let n=side<2?N:Math.round(N*d/w),v=[],uv=[],idx=[]
 for(let j=0;j<=7;j++)for(let i=0;i<=n;i++){
 let a=vertex(side,i*2/n-1,j/7)
 v.push(...a);uv.push(i/n,j/7)
 if(i&&j){let p=j*(n+1)+i;idx.push(p-n-2,p-1,p,p-n-2,p,p-n-1)}
 }
 let geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(idx);geo.computeVertexNormals();mesh(geo,cover,g)
 for(let i=0;i<n;i++){
 let u=i*2/n-1,V0=vertex(side,u,0),V1=vertex(side,u+2/n,0)
 beam(g,edge,V0,V1,.76)
 beam(g,blue?cream:jade,[V0[0],V0[1]-.6,V0[2]],[V1[0],V1[1]-.6,V1[2]],.47)
 if(w>24)for(let j=0;j<3;j++)beam(g,i===0?edge:blue?navy:trim,vertex(side,u,j/3),vertex(side,u,(j+1)/3),i===0?.76:.29)
 }
 }
 for(let i=-6;i<6;i++)beam(g,edge,vertex(0,i/6,1),vertex(0,(i+1)/6,1),1.34)
 bar(g,blue?cream:red,x,y-.77,z,w*.79,1.3,d*.76)
 bar(g,blue?navy:jade,x,y-1.49,z,w*.76,.6,d*.73)
 }
 function floor(g,x,y,z,w,d,h,n,blue=false,open=false){
 if(!open)bar(g,blue?granite:wood,x,y+h*.5,z,w-3,h,d-3)
 for(let s of [-1,1]){
 for(let j=0;j<=n;j++){
 let X=x-w/2+j*w/n
 post(g,X,z+s*d/2,y,h,.86,blue?cream:red)
 if(j===n)continue
 let xx=X+w/n/2
 if(!open){
 bar(g,blue?glass:pane,xx,y+h*.48,z+s*(d/2-.9),w/n-1.8,h*.63,.43)
 for(let q=-1;q<=1;q++)bar(g,blue?navy:wood,xx+q*w/n*.21,y+h*.48,z+s*(d/2-.56),.32,h*.68,.35)
 for(let q of [.39,.61])bar(g,wood,xx,y+h*q,z+s*(d/2-.56),w/n-.85,.24,.4)
 }
 for(let a of [-1,1])bar(g,blue?cream:jade,xx+a*w/n*.32,y+h-.63,z+s*(d*.5+.71),1.52,1.26,2.2)
 bar(g,ochre,xx,y+h-.23,z+s*(d*.5+1.62),w/n-.2,.3,.4)
 }
 for(let j=-1;j<=1;j++)post(g,x+s*w*.5,z+j*d*.25,y,h,.82,blue?cream:red)
 }
 }
 function base(g,w,d,n){
 for(let j=0;j<n;j++)bar(g,granite,0,j*1.4+.7,0,w-j*2,1.4,d-j*2)
 for(let q of [-1,0,1])for(let i=0;i<n*2;i++)bar(g,cream,q*w*.31,.35+i*.7,d/2+n*2-i,7,.7,1.4)
 }
 function plaque(g,label,z,y){
 let map=texture(384,112,c=>{
 c.fillStyle='#211e22';c.fillRect(0,0,384,112);c.strokeStyle='#dcb26b';c.lineWidth=5;c.strokeRect(6,6,372,100)
 c.font='bold 77px serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#f7d698';c.fillText(label,192,56)
 })
 let o=mesh(new T.PlaneGeometry(13,3.8),new T.MeshBasicMaterial({map}),g);o.position.set(0,y,z)
 }
 let hall=part(-290,-275,87,55,48)
 base(hall,86,53,4)
 floor(hall,0,5.6,0,54,29,13,5);roof(hall,0,20,0,76,48,10)
 floor(hall,0,22,0,43,23,10,5);roof(hall,0,33,0,65,41,13)
 plaque(hall,'殿政勤',14,29)
 for(let s of [-1,1])for(let j=-9;j<=9;j++){
 bar(hall,granite,j*4,7,s*22,.85,3.3,.85)
 bar(hall,cream,j*4,8,s*22,4.25,.58,.58)
 }
 let gate=part(-290,-137,76,28,41)
 bar(gate,granite,0,7,0,72,14,25)
 for(let x of [-18,0,18]){
 let r=x?4:5
 for(let s of [-1,1]){
 bar(gate,black,x,3.5,12.6*s,2*r,7,.44)
 let arch=mesh(new T.CylinderGeometry(r,r,.62,20),black,gate)
 arch.rotation.x=Math.PI/2;arch.position.set(x,7,s*12.6)
 for(let j=0;j<=12;j++)bar(gate,cream,x+(r+.55)*Math.cos(j*.262),7+(r+.55)*Math.sin(j*.262),s*13.1,1.45,1,.55).rotation.z=j*.262-Math.PI/2
 }}
 bar(gate,cream,0,13.8,0,74,1,27)
 floor(gate,0,14,0,46,15,7,5);roof(gate,0,22,0,59,26,6)
 floor(gate,0,23,0,37,12,7,5);roof(gate,0,31,0,52,23,8)
 plaque(gate,'門化光',9,27)
 for(let [x,z,w,d] of [[-290,-195,39,14],[-290,-345,46,21],[-213,-343,51,24],[-208,-256,41,20],[-350,-398,53,16],[-249,-398,56,16]]){
 let g=part(x,z,w+16,d+14,23)
 base(g,w+7,d+6,1);floor(g,0,1.4,0,w,d,9,5,false,z===-195);roof(g,0,11,0,w+13,d+11,10)
 }
 let pavilion=part(-375,-308,61,42,27)
 floor(pavilion,0,1,0,44,26,8,6,false,true)
 bar(pavilion,granite,0,9,0,49,1.5,30)
 floor(pavilion,0,10,0,43,25,7,6,false,true)
 roof(pavilion,0,18,0,58,39,8)
 for(let s of [-1,1]){
 for(let j=-5;j<=5;j++)bar(pavilion,red,j*4.5,11,14*s,.5,3,.5)
 bar(pavilion,red,0,12,14*s,46,.71,.68)
 }
 for(let s of [-1,1]){
 let wing=part(-290+s*82,-137,93,9,9)
 bar(wing,granite,0,3.35,0,92,6.7,6)
 bar(wing,tile,0,7,0,93,1.4,8)
 for(let i=-5;i<=5;i++)bar(wing,cream,i*8,5,0,1.2,5,7)
 for(let j=0;j<4;j++){
 let wall=part(-290+126*s,-175-j*70,70,70,8)
 bar(wall,granite,0,2.95,0,4,5.9,70);bar(wall,tile,0,6.4,0,6,1,70)
 }
 for(let j=0;j<2;j++){
 let corridor=part(-290+49*s,-218-j*49,49,49,11)
 bar(corridor,red,0,4,0,5,8,49);bar(corridor,tile,0,8.5,0,10,2.1,49)
 for(let n=-4;n<=4;n++)bar(corridor,granite,0,4,n*5.5,5.8,7,.51)
 }
 }
 let main=part(-290,-523,105,65,41)
 base(main,99,51,3)
 floor(main,0,4.2,0,79,37,12,9,true);roof(main,0,17,0,102,54,11,true)
 floor(main,0,19,0,54,27,10,7,true);roof(main,0,30,0,81,41,11,true)
 for(let s of [-1,1]){
 let wing=part(-290+81*s,-502,54,35,22)
 floor(wing,0,1,0,41,23,11,5,true);roof(wing,0,13,0,54,36,9,true)
 bar(wing,cream,-s*27,5,-8,18,10,11);bar(wing,azure,-s*27,11,-8,19,2,14)
 }
 for(let t of royalSites)groupDetails(t.g)
 const garden=texture(1024,1792,c=>{
 c.scale(1024/264,1792/492);c.translate(132,613)
 c.fillStyle='#587348';c.fillRect(-132,-613,264,492)
 c.fillStyle='#b7aa8e';c.fillRect(-126,-416,252,280)
 c.fillStyle='#929d65';c.fillRect(-117,-407,234,82)
 c.fillStyle='#d2c7ad';c.fillRect(-49,-301,98,110)
 for(let j=0;j<23;j++)for(let i=-9;i<=9;i++){
 c.fillStyle=(i+j)%3?'#cdc3ae':'#bfb69e';c.fillRect(i*5,-300+j*4.7,4.72,4.5)
 }
 c.fillStyle='#e6dcc6';c.fillRect(-6,-417,12,290)
 c.fillStyle='#426a75';c.fillRect(-121,-341,74,72)
 c.fillStyle='#a7a491';c.fillRect(-66,-310,30,6)
 c.fillStyle='#676864';c.fillRect(-132,-438,264,13)
 c.strokeStyle='#c3bca9';c.lineWidth=6;c.beginPath();c.ellipse(0,-479,82,29,0,0,Math.PI*2);c.stroke()
 c.fillStyle='#829960';c.fillRect(-65,-491,130,27)
 for(let i=0;i<9000;i++){c.fillStyle=i%2?'#182a1115':'#ffffff1a';c.fillRect((i*31.77)%264-132,(i*15.174)%492-613,.75,.61)}
 })
 const ground=box(-290,.37,-367,264,.12,492,new T.MeshStandardMaterial({map:garden,emissiveMap:garden,emissive:0x464139}),capital)
 maskSurface(ground)
 const plazaMap=texture(256,768,c=>{
 c.fillStyle='#a09c91';c.fillRect(0,0,256,768)
 for(let j=0;j<72;j++)for(let i=0;i<14;i++){
 c.fillStyle=(i+j)%4?'#c5bca8':'#b8b4a6';c.fillRect(i*19,j*11,18,10)
 }
 for(let x of [10,206]){c.fillStyle='#507345';c.fillRect(x,24,40,718)}
 c.fillStyle='#8c8f92';c.fillRect(114,0,28,768)
 })
 let plaza=box(-290,.4,-9,80,.13,224,new T.MeshStandardMaterial({map:plazaMap}),capital)
 maskSurface(plaza)
 const streetLights=poolBatch(0xffbc79,120,false)
 capital.add(streetLights);streetLights.count=0
 streetLights.material.uniforms.night=nightUniform
 streetLights.material.fragmentShader='uniform float night;\n'+streetLights.material.fragmentShader.replace('a*.79','a*.47*night')
 let lamps=localBatch(basic(0xffddaf),120);maskSurface(lamps)
 function lantern(x,z,w,d){
 put(streetLights,streetLights.count++,x,.64,z,w,1,d)
 put(lamps,lamps.count++,x,1.4,z,.67,2.4,.67)
 }
 for(let s of [-1,1]){
 for(let j=0;j<12;j++)lantern(-290+s*25,-114+18*j,16,24)
 for(let j=0;j<7;j++)lantern(-290+s*14,-206-j*5.6,15,10)
 for(let j=0;j<8;j++)lantern(-290+s*(5+10*j),-487+2*Math.sin(j),26,31)
 for(let j=0;j<4;j++)lantern(-290+s*(8+8*j),-121,22,16)
 }
 for(let j=0;j<6;j++)lantern(-402+10*j,-286,18,21)
 let trees=localBatch(mat(0xffffff),480);trees.geometry=new T.IcosahedronGeometry(1,1);maskSurface(trees)
 for(let s of [-1,1])for(let j=0;j<18;j++){
 put(trees,trees.count,-290+s*31,4,-105+j*11.4,3.5,5,3.5)
 trees.setColorAt(trees.count++,new T.Color(j%2?0x345738:0x54744c))
 }
 for(let i=0;i<620;i++){
 let x=Math.sin(i*32.13)*119,z=-609+(i*28.418)%468
 if(z> -549&&z< -439&&Math.abs(x)<109||z>=-418&&Math.abs(x)<103||x< -40&&z> -346&&z< -264||Math.abs(z+430)<12)continue
 let h=(z< -555?11:5)+4*Math.sin(i*12.18)
 put(trees,trees.count,-290+x,h*.52,z,h*.91,h,h*.92)
 trees.setColorAt(trees.count++,new T.Color([0x255945,0x517a45,0x476435,0x799552][i%4]))
 }
}

function seoul(){
 if(!seoulReady)buildBackdrop()
 if(!royalSites.length)buildRoyalQuarter()
 seed=907;landmark.visible=true
 for(let g of facades){g.count=0;g.boundingSphere=null}
 scene.fog.color.set(0x96afd3);scene.fog.density=.00052
 sun.color.set(0xffe8d6);sun.intensity=1.37;ocean.material.color.set(0x587494)
 function add(x,z,w,d,h,k){
 if(inRoyalGrounds(x,z,17))return
 if(z> -126&&z< -56&&Math.abs(x+290)<110)h=Math.min(h,14)
 let group=facades[k],b={x,z,w,d,h,group,i:group.count++,id:buildings.length,spire:0}
 buildings.push(b);place(b)}
 for(let i=-21;i<=21;i++)for(let j=-21;j<=21;j++){
 let x=i*30+rnd()*6-3,z=j*30+rnd()*6-3
 if(span(z)>0&&Math.abs(x-river(z))<span(z)+19||Math.hypot(x-68,z-222)<38)continue
 let apt=rnd()<.46,r=rnd(),h=apt?23+rnd()*24:7+r*r*49
 if(z>290)h=5+rnd()*21;if(z>240&&Math.abs(x-65)<30)h*=.54
 if(z<190&&z>80&&Math.abs(x-130)<117)h*=.42
 if(z< -280)h*=.83;if(z< -515&&Math.abs(x-98)<184)h*=.43
 add(x,z,apt?24:15+rnd()*11,apt?12:14+rnd()*11,h,apt?[0,2,5][Math.floor(rnd()*3)]:[1,3,4,6][Math.floor(rnd()*4)])
 }
 for(let {g,x,z,w,d,h} of royalSites){
 g.visible=true
 let group=facades[0],b={x,z,w,d,h,group,i:group.count++,id:buildings.length,spire:0,icon:g}
 buildings.push(b);put(group,b.i,0,-100,0,.01,.01,.01);put(roofs,b.id,0,-100,0,.01,.01,.01)
 }
 let tower={x:68,z:222,w:24,d:24,h:155,spire:0,id:buildings.length,group:facades[0],i:facades[0].count++,tower:true}
 buildings.push(tower);put(tower.group,tower.i,0,-100,0,.01,.01,.01);put(roofs,tower.id,0,-100,0,.01,.01,.01)
 roofs.count=buildings.length;roofs.boundingSphere=null;trees.count=0
}
const ny=new T.Group(),nyWalls=[],nyIcons=[],nyPieces=new T.Group()
scene.add(ny);scene.add(nyPieces)
let nySky,harbor
function nyBatch(m,n){let g=batch(m,n);ny.add(g);g.count=0;return g}
function banks(z){
 let t=Math.max(0,(510-z)/330)
 return [-43-156*Math.min(1,Math.sqrt(t))-.068*(510-z),-43+222*Math.min(1,t**.75)-.068*(510-z)]
}
// Street-level districts. Each building has its own fracture root; plazas stay on the terrain.
function metroDetails(tokyo,root,icon,walls){
 const ivory=mat(0xeee6cf),iron=mat(0x334352),silver=mat(0xacbdc9),glass=mat(0x234963),gold=mat(0xd49e47)
 const lamp=basic(0xffdd98),ice=basic(0xb6ecff),beacon=basic(0xff4b38),stone=mat(0xb9aa90)
 const block=(g,c,x,y,z,w,h,d)=>box(x,y,z,w,h,d,c,g)
 function tube(g,m,x,y,z,b,t,h,n=16){
 let o=mesh(new T.CylinderGeometry(t,b,h,n),m,g);o.position.set(x,y,z);return o}
 function oval(g,m,x,y,z,w,h,d){
 let o=mesh(new T.SphereGeometry(1,16,10),m,g);o.position.set(x,y,z);o.scale.set(w,h,d);return o}
 function bar(g,m,a,b,w){
 let p=V(...a),v=V(...b).sub(p),o=block(g,m,...p.addScaledVector(v,.5).toArray(),w,v.length(),w)
 o.quaternion.setFromUnitVectors(V(0,1,0),v.normalize());return o}
 function pavement(x,z,w,d,paint){
 const tex=texture(768,768,c=>{c.scale(768/w,768/d);c.translate(w/2,d/2);paint(c)})
 const o=mesh(new T.PlaneGeometry(w,d),new T.MeshStandardMaterial({map:tex,emissive:0x353535,emissiveMap:tex}),root)
 o.rotation.x=-Math.PI/2;o.position.set(x,.34,z);maskSurface(o)
 }
 function sign(g,x,y,z,w,h,text,color,angle=0){
 const map=texture(384,256,c=>{
 let grad=c.createLinearGradient(0,0,320,255);grad.addColorStop(0,color);grad.addColorStop(1,'#151533')
 c.fillStyle=grad;c.fillRect(0,0,384,256)
 c.strokeStyle='#ffffff77';c.lineWidth=7;c.strokeRect(11,11,362,234)
 for(let i=0;i<4;i++){c.beginPath();c.arc(305,44,34+i*19,0,6.29);c.stroke()}
 c.fillStyle='white';c.font='italic 900 92px Arial,sans-serif';c.textAlign='center';c.fillText(text,192,148,335)
 c.font='bold 22px Arial';c.fillText(tokyo?'TOKYO    /    03':'NYC    /    212',192,211)
 })
 const o=mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,side:T.DoubleSide}),g)
 o.position.set(x,y,z);o.rotation.y=angle
 }
 function crossing(x,z){
 const r=tokyo?73: 50
 pavement(x,z,r*2,r*2,c=>{
 c.fillStyle='#777984';c.fillRect(-r,-r,2*r,2*r)
 for(let angle of [0,Math.PI/2,tokyo?.68:.35]){
 c.save();c.rotate(angle);c.fillStyle='#363a46';c.fillRect(-r*2,-13,r*4,26)
 for(let s of [-1,1]){
 c.fillStyle='#eda959';c.fillRect(s*31,-.32,s*r,.64)
 c.fillStyle='#ebebe3'
 for(let j=-6;j<=6;j++)c.fillRect(s*26-4,j*2,8,1.12)
 }
 c.restore()}
 c.rotate(tokyo?-.67:.35);c.fillStyle='#e2e3dc'
 for(let i=-12;i<=12;i++)c.fillRect(i*1.8,-3.7,.92,7.4)
 })
 const colors=['#ee3158','#117dff','#f68313','#8525ec','#069e99','#df1767']
 const names=tokyo?['渋谷','HIKARI','夜空','TOKYO','音楽','青空']:['BROADWAY','NOVA','NYC','EAST','METRO','WAVE']
 for(let [i,[a,b]] of [[-1,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1],[0,-1]].entries()){
 const w=tokyo?32:22,d=w*.87,h=(tokyo?41:57)+(i*19)%42
 const g=icon(x+a*(tokyo?48:36),z+b*(tokyo?47:33),w,h+5),side= -a
 block(g,walls[(i+2)%walls.length].material[0],0,h/2,0,w,h,d)
 block(g,iron,0,h,0,w+1,2,d+1)
 block(g,silver,0,h+2,0,w*.42,4,d*.36)
 for(let j=0;j<3;j++){
 let n=(i*2+j)%6,y=12+j*(tokyo?11:15)
 if(b<=0)sign(g,0,y,d*.5+.4,w*.94,tokyo?10:14,names[n],colors[n])
 if(a)sign(g,side*(w*.5+.34),y,0,d*.89,tokyo?10:14,names[(n+1)%6],colors[(n+2)%6],side*Math.PI/2)
 }
 for(let j=-2;j<=2;j++)block(g,j%2?lamp:glass,j*w*.18,3,d*.5+.2,w*.15,4,.6)
 }
 for(let s of [-1,1])for(let t of [-1,1]){
 let X=x+s*18,Z=z+t*18
 block(root,iron,X,4,Z,.38,8,.38)
 block(root,iron,X,8,Z,3.6,1.6,1)
 for(let j=-1;j<=1;j++)block(root,j===s?beacon:ice,X+j,8,Z+.58,.6,.65,.2)
 }
 }
 if(!tokyo){
 // Liberty Island, star-shaped fort, pedestal and patinated figure.
 const patina=mat(0x579f8e),fold=mat(0x36796f),sun=basic(0xffba32)
 const X=-353,Z=406
 tube(root,stone,X,.1,Z,67,63,4,12);tube(root,mat(0x58764b),X,2.2,Z,61,61,.6,12)
 for(let i=0;i<11;i++){
 let a=i*2*Math.PI/11
 block(root,stone,X+Math.sin(a)*32,4,Z+Math.cos(a)*32,17,4,17).rotation.y=a+.78
 }
 let g=icon(X,Z, 60,112)
 tube(g,stone,0,6,0,36,33,7,11)
 for(let [y,w,h,m] of [[11,37,5,iron],[16,32,5,stone],[27,26,18,stone],[37,30,3,ivory],[41,25,6,stone],[45,28,2,ivory],[47,20,3,iron]])block(g,m,0,y,0,w,h,w)
 for(let i=-3;i<=3;i++)for(let s of [-1,1]){
 block(g,iron,i*3,41,s*12.55,1.4,3,.24);block(g,iron,s*12.55,41,i*3,.24,3,1.4)}
 tube(g,patina,0,61,0,10,5.3,26)
 tube(g,patina,0,77,0,5.3,8,12)
 for(let j=0;j<18;j++){
 let a=j*Math.PI/9
 bar(g,j%3?patina:fold,[10*Math.sin(a),49,10*Math.cos(a)],[5*Math.sin(a+.5),74,5*Math.cos(a+.5)],1.38)
 }
 for(let j=0;j<4;j++)bar(g,fold,[-6,80-j*2,4],[5,73-j*2,5],1.2)
 oval(g,patina,0,87,0,4.5,6,4.3);tube(g,fold,0,90,0,5,4,2)
 for(let j=-3;j<=3;j++){
 let a=j*.44
 bar(g,patina,[4*Math.sin(a),89+3*Math.cos(a),0],[10*Math.sin(a),90+9*Math.cos(a),0],1)
 }
 bar(g,patina,[-6,80,0],[-11,89,1],4.7);bar(g,patina,[-11,89,1],[-12,100,2],3)
 tube(g,fold,-12,101,2,1,3,6);tube(g,gold,-12,104,2,3.6,3.6,1)
 oval(g,sun,-12,107,2,2.3,4,2.1)
 bar(g,patina,[6,81,0],[10,72,4],4)
 block(g,fold,8,77,6,7,12,2).rotation.z=-.37
 // Midtown: limestone setbacks and a stainless, stepped art deco crown.
 for(let [x,z,spire] of [[-54,41,false],[ 50,-97,true]]){
 let g=icon(x,z,40,spire?184:210)
 let m=spire?silver:stone
 for(let [y,h,w] of [[0,21,39],[21,29,32],[50, 60,24],[110,21,19],[131,14,15]]){
 block(g,walls[spire?2:1].material[0],0,y+h/2,0,w,h,w)
 for(let s of [-1,1])for(let i=-3;i<=3;i++){
 block(g,m,i*w*.135,y+h/2,s*w*.5,.83,h,.58)
 block(g,m,s*w*.5,y+h/2,i*w*.135,.58,h,.83)
 }
 block(g,m,0,y+h,0,w+.8,1,w+.8)
 }
 if(spire){
 for(let i=0;i<6;i++){
 let r=11-i*1.6
 tube(g,silver,0,144+i*4,0,r,r-1.44,5,8)
 tube(g,ice,0,146+i*4,0,r-.5,r-.8,.68,8)
 }
 tube(g,silver,0,175,0,1.55,.18,18)
 }else{
 for(let i=0;i<4;i++)tube(g,i%2?lamp:ivory,0,149+i*6,0,8-i*1.3,7-i*1.3,6,8)
 tube(g,iron,0,189,0,1.5,.28,41)
 }
 tube(g,beacon,0,spire?184:210,0,.78,.78,1)
 }
 crossing(-166,-12)
 return
 }

 crossing(-305,70)
 const red=mat(0xb4321e),tile=mat(0x32494d),brick=mat(0x9d4938)
 // Senso-ji courtyard
 pavement(170,-490,142,136,c=>{
 c.fillStyle='#687f54';c.fillRect(-71,-68,142,136)
 c.fillStyle='#bfb4a2';c.fillRect(-57,-56,114,85);c.fillRect(-13,0,26,68)
 c.strokeStyle='#ded5c5'
 for(let i=-6;i<=6;i++)c.strokeRect(-12,i*10,24,10)})
 for(let [x,z,n,w] of [[126,-509,5,29],[170,-515,1,52],[170,-446,1,32]]){
 let g=icon(x,z,w,n===5?83:35)
 for(let i=0;i<n;i++){
 let y=i*13,r=w*.5-i
 block(g,stone,0,y+1,0,r*1.46,2,r*1.35)
 for(let s of [-1,1])for(let a of [-.62,0,.62])if(a||z!==-446)tube(g,red,r*a,y+7,s*r*.48,1,1,12)
 if(z!==-446)block(g,ivory,0,y+6,0,r,11,r*.88)
 block(g,red,0,y+11,0,r*1.65,2,r*1.43)
 tube(g,tile,0,y+15,0,r*1.4,r*.46,6,4).rotation.y=.785
 for(let s of [-1,1])for(let t of [-1,1])bar(g,tile,[s*r*.67,y+13,t*r*.8],[s*r,y+15,t*r],1.4)
 }
 if(n===5){
 tube(g,gold,0,73,0,.8,.2,20)
 for(let i=0;i<7;i++)tube(g,gold,0,70+i*1.3,0,2,2,.5)
 }else if(z===-446){oval(g,red,0,6,6,4,5,4);sign(g,0,6,10,5,6,'雷門','#ce2411')}
 }
 // Marunouchi station
 let station=icon(100,-121,133,35)
 block(station,brick,0,8,0,130,16,18)
 for(let i=0;i<4;i++)block(station,ivory,0,i*5+.8,0,131,.7,19)
 for(let i=-15;i<=15;i++)for(let j=0;j<3;j++)block(station,j===0?lamp:glass,i*4,3+j*5,9.1,2,3,.4)
 for(let x of [-48,0,48]){
 tube(station,brick,x,10,4,12,12,20,8)
 for(let j=0;j<8;j++)tube(station,ivory,x+11.8*Math.cos(j*.785),10,4+11.8*Math.sin(j*.785),.68,.68,20)
 tube(station,ivory,x,20,4,13,13,1,8)
 oval(station,tile,x,21,4,12,x?9:4,12)
 tube(station,gold,x,x?31:26,4,1,.24,5)
 }
 sign(station,0,14,15.6,12,5,'東京駅','#512e24')
 // Shinjuku twin towers
 let hall=icon(-421,-260,86,164)
 block(hall,walls[2].material[0],0,47,0,76,94,36)
 for(let s of [-1,1]){
 let x=s*22
 block(hall,walls[2].material[0],x,122,0,31,60,34)
 for(let j=-2;j<=2;j++)block(hall,silver,x+j*7,76,18,1.6,152,2)
 for(let j=0;j<4;j++)block(hall,j%2?glass:silver,x,153+3*j,0,30-j*4,3,32-j*4)
 tube(hall,beacon,x,164,0,.65,.65,2)
 }
 // Rainbow Bridge
 for(let s of [-1,1]){
 let x=20+s*112,z=530
 block(root,iron,x,23,z,224,4,16)
 for(let t of [-1,1]){
 let Z=z+t*9
 block(root,ivory,x,43,Z,4,90,4)
 block(root,beacon,x,89,Z,1,2,1)
 const point=j=>[x+j*14,32+53*(1-Math.abs(j)/8)**2,Z]
 for(let j=-8;j<8;j++){
 bar(root,j< -3?ice:j>3?beacon:lamp,point(j),point(j+1),.88)
 bar(root,silver,point(j),[x+j*14,24,Z],.45)
 }}
 for(let h of [21,67,83])block(root,ivory,x,h,z,5,4,22)
 bar(root,iron,[x+s*112,23,z],[x+s*197,2,z],4).scale.z=16
 }
}
function makeNY(){
 seed=781234
 nySky=mesh(new T.SphereGeometry(3800,32,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`
 varying vec3 d;
 void main(){
 vec3 v=normalize(d);float y=v.y+.005*sin(v.x*21.);
 vec3 sky=mix(vec3(1.,.797,.618),vec3(.56,.699,.864),smoothstep(-.015,.11,y));
 sky=mix(sky,vec3(.15,.34,.58),smoothstep(.08,.42,y));
 sky+=vec3(.34,.19,.077)*exp(-length(v-normalize(vec3(-.44,.02,-1.)))*6.);
 gl_FragColor=vec4(sky,1.);}`}),ny)
 let water=new T.ShaderMaterial({uniforms:{night:nightUniform,time:{value:0}},vertexShader:'varying vec3 p;void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',fragmentShader:`
 varying vec3 p;uniform float time,night;
 float hash(vec2 x){return fract(sin(dot(x,vec2(31.17,79.4)))*35462.);}
 void main(){
 vec2 uv=p.xz;float rip=hash(floor(uv*vec2(.53,4.5)+sin(time+uv.y*.47)));
 float shade=.5+.5*sin(uv.y*2.2+uv.x*.12+time+4.*rip);
 vec3 col=mix(vec3(.072,.177,.253),vec3(.34,.51,.62),rip*.35+shade*.26+.17);
 float glint=pow(max(0.,sin(uv.x*.121+rip*1.25)),10.)*smoothstep(.63,1.,shade);
 col+=vec3(.77,.4,.09)*glint*.4;
 col=mix(col,vec3(.88,.777,.678),smoothstep(480.,2300.,distance(p,cameraPosition)));
 col=mix(col,col*vec3(.18,.28,.49)+glint*vec3(.56,.34,.14),night);
 gl_FragColor=vec4(col,1.);}`})
 harbor=mesh(new T.PlaneGeometry(5700,5700),water,ny);maskSurface(harbor);harbor.rotation.x=-Math.PI/2;harbor.position.y=-1
 let asphalt=texture(512,512,c=>{
 c.fillStyle='#323542';c.fillRect(0,0,512,512)
 for(let i=0;i<512;i+=64)for(let j=0;j<512;j+=64){
 c.fillStyle='#63616a';c.fillRect(i+5,j+5,54,54)
 for(let a=0;a<9;a++){c.fillStyle=rnd()<.45?'#ffb457':'#cbcacf';c.fillRect(i+rnd()*64,j+rnd()*6,4,1)}
 }})
 asphalt.repeat.set(5,6)
 let verts=[],uv=[],idx=[]
 for(let n=0;n<=156;n++){
 let z=510-n*10
 for(let x of banks(z)){verts.push(x,0,z);uv.push(x/1280,z/1280)}
 let a=n*2;if(n)idx.push(a-2,a-1,a,a,a-1,a+1)}
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals()
 let island=mesh(geo,new T.MeshStandardMaterial({map:asphalt,side:T.DoubleSide}),ny);maskSurface(island);island.receiveShadow=true
 const stone=mat(0x917561),steel=mat(0x364456),light=basic(0xffcb73),grass=mat(0x294b36)
 let piers=nyBatch(steel,1700),lights=nyBatch(light,2600),treesNY=nyBatch(grass,1600)
 maskSurface(piers);maskSurface(treesNY);maskSurface(lights);treesNY.geometry=new T.IcosahedronGeometry(1,0)
 function beam(g,x,y,z,w,h,d){put(g,g.count++,x,y,z,w,h,d)}
 for(let z=-679;z<505;z+=2)for(let x of banks(z)){
 beam(piers,x,.1,z,3,2,2.6);beam(lights,x,1.25,z,.75,.55,1.35)
 if(z%30===-19||z%30===11)beam(piers,x+(x< -105?-8:8),.2,z,19,1,6)}
 for(let z=222;z<=410;z+=24){let x=banks(z)[0];beam(piers,x-14,1,z,30,2,11);beam(lights,x-28,2,z,.8,.6,10)}
 for(let i=0;i<1300;i++){
 let z=i<680?443+rnd()*61:-502+rnd()*325,[a,b]=banks(z)
 let x=i<680?a+rnd()*(b-a):-118+rnd()*99
 if(((x+68)/40)**2+((z+416)/46)**2<1||((x+68)/30)**2+((z+320)/36)**2<1||((x+68)/23)**2+((z+240)/18)**2<1)continue
 beam(treesNY,x,3,z,2+rnd()*4,2+rnd()*5,3+rnd()*3)}
 const park=texture(432,1348,c=>{
 c.scale(4,4);c.translate(54,168.5);c.fillStyle='#527443';c.fillRect(-54,-169,108,338)
 c.strokeStyle='#cec49e';c.lineWidth=1.6
 for(let s of [-1,1]){
 c.beginPath()
 for(let i=-168;i<=168;i++)c.lineTo(s*(39+7*Math.sin(i*.061)),i)
 c.stroke()}
 for(let z of [-128,-23,64,124]){c.beginPath();c.moveTo(-54,z);c.bezierCurveTo(-14,z+21,21,z-19,54,z);c.stroke()}
 for(let [z,w,d,col] of [[-77,39,44,'#4286a2'],[19,29,36,'#88a949'],[99,22,17,'#5991a2']]){
 c.fillStyle=col;c.beginPath();c.ellipse(0,z,w,d,.21,0,Math.PI*2);c.fill();c.stroke()}
 })
 box(-68,.18,-339,108,.4,337,new T.MeshStandardMaterial({map:park}),ny)
 for(let k=0;k<8;k++){
 let tex=texture(256,512,c=>{
 c.fillStyle=['#996951','#c6ac8d','#999493','#47546a','#4d6678','#6c8393','#355370','#7b543e'][k];c.fillRect(0,0,256,512)
 for(let y=1;y<512;y+=10){
 let glow=rnd()<.15
 for(let x=1;x<256;x+=8){
 c.fillStyle=rnd()<(glow?.37:.077)?['#ffe4a0','#ffb455','#fff4d5'][Math.floor(rnd()*3)]:['#172538','#253649','#44516a','#1a2436'][Math.floor(rnd()*4)]
 if(k>=4&&k<=6&&rnd()<.68)c.fillStyle=['#385574','#758999','#4c7394'][Math.floor(rnd()*3)]
 c.fillRect(x,y,k<4?4:7,k<4?7:9)}
 if(k>=4&&k<7&&y%50===1){c.fillStyle='#26384b';c.fillRect(0,y,256,2)}}
 for(let x=0;x<256;x+=32){c.fillStyle='#f6dcc64d';c.fillRect(x,0,k<3?3:1,512)}
 })
 let m=new T.MeshStandardMaterial({map:tex,emissiveMap:tex,emissive:0x787165}),top=mat(0x666771)
 let g=nyBatch([m,m,top,top,m,m],1500);g.castShadow=g.receiveShadow=true;nyWalls.push(g)
 }
 let far=nyBatch(nyWalls[2].material[0],4600)
 for(let s of [-1,1]){
 let edge=s===1?395:492
 box(s*(edge+650),-3,-495,1300,6,1880,steel,ny)
 for(let i=0;i<1820;i++){
 let x=s*(edge+12+rnd()*1050),z=420-rnd()*1740,h=6+rnd()**3*55
 if(Math.abs(z)<235&&Math.abs(x)<edge+140)h+=rnd()*91
 if(Math.abs(x)>1040||z< -1040)beam(far,x,h/2,z,14+rnd()*18,h,18)}
 }
 for(let i=0;i<750;i++){let h=8+rnd()**2*78;beam(far,rnd()*830-491,h/2,-1050-rnd()*780,20,h,19)}
 for(let i=0;i<560;i++){
 let side=i%2?1:-1,z=-420-rnd()*1300,x=side*(345+rnd()*335),h=12+rnd()**3*80
 if(side===-1&&z> -920)h*=1.38
 if(z< -1040)beam(far,x,h/2,z,18,h,23)
 }
 // Brooklyn Bridge: stone towers, arched portals and suspended deck.
 let ropes=[],line=(a,b)=>ropes.push(...a,...b)
 for(let [z,h] of [[148,72],[-22,53]]){
 box(275,20,z,312,4,15,steel,ny)
 for(let x of [202,352]){
 for(let dz of [-10,0,10])box(x,h/2,z+dz,9,h,3.2,stone,ny)
 box(x,h-4,z,10,8,24,stone,ny)
 for(let dz of [-5,5])for(let s of [-1,1]){
 let o=box(x,h-11,z+dz+s*2.7,9,8,2.4,stone,ny);o.rotation.x=-s*.42}
 }
 for(let dz of [-9,9])for(let x=130;x<422;x+=2){
 let curve=v=>v<202?23+(h-23)*((v-130)/72)**2:v>352?23+(h-23)*((422-v)/70)**2:24+(h-24)*((v-277)/75)**2
 line([x,curve(x),z+dz],[x+2,curve(x+2),z+dz]);line([x,21,z+dz],[x,curve(x),z+dz])
 if(x%4===2)beam(lights,x,22,z+dz,1,.8,.8)
 }}
 let cables=new T.BufferGeometry();cables.setAttribute('position',new T.Float32BufferAttribute(ropes,3));ny.add(new T.LineSegments(cables,new T.LineBasicMaterial({color:0x443a38})))
 // Ferry terminal and orange commuter boats
 box(19,5,442,49,10,24,steel,ny);box(19,8,454,48,1.1,1,light,ny)
 for(let i=0;i<4;i++)box(i*11+3,2,463,4,5,26,stone,ny)
 for(let [x,z] of [[23,484],[-167,560],[189,387]]){
 box(x,1,z,24,3,7,steel,ny);box(x,3.5,z,21,4,6,mat(0xf1731f),ny);box(x,4,z,22,1,6.2,steel,ny);box(x,6,z,10,2,5,mat(0xeee6db),ny)}
 for(let node of ny.children)if((node.isMesh||node.isLine)&&!node.isInstancedMesh&&node!==nySky&&node!==harbor&&node!==island){node.material=node.material.clone();maskSurface(node)}
 function icon(x,z,w,h){
 let g=new T.Group();g.position.set(x,0,z);ny.add(g);nyIcons.push({g,x,z,w,h});return g}
 let one=icon(-129,222,38,224)
 let panel=texture(512,1024,c=>{
 let gr=c.createLinearGradient(0,0,0,1024);gr.addColorStop(0,'#b6cde2');gr.addColorStop(.55,'#5880a4');gr.addColorStop(1,'#253e5a');c.fillStyle=gr;c.fillRect(0,0,512,1024)
 for(let y=0;y<1024;y+=9){c.fillStyle='#162b464d';c.fillRect(0,y,512,2)
 for(let x=0;x<512;x+=8)if(rnd()<.06){c.fillStyle='#ffcc7a';c.fillRect(x,y,6,3)}}
 for(let x=0;x<512;x+=8){c.fillStyle='#fff4';c.fillRect(x,0,1,1024)}})
 for(let i=0;i<4;i++){
 let rot=(x,y,z)=>V(x,y,z).applyAxisAngle(V(0,1,0),i*Math.PI/2).toArray()
 for(let j=0;j<2;j++){
 let v=j?[rot(19,21,19),rot(14,178,0),rot(0,178,14)]:[rot(-19,21,19),rot(19,21,19),rot(0,178,14)]
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v.flat(),3));g.setAttribute('uv',new T.Float32BufferAttribute(j?[.5,0,1,1,0,1]:[0,0,1,0,.5,1],2));g.setIndex([0,1,2]);g.computeVertexNormals()
 let o=mesh(g,new T.MeshBasicMaterial({map:panel,color:j?0x839ab7:0xffffff,side:T.DoubleSide}),one);o.castShadow=true
 }}
 box(0,10.5,0,38,21,38,nyWalls[5].material[0],one)
 let cap=box(0,178,0,20,2,20,steel,one);cap.rotation.y=Math.PI/4
 for(let [y,w,h] of [[181,12,4],[185,3,9],[199,1.4,25],[217,.65,14]])box(0,y,0,w,h,w,steel,one)
 box(0,224,0,1,1,1,basic(0xff3e32),one)
 for(let [x,z,w,h,k] of [[43,280,30,143,1],[92,208,28,124,0],[-169,-82,31,183,2],[-112,-125,27,158,5]]){
 let g=icon(x,z,w,h)
 for(let [y,f,r] of [[0,.48,1],[.48,.18,.76],[.66,.12,.53],[.78,.075,.35],[.855,.05,.19],[.905,.095,.045]])
 box(0,(y+f/2)*h,0,w*r,f*h,w*r,nyWalls[k].material[0],g).castShadow=true
 box(0,h*.862,0,w*.23,1,w*.23,light,g)
 }
 metroDetails(false,ny,icon,nyWalls)
}
function newYork(){
 if(!nySky)makeNY()
 seed=832495;scene.fog.color.set(0xc3cee0);scene.fog.density=.00042
 sun.color.set(0xffdbc3);sun.intensity=2.12
 for(let g of nyWalls){g.count=0;g.boundingSphere=null}
 for(let {g} of nyIcons)g.visible=true
 function add(x,z,w,d,h,k,icon=null){
 let group=nyWalls[k],b={x,z,w,d,h,group,i:group.count++,id:buildings.length,spire:0,icon}
 buildings.push(b)
 if(!icon){place(b);put(roofs,b.id,x+(rnd()-.5)*w*.36,h+1.5,z,w*(.18+rnd()*.4),3,d*.42)}
 else{put(group,b.i,0,-100,0,.01,.01,.01);put(roofs,b.id,0,-100,0,.01,.01,.01)}
 }
 for(let i=-12;i<=6;i++)for(let j=-27;j<19;j++){
 let z=j*24+6,x=i*24-z*.068,[lo,hi]=banks(z)
 if(x<lo+11||x>hi-11||z>440||z< -168&&z> -515&&x>-128&&x< -6)continue
 if(Math.abs(x+166)<49&&Math.abs(z+12)<50)continue
 if(nyIcons.some(t=>Math.abs(x-t.x)<t.w*.5+11&&Math.abs(z-t.z)<t.w*.5+11))continue
 let intensity=Math.max(Math.exp(-((z-275)**2)/24000),Math.exp(-((z+82)**2)/17000))
 let h=11+rnd()*20+intensity*(15+rnd()**2*78)
 if(z>365)h*=.6;if(x< -90&&z>250)h*=.68;if(z< -30&&z> -160&&rnd()<.17)h*=1.44
 if(z< -180&&x<0&&x> -135)h*=.74
 let k=h>78?4+Math.floor(rnd()*3):Math.floor(rnd()*8)
 add(x,z,14+rnd()*8,14+rnd()*8,h,k)
 }
 for(let t of nyIcons)add(t.x,t.z,t.w,t.w,t.h,0,t.g)
 roofs.count=buildings.length;roofs.boundingSphere=null;trees.count=0
}

let cityId=0
// The street and water meshes share a cutout mask with the excavated terrain.
const gridN=521,soil=new Float32Array(gridN*gridN),exposed=new Uint8Array(soil.length)
const cuts=new T.DataTexture(exposed,gridN,gridN,T.RedFormat)
cuts.magFilter=cuts.minFilter=T.LinearFilter;cuts.needsUpdate=true
function maskSurface(obj){
 let m=obj.material
 if(m.userData.cut)return obj
 m.userData.cut=true
 m.onBeforeCompile=shader=>{
 shader.uniforms.craters={value:cuts}
 shader.vertexShader='varying vec2 groundXZ;\n'+shader.vertexShader.replace(/void main\s*\(\s*\)\s*\{/,m=>m+`
 vec4 gp=vec4(position,1.);
 #ifdef USE_INSTANCING
 gp=instanceMatrix*gp;
 #endif
 groundXZ=(modelMatrix*gp).xz;
 `)
 shader.fragmentShader='uniform sampler2D craters; varying vec2 groundXZ;\n'+shader.fragmentShader.replace(/void main\s*\(\s*\)\s*\{/,s=>s+`
 if(texture2D(craters,groundXZ/2084.+.5).r>.19)discard;
 `)
 }
 m.needsUpdate=true
 return obj
}
const craterGeo=new T.PlaneGeometry(2080,2080,520,520)
craterGeo.rotateX(-Math.PI/2)
const soilPoints=craterGeo.attributes.position,earthColor=new T.BufferAttribute(new Float32Array(soil.length*3),3)
craterGeo.setAttribute('color',earthColor)
let earth=mesh(craterGeo,new T.MeshStandardMaterial({vertexColors:true,roughness:1,flatShading:true,side:T.DoubleSide}))
earth.material.onBeforeCompile=shader=>{
 shader.uniforms.cuts={value:cuts}
 shader.vertexShader='varying vec2 dirtUV;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n dirtUV=position.xz/2084.+.5;')
 shader.fragmentShader='varying vec2 dirtUV;uniform sampler2D cuts;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
 #include <color_fragment>
 if(texture2D(cuts,dirtUV).r<.08)discard;
 float grit=fract(sin(dot(floor(dirtUV*4300.),vec2(12.9898,78.233)))*43758.54);
 diffuseColor.rgb*=.76+.42*grit;
 `)
}
earth.visible=false;earth.receiveShadow=true;earth.frustumCulled=false
let dirtySoil=false
const resting=new Map()
function elevation(x,z){
 let a=x/4+260,b=z/4+260,i=Math.floor(a),j=Math.floor(b)
 if(i<0||j<0||i>=520||j>=520)return 0
 let n=i+j*gridN
 return T.MathUtils.lerp(T.MathUtils.lerp(soil[n],soil[n+1],a-i),T.MathUtils.lerp(soil[n+gridN],soil[n+gridN+1],a-i),b-j)
}
function clearSoil(){
 resting.clear();peaks.length=0;ridgeBase.fill(0);soil.fill(0);exposed.fill(0);cuts.needsUpdate=true
 for(let n=0;n<soil.length;n++){soilPoints.setY(n,0);earthColor.setXYZ(n,.19,.12,.08)}
 earth.visible=dirtySoil=false
}
function dig(p,m,r){
 let groundY=elevation(p.x,p.z),above=Math.max(0,p.y-Math.max(0,groundY))
 if(above>r*1.16+8)return
 let prior=Math.max(0,-elevation(p.x,p.z))
 let force=Math.max(.12,1-above/(r*1.24+9))
 let radius=Math.max(7,r*(m===6?.59:.77)*Math.sqrt(force))+Math.min(78,prior*.67)
 let power=(groundY>1?2.25:1)*Math.max(.84,r*(m===6?.22:m===9?.135:.205))*force
 if(m===3||m===8)power*=.48
 let spread=radius*1.24
 let changed=false
 for(let j=Math.max(1,Math.floor(260+(p.z-spread)/4));j<=Math.min(519,260+(p.z+spread)/4);j++){
 for(let i=Math.max(1,Math.floor(260+(p.x-spread)/4));i<=Math.min(519,260+(p.x+spread)/4);i++){
 let n=j*gridN+i,x=i*4-1040,z=j*4-1040
 let noise=Math.sin(x*.29+Math.sin(z*.18))*Math.cos(z*.19)+.45*Math.sin(x*3.22+z*2.88)
 let d=Math.hypot(x-p.x,z-p.z)/radius*(1+.042*noise)
 if(d>1.08)continue
 let depth=power*Math.max(0,1-d*d)**1.38*(1+noise*.07)
 let lip=power*.092*Math.max(0,1-Math.abs(d-.91)/.17)
 let y=soil[n]=Math.max(-159,Math.min(ridgeBase[n]+5,soil[n]-depth+(soil[n]<-1?0:lip)))
 exposed[n]=255;soilPoints.setY(n,y)
 let v=(.164+.043*noise+.041*Math.sin(y*.59+noise))*Math.max(.17,1+y/94)
 if(y>0)v*=.92
 earthColor.setXYZ(n,v*1.22,v*.79,v*.55)
 changed=true
 }}
 if(!changed)return
 dirtySoil=earth.visible=true;if(groundY>2){hillFall(p,r);updateSummits()}
 for(let b of buildings){
 if(b.undermined||Math.abs(p.x-b.x)>spread||Math.abs(p.z-b.z)>spread||elevation(b.x,b.z)>-4)continue
 b.undermined=true;split(b)
 for(let c of b.cells)if(c.live&&!c.l&&!c.wave){c.wave=.06+Math.hypot(p.x-b.x,p.z-b.z)/118;c.origin=p.clone()}
 }
}
function groundStep(){
 if(!dirtySoil)return
 if(!erased&&lampSites.length)syncLamps()
 cuts.needsUpdate=soilPoints.needsUpdate=earthColor.needsUpdate=true
 for(let [id,a] of resting){
 let h=elevation(a.p.x,a.p.z)+a.size*.28
 if(a.p.y>h+.55){a.bounces=1;a.v.set(0,-2,0);moving[id]=a;resting.delete(id)}
 }
 dirtySoil=false
}
maskSurface(bridges);maskSurface(ocean);maskSurface(tiles);maskSurface(trees)

const peaks=[],summitObjects=[]
const ridgeBase=new Float32Array(soil.length)
function peak(x,z,rx,rz,h,style='forest'){
 peaks.push({x,z,rx,rz,h,style})
 for(let j=Math.max(1,Math.floor(260+(z-rz)/4));j<=Math.min(519,260+(z+rz)/4);j++){
 for(let i=Math.max(1,Math.floor(260+(x-rx)/4));i<=Math.min(519,260+(x+rx)/4);i++){
 let n=j*gridN+i,dx=(i*4-1040-x)/rx,dz=(j*4-1040-z)/rz,d=Math.hypot(dx,dz)
 if(d>=1)continue
 let a=Math.atan2(dz,dx),ridge=Math.sin(a*13+d*4)+Math.cos(a*23-d*6)*.45
 let noise=Math.sin(i*.44+j*.18)*Math.sin(j*.53)+Math.cos(i*1.72+j*2.41)*.49
 let shape=style==='snow'?Math.pow(1-d,1.34):style==='sand'?(1-d*d)**2:(1-d*d)**2.65
 let y=h*shape*(1+ridge*.16*d+noise*.014)+noise*1.32
 y*=Math.min(1,(520-j)/8,j/8,i/8,(520-i)/8)
 if(y<1.2||soil[n]>=y)continue
 soil[n]=ridgeBase[n]=y;exposed[n]=255;soilPoints.setY(n,y)
 let c=style==='sand'?new T.Color(0xd8a86d):style==='snow'?new T.Color(y>h*(.61+ridge*.045+noise*.036)?0xeef1ff:0x505e82):new T.Color(0x204734)
 c.multiplyScalar(1+noise*.19+ridge*.07)
 earthColor.setXYZ(n,c.r,c.g,c.b)
 }}
 dirtySoil=earth.visible=true
}
function mountains(k){
 if(k===27){for(let i=-4;i<=4;i++)peak(i*220,-625+65*Math.sin(i*2),263,195,107+51*Math.sin(i*4));peak(-603,806,118,95,48);peak(776,-287,172,184,73)}
 if(k===17)for(let i=-5;i<=5;i++)peak(i*182,-465+64*Math.sin(i*2.4),311,285,148+84*Math.cos(i*1.64))
 if(k===16)for(let i=-2;i<=2;i++)peak(i*373,-863,386,207,94+37*Math.sin(i*3.6))
 if(k>=11&&k<=18){
 for(let i=-4;i<=4;i++)peak(i*227,-795+Math.cos(i*2)*42,312,217,110+54*Math.sin(i*3.6))
 if(k===11){
 peak(-180,20,120,104,33);peak(-395,120,128,181,54);peak(204,624,330,212,168);peak(-122,607,273,209,131)
 for(let s of [-1,1])for(let j=0;j<4;j++)peak(s*(842+99*Math.sin(j*4)),j*260-228,230,235,93+38*Math.cos(j*5))
 peak(-485,514,255,199,123);peak(524,631,256,197,101)
 }
 if(k===12){peak(-468,-267,288,286,173);peak(614,-122,225,299,143)}
 if(k===13){peak(526,-306,365,291,168);peak(-771,-140,222,222,105)}
 if(k===14){peak(-657,155,194,193,87);peak(683,144,202,215,91)}
 }
 if(k>=5)for(let i=-4;i<=4;i++)peak(i*249,-876+Math.sin(i*2)*63,257,188,k===10?168+82*Math.sin(i*3.7):34+17*Math.sin(i*2))
 if(k===10){peak(-640,-330,201,262,176);peak(413,-225,158,172,212)}
 if(k===0){
 peak(98,-739,306,159,95);peak(495,-840,302,185,121);peak(-509,-816,339,199,102)
 for(let i=-5;i<=5;i++)peak(i*198,-953,232,105,81+17*Math.cos(i*2.17))
 peak(837,206,200,336,132);peak(-869,529,169,360,153)
 }
 if(k===1)peak(-903,-856,170,192,82)
 if(k===2){
 for(let i=-4;i<=4;i++)peak(i*248,-930,271,128,71+25*Math.sin(i*4))
 peak(-349,-754,402,278,201,'snow')
 }
 if(k===3){peak(380,-551,184,156,53);peak(-841,-819,242,189,62)}
 if(k===4)for(let i=-3;i<=3;i++){
 peak(875,i*304,159,314,54+18*Math.cos(i*4),'sand')
 peak(i*256,-925,283,108,52+25*Math.sin(i*3),'sand')
 }
}
function mountainHit(ray,maxDist,near=0){
 if(!earth.visible)return null
 let origin=ray.origin,dir=ray.direction
 for(let t=Math.max(1,near);t<maxDist;t+=4){
 let x=origin.x+dir.x*t,z=origin.z+dir.z*t,y=origin.y+dir.y*t
 if(y<0&&dir.y<0)break
 let h=elevation(x,z);if(y>300||y<0||h<.2||h+1.25<y)continue
 let lo=t-4,hi=t
 for(let n=0;n<7;n++){
 let m=(lo+hi)/2
 if(elevation(origin.x+dir.x*m,origin.z+dir.z*m)+1.25>=origin.y+dir.y*m)hi=m;else lo=m
 }
 return ray.at(hi,V())
 }
 return null
}

function hillFall(p,r){
 if(r<12)return
 for(let i=0;i<Math.min(34,6+r*.22);i++){
 let dx=(rnd()-.5)*r*.65,dz=(rnd()-.5)*r*.65
 let q=V(p.x+dx,p.y+3,p.z+dz)
 toss(q,V(dx*.46,14+rnd()*29,dz*.46),2+rnd()*5)
 if(i%4===0)puff(q,Math.min(24,5+r*.15),2.3,false)
 }
}
function updateSummits(){
 for(let tower of summitObjects){
 if(!tower.visible)continue
 let {x,z,base}=tower.userData,h=elevation(x,z)
 if(h<base-9){
 tower.visible=false
 for(let i=0;i<24;i++)toss(V(x,h+i*2,z),V(rnd()*17-8,5,rnd()*17-8),3,true)
 puff(V(x,h+15,z),17,2,false)
 }else tower.position.y=h-base
 }
}
function expandDistricts(){
 if(cityId===0){
 for(let i=-13;i<13;i++)for(let j=-13;j<13;j++){
 if(i>=-8&&i<8&&j>=-8&&j<8)continue
 put(tiles,tiles.count++,i*80+40,-4,j*80+40,80,8,80)
 for(let dx of [20,60])for(let dz of [20,60]){
 let x=i*80+dx,z=j*80+dz
 if(elevation(x,z)>1||rnd()<.1)continue
 let group=facades[Math.floor(rnd()*7)]
 let b={x,z,w:20+rnd()*10,d:15+rnd()*9,h:11+rnd()*45,group,i:group.count++,id:buildings.length,spire:0}
 buildings.push(b);place(b)
 }}
 }else{
 for(let x=-1010;x<1020;x+=35)for(let z=-1010;z<440;z+=35){
 if(elevation(x,z)>1||rnd()<.1)continue
 let [left,right]=banks(z)
 if(x>-507&&x<410&&!(z< -680&&x>left+12&&x<right-12))continue
 let group=nyWalls[Math.floor(rnd()*8)],h=12+rnd()**2*52
 if(Math.abs(z)<210&&Math.abs(x)<656)h+=rnd()*85
 let b={x,z,w:18+rnd()*12,d:19+rnd()*9,h,group,i:group.count++,id:buildings.length,spire:0}
 buildings.push(b);place(b)
 }}
 roofs.count=buildings.length
}

const districtCache=new Map()
let district=null
const mansard=cube.clone()
for(let j=0;j<mansard.attributes.position.count;j++){
 let a=mansard.attributes.position
 if(a.getY(j)>0){a.setX(j,a.getX(j)*.71);a.setZ(j,a.getZ(j)*.44)}
}
mansard.computeVertexNormals()
function seine(x){return 114+68*Math.sin(x*.006)+.14*x+67*Math.exp(-(((x+130)/180)**2))}
function lagoon(x,z){return ((x-62)/151)**2+((z-175)/89)**2}
function shore(z){return -508+48*Math.sin(z*.007)+z*.13}
function bay(x){return 387+62*Math.sin(x*.009)-x*.19}
function shoreline(k,x){
 switch(k){
 case 21:return 308+74*Math.cos(.009*x)
 case 22:return 300+42*Math.sin((x-343)*.008)
 case 23:return 344+52*Math.sin(.006*x)
 case 24:return 331+94*Math.sin(.007*x)
 case 27:return 248+47*Math.sin(x*.009)+24*Math.sin(x*.021)
 case 26:return 174+56*Math.sin(x*.007)
 case 25:return 377+31*Math.sin(.011*x)
 case 5:return 135+Math.sin(x*.007)*59
 case 6:return 83+82*Math.cos(x*.006)+34*Math.sin(x*.012)
 case 7:return 130+.13*x+24*Math.cos(x*.009)
 case 8:return 121+Math.sin(x*.005)*120
 case 9:return 68+110*Math.min(1,(x/350)**2)+27*Math.cos(x*.008)
 case 11:return -444+63*Math.sin(x*.006)+23*Math.cos(x*.012)
 case 12:return 38+Math.min(337,.00144*x*x)+27*Math.sin(x*.014)
 case 13:return 195+62*Math.sin(x*.007)+.085*x
 case 15:return 277+Math.min(287,x*x*.00082)+14*Math.sin(x*.012)
 case 16:return 126+7*Math.sin(x*.009)
 case 18:return 511+66*Math.sin(x*.006)
 case 19:return 580+57*Math.sin(x*.005)
 case 20:return 218+55*Math.sin(x*.006)
 case 17:return 165+31*Math.sin(x*.006)+24*Math.sin(x*.012)
 case 14:return 86+Math.min(324,.00142*x*x)+24*Math.sin(x*.008)
 case 10:return 180-165*Math.cos((x+210)*.0036)
 }
}
function waterDistance(k,x,z){
 if(k>=18)return civicWater(k,x,z)
 if(k>=15)return portWater(k,x,z)
 if(k===0)return span(z)>0?span(z)-Math.abs(x-river(z)):-40
 if(k===1)return z-515
 if(k===2){
 let d=z-bay(x),u=Math.round((x-20)/170)
 if(Math.abs(u)<=5){let a=u*170+20,b=bay(a);d=Math.min(d,Math.max(Math.abs(x-a)-54,Math.abs(z-b-146)-70),Math.max(Math.abs(x-a)-4,Math.abs(z-b+20)-170))}
 return Math.max(d,25-Math.abs(x-415-66*Math.sin(z*.008)))
 }
 if(k===3)return 47-Math.abs(z-seine(x))
 if(k===4)return Math.max(shore(z)-x,(1-Math.sqrt(lagoon(x,z)))*100,21-Math.abs(z+335+68*Math.sin(x*.009)))
 let d=z-shoreline(k,x)
 if(k===11)return Math.max(54-Math.abs(d),susLake(x,z))
 if(k===13)return 72-Math.abs(d)
 return k===5?60-Math.abs(d):k===8?98-Math.abs(d):d
}
const hydroMask=new T.DataTexture(new Uint8Array(768*768),768,768,T.RedFormat)
hydroMask.magFilter=hydroMask.minFilter=T.LinearFilter
function fillWater(k){
 let data=hydroMask.image.data
 for(let j=0;j<768;j++)for(let i=0;i<768;i++){
 let x=((i+.5)/768-.5)*2080,z=((j+.5)/768-.5)*2080
 data[i+j*768]=T.MathUtils.clamp(128+waterDistance(k,x,z)*5,0,255)
 }
 hydroMask.needsUpdate=true
 tide.material.uniforms.deep.value.set(cities[k][4]).convertLinearToSRGB()
 tide.material.uniforms.skyTint.value.set(cities[k][2]).convertLinearToSRGB()
}
const tide=mesh(new T.PlaneGeometry(2080,2080,220,220),new T.ShaderMaterial({
 uniforms:{harbourLights:{value:0},clock:{value:0},mask:{value:hydroMask},craters:{value:cuts},deep:{value:new T.Color()},skyTint:{value:new T.Color()}},
 vertexShader:`uniform float clock;varying vec3 wp;void main(){
 wp=(modelMatrix*vec4(position,1.)).xyz;
 wp.y+=.21*sin(wp.x*.13+clock)+.13*sin(wp.z*.31+wp.x*.07-clock*1.4);
 gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`,
 fragmentShader:`uniform float clock,harbourLights;uniform sampler2D mask,craters;uniform vec3 deep,skyTint;varying vec3 wp;
 float whash(vec2 v){
 vec3 q=fract(v.xyx*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 float noiseW(vec2 st){
 vec2 f=fract(st),i=floor(st);f=f*f*(3.-2.*f);
 return mix(mix(whash(i),whash(i+vec2(1,0)),f.x),mix(whash(i+vec2(0,1)),whash(i+1.),f.x),f.y);}
 float wave(vec2 p){
 vec2 d=vec2(clock*.55,clock*.39),uv=p*vec2(.064,.16);
 float n=noiseW(uv+d);uv=mat2(1.79,1.21,-1.21,1.79)*uv;
 n+=.55*noiseW(uv-d*1.6+n);n+=.3*noiseW(uv*2.53+d*2.6);
 return n*2.65-2.45;}
 void main(){
 vec2 p=wp.xz;float coast=texture2D(mask,p/2080.+.5).r;
 if(coast<.5||texture2D(craters,p/2084.+.5).r>.19)discard;
 vec3 eye=normalize(cameraPosition-wp);
 float w=wave(p);vec3 n=normalize(vec3(w-wave(p+vec2(.32,0)),1.8,w-wave(p+vec2(0,.32))));
 vec3 refl=reflect(-eye,n);float f=pow(1.-clamp(dot(n,eye),0.,1.),3.);
 vec3 c=mix(deep*.69,skyTint,.12+.62*f);
 c+=vec3(.01,.12,.12)*(.48+.16*w);
 if(harbourLights>.5){
 float lane=dot(p,normalize(vec2(eye.z+.0001,-eye.x)))*.051+w*.21+eye.x*1.7;
 float id=whash(vec2(floor(lane),3.));
 float sparkle=noiseW(p*vec2(.52,2.7)+clock*.91);
 float streak=(1.-smoothstep(.0,.37,abs(fract(lane)-.5)))*smoothstep(.45,.8,sparkle)*smoothstep(.22,.88,id);
 vec3 tint=mix(vec3(.16,.64,1.),vec3(1.,.65,.23),step(.6,id));
 if(id>.84)tint=vec3(1.,.15,.42);
 c+=tint*streak*(.16+.45*f+.22*id);
 }
 float spec=max(0.,dot(refl,normalize(vec3(.34,.33,-1.))));
 c+=mix(vec3(1.,.86,.62),vec3(.14,.2,.29),harbourLights)*(pow(spec,240.)*.81+pow(spec,22.)*.14);
 c=mix(c,vec3(.8,.95,.94),(.68-.51*harbourLights)*(1.-smoothstep(.49,.62,coast+.036*w)));
 gl_FragColor=vec4(c,1.);}`
}))
tide.rotation.x=-Math.PI/2;tide.position.y=.54
function fleetPoint(slot,t){
 let k=cityId,i=(slot+1)%3,u=Math.sin(t*.091+slot*1.8)
 if(k===27)return V(-218+i*358+u*115,.54,478+i*63+24*Math.cos(t*.091+slot*1.8))
 if(k===0){let z=[-461,-313,-161][i]+u*19;return V(river(z)+12*Math.cos(t*.091+slot*1.8),.54,z)}
 if(k===1)return V(-290+i*291+u*124,.54,604+i*84)
 if(k===2)return V(-480+i*465+u*180,.54,820+i*65)
 if(k===3){let x=17+177*(i-1)+88+u*30;return V(x,.54,seine(x))}
 if(k===4)return V(-739-i*62,.54,-400+i*280+u*31)
 if(k===15)return V((i-1)*294+u*82,.54,569+i*81)
 if(k===16){let x=(i-1)*412+u*96;return V(x,.54,-449-37*Math.sin(x*.012))}
 if(k===23)return V([-525,0,660][i]+u*96,.54,497+i*65)
 if(k>=18){let x=[-535,92,515][i]+u*77;return V(x,.54,shoreline(k,x))}
 if(k===17)return V((i-1)*408+u*116,.54,85+i*63)
 if(k===11||k===13){
 let x=[-465,0,465][i]+u*63
 return V(x,.54,shoreline(k,x))
 }
 if(k===12||k===14)return V((i-1)*325+u*92,.54,458+86*i+18*Math.cos(t*.091+slot))
 let x=[-465,0,465][i]+u*(k===5||k===8?78:135)
 if(k===6&&i===1)x=238+u*48
 return V(x,.54,shoreline(k,x)+(k===5||k===8?0:k===6&&i===1?94:102+72*i))
}
function districtWalks(k,c,path,roadLine){
 const paving=['#cdad8a','#dfcfb3','#a7b0ba','#dec59f','#b1aeb2','#c6bcb2'][k-21]
 const rect=(x,z,w,h,color)=>{c.fillStyle=color;c.fillRect(x-w/2,z-h/2,w,h)}
 const loop=(x,z,w,h)=>Array.from({length:81},(_,j)=>[x+w*Math.cos(j*Math.PI/40),z+h*Math.sin(j*Math.PI/40)])
 for(let s of k===23?[-1]:[-1,1]){
 let bank=Array.from({length:209},(_,j)=>{let x=j*10-1040;return [x,shoreline(k,x)+s*84]})
 path(bank,'#728e60',19);path(bank,paving,9);path(bank,'#f4e3c8',1.4)
 }
 for(let [i,[,x,z,r]] of worldSites[k-21].entries()){
 if(k===22&&i===3||k===23&&i===3)continue
 let circular=k===21&&i!==4||k===26&&i===3||k===24&&!i
 if(circular){
 let a=loop(x,z,r,r*.86)
 roadLine(a,8)
 path(loop(x,z,r*.86,r*.74),paving,r*.16)
 path(loop(x,z,r*.92,r*.8),'#fff0c9',1.6)
 }else{
 rect(x,z,r*1.86,r*1.86,k===25||k===23?'#638257':'#818e67')
 rect(x,z,r*1.63,r*1.63,paving)
 for(let j=-7;j<=7;j++)path([[x-r*.81,z+j*r*.1],[x+r*.81,z+j*r*.1]],'#f8edd055',1)
 for(let s of [-1,1]){
 path([[x+s*r*.7,z-r*.81],[x+s*r*.7,z+r*.81]],'#f5e1bc',3)
 path([[x-r*.81,z+s*r*.7],[x+r*.81,z+s*r*.7]],'#f5e1bc',3)
 }
 if(k===26&&i===4)for(let j=-6;j<=6;j++)rect(x+j*10,z+36,4,43,'#ca8a72')
 }
 if((k===24||k===25||k===21)&&i===4){
 rect(x,z,26,160,k===21?'#dec59b':'#443f4b')
 for(let j=-7;j<=7;j++)rect(x,z+j*10,1,5,'#fce29c')
 }
 if(k===23&&i===2||k===25&&i===0){
 path(loop(x,z,1*r,.97*r),'#557c4e',18)
 for(let s of [-1,1])path([[x-r,z+s*r*.7],[x+r,z-s*r*.7]],'#d8d3b8',5)
 }
 }
}
function districtPlanting(k,ivy,deck,glints,beam){
 ivy.material.color.set(0xffffff)
 function tree(x,z,h,i){
 if(civicWater(k,x,z)>-3)return
 let tint=k===21?[0x465d3b,0x344e36,0x697548]:k===26?[0x47735a,0x99a654,0x668745]:[0x48734d,0x8da956,0x2e5e4c]
 beam(ivy,x,h*.59,z,k===21?2.1:3,h*.63,3)
 ivy.setColorAt(ivy.count-1,new T.Color(tint[Math.abs(i)%3]))
 }
 for(let s of k===23?[-1]:[-1,1])for(let j=-93;j<=93;j++){
 let x=j*11,z=shoreline(k,x)+s*90
 if(k!==23&&[-683,-386,-112,343,684].some(v=>Math.abs(v-x)<13))continue
 tree(x,z,6+3*Math.cos(j*1.3),j)
 if(!(j%3)){
 beam(deck,x,3,z-s*9,.48,6,.48)
 beam(glints,x,6,z-s*9,1.37,.72,1.37)
 }
 }
 for(let [i,[,x,z,r]] of worldSites[k-21].entries()){
 if(k===22&&i===3||k===23&&i===3)continue
 for(let s of [-1,1])for(let j=-8;j<=8;j++){
 let px=x+s*r*.9,pz=z+j*r*.105
 tree(px,pz,(k===21?11:7)+2*Math.cos(j),j)
 if(Math.abs(j)>1)tree(x+j*r*.1,z+s*r*.9,6+j%3,j)
 if(j%2===0){
 let X=x+s*r*.75
 beam(deck,X,2.5,pz,.4,5,.4);beam(glints,X,5.15,pz,.97,.83,.97)
 }
 }
 }
}
// Merge rigid ornamentation per material while preserving indexed faces for destruction.
function groupDetails(g){
 let batches=new Map()
 for(let o of g.children){
 let m=o.material
 if(!batches.has(m))batches.set(m,[])
 batches.get(m).push(o)
 }
 for(let [m,items] of batches){
 if(items.length<3)continue
 let positions=[],normals=[],uv=[],index=[]
 for(let o of items){
 o.updateMatrix()
 let geom=o.geometry,{position,normal,uv:tex}=geom.attributes,nm=new T.Matrix3().getNormalMatrix(o.matrix),base=positions.length/3
 for(let j=0;j<position.count;j++){
 positions.push(...V().fromBufferAttribute(position,j).applyMatrix4(o.matrix).toArray())
 normals.push(...V().fromBufferAttribute(normal,j).applyNormalMatrix(nm).toArray())
 uv.push(tex.getX(j),tex.getY(j))
 }
 for(let j=0;j<geom.index.count;j++)index.push(base+geom.index.getX(j))
 g.remove(o)
 }
 let combined=new T.BufferGeometry()
 combined.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 combined.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
 combined.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 combined.setIndex(index)
 mesh(combined,m,g)
 }
}

function specialQuarters(k,site,rod,cyl,ball,col,mats){
 const [white,stone,dark,red,orange,blue,green,gold,light]=mats
 let first=site(k===26?5:4),second=site(k===26?6:5)
 const band=(g,x,y,z,w,h,d,m)=>box(x,y,z,w,h,d,m,g)
 function facade(g,x,z,w,h,d,m,n){
 band(g,x,h/2,z,w,h,d,m)
 for(let i=0;i<n;i++){
 let y=(i+.57)*h/n
 band(g,x,y+h/n*.33,z,w+1.3,.72,d+1.3,white)
 for(let j=0;j<Math.floor(w/6);j++){
 let X=x+(j+.5-Math.floor(w/6)*.5)*6
 band(g,X,y,z+d*.5,2.85,h/n*.48,.7,(i+j*3)%7===0?light:dark)
 }}
 }
 function roof(g,x,y,z,w,d,m){
 for(let j=0;j<6;j++)band(g,x,y+j*1.3,z,w-j*w*.095,1.5,d-j*d*.15,j?m:gold)
 }
 function clock(g,x,y,z,r){
 let face=cyl(g,light,x,y,z,r,r,1,28);face.rotation.x=Math.PI/2
 for(let j=0;j<12;j++){
 let a=j*Math.PI/6
 band(g,x+Math.sin(a)*r*.84,y+Math.cos(a)*r*.84,z+.55,.56,r*.19,.44,dark).rotation.z=-a
 }
 for(let [dx,dy] of [[.46,.31],[-.56,.55]])rod(g,dark,[x,y,z+1],[x+dx*r,y+dy*r,z+1],.85)
 }
 function radial(n,r,fn){for(let i=0;i<n;i++){let a=i*2*Math.PI/n;fn(r*Math.cos(a),r*Math.sin(a),a,i)}}
 if(k===21){
 // Piazza Navona and Castel Sant'Angelo.
 for(let s of [-1,1]){
 for(let j=-2;j<=2;j++){
 let x=s*51,z=j*30,h=25+((j+2)*7%11)
 facade(first,x,z,25,h,28,j%2?orange:stone,4)
 roof(first,x,h,z,29,31,red)
 for(let i=-1;i<=1;i++)band(first,s*38,h*.54,z+i*8,1,10,4,dark)
 }}
 for(let z of [-51,0,51]){
 cyl(first,white,0,2,z,17,17,4,24);cyl(first,blue,0,4,z,15,15,1,24)
 cyl(first,white,0,8,z,5,2,9)
 ball(first,0,13,z,6,3,6,stone)
 }
 cyl(first,stone,0,33,0,3.5,1,39,4)
 for(let j=0;j<4;j++)cyl(second,j%2?white:stone,0,7+j*12,0,64-j*5,64-j*5,13,48)
 radial(36,50,(x,z,a,i)=>{
 band(second,x,53,z,5,6,5,stone).rotation.y=-a
 if(i%2)band(second,x*1.1,32,z*1.1,2.4,8,2.4,dark)
 })
 facade(second,0,0,49,66,37,stone,6);roof(second,0,66,0,50,40,red)
 cyl(second,gold,0,80,0,1,.4,16)
 }else if(k===22){
 for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){
 let x=i*29,z=j*29
 band(first,x,10,z,28,20,28,stone)
 ball(first,x,20,z,14,11,14,i===0&&j===0?gold:blue)
 cyl(first,gold,x,32,z,.61,.1,5)
 if(j===2){
 for(let s of [-1,1])col(first,x+s*11,74,0,19,1.6)
 band(first,x,9,72,14,14,2,dark);band(first,x,18,75,21,2,3,light)
 }}
 for(let s of [-1,1]){
 facade(second,s*41,0,55,24,45,white,3)
 roof(second,s*41,24,0,61,51,red)
 cyl(second,stone,s*13,22,25,6,6,44)
 cyl(second,blue,s*13,57,25,8,.1,26)
 }
 band(second,0,17,17,23,34,15,white);band(second,0,10,25,12,20,1,dark)
 ball(second,0,20,25,6,6,1,dark)
 }else if(k===23){
 // Stacked cylindrical balcony decks and the riverfront clock tower.
 for(let x of [-34,34]){
 cyl(first,dark,x,75,0,25,25,150,24)
 for(let i=0;i<32;i++){
 cyl(first,i<8?stone:white,x,4+i*4.65,0,31,31,1,32)
 if(i%4===1)cyl(first,light,x,6+i*4.65,0,25.4,25.4,.62,32)
 }
 radial(14,25,(u,v)=>band(first,x+u,75,v,2,149,2,stone))
 cyl(first,stone,x,154,0,17,17,8,24)
 }
 facade(second,0,0,73,67,44,white,8)
 facade(second,0,0,39,105,36,white,11)
 band(second,0,115,0,33,24,31,white)
 clock(second,0,115,16,10)
 for(let i=0;i<8;i++)band(second,0,128+i*2,0,36-i*4,2.2,36-i*4,green)
 cyl(second,gold,0,149,0,1,.2,13)
 }else if(k===24||k===25){
 // Two illuminated shopping streets with distinct heights, storefronts and signs.
 let bangkok=k===24
 for(let s of [-1,1])for(let i=-3;i<=3;i++){
 let z=i*22,h=bangkok?24+(i+4)*3:39+(i*i%5)*11
 let x=s*42
 band(first,x,h*.5,z,47,h,21,[stone,red,white,blue][(i+5)%4])
 for(let j=0;j<Math.floor(h/8);j++){
 band(first,s*18.4,4+j*8,z,1,5,17,j===0?light:dark)
 band(first,s*17,7+j*8,z,4,.7,21,white)
 }
 let neon=[red,blue,gold,green][(i+3)%4]
 band(first,s*15,8,z,8,1,20,neon)
 band(first,s*15,h*.63,z,5,h*.58,3,neon)
 for(let j=0;j<4;j++)band(first,s*15,h*.43+j*h*.12,z+1.6,3,1.7,.6,light)
 if(bangkok)roof(first,x,h,z,50,22,red)
 else band(first,x,h+1,z,47,1.6,21,light)
 }
 if(bangkok){
 for(let s of [-1,1]){
 cyl(second,red,s*19,31,0,2.2,2,62)
 rod(second,red,[s*22,60,0],[s*33,70,0],2.5)
 }
 for(let y of [48,60])band(second,0,y,0,58,3,4,red)
 facade(second,0,-50,72,27,35,white,2)
 roof(second,0,27,-50,94,45,red);roof(second,0,34,-50,73,38,green)
 }else{
 facade(second,0,0,143,30,40,red,3)
 for(let i=-10;i<=10;i++)col(second,i*6.6,23,0,25,1.35)
 for(let x of [-53,0,53]){
 let h=x?42:69
 band(second,x,h*.5,13,22,h,22,stone)
 ball(second,x,h,13,13,13,13,orange);cyl(second,gold,x,h+15,13,1,.05,10)
 if(!x)clock(second,0,h-13,25,8)
 }
 }
 }else{
 // Mirae Scientists Street and the stepped theatre roof.
 for(let s of [-1,1]){
 let x=s*37,h=s===1?146:113
 cyl(first,white,x,h*.5,0,29,29,h,20)
 for(let j=0;j<24;j++){
 let y=3+j*h/24
 cyl(first,j%5?blue:green,x,y,0,29.5,29.5,2.9,20)
 cyl(first,white,x,y+1.6,0,32,32,.7,20)
 }
 cyl(first,white,x,h+5,0,29,11,10,20);cyl(first,red,x,h+15,0,1,.3,18)
 }
 for(let i=-1;i<=1;i++){
 let h=i?25:42
 facade(second,i*54,0,53,h,65,stone,3)
 roof(second,i*54,h,0,63,75,green)
 if(!i)roof(second,0,h+8,0,50,49,green)
 }
 for(let i=-7;i<=7;i++)col(second,i*10,39,0,23,1.5)
 for(let i=0;i<7;i++)band(second,0,i,55-i*2,126-i*3,1.3,5,white)
 }
}

const worldSites=[
 [['Colosseum',0,0,117,63],['St. Peter’s Basilica',-342,-205,107,142],['Pantheon',303,-164,78,73],['Arch of Constantine',-204,71,61,47],["Piazza Navona",-108,-395,100,57],["Castel Sant’Angelo",-531,31,88,91]],
 [['Hagia Sophia',0,0,103,125],['Blue Mosque',-304,-97,112,139],['Galata Tower',248,514,59,106],['Bosphorus Bridge',343,300,72,136],["Grand Bazaar",-235,-365,115,40],["Topkapi Palace",260,-159,99,75]],
 [['Willis Tower',0,-74,90,302],['John Hancock Center',-294,-235,68,248],['Cloud Gate',176,63,73,38],['Navy Pier',475,267,83,91],["Marina City",-273,31,93,165],["Wrigley Building",198,-267,78,160]],
 [['Wat Arun',0,0,95,138],['Grand Palace',-308,-138,133,98],['MahaNakhon',287,-195,73,252],['Wat Pho',-305,96,94,78],["Yaowarat Road",254,53,102,58],["Giant Swing",-19,-310,100,75]],
 [['Petronas Twin Towers',0,-42,139,274],['KL Tower',-327,-156,65,237],['Merdeka 118',285,-237,79,319],['National Mosque',245,88,92,116],["Bukit Bintang",-299,99,109,93],["Sultan Abdul Samad Building",-27,-350,110,94]],
 [['Ryugyong Hotel',-164,-188,115,286],['Juche Tower',116,360,67,162],['Arch of Triumph',-426,-61,73,72],['Rungrado Stadium',359,-87,140,74],['Kim Il Sung Square',65,0,102,63],["Mirae Scientists Street",-230,390,95,168],["Pyongyang Grand Theatre",120,-274,110,62]]
]
function worldSights(k,icon,rod,cyl,ball,col,materials){
 const [white,stone,dark,red,gold,blue,green,brass,light]=materials
 const sites=worldSites[k-21]
 const built=[]
 const site=i=>{let [,x,z,r,h]=sites[i];return built[i]??(built[i]=icon(x,z,r*1.66,h))}
 specialQuarters(k,site,rod,cyl,ball,col,materials)
 const ringOf=(n,r,fn)=>{for(let i=0;i<n;i++){let a=i*2*Math.PI/n;fn(Math.sin(a)*r,Math.cos(a)*r,a,i)}}
 function dome(g,y,r,m){
 cyl(g,white,0,y,0,r,r,10,32)
 ball(g,0,y+4,0,r,r*.79,r,m)
 ringOf(20,r,(x,z,a)=>box(x,y,z,2,6,1,dark,g).rotation.y=a)
 cyl(g,brass,0,y+r,0,2,.2,13)
 }
 function needle(g,x,z,h){
 cyl(g,white,x,h*.4,z,4.2,2.7,h*.8)
 for(let f of [.47,.65,.78])cyl(g,stone,x,h*f,z,5,5,2)
 cyl(g,blue,x,h*.89,z,4,0,h*.22)
 }
 function glass(g,h,w,m,n=26){
 for(let j=0;j<n;j++){
 let r=w*(1-j/n*.24),y=h/n
 box(0,(j+.5)*y,0,r,y,r,m,g)
 box(0,j*y,0,r+.6,.93,r+.6,stone,g)
 }
 }
 if(k===21){
 let g=site(0)
 for(let j=0;j<3;j++)ringOf(38,83,(x,z,a,i)=>{
 if(j===2&&i<9)return
 let y=j*17+9
 box(x,y,z*.74,15,17,12,stone,g).rotation.y=a
 box(x*1.08,y-2,z*.8,8,11,2,dark,g).rotation.y=a
 ball(g,x*1.08,y+3,z*.8,4,4,4,dark)
 box(x,y+8,z*.74,16,2,15,white,g).rotation.y=a
 })
 for(let i=0;i<6;i++)cyl(g,stone,0,2+i*4,0,74-i*6,74-i*6,4,40).scale.z=.72
 g=site(1);box(0,25,0,135,50,90,white,g);dome(g,67,40,blue)
 cyl(g,white,0,111,0,7,6,20);cyl(g,brass,0,126,0,7,0,13)
 for(let i=-6;i<=6;i++)col(g,i*10,49,0,51,2.6)
 for(let i=0;i<8;i++)box(0,52+i*2,48,139-i*15,2,15,stone,g)
 g=site(2);cyl(g,stone,0,19,0,44,44,38,32);dome(g,34,43,stone)
 for(let i=0;i<8;i++){col(g,i*10-35,47,0,30,3);box(0,31+i*2,46,88-i*11,2,22,white,g)}
 g=site(3);for(let x of [-40,-18,18,40])box(x,16,0,12,32,25,white,g)
 for(let y of [31,43])box(0,y,0,99,4,29,white,g)
 box(0,37,0,94,10,26,stone,g)
 }else if(k===22){
 for(let i of [0,1]){
 let g=site(i),m=i?blue:stone
 box(0,21,0,105,42,102,i?white:red,g);dome(g,60,40,m)
 ringOf(8,45,(x,z)=>{
 cyl(g,i?white:stone,x,23,z,18,18,44,16)
 ball(g,x,44,z,18,15,18,m)
 })
 for(let s of [-1,1])for(let j=-4;j<=4;j++){
 box(s*53,25,j*11,1,12,4,blue,g)
 box(j*11,25,s*52,4,12,1,blue,g)
 }
 for(let x of [-64,64])for(let z of (i?[-64,0,64]:[-64,64]))needle(g,x,z,i?137:120)
 for(let j=-5;j<=5;j++)col(g,j*9,55,0,35,2)
 }
 let g=site(2);cyl(g,stone,0,32,0,27,22,64,24);cyl(g,white,0,65,0,27,27,10,24)
 ringOf(20,27,(x,z,a)=>box(x,66,z,4,6,1,dark,g).rotation.y=a)
 cyl(g,blue,0,87,0,26,0,36)
 g=site(3)
 for(let x of [-14,14]){
 for(let z of [-76,76])box(x,62,z,5,125,7,white,g)
 for(let j=-10;j<10;j++){
 let p=t=>[x,34+.88*t*t,t*7.6]
 rod(g,light,p(j),p(j+1),1.6);rod(g,stone,p(j),[x,9,j*7.6],.75)
 }}
 box(0,8,0,32,4,184,dark,g)
 }else if(k===23){
 let g=site(0)
 for(let x of [-28,0,28])for(let z of [-28,0,28]){
 let h=x===0&&z<=0?263:x===28?201:z===28?128:171
 box(x,h/2,z,28,h,28,dark,g)
 for(let j=1;j<8;j++)box(x,h*j/8,z,28.5,2,28.5,blue,g)
 for(let s of [-10,-5,0,5,10])box(x+s,h/2,z+14,.7,h,.7,stone,g)
 }
 for(let x of [-10,10])cyl(g,white,x,281,0,1,.45,39)
 g=site(1);glass(g,214,78,dark)
 for(let s of [-1,1]){
 cyl(g,white,19*s,228,0,1,.6,39)
 for(let j=0;j<5;j++)rod(g,stone,[s*(39-j*2),42*j,40-j*2],[-s*(37-j*2),42*(j+1),38-j*2],2)
 }
 g=site(2);cyl(g,stone,0,1,0,60,60,2,36)
 const chrome=new T.MeshStandardMaterial({color:0xd2e6ef,roughness:.14,metalness:.7})
 chrome.onBeforeCompile=shader=>{
 shader.uniforms.timeOfDay=nightUniform
 shader.fragmentShader='uniform float timeOfDay;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',`
 #include <emissivemap_fragment>
 vec3 skyRay=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
 float sector=atan(skyRay.x,skyRay.z)*19.;
 float block=fract(sin(floor(sector)*47.31)*718.3);
 float windows=step(.29,fract(sector*6.))*step(.45,fract(skyRay.y*84.));
 vec3 city=mix(vec3(.09,.15,.21),vec3(.31,.46,.57),block)+windows*vec3(.27,.22,.15);
 vec3 skyTint=mix(vec3(.91,.99,1.),vec3(.15,.45,.81),smoothstep(.0,.88,skyRay.y));
 vec3 reflection=mix(city,skyTint,smoothstep(.08+block*.42,.1+block*.42,skyRay.y));
 reflection=mix(reflection,vec3(.43,.37,.32),1.-smoothstep(-.12,-.03,skyRay.y));
 totalEmissiveRadiance+=reflection*mix(1.,.25,timeOfDay);
 `)
 }
 let bean=new T.SphereGeometry(1,48,28),attr=bean.attributes.position
 for(let i=0;i<attr.count;i++){
 let x=attr.getX(i),y=attr.getY(i),z=attr.getZ(i)
 attr.setXYZ(i,45*x,16*y+19-7*x*x+10*Math.exp(-x*x*10)*Math.max(0,-y),24*z+8*x*x)
 }
 bean.computeVertexNormals()
 mesh(bean,chrome,g)
 g=site(3);box(0,4,-12,96,8,195,stone,g)
 ringOf(28,36,(x,y,a,i)=>{
 let b=a+Math.PI/14
 rod(g,white,[x,y+49,0],[36*Math.sin(b),49+36*Math.cos(b),0],2)
 box(x,y+48,0,5,5,6,i%2?light:red,g)
 if(i%2===0)rod(g,white,[0,49,0],[x,y+49,0],.65)
 })
 for(let s of [-1,1])rod(g,blue,[22*s,6,6],[0,49,0],3)
 }else if(k===24){
 function prang(g,x,z,h){
 for(let j=0;j<15;j++){
 let r=h*.215*(1-j/15)**1.45+1
 cyl(g,j%3===0?brass:white,x,h*(j+.5)/15,z,r,r*.85,h/15,12)
 }}
 let wat=site(0)
 prang(wat,0,0,137)
 for(let s of [-1,1])for(let q of [-1,1])prang(wat,s*45,q*45,58)
 for(let j=0;j<4;j++)box(0,j*2,0,122-j*5,2,122-j*5,j%2?white:stone,wat)
 ringOf(12,26,(x,z,a)=>{
 rod(wat,white,[x,9,z],[x*.36,73,z*.36],2.8)
 box(x,16,z,6,14,5,green,wat).rotation.y=a
 })
 for(let i of [1,3]){
 let g=site(i)
 for(let x of [-51,0,51]){
 box(x,14,0,41,28,94,white,g)
 for(let j=0;j<10;j++)box(x,29+j*2,0,53-j*5,2.3,112-j*2,j%4?i===1?green:red:brass,g)
 for(let s of [-1,1])rod(g,brass,[x,48,s*47],[x,61,s*55],2)
 }
 prang(g,0,-64,i===1?95:74)
 }
 let g=site(2)
 for(let j=0;j<40;j++)for(let x of [-16,16])for(let z of [-16,16]){
 let cut=Math.abs(j-(16+x*.34+z*.21))<3
 box(x,3+j*6.2,z,cut?21:32,6.2,cut?21:32,cut?dark:blue,g)
 box(x,6+j*6.2,z,cut?22:33,.65,cut?22:33,cut?light:stone,g)
 }
 }else if(k===26){
 let g=site(0)
 ringOf(3,1,(x,z,a)=>{
 for(let i=0;i<34;i++){
 let len=103-i*2.55
 box(x*len/2,3.6+7*i,z*len/2,18,7.1,len,blue,g).rotation.y=a
 box(x*len/2,7+7*i,z*len/2,18.5,.85,len,stone,g).rotation.y=a
 }
 rod(g,white,[x*103,0,z*103],[x*18,238,z*18],3.4)
 })
 for(let i=0;i<7;i++)cyl(g,i%2?blue:stone,0,240+i*5,0,20-i,19-i,5,24)
 cyl(g,brass,0,279,0,1,.45,13)
 g=site(1)
 for(let i=0;i<5;i++)box(0,2+i*4,0,69-i*7,4,60-i*6,stone,g)
 for(let i=0;i<28;i++)box(0,22+i*4,0,27-i*.38,3.93,25-i*.36,white,g)
 box(0,134,0,22,6,22,stone,g)
 for(let s of [-1,0,1])cyl(g,s?red:light,5*s,147,0,6,.2,s?17:27).rotation.z=s*.25
 g=site(2)
 for(let s of [-1,1]){
 box(s*30,22,0,26,44,34,stone,g)
 for(let i=0;i<7;i++)box(s*(16-i),34+i*1.5,0,3+i*2,2,34,stone,g)
 for(let z of [-18,18])box(s*30,23,z,16,19,2,brass,g)
 }
 for(let i=0;i<3;i++){
 box(0,46+i*9,0,92-i*11,8,41-i*4,white,g)
 box(0,50+i*9,0,101-i*11,2,49-i*4,stone,g)
 }
 g=site(3)
 cyl(g,green,0,2,0,88,88,4,48)
 ringOf(48,96,(x,z,a,i)=>{
 box(x,19,z,14,38,21,stone,g).rotation.y=a
 box(x*1.11,23,z*1.11,11,12,1,blue,g).rotation.y=a
 rod(g,white,[x*1.14,0,z*1.14],[x,44,z],3)
 let h=47+11*Math.cos(i*Math.PI*2/3)
 rod(g,white,[x*1.21,38,z*1.21],[x*.93,h,z*.93],15)
 rod(g,white,[x*.93,h,z*.93],[x*.65,42,z*.65],14)
 })
 g=site(4)
 box(0,1,0,151,2,136,stone,g)
 for(let i=-1;i<=1;i++){
 let h=i?25:40
 box(i*51,h/2,-41,50,h,39,white,g)
 for(let j=-3;j<=3;j++)box(i*51+j*6,h/2,-21,3,h-8,1,blue,g)
 for(let j=0;j<7;j++)box(i*51,h+j*2,-41,62-6*j,2,50-5*j,green,g)
 }
 }else{
 let g=site(0)
 for(let x of [-48,48]){
 for(let j=0;j<38;j++){
 let r=32-Math.floor(j/8)*4
 cyl(g,blue,x,3+6*j,0,r,r,6,16)
 cyl(g,white,x,6+6*j,0,r+2,r+2,1.8,16)
 }
 cyl(g,stone,x,246,0,15,.5,44);cyl(g,light,x,267,0,1,.3,12)
 rod(g,white,[x,71,0],[0,113,0],3)
 }
 box(0,114,0,54,11,15,stone,g);box(0,115,0,54,5,16,blue,g)
 g=site(1);cyl(g,white,0,82,0,13,7,164);cyl(g,stone,0,166,0,10,34,26)
 cyl(g,blue,0,185,0,33,32,14);cyl(g,white,0,195,0,35,17,8);cyl(g,red,0,215,0,3,.5,43)
 g=site(2);glass(g,242,78,blue)
 for(let s of [-1,1])rod(g,white,[39*s,0,39],[-20*s,239,30],2)
 cyl(g,blue,0,257,0,40,5,32,4);cyl(g,white,0,291,0,2,.3,54)
 g=site(3);box(0,12,0,115,24,91,white,g);needle(g,63,-43,114)
 ringOf(16,28,(x,z,a)=>{let o=box(x,35,z,13,3,61,blue,g);o.rotation.set(.37,a,0,'YXZ')})
 }
 // Architectural highlights on the original sights.
 if(k===21){
 let g=site(0)
 for(let j=0;j<3;j++)ringOf(38,90,(x,z,a,i)=>{
 if(j===2&&i<9)return
 col(g,x, .74*z,1+17*j,15,1.21)
 box(x,16+j*17,z*.74,15.3,1.1,1.8,white,g).rotation.y=a
 })
 for(let s of [-1,1])for(let j=0;j<12;j++)col(site(1),s*(49+3*j),50+2*j,1,22,1.21)
 for(let i=-5;i<=5;i++)box(i*11,28,45,5,15,2,dark,site(1))
 }else if(k===22){
 for(let i of [0,1]){
 let g=site(i)
 ringOf(32,40,(x,z,a)=>{
 rod(g,brass,[x,64,z],[x*.69,87,z*.69],.65)
 rod(g,brass,[x*.69,87,z*.69],[0,96,0],.55)
 })
 for(let x of [-64,64])for(let z of [-64,64])for(let j of [0,1,2])cyl(g,light,x,(i?137:120)*[.47,.65,.78][j]+1,z,5.1,5.1,.7)
 }
 }else if(k===23){
 for(let i=0;i<2;i++){
 let g=site(i)
 for(let s of [-1,1])for(let j=0;j<12;j++){
 let r=i?38-j*.82:41
 box(0,8+j*17,r,2*r,.71,1,j%3?stone:light,g)
 if(i)box(s*r,8+j*17,0,1,.71,2*r,stone,g)
 }
 }
 for(let s of [-1,1])for(let i=0;i<16;i++)box(45*s,10,67-i*11,1,6,1,light,site(3))
 }else if(k===24){
 for(let j=0;j<12;j++){
 let h=9+j*8,r=29*Math.pow(1-h/137,1.45)+1
 cyl(site(0),j%2?green:brass,0,h,0,r+1,r+1,1,16)
 }
 for(let i of [1,3])for(let x of [-51,0,51]){
 for(let j=-3;j<=3;j++)col(site(i),x+j*5.7,48,0,27,1.1)
 for(let s of [-1,1])rod(site(i),brass,[x,50,s*47],[x+10,54,s*56],1.5)
 }
 }else if(k===25){
 for(let x of [-48,48])for(let i=0;i<5;i++)ringOf(12,32-i*4,(u,v)=>rod(site(0),stone,[x+u,i*48,v],[x+u,Math.min(228,i*48+48),v],1.35))
 for(let y of [109,118])box(0,y,0,54,1,17,light,site(0))
 ringOf(24,33,(x,z)=>box(x,185,z,1.6,14,1.6,white,site(1)))
 }else{
 ringOf(3,1,(x,z,a)=>{
 for(let i=0;i<8;i++){
 let len=92-i*10
 rod(site(0),i%3?stone:light,[len*x,0,len*z],[(len*.2)*x,224,(len*.2)*z],1.1)
 }
 for(let s of [-1,1])rod(site(0),light,[x*102+s*z*9,0,z*102-s*x*9],[x*17+s*z*9,237,z*17-s*x*9],.83)
 })
 for(let j=0;j<5;j++)box(0,2+j*1.3,43-j*3,55,1.5,6,white,site(1))
 for(let j=-8;j<=8;j++)col(site(4),j*8,-16,0,22,1.21)
 }
 if(k===21){
 let g=site(1)
 cyl(g,stone,0,58,0,37,37,18,32)
 ringOf(24,39,(x,z,a)=>col(g,x,z,51,20,1.45))
 for(let s of [-1,1])for(let j=-3;j<=3;j++){
 col(g,s*68,j*12,0,46,2)
 box(s*68,26,j*12+5,1,15,4,dark,g)
 }
 for(let j=0;j<10;j++)box(0,51+j*1.6,47,86-j*8,1.85,16,stone,g)
 for(let i=-3;i<=3;i++)box(i*9,11,45,5,21,3,dark,g)
 for(let i=0;i<8;i++)box(0,1+i,68-i*2,126,1.1,5,white,g)
 for(let i=0;i<6;i++)box(0,33+i*2,51,88-i*14,2.2,26,stone,site(2))
 for(let s of [-1,1]){
 col(site(3),s*28,15,0,35,3)
 box(s*29,22,14,19,19,3,stone,site(3))
 for(let j=0;j<4;j++)box(s*29,24-j*3,16,14,1,2,brass,site(3))
 }
 }else if(k===22){
 for(let i of [0,1]){
 let g=site(i)
 ringOf(8,45,(x,z)=>{
 for(let j=0;j<8;j++){
 let a=Math.PI*j/4
 box(x+18*Math.sin(a),27,z+18*Math.cos(a),2,9,2,dark,g)
 box(x+18*Math.sin(a),37,z+18*Math.cos(a),2,3,2,light,g)
 }
 cyl(g,brass,x,43,z,18.6,18.6,1)
 })
 for(let j=-5;j<=5;j++){
 col(g,j*10,66,0,18,1.35)
 ball(g,j*10,18,62,6,5,7,i?blue:stone)
 }
 }
 let tower=site(2)
 for(let y of [7,28,50,58,72])cyl(tower,white,0,y,0,28-y*.05,28-y*.05,1.35,26)
 for(let y of [16,39,53])ringOf(14,27-y*.08,(x,z,a)=>box(x,y,z,2.1,6,1.4,dark,tower).rotation.y=a)
 }else if(k===24||k===25){
 let strip=site(4)
 const labels=k===24?['金龍','茶館','美食','海鮮','市場','玉蘭','福星']:['URBAN','KL','CINEMA','HOTEL','CAFE','MALL','STYLE']
 const signs=labels.map((word,j)=>{
 let map=texture(128,384,c=>{
 c.fillStyle=(k===24?['#af1532','#006365','#bf4210']:['#232344','#1b465e','#832e57'])[j%3]
 c.fillRect(0,0,128,384);c.strokeStyle='#ffe2a1';c.lineWidth=6;c.strokeRect(5,5,118,374)
 c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff4cd'
 c.shadowColor=k===24?'#ff9127':'#4bcfff';c.shadowBlur=10
 c.font='bold '+Math.min(92,Math.floor(325/word.length))+'px sans-serif'
 Array.from(word).forEach((letter,i)=>c.fillText(letter,64,192+(i-(word.length-1)/2)*343/word.length))
 })
 return new T.MeshBasicMaterial({map})
 })
 for(let s of [-1,1])for(let i=-3;i<=3;i++){
 let z=i*22
 for(let j=-2;j<=2;j++){
 box(s*17.45,3.7,z+j*4,1.2,7.4,.41,dark,strip)
 box(s*16,7.7,z+j*4,5,.63,1.86,j%2?white:red,strip)
 }
 let sign=mesh(new T.PlaneGeometry(5.2,16),signs[(i+3+(s>0?3:0))%7],strip)
 sign.position.set(s*14.73,16+i*.42,z+1.72)
 for(let j=-1;j<=1;j++){
 box(s*17.7,3.7,z+j*6,1.2,5.6,5.62,k===24?dark:blue,strip)
 box(s*17,5.9,z+j*6,.52,.28,5.6,light,strip)
 }
 if(k===25){
 box(s*15.6,10,z,2,2,21,blue,strip)
 for(let j=-2;j<=2;j++)box(s*14.4,13,z+j*4,.52,10,.56,stone,strip)
 }
 if(k===24){
 rod(strip,dark,[s*14,17,z],[0,14,z],.22)
 for(let j=0;j<3;j++){
 let x=s*(3+j*4)
 ball(strip,x,14+j*.75,z,.9,1.45,.9,j%2?light:red)
 cyl(strip,brass,x,12.63+j*.75,z,.44,.44,.45)
 }
 }else{
 for(let j=0;j<4;j++)box(s*17,12+j*6,z,2,.5,19,j%2?light:blue,strip)
 }
 }
 if(k===24)for(let i of [1,3])for(let s of [-1,1])for(let j=-5;j<=5;j++){
 col(site(i),s*72,j*8,0,27,1.1)
 box(s*71,14,j*8,1,13,5,red,site(i))
 }
 }else if(k===26){
 for(let s of [-1,1])for(let j=0;j<6;j++){
 box(s*28,21+j*2,18,18,1,2,stone,site(2))
 col(site(2),s*(19+j*4),19,0,39,1.23)
 }
 for(let j=-3;j<=3;j++)box(j*5,124,11,2.7,7,1,brass,site(1))
 for(let j=0;j<10;j++)box(0,j*.6,40-j*1.4,101-j*3,.7,3,white,site(1))
 }
 for(let g of built)groupDetails(g)
}

// Ansan: the downtown rail axis and the west-coast islands share a compressed map.
const ansanViews=[
 ['Ansan panorama',-112,35,406,.48,-.14,-45],
 ['Ansan Wa Stadium',-195,-115,148,.57,-.41,-17],
 ['Jungang Station and downtown',24,5,91,.24,.13,-20],
 ['Hwarang Recreation Area',-440,-110,155,.61,.25,-23],
 ['Nojeokbong Falls',345,-209,103,.29,-.16,-12],
 ['Ansan Reed Wetland',455,244,152,.51,-.29,-24],
 ['Sihwa Narae Moon Observatory',-475,421,132,.25,.52,0],
 ['Sihwa Lake Tidal Power Station',-495,545,155,.49,1.19,-23],
 ['Daebudo and Bangameori',-512,752,192,.43,.63,-15],
 ['Tando Port and Nue Island',-205,807,163,.24,.34,4]]
function ansanWater(x,z){
 let bay=z-shoreline(27,x)
 if(z>150&&x< -100){
 let island=145*(Math.hypot((x+547)/219,(z-801)/148)-1)+7*Math.sin(.046*x+.035*z)
 bay=Math.min(bay,island,Math.hypot(x+150,z-806)-46,Math.hypot(x+478,z-403)-62,Math.abs(x+504)-12)
 }
 const lake=62*(1-Math.hypot((x+461)/90,(z+139)/66))
 const creek=13-Math.abs(x-189-18*Math.sin(z*.016))
 const pool=28*(1-Math.hypot((x-345)/67,(z+199)/28))
 const reeds=100*(1-Math.hypot((x-456)/145,(z-231)/111))
 return Math.max(bay,lake,creek,pool,reeds)
}
function ansanReserve(x,z){
 return z>210||Math.abs(z)<37||z>0&&z<145&&Math.abs(x-32)<70||Math.hypot(x+454,z+132)<144||Math.hypot(x-345,z+227)<135||Math.hypot(x-455,z-233)<165
}
function ansanGround(c,path,road){
 const oval=(x,z,w,h,color)=>{c.fillStyle=color;c.beginPath();c.ellipse(x,z,w,h,0,0,Math.PI*2);c.fill()}
 c.fillStyle='#71955e';c.fillRect(-1040,224,2080,820)
 for(let [x,z,r,d] of [[-455,-132,140,139],[-195,-130,110,97],[345,-227,123,118],[455,233,184,155]]){
 oval(x,z,r,d,'#649051');oval(x,z,r*.9,d*.9,'#d1c29c');oval(x,z,r*.87,d*.87,'#729952')
 }
 oval(-543,803,227,157,'#d8c997');oval(-557,814,211,137,'#78944d')
 oval(-150,806,48,49,'#718550');oval(-478,403,65,65,'#c9c8b5')
 oval(-454,413,31,27,'#709456')
 for(let x of [-504,-320,120,240])road([[x,-600],[x,x===-504?739:197]],10)
 for(let z of [-280,-40,40,160])road([[-968,z],[984,z]],10)
 path([[-1000,0],[1000,0]],'#a19680',22)
 c.fillStyle='#beb7ac';c.fillRect(-37,30,138,105)
 oval(29,71,53,31,'#536069');oval(29,71,43,24,'#cfc7b8');oval(29,71,31,15,'#6d954c')
 for(let i=0;i<8;i++)path([[-20+i*14,108],[-20+i*14,129]],'#e7e4df',1)
 for(let i=0;i<96;i++)oval(189+18*Math.sin(i*.16-10),i*10-625,21,15,'#829e59')
 road([[-660,736],[-508,731],[-384,794],[-332,804]],9)
}
function ansanPark(ivy,deck,glints,beam){
 for(let [x,z,r,d,n] of [[-455,-132,132,118,230],[345,-232,115,110,212],[-195,-130,102,89,116],[-556,804,192,127,298],[452,221,170,141,156]]){
 for(let j=0;j<n;j++){
 const a=rnd()*6.283,b=.72+rnd()*.28,X=x+r*b*Math.cos(a),Z=z+d*b*Math.sin(a),h=3+5*rnd()
 if(ansanWater(X,Z)<-2&&Math.abs(X+504)>11)beam(ivy,X,h*.7,Z,4,h,4)
 }}
 for(let z of [-280,-40,40,160])beam(deck,189+18*Math.sin(z*.016),2,z,65,3,11)
 for(let i=0;i<16;i++){
 let a=i*Math.PI/8
 beam(ivy,29+28*Math.sin(a),3,71+12*Math.cos(a),2.6,3.6,2.6)
 beam(glints,29+55*Math.sin(a),4,71+33*Math.cos(a),.7,3,.7)
 }
 for(let j=0;j<99;j++){
 let z=176+j*5.6
 beam(deck,-504,2,z,20,4,5.8)
 if(!(j%3))for(let s of [-1,1])beam(glints,-504+s*9,4.5,z,.85,1,.85)
 }
 for(let j=0;j<50;j++)beam(deck,-351+4*j,1,804+Math.sin(j*.12)*4,4.2,1.3,5)
 for(let s of [-1,1])for(let j=0;j<26;j++){
 let x=-825+j*66
 beam(deck,x,5,0,4,10,11)
 beam(deck,x+33,10,s*4,66,2.4,7)
 beam(glints,x+33,11,s*7,64,.4,.4)
 }
}
const ansanMotion=[]
function animateAnsan(dt){
 for(let {o,type,start,phase} of ansanMotion){
 if(!o.parent.visible)continue
 if(type===0)o.rotation.z+=dt*.65
 if(type===1)o.material.map.offset.y=(o.material.map.offset.y+dt*1.36)%1
 if(type===2)o.position.x=start+Math.sin(phase.value+=dt*.26)*36
 }
}
function ansanModels(icon,rod,cyl,ball,m){
 const [white,stone,dark,red,gold,blue,green,brass,lamp,snow,ruby]=m
 const steel=mat(0x607681),glass=mat(0x237788),mint=mat(0x138675),ash=mat(0x665f58),turf=mat(0x5a993e)
 function sign(g,label,x,y,z,w,h,color){
 const map=texture(512,96,c=>{
 c.fillStyle=color;c.fillRect(0,0,512,96);c.fillStyle='white';c.font='bold  60px Arial, sans-serif';c.textAlign='center';c.fillText(label,256,69,490)
 })
 const o=mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}),g);o.position.set(x,y,z)
 }
 const slab=(g,m,x,y,z,w,h,d)=>box(x,y,z,w,h,d,m,g)
 const rot=(g,m,x,y,z,w,h,d,a)=>{let o=slab(g,m,x,y,z,w,h,d);o.rotation.y=a;return o}
 const motion=(o,type,start=0)=>ansanMotion.push({o,type,start,phase:{value:0}})
 // Elliptical bowl, open ends, ribbed canopy and an athletics track.
 let g=icon(-195,-130,180,45)
 const disk=(r,d,y,m)=>{let o=cyl(g,m,0,y,0,r,r,.52,60);o.scale.z=d/r}
 disk(86,69,.5,stone);disk(67,49,.9,red);disk(56,38,1.3,turf)
 for(let i=-4;i<=4;i++)slab(g,i%2?turf:green,i*9,1.65,0,9,.12,49)
 for(let s of [-1,1]){
 slab(g,snow,0,1.8,s*24,82,.18,.5);slab(g,snow,s*41,1.8,0,.5,.18,48)
 for(let z of [-6,6])slab(g,white,s*41,3.9,z,.45,4,.45)
 slab(g,white,s*41,6,0,.5,.45,13)
 for(let z of [-12,12])slab(g,snow,s*34,1.8,z,14,.15,.4)
 slab(g,snow,s*27,1.8,0,.4,.15,24)
 }
 slab(g,snow,0,1.8,0,.4,.15,48)
 let circle=mesh(new T.TorusGeometry(7,.28,5,32),white,g);circle.rotation.x=Math.PI/2;circle.position.y=1.91
 for(let j=0;j<44;j++){
 let a=j*Math.PI/22,x=Math.sin(a),z=Math.cos(a),side=Math.abs(z)
 let angle=Math.atan2(60*x,80*z),w=11.7-2.6*Math.abs(x)
 rot(g,steel,x*76,8,z*59,w,15,13,angle)
 for(let l=0;l<4;l++)rot(g,[mint,blue,white,mint][l],x*(66+l*4),5+l*3.2,z*(49+l*4),w,3.6,5,angle)
 if(side>.45){
 let y=18+13*side*side
 let o=rot(g,j%4?white:stone,x*73,y,z*56,w+1,.96,27,angle);o.rotateX(.15)
 rod(g,steel,[83*x,2,67*z],[85*x,y+5,69*z],1.2)
 rod(g,white,[85*x,y+5,69*z],[61*x,y+2,44*z],.7)
 if(j%2===0)rot(g,snow,60*x,y+1,44*z,6,.6,1,angle)
 }}
 for(let s of [-1,1]){
 slab(g,dark,s*81,21,0,2,12,26);slab(g,mint,s*79.8,21,0,.6,10,23)
 for(let r of [-1,1]){
 rod(g,steel,[s*69,0,r*42],[s*69,41,r*42],1.4)
 rot(g,snow,s*69,41,r*42,11,5,2,s*r*.74)
 }}
 // Jungang station, paired platforms and a moving blue-striped train.
 g=icon(24,0,148,30)
 sign(g,'Jungang Station',0,16,26,28,5.5,'#1468a1')
 for(let i=-5;i<=5;i++){
 slab(g,steel,i*11,16,11,1,11,1)
 slab(g,snow,i*11,21,12,8,.36,.4)
 }
 for(let x=-54;x<=54;x+=12){
 slab(g,white,x,7,0,4,14,24)
 rod(g,white,[x,12,-13],[x,22,-7],1);rod(g,white,[x,22,-7],[x,22,10],1)
 }
 slab(g,stone,0,11,0,123,2,29)
 slab(g,glass,0,17,-9,120,9,4)
 slab(g,blue,0,22,0,126,1.3,27)
 slab(g,white,0,23,0,123,1,19)
 for(let s of [-1,1]){
 slab(g,glass,0,8,s*19,41,15,11);slab(g,blue,0,16,s*19,44,2,13)
 for(let j=-4;j<=4;j++)slab(g,white,j*5,8,s*25,.6,15,.7)
 }
 for(let i=-2;i<=2;i++){
 let x=i*14
 motion(slab(g,white,x,15,5,13.7,5.8,5),2,x)
 motion(slab(g,blue,x,13.4,7.6,13.7,1,.3),2,x)
 for(let j=-2;j<=2;j++)motion(slab(g,j%2?dark:glass,x+j*2.5,16,7.6,2.1,2,.3),2,x+j*2.5)
 }
 // Lakeside art museum with a projecting gallery.
 g=icon(-445,-230,102,24)
 slab(g,white,0,5,0,88,10,27);slab(g,glass,0,11,9,92,9,13)
 slab(g,stone,-15,17,1,70,4,31);slab(g,dark,24,11,-2,20,21,22)
 for(let i=-8;i<=8;i++)slab(g,white,i*5,10,16,.7,13,1)

 // Nojeokbong: irregular rock ledges, multiple curtains and spray.
 g=icon(345,-235,158,51)
 const veil=texture(128,256,c=>{
 for(let j=0;j<490;j++){
 let x=rnd()*128,y=rnd()*256,w=1+rnd()*4
 c.fillStyle=j%2?'rgba(223,246,255,.58)':'rgba(150,206,218,.43)'
 for(let t of [y,y-256])c.fillRect(x,t,w,24+48*(j%7)/7)
 }
 })
 const cascade=new T.MeshBasicMaterial({map:veil,transparent:true,opacity:.84,side:T.DoubleSide,depthWrite:false})
 for(let i=-8;i<=8;i++){
 let x=i*8,z=i*i*.32,y=38-.28*i*i+6*Math.cos(i*1.87)
 for(let j=0;j<4;j++){
 let o=ball(g,x,y*(j+.36)/4,z-j*3,7+rnd()*4,9,10+rnd()*5,[ash,stone,steel,ash][(i+j+8)%4])
 o.rotation.z=rnd()*.7
 }
 ball(g,x,y+4,z-8,9,5,10,green)
 if(i%4===0)continue
 const water=mesh(new T.PlaneGeometry(8,y,6,10),cascade,g)
 if(i===-7)motion(water,1)
 let a=water.geometry.attributes.position
 for(let j=0;j<a.count;j++){
 let u=(a.getY(j)/y+.5)
 a.setXYZ(j,a.getX(j)*(1.3-.55*u)+Math.sin(u*4+i),a.getY(j),4-5*u*u-4*u**9)
 }
 water.position.set(x,y*.5+1,z+12)
 for(let j=0;j<5;j++)ball(g,snow,x-4+j*2,1.6+rnd(),z+16+rnd()*3,2+rnd()*2,.6+rnd()*2,3)
 }
 // Reed beds and raised zigzag boardwalk.
 g=icon(455,233,216,20)
 const reeds=new T.MeshBasicMaterial({side:T.DoubleSide,alphaTest:.26,map:texture(256,128,c=>{
 for(let j=0;j<320;j++){
 let x=rnd()*256,y=10+rnd()*89
 c.strokeStyle=['#757335','#a6953b','#696728','#d2ad55'][j%4];c.lineWidth=2
 c.beginPath();c.moveTo(x,128);c.lineTo(x+y*.13,y);c.stroke()
 c.fillStyle='#ead397';c.fillRect(x+y*.13,y-7,2,10)
 }
 })})
 for(let i=0;i<29;i++){
 let x=96*Math.sin(2.4*i)*Math.sqrt(i/29),z=76*Math.cos(2.4*i)*Math.sqrt(i/29)
 ball(g,x,.5,z,11+rnd()*11,1.2,9+rnd()*8,i%2?turf:green)
 for(let j=0;j<6;j++){
 let clump=mesh(new T.PlaneGeometry(23,8+rnd()*5),reeds,g)
 clump.position.set(x+rnd()*12-6,5,z+rnd()*11-5);clump.rotation.y=j*1.4
 }
 }
 let path=[[-90,0,-71],[-53,0,-32],[2,0,-32],[2,0,21],[59,0,21],[87,0,66]]
 for(let i=1;i<path.length;i++){
 let [x,,z]=path[i-1],[u,,v]=path[i]
 rod(g,ash,[x,4,z],[u,4,v],5)
 for(let s of [-1,1])rod(g,white,[x+s*2,8,z-s*2],[u+s*2,8,v-s*2],.45)
 for(let j=0;j<5;j++)slab(g,dark,x+(u-x)*j/5,3,z+(v-z)*j/5,2,7,2)
 }
 cyl(g,ash,2,6,21,10,10,2,8);cyl(g,green,2,15,21,13,1,6,8)
 for(let s of [-1,1])for(let r of [-1,1])slab(g,white,2+s*6,9,21+r*6,1,8,1)
 // Tidal park, blue glass observation deck, radial mullions and lantern.
 g=icon(-468,403,86,97)
 cyl(g,stone,0,4,0,23,19,7,36)
 cyl(g,white,0,37,0,9,6,68,32)
 cyl(g,glass,0,38,6,4,3,69)
 for(let [y,r,t,h,m] of [[67,7,20,10,white],[73,20,21,2,dark],[76,21,20,5,glass],[79,20,22,1,snow],[81,22,11,4,white],[84,11,7,2,steel]])cyl(g,m,0,y,0,r,t,h,48)
 for(let i=0;i<32;i++){
 let a=i*Math.PI/16
 rod(g,i%4?white:lamp,[20*Math.sin(a),73,20*Math.cos(a)],[20*Math.sin(a),79,20*Math.cos(a)],.48)
 }
 cyl(g,white,0,89,0,.7,.4,12);ball(g,0,95,0,1,1,1,ruby)
 slab(g,glass,15,7,-19,35,13,15);slab(g,white,15,14,-19,39,2,18)
 for(let [z,n] of [[504,10],[603,8]]){
 g=icon(-504,z,99,23)
 slab(g,stone,0,4,0,42,7,n*9.4)
 for(let j=0;j<n;j++){
 let d=(j-(n-1)*.5)*9.4
 slab(g,white,0,10,d,36,9,1.5)
 if(n===10){
 slab(g,glass,7,12,d+3,12,8,7)
 cyl(g,steel,-12,10,d,4,4,7);cyl(g,blue,-12,14,d,3,3,1)
 }else slab(g,blue,0,9,d+4,22,11,7)
 slab(g,lamp,18,15,d,1,1,1)
 }
 slab(g,white,0,16,0,32,2,n*9.5)
 for(let i=0;i<n;i++){
 let z=(i-(n-1)*.5)*9.4
 slab(g,steel,-3,17.2,z,18,1.5,7)
 for(let s of [-1,1])slab(g,blue,s*13,17.7,z,1.4,2.8,9.6)
 if(n===10)cyl(g,dark,5,19,z,2.4,2.4,3,12)
 }
 for(let x of [-12,12])slab(g,gold,x,23,0,1.4,1.6,n*9.4)
 for(let z of [-31,31]){
 for(let x of [-12,12])slab(g,gold,x,23,z,2,12,2)
 slab(g,gold,0,29,z,28,2,3)
 }
 }
 // Bangameori village, breakwater and fishing boats.
 for(let i=0;i<6;i++){
 g=icon(-445+i*13,701+i*11,21,15)
 slab(g,white,0,5,0,16,10,14);slab(g,glass,0,5,-7,13,6,1)
 for(let s of [-1,1])slab(g,i%2?red:blue,s*4,12,0,10,1.4,17).rotation.z=-s*.36
 }
 g=icon(-350,800,68,24)
 slab(g,stone,3,2,-16,52,4,8);slab(g,stone,26,2,-3,7,4,30)
 cyl(g,red,26,10,9,3,2,15);ball(g,26,18,9,2,2,2,lamp)
 for(let i=-1;i<=1;i++){
 let x=i*14
 ball(g,x,2,-1,5,3,11,i?blue:red);slab(g,white,x,5,-1,7,5,8);slab(g,glass,x,7,3,6,2,1)
 rod(g,dark,[x,7,0],[x,17,0],.6)
 }
 // Wind turbines use individual indexed meshes so fracture can slice each blade.
 for(let j=0;j<3;j++){
 g=icon(-310+j*63,766-7*Math.sin(j*2),60,109)
 cyl(g,stone,0,4,0,8,7,8);cyl(g,white,0,40,0,3.3,1.9,72)
 slab(g,white,0,76,-2,5,5,11);ball(g,0,76,5,3,3,4,white)
 for(let i=0;i<3;i++){
 let a=i*2*Math.PI/3+j*1.43
 for(let [lo,hi,w,t,m] of [[2,25,2,.72,white],[25,30,.74,.28,red]]){
 let o=cyl(g,m,0,76,5,w,t,hi-lo,7)
 o.geometry.translate(0,(hi+lo)/2,0);o.scale.z=.32;o.rotation.z=a;motion(o,0)
 }}
 }
 g=icon(-150,806,92,73)
 for(let j=0;j<9;j++){
 let a=j*.698,x=Math.cos(a),z=Math.sin(a)
 ball(g,x*22,4,z*22,19,12,19,ash);ball(g,x*18,10,z*18,18,11,19,green)
 }
 cyl(g,stone,0,13,0,25,18,22,16)
 cyl(g,white,0,31,0,15,13,19,16);cyl(g,glass,0,42,0,15,15,7,20)
 for(let y of [27,36,46])cyl(g,white,0,y,0,17,17,1.8,20)
 cyl(g,white,0,52,0,6,5,12);cyl(g,red,0,59,0,8,8,2)
 cyl(g,lamp,0,63,0,5,5,6);cyl(g,red,0,68,0,7,1,5)
}
function civicZone(k,x,z){
 if(k===27)return ansanReserve(x,z)
 if(k>=21)return worldSites[k-21].some(([,a,b,r])=>Math.hypot(x-a,z-b)<r+24)
 if(k===18)return (Math.abs(x)<166&&z> -331&&z<262)||Math.hypot(x-244,z-198)<117
 if(k===19)return (Math.abs(x)<133&&z> -437&&z<463)||(Math.abs(x+208)<105&&Math.abs(z-13)<109)||Math.hypot(x-238,z-127)<155
 return (x> -238&&x<206&&z> -237&&z<110)||Math.hypot(x+54,z+315)<82
}
function civicWater(k,x,z){
 if(k===27)return ansanWater(x,z)
 const river=z-shoreline(k,x)
 if(k===23)return river+72
 if(k===18){
 const moat=Math.max(Math.abs(x)-148,Math.abs(z+118)-188)
 return Math.max(64-Math.abs(river),9-Math.abs(moat),Math.min(111*(1-Math.hypot((x+323)/115,(z+188)/211)),Math.hypot(x+310,z+151)-43))
 }
 if(k===19)return Math.max(86-Math.abs(river),Math.min(24-Math.abs(x),130-Math.abs(z-186)),117-Math.hypot(x-238,z-127))
 return 72-Math.abs(river)
}
function civicGround(k,c,path,roadLine){
 if(k===27)return ansanGround(c,path,roadLine)
 const rect=(x,z,w,d,color)=>{c.fillStyle=color;c.fillRect(x-w/2,z-d/2,w,d)}
 function park(x,z,r){c.fillStyle='#688556';c.beginPath();c.arc(x,z,r,0,Math.PI*2);c.fill()}
 for(let s of [-1,1]){
 let bank=[]
 for(let x=-1040;x<=1040;x+=8)bank.push([x,shoreline(k,x)+s*(k===19?98:k===20?85:76)])
 roadLine(bank,8)
 }
 if(k>=21)return districtWalks(k,c,path,roadLine)
 if(k===18){
 rect(0,-118,328,406,'#526d47');rect(0,-118,284,362,'#c7aa89')
 rect(0,172,267,167,'#cdbca8')
 rect(0,-37,16,581,'#ffedca')
 for(let s of [-1,1]){
 roadLine([[s*174,-520],[s*174,458]],12)
 rect(s*76,-118,5,364,'#f9d4a0')
 }
 roadLine([[-1040,86],[1040,86]],14)
 park(244,198,124);park(-310,-151,45)
 for(let a=0;a<8;a++)path([[244,198],[244+117*Math.cos(a*.7854),198+117*Math.sin(a*.7854)]],'#d7c498',6)
 }else if(k===19){
 for(let s of [-1,1])for(let n of [-1,1])roadLine([[0,-335],[s*735,-335+n*577]],10)
 rect(0,0,267,934,'#678955');park(-208,13,108);park(238,127,160)
 for(let s of [-1,1]){
 roadLine([[s*141,-446],[s*141,463]],10)
 for(let x of [34,65,112])path([[x*s,-377],[x*s,414]],'#cfc6a5',5)
 path([[0,-335],[112*s,-235]],'#dfd3bc',5)
 path([[0,0],[110*s,87]],'#dfd3bc',5)
 }
 for(let z=-319;z<0;z+=48)rect(0,z,210,3,'#dbceb3')
 for(let z of [-347,0,376]){park(0,z,63);rect(0,z,88,62,'#cdbfa4')}
 rect(-208,14,142,109,'#93a967');rect(-208,14,7,165,'#e9e0ce')
 }else{
 rect(-12,-64,449,335,'#687c4e')
 rect(82,-52,164,308,'#a99488')
 for(let j=-188;j<92;j+=8)path([[10,j],[156,j]],'#c7b19b',1)
 rect(-55,-318,148,128,'#c8bfa5')
 roadLine([[-640,-480],[-93,-243],[530,-182]],11)
 }
}
function civicLandscape(k,ivy,deck,glints,beam){
 if(k===27)return ansanPark(ivy,deck,glints,beam)
 let curve=x=>shoreline(k,x)
 for(let x of k===23?[]:[-683,-386,-112,343,684]){
 const z=curve(x),l=k===19?212:k===18?165:186
 beam(deck,x,6,z,17,3,l)
 for(let s of [-1,1]){
 beam(deck,x,3,z+s*41,16,6,7)
 for(let j=-5;j<=5;j++)beam(glints,x+7*s,9,z+j*l/11,.82,3,.82)
 }}
 for(let x=-950;x<=950;x+=11)for(let s of [-1,1])beam(glints,x,2,curve(x)+s*(k===19?88:k===18?66:74),1,3,1)
 function tree(x,z,r){beam(ivy,x,r*.8,z,r,r*1.32,r)}
 if(k>=21)return districtPlanting(k,ivy,deck,glints,beam)
 if(k===19){
 for(let s of [-1,1])for(let z=-322;z<367;z+=9)for(let x of [74,86,98])tree(s*x,z,4+rnd()*2)
 ivy.material.color.set(0xffffff)
 const blossom=new T.Color()
 for(let i=0;i<ivy.count;i++)ivy.setColorAt(i,new T.Color(0x456d38))
 for(let i=0;i<178;i++){
 let a=i*.0354,r=125+rnd()*12
 tree(238+r*Math.cos(a),127+r*Math.sin(a),4+rnd()*2)
 ivy.setColorAt(ivy.count-1,blossom.set(i%4?0xffbed4:0xf8f3e8))
 }
 for(let z of [-310,-165,-65,41,331])for(let s of [-1,1])for(let x=7;x<97;x+=9)beam(glints,s*x,2,z,.65,2,.65)
 }else if(k===18){
 for(let i=0;i<368;i++){
 let a=i*.0171,r=1.04+rnd()*.1
 tree(-323+115*r*Math.cos(a),-188+211*r*Math.sin(a),3+rnd()*3)
 tree(244+(77+rnd()*34)*Math.cos(a),198+(77+rnd()*34)*Math.sin(a),3+rnd()*4)
 }
 for(let z of [-306,70])beam(deck,0,2,z,32,4,34)
 for(let j=-17;j<=17;j++)for(let s of [-1,1])tree(s*130,-118+j*10,3.5)
 }else{
 for(let j=0;j<350;j++){
 let x=-224+rnd()*182,z=-216+rnd()*254
 if(Math.hypot(x+117,z+82)>65&&Math.abs(z-19)>28)tree(x,z,3+rnd()*3)
 }
 for(let z=-178;z<96;z+=9)beam(glints,26,2,z,.86,3,.86)
 }
}
function capitalMonuments(k,icon,rod,cyl,walls){
 const pearl=mat(0xede8da),stone=mat(0xb7ada3),dark=mat(0x233646),red=mat(0xb43529),ochre=mat(0xdf9226),blue=mat(0x1a4b75),green=mat(0x227455)
 const brass=mat(0xe9ae32),lamp=basic(0xffce7b),snow=basic(0xfff6cf),ruby=basic(0xff433d)
 for(let m of [pearl,stone,red,ochre,blue,green,brass]){
 m.onBeforeCompile=shader=>{
 shader.uniforms.nightGlow=nightUniform
 shader.fragmentShader='uniform float nightGlow;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',`
 #include <emissivemap_fragment>
 float lightFalloff=.25+.18*max(0.,dot(normal,normalize(vec3(-.5,.4,.65))));
 totalEmissiveRadiance+=nightGlow*diffuseColor.rgb*vec3(1.2,.92,.65)*lightFalloff;
 `)
 }
 }
 function ball(g,x,y,z,w,h,d,m){let o=mesh(new T.SphereGeometry(1,18,12),m,g);o.position.set(x,y,z);o.scale.set(w,h,d);return o}
 function col(g,x,z,b,h,r,m=pearl){
 cyl(g,m,x,b+h/2,z,r,r*.86,h,10)
 for(let y of [b+.4,b+h-.4])cyl(g,m,x,y,z,r*1.36,r*1.36,1.12,10)
 }
 function stairs(g,y,w,d,n){
 for(let j=0;j<n;j++)box(0,y+.62+j*1.2,0,w-j*3,1.25,d-j*3,j%2?stone:pearl,g)
 }
 function windows(g,w,z,y,n,m){
 for(let i=0;i<n;i++)box((i-(n-1)/2)*w/n,y,z,w/n*.43,4,.65,i%4?m:lamp,g)
 }
 if(k===27)return ansanModels(icon,rod,cyl,ball,[pearl,stone,dark,red,ochre,blue,green,brass,lamp,snow,ruby])
 if(k>=21)return worldSights(k,icon,rod,cyl,ball,col,[pearl,stone,dark,red,ochre,blue,green,brass,lamp])
 if(k===18){
 function roof(g,x,y,z,w,d){
 for(let j=0;j<6;j++)box(x,y+.81*j,z,w*(1-j*.094),1.12,d*(1-j*.166),j===0?brass:ochre,g)
 box(x,y+5,z,w*.56,1.5,1.9,brass,g)
 for(let s of [-1,1])for(let r of [-1,1]){
 rod(g,brass,[x+s*w*.26,y+4.8,z],[x+s*w*.5,y+.37,z+r*d*.5],.92)
 rod(g,brass,[x+s*w*.44,y,z+r*d*.49],[x+s*w*.53,y+2.7,z+r*d*.54],1.17)
 }
 }
 function hall(x,z,w,h,gate=false){
 let g=icon(x,z,w+12,h+21)
 if(gate){
 box(0,9,0,w,18,30,red,g)
 for(let i=-2;i<=2;i++){
 box(i*17,4,0,9,8,31,dark,g)
 cyl(g,dark,i*17,8,0,4.5,4.5,31).rotation.x=1.571
 }
 box(0,18,0,w+2,2,32,pearl,g)
 }else stairs(g,0,w,47,5)
 let b=gate?19:6
 box(0,(h+b)/2,0,w*.74,h-b,22,red,g)
 for(let s of [-1,1]){
 for(let j=-5;j<=5;j++){
 let dx=j*w*.073
 box(dx,(h+b)/2,s*11.1,w*.046,h-b-2,.6,dark,g)
 cyl(g,red,dx,b+(h-b)/2,s*13,1.05,1.05,h-b)
 if(j%2)ball(g,dx,h-2,s*14,1.2,1.8,1.2,lamp)
 }
 box(0,h-1,s*13,w*.84,1.65,1.9,green,g)
 }
 roof(g,0,h,0,w*.97,36)
 box(0,h+6,0,w*.58,5,15,red,g);roof(g,0,h+9,0,w*.78,26)
 return g
 }
 hall(0,61,122,31,true)
 hall(0,-28,102,26);hall(0,-113,85,23);hall(0,-196,78,22);hall(0,-272,67,20)
 for(let s of [-1,1]){
 for(let j=0;j<5;j++){
 let g=icon(s*98,-256+j*69,58,23)
 box(0,5,0,35,10,47,red,g);roof(g,0,10,0,41,54)
 for(let n=-2;n<=2;n++)box(n*6,5,24,3,6,.5,dark,g)
 }
 for(let j=0;j<5;j++){
 let wall=icon(135*s,-258+j*70,70,15)
 box(0,6,0,5,12,70,red,wall);box(0,12,0,6,1,70,ochre,wall)
 }
 }
 for(let s of [-1,1])for(let z of [-288,53]){
 let corner=icon(s*134,z,27,34)
 box(0,10,0,20,20,20,red,corner)
 roof(corner,0,18,0,25,24);roof(corner,0,26,0,17,16)
 }
 let pillar=icon(0,174,39,49)
 stairs(pillar,0,36,36,4);box(0,23,0,8,37,8,stone,pillar);box(0,43,0,10,4,10,pearl,pillar)
 let altar=icon(244,198,111,85)
 for(let i=0;i<3;i++)cyl(altar,pearl,0,2+i*4,0,53-i*6,53-i*6,4,42)
 cyl(altar,red,0,24,0,27,27,24,32)
 for(let i=0;i<24;i++)col(altar,28*Math.cos(i*.2618),28*Math.sin(i*.2618),12,23,.91,red)
 for(let j=0;j<3;j++){
 let y=35+j*14,r=37-j*6
 cyl(altar,brass,0,y,0,r,r,1.3,36)
 cyl(altar,lamp,0,y-.95,0,r-.3,r-.3,.65,36)
 for(let n=0;n<24;n++){
 let a=n*Math.PI/12,q=j===2?2:r-15
 rod(altar,blue,[Math.sin(a)*r,y+.5,Math.cos(a)*r],[Math.sin(a)*q,y+10,Math.cos(a)*q],.94)
 }
 cyl(altar,blue,0,y+5,0,r,j===2?2:r-15,10,36)
 if(j<2)cyl(altar,red,0,y+11,0,r-14,r-14,6,36)
 }
 for(let i=0;i<32;i++){
 let a=i*Math.PI/16
 box(34*Math.cos(a),14,34*Math.sin(a),1.2,5,1.2,pearl,altar)
 }
 cyl(altar,green,0,31,0,29,29,3,32)
 ball(altar,0,76,0,3,5,3,lamp)
 let pagoda=icon(-310,-151,54,72)
 cyl(pagoda,pearl,0,10,0,24,12,20);ball(pagoda,0,25,0,16,15,16,pearl)
 cyl(pagoda,pearl,0,48,0,9,4,29);cyl(pagoda,brass,0,63,0,11,2,6);ball(pagoda,0,68,0,2,3,2,lamp)
 for(let j=0;j<9;j++)cyl(pagoda,j%2?brass:pearl,0,37+2.48*j,0,10-j*.51,10-j*.51,.92,20)
 for(let s of [-1,1]){box(8*s,9,15,2,12,2,red,pagoda);box(0,15,15,20,2,7,ochre,pagoda)}
 let citic=icon(367,-203,75,266)
 for(let i=0;i<32;i++){
 let r=24+10*((i-17)/17)**2
 box(0,4+i*8,0,r*2,8.1,r*1.72,walls[4].material[0],citic)
 box(0,8+i*8,0,r*2+.6,.65,r*1.72+.6,i===31?snow:stone,citic)
 for(let s of [-1,1])box(s*r,4+i*8,r*.86,1.47,8.4,1.47,pearl,citic)
 }
 let loop=icon(276,-95,107,137)
 for(let s of [-1,1]){
 let a=[s*40,0,s*14],b=[s*23,s<0?127:104,s*14]
 let p=rod(loop,walls[3].material[0],a,b,29);p.scale.z=31
 for(let j=0;j<7;j++){
 let v=i=>V(...a).lerp(V(...b),i/7)
 for(let t of [-1,1])rod(loop,stone,v(j).add(V(t*14,0,16)).toArray(),v(j+1).add(V(-t*14,0,16)).toArray(),.84)
 }}
 rod(loop,dark,[-23,120,-14],[25,99,14],28)
 box(0,8,0,103,16,64,stone,loop)
 }
 if(k===19){
 function portico(g,w,z,b,h,n){
 for(let i=0;i<n;i++)col(g,(i/(n-1)-.5)*w,z,b,h,1.41)
 box(0,b+h+1,z,w+6,3,9,pearl,g)
 for(let i=0;i<6;i++)box(0,b+h+3+i*.95,z,(w+6)*(1-i/6),1,7,pearl,g)
 }
 function rotunda(g,y,r){
 cyl(g,stone,0,y,0,r*1.11,r*1.11,3,36)
 for(let j=0;j<22;j++)col(g,r*Math.cos(j*.2856),r*Math.sin(j*.2856),y+1,12,.82)
 cyl(g,dark,0,y+7,0,r*.89,r*.89,12,32)
 cyl(g,pearl,0,y+14,0,r*1.08,r*1.08,3,36)
 ball(g,0,y+16,0,r,r*1.14,r,pearl)
 for(let j=0;j<16;j++){
 let point=t=>[r*Math.cos(t)*Math.cos(j*.3927),y+16+1.14*r*Math.sin(t),r*Math.cos(t)*Math.sin(j*.3927)]
 for(let p=0;p<5;p++)rod(g,stone,point(p*.29),point((p+1)*.29),.72)
 }
 cyl(g,pearl,0,y+19+r*1.14,0,3,2,9,12);ball(g,0,y+25+r*1.14,0,1.6,3,1.6,dark)
 }
 let capitol=icon(0,-351,211,101)
 stairs(capitol,0,206,79,5)
 box(0,21,0,186,30,43,pearl,capitol)
 for(let s of [-1,1]){
 box(s*72,23,0,53,34,56,pearl,capitol)
 for(let j=-3;j<=3;j++){
 col(capitol,s*72+j*7,32,10,26,1.41)
 for(let y of [14,25,33])box(s*72+j*7,y,28.4,3,5,.86,dark,capitol)
 }
 box(s*72,39,0,58,4,70,stone,capitol)
 box(s*72,42,0,52,2,57,pearl,capitol)
 }
 windows(capitol,92,22,23,15,dark)
 portico(capitol,64,32,6,28,12);rotunda(capitol,39,23)
 let obelisk=icon(0,0,37,163)
 stairs(obelisk,0,35,35,3)
 cyl(obelisk,pearl,0,74,0,13,8,144,4).rotation.y=.7854
 cyl(obelisk,stone,0,153,0,8,0,15,4).rotation.y=.7854
 for(let i=0;i<16;i++){
 let x=17*Math.cos(i*.3927),z=17*Math.sin(i*.3927)
 cyl(obelisk,stone,x,4,z,.19,.19,8,6);box(x+1.27,7,z,2.65,1.5,.2,i%2?red:blue,obelisk)
 }
 for(let s of [-1,1]){
 for(let i=0;i<6;i++)box(72*s,43+i*.97,0,49-i*6,1,52-i*6,stone,capitol)
 for(let j=0;j<8;j++)box(97*s,25,j*6-21,2.4,9,2.2,dark,capitol)
 }
 for(let j=0;j<8;j++)box(0,1+j,44-j*1.7,67,1.05,4,pearl,capitol)
 let lincoln=icon(0,380,99,47)
 stairs(lincoln,0,98,74,7)
 box(0,21,0,60,26,39,stone,lincoln)
 for(let s of [-1,1]){
 for(let j=0;j<12;j++)col(lincoln,j*7-38.5,s*26,8,25,1.85)
 for(let j=-3;j<=3;j++)col(lincoln,38.5*s,j*6.5,8,25,1.85)
 }
 for(let [y,w,d] of [[34,86,61],[37,82,57],[40,87,62],[43,74,50]])box(0,y,0,w,3,d,pearl,lincoln)
 for(let j=-8;j<=8;j++)box(j*4.7,36,-29,1.63,2,1.5,stone,lincoln)
 for(let s of [-1,1])box(0,31,s*26.2,79,.55,.6,lamp,lincoln)
 let residence=icon(-208,13,131,45)
 for(let s of [-1,1]){
 box(s*46,7,0,38,14,27,pearl,residence)
 for(let j=0;j<5;j++)box(s*(34+j*6),8,13.7,3,6,.6,dark,residence)
 }
 box(0,14,0,71,28,36,pearl,residence)
 for(let y of [6,15,23])windows(residence,66,18.1,y,11,dark)
 box(0,28,0,75,2,40,stone,residence);portico(residence,29,23,3,20,6)
 cyl(residence,stone,0,36,0,.22,.22,16);box(4,42,0,8,4,.2,red,residence)
 for(let s of [-1,1]){
 box(s*26,31,0,3,8,5,pearl,residence)
 for(let j=0;j<7;j++)box(35.6*s,17,j*4-13,.6,6,2.5,dark,residence)
 for(let j=0;j<5;j++)col(residence,s*(39+j*5),15,1,12,.72)
 }
 let jeff=icon(238,287,87,54)
 stairs(jeff,0,86,78,5)
 for(let i=0;i<24;i++)col(jeff,31*Math.cos(i*.2618),31*Math.sin(i*.2618),6,21,1.54)
 cyl(jeff,pearl,0,29,0,34,34,5,32);ball(jeff,0,31,0,30,16,30,pearl)
 }
 if(k===20){
 const brick=mat(0x9b362c),mint=mat(0x68aa98)
 function onion(g,x,y,z,r,m,n){
 cyl(g,pearl,x,y-3,z,r*.68,r*.68,7,16)
 const profile=[.62,.96,1.06,1,.77,.47,.19,.03]
 for(let j=0;j<7;j++)cyl(g,m,x,y+(j+.5)*r*.26,z,profile[j]*r,profile[j+1]*r,r*.26,24)
 for(let i=0;i<8;i++){
 let point=j=>{let a=i*.785+j*.15*n;return [x+Math.sin(a)*r*profile[j],y+j*r*.26,z+Math.cos(a)*r*profile[j]]}
 for(let j=0;j<6;j++)rod(g,n===0?brass:pearl,point(j),point(j+1),r*.087)
 }
 let top=y+1.82*r
 cyl(g,brass,x,top+2,z,.33,.33,6,6);box(x,top+3,z,3.3,.6,.53,brass,g)
 }
 const basil=icon(104,42,111,118)
 stairs(basil,0,99,88,6)
 for(let j=0;j<8;j++){
 let a=j*Math.PI/4,x=35*Math.cos(a),z=35*Math.sin(a),h=j%2?40:56,r=j%2?9:12
 cyl(basil,red,x,h*.5,z,r*1.17,r*.81,h,8)
 for(let v of [.33,.7,.91])cyl(basil,pearl,x,h*v,z,r*1.12,r*1.02,1.9,8)
 for(let s of [-1,1])box(x+s*4,h*.62,z+r*.89,2,7,.7,dark,basil)
 onion(basil,x,h,z,r,[green,blue,red,mint,blue,green,red,green][j],j%2?1:-1)
 }
 cyl(basil,brick,0,29,0,24,17,56,8);cyl(basil,red,0,75,0,18,5,39,8)
 for(let i=0;i<6;i++)cyl(basil,pearl,0,56+i*6,0,19-i*2,18-i*2,1.6,8)
 onion(basil,0,95,0,7,brass,0)
 function spire(x,z,clock){
 let h=clock?53:30,g=icon(x,z,32,h+60)
 box(0,h/2,0,25,h,25,brick,g)
 for(let j=-2;j<=2;j++)box(j*4,h+2,0,2,5,26,pearl,g)
 box(0,h+9,0,18,15,18,red,g)
 cyl(g,green,0,h+30,0,16,1,34,4).rotation.y=.7854
 if(clock)for(let s of [-1,1]){
 cyl(g,brass,0,39,s*13,9,9,1,28).rotation.x=1.57
 cyl(g,dark,0,39,s*13.7,8,8,1,28).rotation.x=1.57
 for(let j=0;j<12;j++)box(Math.sin(j*.524)*7,39+Math.cos(j*.524)*7,s*14.4,.7,1,.53,lamp,g)
 rod(g,lamp,[0,39,s*14.5],[1,45,s*14.5],.83);rod(g,lamp,[0,39,s*14.5],[-4,38,s*14.5],.83)
 }
 cyl(g,brass,0,h+49,0,.36,.36,7)
 for(let i=0;i<5;i++)rod(g,ruby,[0,h+53,0],[4*Math.sin(i*1.257),h+53+4*Math.cos(i*1.257),0],1.64)
 }
 for(let n=0;n<=3;n++){
 spire(-204+68*n,78,n===3)
 if(n===3)break
 const g=icon(-170+68*n,78,68,24)
 box(0,9,0,68,18,7,brick,g)
 for(let j=-7;j<=7;j++)box(j*4.4,20,0,2.8,5,6,brick,g)
 }
 for(let n=0;n<4;n++){
 let g=icon(0,39-66*n,66,22)
 box(0,9,0,7,18,66,brick,g)
 for(let j=-7;j<=7;j++)box(0,19,4.3*j,6,4,3,brick,g)
 }
 spire(0,-187,false)
 // Grand Kremlin Palace, facing the river
 const palace=icon(-116,18,160,73),cream=mat(0xe7c28b)
 box(0,22,0,156,44,42,cream,palace)
 for(let y of [3,16,31,43])box(0,y,0,159,2,44,pearl,palace)
 for(let i=0;i<7;i++)box(0,45+i,0,158-i*4,1.1,43-i*5,green,palace)
 for(let i=-11;i<=11;i++){
 let x=i*6.65
 for(let y of [9,24,37]){
 box(x,y,21.25,3.6,7,1,dark,palace)
 box(x,y,21.8,2.55,5,.3,(i+y)%3?lamp:blue,palace)
 }
 box(x+3.3,29,22,1.3,26,2,pearl,palace)
 }
 box(0,49,0,42,15,32,pearl,palace)
 for(let i=-3;i<=3;i++)box(i*5,50,16,3,6,1,dark,palace)
 for(let i=0;i<8;i++)box(0,57+i,0,45-i*4,1.1,35-i*3,green,palace)
 cyl(palace,brass,0,68,0,.5,.5,10)
 box(4,72,0,8,1,.5,pearl,palace);box(4,71,0,8,1,.5,blue,palace);box(4,70,0,8,1,.5,red,palace)
 const church=icon(-120,-78,95,93)
 box(0,23,0,76,46,61,pearl,church)
 for(let x of [-23,23])for(let z of [-19,19]){
 cyl(church,pearl,x,50,z,10,10,20);onion(church,x,60,z,9,brass,0)
 }
 cyl(church,pearl,0,55,0,15,15,27);onion(church,0,68,0,10,brass,0)
 for(let i=-3;i<=3;i++){
 box(i*10,27,31,3,15,1,dark,church)
 ball(church,i*10,45,29,5.4,6,3,pearl)
 }
 for(let s of [-1,1])for(let i=-2;i<=2;i++)box(s*38,29,i*11,1,16,3,dark,church)
 let theatre=icon(-55,-319,121,70)
 box(0,24,0,103,48,65,stone,theatre)
 for(let i=-3;i<=3;i++)for(let y of [12,30])box(i*12,y,33,6,13,1,dark,theatre)
 for(let j=0;j<8;j++)col(theatre,j*12-42,42,2,41,2.2)
 for(let j=0;j<9;j++)box(0,44+j*1.45,42,102-10*j,1.65,15,pearl,theatre)
 for(let s of [-1,1])box(s*22,47,49,11,2,.7,brass,theatre)
 for(let i=0;i<5;i++){
 let h=[121,156,219,171,144][i],g=icon(-512+i*51,-215-i%2*64,49,h+2)
 for(let j=0;j<17;j++){
 let a=i===0?j*.084:0
 box(0,h*(j+.5)/17,0,34,h/17,29,walls[i].material[0],g).rotation.y=a
 box(0,h*(j+1)/17,0,35,.73,30,j===16?lamp:stone,g).rotation.y=a
 }
 }
 }
}

function neighborhoodView(k,j,[name,x,z,r,h]){
 // Keep the view inside dense blocks or approach the monument across the river.
 const views={
 21:{1:[32,145,.34,-.36,59],2:[41,147,.4,.35,32],3:[12,110,.43,-.3,21],4:[41,118,.48,.08,27]},
 22:{0:[41,169,.42,-.3,55],2:[31,124,.36,-.24,44],3:[0,162,.31,1.38,54],4:[40,151,.56,.32,23],5:[38,124,.33,-.22,27]},
 23:{1:[23,212,.22,-.41,114],2:[24,94,.8,.16,18],4:[44,156,.31,.26,80],5:[33,162,.38,.41,80]},
 24:{1:[58,155,.55,-.3,28],3:[34,138,.55,-.24,32],4:[-24,54,.116,.015,-9],5:[32,117,.31,-.16,26]},
 25:{3:[41,146,.48,.25,41],4:[-18,57,.098,-.026,0],5:[22,104,.66,-.49,33]},
 26:{2:[35,116,.34,.26,28],4:[48,134,.46,-.29,23],5:[45,162,.32,-.15,77],6:[38,140,.4,-.14,36]}
 }
 const [offset,...view]=views[k][j]||[r*.76,Math.max(133,r*1.76,h*1.07),h>178?.19:.32,.28,h*.43]
 return [name,x,z+offset,...view]
}
const portTours={
 27:ansanViews,
 ...Object.fromEntries([
 [12,377,.115,['Gwangan Bridge',0,226,25],['Marine City',106,-143,83]],
 [13,436,.101,['Taipei 101',35,-86,99],['Chiang Kai-shek Memorial Hall',-217,-44,15]],
 [14,420,.115,['Golden Gate Bridge',0,277,28],['Transamerica Pyramid',66,-127,72]]
 ].map(([id,d,p,...sites])=>[id,[[cities[id][0]+' skyline',0,id===1?185:0,d,p,0,0],...sites.map(([name,x,z,h],j)=>[name,x,z,h>80?218:151,.31,j?.46:-.38,h-28])]])),

 1:[['New York skyline',0,185,376,.081,0,0],['One World Trade Center',-129,222,267,.31,-.38,80],['Manhattan',0,-160,151,.31,.46,37],
 ['Statue of Liberty',-353,406,148,.21,.19,26],['Times Square',-166,-12,99,1.1,.03,-19],['Empire State Building',-54,41,245,.45,-.24,64],['Chrysler Building',50,-97,214,.47,.79,52],['Central Park',-68,-339,238,1.12,-.1,-35],['Brooklyn Bridge',275,148,192,.42,.24,-17]],
 2:[['Tokyo skyline',0,0,302,.12,0,0],['Tokyo Tower',-64,0,192,.31,-.38,34],['Skytree',284,-400,255,.31,.46,60],
 ['Shibuya Crossing',-305,70,115,1.02,.02,-26],['Tokyo Station',100,-121,94,.43,.02,-25],['Senso-ji, Asakusa',170,-490,138,.64,-.23,-10],['Tokyo Metropolitan Government Building',-421,-260,192,.39,.27,31],['Rainbow Bridge',20,530,224,.32,.39,-39]],
 3:[['Paris skyline',0,0,306,.195,0,0],['Eiffel Tower',-90,0,210,.28,.21,36],['Arc de Triomphe',-319,-152,68,.29,.28,-15],
 ['Louvre Museum',102,-64,131,.59,.06,-34],['Notre-Dame Cathedral',368,87,98,.33,.38,-6],['Sacré-Cœur, Montmartre',-296,-429,139,.36,-.31,13],['Grande Arche, La Défense',-585,-581,162,.31,.29,19],['Seine',17,155,201,.49,-1.18,-41],['Champ de Mars',-90,-206,241,.47,3.12,-36]],
 5:[['London skyline',0,0,342,.22,0,0],['The Shard',-344,220,205,.32,.42,34],['London Eye',145,280,158,.29,-.33,16],
 ['Big Ben and Palace of Westminster',-83,-11,198,.36,.17,14],['Tower Bridge',-215,76,120,.35,-1.24,-12],['St Paul’s Cathedral',180,-190,136,.35,.34,10],['The Gherkin',-370,-174,170,.32,.44,22],['Buckingham Palace',388,-51,130,.41,.1,-29],['Thames',0,135,234,.54,-.88,-47]],
 4:[['Dubai skyline',0,0,382,.105,0,0],['Burj Khalifa',4,17,348,.28,-.03,72],['Burj Al Arab',-507,131,196,.27,-.45,4],
 ['Palm Jumeirah',-680,430,558,1.32,-1.57,-108],['Atlantis, The Palm',-914,430,149,.32,-.16,-20],['Dubai Frame',330,-146,173,.39,.19,9],['Museum of the Future',-251,-115,133,.4,-.17,-9],['Dubai Mall and Fountain',160,167,259,.65,.18,-69],['Cayan Tower',-376,265,183,.28,-.66,23]],
 6:[['Sydney skyline',0,0,342,.22,0,0],['Opera House',-58,60,146,.31,.39,-18],['Harbour Bridge',-276,65,178,.29,.26,-12],
 ['Sydney Tower',93,-162,238,.31,.16,23],['Queen Victoria Building',-147,-190,126,.44,-.28,-19],['St Mary’s Cathedral',323,-170,128,.41,.37,-10],['Circular Quay',89,218,143,.65,-.27,-44],['Royal Botanic Garden',252,5,179,.85,.31,-49],['Barangaroo',-486,-101,175,.35,-.36,20]],
 7:[['Toronto skyline',0,0,342,.22,0,0],['CN  Tower',-60,55,345,.24,-.21,52],['Rogers Centre',62,52,145,.49,.27,-32],
 ['Toronto City Hall',151,-217,193,.51,.06,-26],['Union Station',33,-68,125,.58,.08,-31],['Gooderham Building',269,28,92,.32,-.78,-19],['Casa Loma',-355,-365,142,.47,.24,-11],['Harbourfront',-245,102,171,.55,.25,-42],['Lake Ontario',-80,96,365,.34,-.63,-46]],
 8:[['Shanghai skyline',0,0,414,.135,0,0],['Oriental Pearl',-136,-129,297,.34,-.36,40],['Shanghai Tower',64,-102,362,.31,.28,65],
 ['Shanghai World Financial Center',170,-131,278,.31,.32,45],['Jin Mao Tower',-26,-182,269,.38,.07,41],['The Bund',-4,272,244,.69,2.62,-56],['Yu Garden',-342,270,157,.52,.13,-37],['Huangpu River',0,121,335,.56,-1.06,-61],['Pudong skyline',36,-106,386,.23,-.42,42]],
 9:[['Singapore skyline',0,0,342,.22,0,0],['Marina Bay',0,32,201,.31,.17,-2],['Gardens by the Bay',-180,20,132,.43,.12,-23],
 ['Singapore Flyer',367,76,182,.29,.32,8],['ArtScience Museum',182,48,122,.52,.26,-24],['Merlion',-351,128,85,.32,.66,-16],['Esplanade',213,-132,185,.73,.14,-38],['Chinatown',-206,-163,131,.56,-.33,-22],['Helix Bridge',285,113,129,.42,.26,-35]],
 10:[['Rio skyline',0,0,342,.22,0,0],['Corcovado',-127,-334,177,.32,.16,74],['Copacabana',-135,4,219,.58,-.71,-53],
 ['Maracanã',-524,-97,175,.85,.29,-42],['Sugarloaf Mountain',437,129,267,.3,-.31,36],['Lapa Arches',70,-141,148,.41,-.24,-33],['Rio Cathedral',118,-310,148,.52,.39,-12],['Copacabana Palace',-271,-92,122,.35,.18,-30],['Coastal cable car',353,129,198,.29,-.22,55]],
 0:[['Seoul skyline',0,-20,310,.095,0,0],['Gyeongbokgung Palace',-290,-181,278,.83,.06,35],['Gwanghwamun Gate',-290,-114,78,.235,-.1,-4],['Cheong Wa Dae · Blue House',-290,-496,137,.37,.14,0],['Geunjeongjeon Hall',-290,-265,81,.33,.3,-3],['Gyeonghoeru Pavilion',-375,-303,78,.42,-.32,-9]],
 ...Object.fromEntries(worldSites.map((sites,i)=>[21+i,[
 [cities[21+i][0]+' skyline',0,42,438,.32,-.14,21+i*7],
 ...sites.map((s,j)=>neighborhoodView(21+i,j,s))
 ]])) ,
 18:[['Beijing skyline',0,0,425,.32,0,14],['Forbidden City',0,-74,228,.398,.18,6],['Temple of Heaven',244,198,119,.274,-.36,30],['Beihai Park',-310,-151,147,.38,-.46,12],['Central business district',360,-156,251,.191,.39,86]],
 19:[['Washington skyline',0,0,444,.244,-.16,10],['US Capitol',0,-351,163,.29,.21,45],['White House',-208,13,108,.233,-.28,4],['Lincoln Memorial',0,380,127,.22,3.01,4],['Tidal Basin',238,170,175,.35,2.77,14]],
 20:[['Moscow skyline',0,0,406,.232,.07,0],['St. Basil’s Cathedral',104,42,136,.246,-.41,46],['Grand Kremlin Palace',-116,63,176,.48,.18,34],['Bolshoi Theatre',-55,-319,117,.21,.22,30],['Moscow City',-414,-227,232,.21,-.43,71]],
 15:[['Songdo skyline',0,0,422,.195,0,0],['Central Park',-15,65,193,.4,-.26,5],['Tri-Bowl',-181,12,89,.214,.34,1],['Posco Tower',85,-72,235,.14,.24,96],['Incheon Bridge',0,397,245,.23,-.47,22]],
 16:[['Osaka skyline',0,0,438,.25,0,0],['Osaka Castle',155,-173,151,.36,.39,36],['Dotonbori',-54,126,99,.124,1.52,2],['Umeda',-210,-206,198,.24,-.42,68],['Tsutenkaku',301,16,136,.19,.32,39]],
 17:[['Hong Kong skyline',0,0,464,.159,0,21],['Victoria Harbour',-25,144,292,.168,-.51,30],['Central',-83,-72,249,.18,.24,83],['Tsim Sha Tsui',159,402,127,.22,2.82,11],['Victoria Peak',0,-44,292,.402,3.2,92]]
}
const portViews=document.createElement('select')
portViews.id='portViews';portViews.setAttribute('aria-label','Viewpoint')
let portLift=0
function portView(i){
 const [,x,z,d,p,a,l]=portTours[cityId][i]
 portViews.value=i;pos.set(x,0,z);alt=d;pitch=p;yaw=a;portLift=l
}
portViews.onchange=()=>{
 portViews.blur()
 if(!drive&&!nova&&!vehicle){clearInput();portView(+portViews.value)}
}
function portWater(k,x,z){
 if(k===15){
 const park=1-Math.hypot(x/301,(z-67-26*Math.sin(x*.012))/46)
 return Math.max(z-shoreline(k,x),park*54,38-Math.hypot(x+204,z-12))
 }
 if(k===16){
 const moat=Math.max(Math.abs(x-155),Math.abs(z+173))
 return Math.max(27-Math.abs(z-shoreline(k,x)),13-Math.abs(moat-99),48-Math.abs(z+449+37*Math.sin(x*.012)))
 }
 return 173-Math.abs(z-shoreline(k,x))
}
function portGround(k,c,path,roadLine){
 const strip=(f,col,w)=>path(Array.from({length:209},(_,i)=>[i*10-1040,f(i*10-1040)]),col,w)
 if(k===15){
 c.fillStyle='#568057';c.beginPath();c.ellipse(0,58,342,112,0,0,Math.PI*2);c.fill()
 for(let r of [1.21,1.45])path(Array.from({length:151},(_,i)=>{
 let a=i*Math.PI/75,x=302*Math.cos(a)*r*.89
 return [x,67+26*Math.sin(x*.012)+49*r*Math.sin(a)]
 }),'#eed4aa',5)
 for(let z of [-190,202])roadLine([[-920,z],[920,z]],14)
 }else if(k===16){
 c.fillStyle='#517349';c.fillRect(31,-297,248,248)
 for(let w of [115,72,51])c.strokeStyle='#d1bba1',c.lineWidth=6,c.strokeRect(155-w,-173-w,2*w,2*w)
 for(let s of [-1,1])strip(x=>shoreline(k,x)+s*35,'#bca995',13)
 }else{
 for(let s of [-1,1]){
 strip(x=>shoreline(k,x)+s*187,'#cab89a',22)
 strip(x=>shoreline(k,x)+s*214,'#364151',11)
 }
 }
}
function portLandscape(k,group,ivy,deck,glints,beam){
 const light=(x,y,z)=>beam(glints,x,y,z,.95,2,.95)
 for(let i=0;i<1100;i++){
 let x=rnd()*1850-925,z
 if(k===15){x=rnd()*660-330;z=67+Math.sin(x*.012)*26+(i%2?1:-1)*(52+rnd()*39)}
 if(k===16){x=155+rnd()*239-119;z=-173+rnd()*239-119;if(Math.max(Math.abs(x-155),Math.abs(z+173))<53)continue}
 if(k===17)z=-275-rnd()*360
 if(portWater(k,x,z)>-2)continue
 let y=elevation(x,z)
 if(k===17&&y<2)continue
 beam(ivy,x,y+3,z,2+rnd()*4,3+rnd()*5,3+rnd()*3)
 }
 for(let i=-195;i<=195;i++){
 let x=i*5
 for(let s of [-1,1]){
 let z=shoreline(k,x)+s*(k===16?30:178)
 if(k===15){if(Math.abs(x)>298)continue;z=67+Math.sin(x*.012)*26+s*(49*Math.sqrt(1-(x/301)**2)+2)}
 beam(deck,x,1,z,5.2,1.55,3.5)
 if(i%2===0)light(x,3,z)
 }
 }
 if(k===16){
 for(let x of [-194,-41,153,367]){
 const z=shoreline(k,x);beam(deck,x,5,z,18,3,81)
 for(let s of [-1,1])for(let j=-4;j<=4;j++)light(x+8*s,8,z+9*j)
 }
 for(let s of [-1,1])beam(deck,155,3,-173+s*99,14,3,43)
 }
 if(k===17)for(let x of [-380,-268,-157,227,401]){
 let z=shoreline(k,x)-149
 beam(deck,x,2,z,28,4,67)
 for(let s of [-1,1])for(let j=-3;j<=3;j++)light(x+s*13,5,z+j*9)
 }
}
function portBuildings(k,group,icon,rod,cyl,walls){
 const stone=mat(0xc4c1b7),ivory=mat(0xf5efdc),ink=mat(0x203346),glass=mat(0x36647a),aqua=mat(0x348080),scarlet=mat(0xb52e23),gold=mat(0xdd9a31)
 const warm=basic(0xffd28b),pink=basic(0xff5275),cool=basic(0x82eaff),lit=basic(0xfff2d2)
 const label=(name,bg,fg='#ffffff')=>new T.MeshBasicMaterial({map:texture(384,96,c=>{
 c.fillStyle=bg;c.fillRect(0,0,384,96);c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle';c.font='bold 67px "Malgun Gothic",sans-serif';c.fillText(name,192,51,362)
 })})
 function mast(t,y,h){cyl(t,ivory,0,y+h*.5,0,1.3,.27,h,8);box(0,y+h,0,1.6,1.8,1.6,pink,t)}
 function dial(t,x,y,z,r,m){
 let o=mesh(new T.TorusGeometry(r,.96,6,48),m,t);o.position.set(x,y,z)
 }
 function tower(x,z,h,w,style){
 let g=icon(x,z,w+6,h+6)
 box(0,h/2,0,w,h,w*.8,walls[style].material[0],g)
 for(let s of [-1,1])for(let r of [-1,1])box(s*w*.49,h*.5,r*w*.39,1.6,h,1.6,ivory,g)
 for(let y=6;y<h;y+=12)box(0,y,0,w+.6,.63,w*.8+.6,stone,g)
 box(0,h,0,w+1,1,w*.8+1,style%2?warm:cool,g)
 box(0,h+3,0,w*.64,5,w*.56,ink,g)
 return g
 }
 const movers=[]
 function boat(x,z,scale,junk=false){
 const t=joint(group),paint=mat(k===17?0x195940:0x207ca8)
 t.scale.setScalar(scale)
 box(0,1.1,0,21,2.6,6,paint,t)
 for(let s of [-1,1])box(10*s,1.55,0,4,2,4,paint,t).rotation.y=.78
 box(0,2.6,0,21,.55,6.7,ivory,t)
 if(junk){
 for(let i of [-1,1]){
 let h=i<0?18:25
 cyl(t,ink,i*4,3+h/2,0,.29,.2,h,6)
 for(let j=0;j<7;j++){
 let w=6+2*Math.sin(j*.62)
 box(i*4,4+j*h/8,0,w,h/8,.55,scarlet,t).rotation.z=.14
 box(i*4,4+j*h/8+h/16,0,w,.13,.7,ink,t).rotation.z=.14
 }}
 }else{
 for(let i=0;i<(k===17?2:1);i++){
 box(0,4+i*3,0,17,2.6,5,ivory,t)
 for(let s of [-1,1])for(let j=-3;j<=3;j++)box(j*2.25,4+i*3,s*2.54,1.75,1.5,.14,j%3?ink:warm,t)
 box(0,5.45+i*3,0,19,.46,6.2,paint,t)
 }}
 movers.push({t,x,z})
 }
 group.userData.cruise=time=>{
 movers.forEach(({t,x,z},i)=>{
 let a=time*.071+i*2.3,px=x+Math.sin(a)*(k===15?48:k===16?33:147)
 t.visible=elevation(px,z)>-1
 t.position.set(px,1+.21*Math.sin(time*2+i),k===15?z+26*Math.sin(px*.012):k===16?shoreline(k,px)+z:z)
 t.rotation.set(.036*Math.sin(time*1.6+i),k===15?-.28*Math.cos(px*.012):k===16?-.061*Math.cos(px*.009):0,.025*Math.cos(time*2+i))
 })
 }
 if(k===15){
 for(let side of [-1,1]){
 let x=side*177,z=67+26*Math.sin(x*.012),bridge=icon(x,z,103,27)
 for(let j=-8;j<8;j++){
 let top=t=>[0,3+11*(1-(t/8)**2),t*6.25]
 let a=top(j),b=top(j+1)
 rod(bridge,stone,a,b,2.3).scale.x=8
 for(let s of [-1,1]){
 rod(bridge,warm,[s*3.8,a[1]+1.3,a[2]],[s*3.8,b[1]+1.3,b[2]],.37)
 if(j%4===0)cyl(bridge,ivory,s*3,a[1]/2,a[2],.8,.8,a[1])
 }
 }
 }
 const t=icon(87,-84,69,252)
 for(let j=0;j<38;j++){
 let y=j*6+4,r=32-j*.49
 let slice=cyl(t,walls[3].material[0],0,y,0,r,r-.49,6,3);slice.rotation.y=.24+j*.024
 cyl(t,j%8===7?cool:stone,0,y+3,0,r+.3,r-.1,.63,3).rotation.y=slice.rotation.y
 }
 for(let i=0;i<3;i++)for(let j=0;j<19;j++){
 let edge=u=>{let a=i*2.094+.24+u*.024;return [Math.sin(a)*(32-u*.49),1+6*u,Math.cos(a)*(32-u*.49)]}
 rod(t,j%4===3?cool:ivory,edge(j*2),edge(j*2+2),1.62)
 }
 cyl(t,glass,0,232,0,14,7,9,3);mast(t,235,16)
 let bowl=icon(-204,12,82,28)
 for(let [x,z,r] of [[-17,-6,21],[16,-8,19],[2,14,14]]){
 for(let j=0;j<6;j++){
 let rad=n=>r*Math.sqrt(.06+.94*n/6)
 cyl(bowl,stone,x,4+j*3,z,rad(j),rad(j+1),3.02,24)
 }
 cyl(bowl,cool,x,21,z,r,r,.74,24);cyl(bowl,ink,x,21.6,z,r*.9,r*.87,.7,24)
 }
 box(0,2,0,76,2,12,glass,bowl)
 for(let i=-5;i<=5;i++)box(i*6,2.6,0,.4,1,12,cool,bowl)
 let hall=icon(241,-58,146,51)
 box(0,10,0,140,20,66,glass,hall)
 for(let i=-1;i<=1;i++)for(let j=0;j<12;j++){
 let a=j/11
 box(i*44+(a-.5)*43,19+Math.sin(a*2.7)*17+a*6,0,5,2,71,ivory,hall).rotation.z=Math.cos(a*2.7)*.78
 }
 box(0,15,33.5,57,7,.8,label('CONVENSIA','#184967'),hall)
 for(let i=0;i<4;i++){
 const h=[137,166,154,122][i],u=icon(i*46-168,-133-i%2*32,43,h+4)
 for(let j=0;j<22;j++){
 let a=j/22
 let o=box(0,(j+.5)*h/22,0,30,h/22,24,walls[i].material[0],u);o.rotation.y=a*1.08
 box(0,(j+1)*h/22,0,31,.66,25,j===21?lit:ivory,u).rotation.y=o.rotation.y
 }}
 for(let i=-6;i<=6;i++){
 let x=i*72,g=icon(x,397,72,Math.abs(i)===3?136:31)
 box(0,23,0,72,4,18,stone,g);box(0,25,0,72,1,16,ink,g)
 for(let s of [-1,1])box(0,26,8*s,72,.6,.62,cool,g)
 if(Math.abs(i)===3){
 for(let s of [-1,1]){
 rod(g,ivory,[0,0,14*s],[0,85,0],5)
 rod(g,ivory,[0,85,0],[0,133,9*s],4)
 }
 for(let r of [-1,1])for(let j=1;j<11;j++)rod(g,lit,[0,88+j*4,0],[r*17*j,25,0],.67)
 }else box(0,11,0,5,22,12,stone,g)
 }
 boat(-85,66,.62);boat(128,69,.71)
 }
 if(k===16){
 let castle=icon(155,-173,145,129)
 for(let i=0;i<9;i++)box(0,2+i*3,0,121-i*4,3.1,114-i*4,i%2?stone:mat(0x86857b),castle)
 for(let i=0;i<5;i++){
 let w=82-10*i,y=27+i*17
 box(0,y+6,0,w,13,w*.83,i===4?ink:ivory,castle)
 for(let j=-3;j<=3;j++)for(let s of [-1,1])box(j*w*.116,y+6,s*(w*.415+.22),w*.061,6,.55,i===4?warm:ink,castle)
 for(let j=0;j<5;j++){
 box(0,y+13+j,0,w+13-4*j,1.2,w*.83+13-4*j,j===0?gold:aqua,castle)
 }
 for(let s of [-1,1]){
 rod(castle,aqua,[0,y+21,s*w*.47],[s*w*.34,y+11,s*w*.47],2.6)
 rod(castle,aqua,[0,y+21,s*w*.47],[-s*w*.34,y+11,s*w*.47],2.6)
 for(let r of [-1,1])rod(castle,gold,[s*w*.45,y+14,r*w*.44],[s*(w*.5+6),y+17,r*(w*.41+6)],1.6)
 }}
 for(let s of [-1,1])rod(castle,gold,[s*12,112,0],[s*19,125,0],3)
 for(let x of [85,225])for(let z of [-243,-103]){
 let watch=icon(x,z,24,32)
 box(0,11,0,19,22,18,ivory,watch)
 for(let y of [11,22])cyl(watch,aqua,0,y,0,16,7,6,4).rotation.y=.785
 }
 const neon=['たこ焼き','道頓堀','大阪','らーめん','劇場','鮨','うどん','居酒屋','お好み焼き','珈琲店','カラオケ','串かつ'].map((s,i)=>label(s,['#cc2823','#2554ae','#f8bd34','#187064','#9d2466','#15304c'][i%6],i%6===2?'#312023':'#fff'))
 for(let s of [-1,1])for(let i=0;i<12;i++){
 let x=-169+i*27,z=shoreline(k,x)+s*54,h=24+(i*11+(s+1)*9)%31
 let shop=icon(x,z,26,h+14),sign=neon[(i+(s+1)*2)%12]
 box(0,h*.5,0,25,h,25,i%2?stone:ink,shop)
 for(let y=4;y<h-3;y+=6){
 box(0,y,-s*12.65,23,4,.4,glass,shop)
 for(let j=-2;j<=2;j++)box(j*4.4,y,-s*13,2.4,2,.3,j%2?warm:lit,shop)
 }
 box(0,h+3,-s*11,24,7,1,sign,shop)
 box(0,h+3,-s*10.42,24,7,.24,ink,shop)
 box(3,h+1.5,3,11,3,7,stone,shop)
 for(let y=4;y<h-2;y+=6){
 box(0,y,s*12.7,22,3.6,.4,walls[i%7].material[0],shop)
 box(0,y-2,s*13,24,.6,1.1,stone,shop)
 }
 box(0,h-5,s*13.3,21,5,.52,neon[(i+4)%12],shop)
 for(let r of [-1,1])box(r*11.7,h/2,-s*13,.56,h,.7,i%2?pink:cool,shop)
 box(0,7,-s*13.5,25,6,.76,neon[(i+5)%12],shop)
 box(-9,17,-s*14,17,5,1,sign,shop).rotation.z=1.57
 box(0,4,-s*14,24,1.2,5,scarlet,shop)
 for(let j=-2;j<=2;j++)cyl(shop,j%2?pink:warm,j*4.4,3,-s*16,1,1,2.5,8)
 if(i===6&&s===-1){
 box(0,h*.5+5,14,23,h-6,1,label('OSAKA','#184aae'),shop)
 dial(shop,0,h*.63,15,8,pink)
 }
 }
 const drum=icon(-223,68,53,72)
 box(0,25,0,49,50,39,ink,drum)
 dial(drum,0,41,20,20,warm);dial(drum,0,41,20,16,pink)
 for(let j=0;j<16;j++)box(19*Math.sin(j*.393),41+19*Math.cos(j*.393),21,3,3,3,cool,drum)
 box(0,12,20,46,9,1,label('なにわ横丁','#e93e19'),drum)
 let sky=icon(-210,-206,114,184)
 for(let s of [-1,1]){
 box(s*37,82,0,36,164,46,walls[2].material[0],sky)
 for(let r of [-1,1])box(s*37+r*16,82,24,3,164,3,stone,sky)
 rod(sky,ivory,[s*26,117,6],[-s*26,158,6],4)
 }
 for(let s of [-1,1])box(0,166,s*21,112,12,9,stone,sky)
 cyl(sky,ink,0,169,0,27,27,10,36)
 let edge=mesh(new T.TorusGeometry(24,1.2,6,48),cool,sky);edge.rotation.x=1.57;edge.position.y=175
 let tower=icon(301,16,54,126)
 for(let s of [-1,1])for(let r of [-1,1]){
 rod(tower,stone,[s*23,0,r*21],[s*8,41,r*8],3)
 rod(tower,ink,[s*8,41,r*8],[s*8,88,r*8],2)
 for(let j=0;j<4;j++)rod(tower,stone,[s*8,41+j*11,r*8],[-s*8,52+j*11,r*8],1)
 }
 for(let y of [30,85,93,101])box(0,y,0,33,5,33,y===93?warm:stone,tower)
 box(0,65,9,36,8,1,label('通天閣','#25324a'),tower).rotation.z=1.57
 mast(tower,102,22)
 boat(-116,-4,.59);boat(63,5,.61)
 }
 if(k===17){
 let fin=icon(-125,-74,74,286)
 for(let i=0;i<19;i++){
 let y=7+i*14,r=31-9*(i/18)**4
 let floor=cyl(fin,walls[4].material[0],0,y,0,r,r-.3,14,16)
 floor.scale.z=.74
 cyl(fin,i%4?stone:cool,0,y+6.85,0,r+.16,r+.16,.64,16).scale.z=.74
 }
 for(let i=0;i<16;i++){
 let a=i*Math.PI/8
 rod(fin,ivory,[Math.cos(a)*31,0,Math.sin(a)*23],[Math.cos(a)*30,204,Math.sin(a)*22],1.1)
 rod(fin,ivory,[Math.cos(a)*30,204,Math.sin(a)*22],[Math.cos(a)*18,270,Math.sin(a)*13],1.2)
 }
 for(let s of [-1,1])box(s*15,272,0,5,20,15,lit,fin)
 let bank=icon(92,-98,62,252)
 for(let i=0;i<4;i++){
 let x=(i%2-.5)*26,z=(Math.floor(i/2)-.5)*26,h=214-i*34
 box(x,h/2,z,26,h,26,walls[5].material[0],bank)
 for(let j=0;j<4;j++){
 let y=j*h/4
 for(let s of [-1,1]){
 rod(bank,lit,[x-13*s,y,z+13.3],[x+13*s,y+h/4,z+13.3],1.17)
 rod(bank,ivory,[x+13.3,y,z-13*s],[x+13.3,y+h/4,z+13*s],.86)
 rod(bank,cool,[x-13*s,y,z-13.3],[x+13*s,y+h/4,z-13.3],.82)
 }
 }
 }
 for(let s of [-1,1])cyl(bank,ivory,-13+s*7,230,-13,.86,.49,40)
 for(let [x,z,h,w] of [[-245,-135,175,51],[-189,-92,142,43],[24,-142,181,51],[177,-136,167,43],[235,-166,118,47],[356,-160,180,48]])tower(x,z,h,w,Math.abs(x)%6)
 const wheel=icon(-17,-21,78,81)
 for(let s of [-1,1]){
 let rim=mesh(new T.TorusGeometry(33,1,6,48),pink,wheel);rim.position.set(0,41,s*2.5)
 rod(wheel,ivory,[s*17,0,0],[0,41,0],2)
 }
 for(let i=0;i<24;i++){let a=i*Math.PI/12,p=[33*Math.cos(a),41+33*Math.sin(a),0];rod(wheel,ivory,[0,41,0],p,.48);box(...p,4,3,6,scarlet,wheel)}
 let clock=icon(135,402,30,72)
 box(0,27,0,20,54,20,mat(0xa8573f),clock)
 for(let y of [5,36,52])box(0,y,0,23,2,23,ivory,clock)
 for(let s of [-1,1]){
 cyl(clock,warm,0,44,s*10.5,6,6,1,24).rotation.x=1.57
 rod(clock,ink,[0,44,s*11.2],[0,49,s*11.2],.75)
 rod(clock,ink,[0,44,s*11.2],[3,42,s*11.2],.82)
 }
 cyl(clock,aqua,0,60,0,13,1,14,4).rotation.y=.785
 mast(clock,65,6)
 for(let s of [-1,1]){
 box(10*s,28,0,1.5,54,21,stone,clock)
 cyl(clock,warm,0,44,s*10.5,6,6,1,24).rotation.x=1.57
 }
 const pier=icon(33,375,99,29)
 box(0,3,0,96,6,66,stone,pier)
 for(let j=-5;j<=5;j++){
 box(j*8,11,0,1.3,16,52,ivory,pier)
 box(j*8,19,0,8,2,61,aqua,pier).rotation.z=j%2?.23:-.23
 box(j*8,14,-26,1,1,1,warm,pier)
 }
 box(0,16,-29,60,6,.5,label('STAR FERRY','#135442'),pier)
 let roof=icon(225,406,100,47)
 box(0,10,0,98,20,67,stone,roof)
 for(let i=0;i<6;i++)box(0,22+i*4,0,98-8*i,4,69-7*i,i%2?ivory:stone,roof)
 boat(-295,115,1.7);boat(130,168,1.46,true);boat(394,206,1.45);boat(-87,257,1.32)
 }
 group.userData.cruise(0)
}

function daeguBank(a,r=1){
 const bulge=r*(1+.073*Math.cos(3*a)-.054*Math.sin(2*a)+.036*Math.cos(5*a))
 return [194+162*Math.cos(a)*bulge,247+81*Math.sin(a)*bulge]
}
function susLake(x,z){
 const dx=(x-194)/162,dz=(z-247)/81,a=Math.atan2(dz,dx)
 return Math.min(95*(1+.073*Math.cos(3*a)-.054*Math.sin(2*a)+.036*Math.cos(5*a)-Math.hypot(dx,dz)),Math.hypot(x-88,(z-243)*1.35)-17)
}
function daeguWaterfront(group,ivy,glints,deck,beam){
 for(let j=0;j<140;j++){
 const [x,z]=daeguBank(j*Math.PI/70,1.06)
 beam(glints,x,1.7,z,.83,2.85,.83)
 }
 for(let j=0;j<550;j++){
 let a=j*2.4,[x,z]=daeguBank(a,1.12+rnd()*.095)
 if(z>295&&x>100&&x<245)continue
 beam(ivy,x,2.6,z,2.2,3+rnd()*4,2.6)
 }
 for(let i=0;i<46;i++){
 let a=i*2.4,r=13*rnd()
 beam(ivy,88+Math.cos(a)*r,4,243+Math.sin(a)*r*.6,3,4+rnd()*7,3)
 }
 for(let j=0;j<820;j++){
 let x=-180+rnd()*330-165,z=30+rnd()*290-145
 let h=elevation(x,z)
 if(h>1||Math.hypot(x+180,z-30)<154&&rnd()<.42)beam(ivy,x,h+2,z,4,3+4*rnd(),4)
 }
 for(let j=0;j<16;j++)for(let s of [-1,1]){
 const x=43+s*10,z=-181+12*j
 beam(deck,x,2.3,z,.52,4.6,.52)
 beam(ivy,x,4.9,z,1.92,2.4,2.16)
 beam(glints,x-s*1.8,3.6,z,.46,1.6,.46)
 }
 beam(deck,305,1.3,210,54,1.6,5)
 for(let i=0;i<5;i++){
 let x=281+i*11
 beam(deck,x,1.3,216,2,1.6,16)
 for(let j=0;j<2;j++){
 beam(glints,x+3+j*4,1.6,218,3,1.25,6)
 beam(deck,x+3+j*4,2.41,218,2,.54,4)
 }}
 let jets=new T.InstancedMesh(new T.CylinderGeometry(.12,.42,1,6),basic(0xffffff),400)
 jets.frustumCulled=false;group.add(jets)
 for(let i=0;i<400;i++)jets.setColorAt(i,new T.Color([0x86deff,0xa4ffdf,0xffabce,0xece3ff][Math.floor(i/40)%4]))
 const tip=new T.Object3D(),vertical=V(0,1,0)
 group.userData.fountain=time=>{
 let count=0
 for(let i=0;i<49;i++){
 let x=112+i*3.25,z=251+Math.cos(i*.16)*6
 if(elevation(x,z)<-1)continue
 let h=4+14*(.5+.5*Math.sin(time*2.1-i*.25))+(i%12===0?13:0)
 function point(t){return V(x+Math.sin(i*.38)*6*t,1+4*h*t*(1-t),z+14*t)}
 for(let j=0;j<8;j++){
 let a=point(j/8),b=point((j+1)/8),v=b.clone().sub(a)
 tip.position.lerpVectors(a,b,.5);tip.scale.set(.86,v.length()+.19,.86)
 tip.quaternion.setFromUnitVectors(vertical,v.normalize());tip.updateMatrix()
 jets.setMatrixAt(count++,tip.matrix)
 }}
 jets.count=count;jets.instanceMatrix.needsUpdate=true
 }
}
function daeguStreets(c,path,roadLine){
 const loop=scale=>Array.from({length:161},(_,i)=>daeguBank(i*Math.PI/80,scale))
 path(loop(1.18),'#59755a',30);path(loop(1.09),'#f1d39b',6);path(loop(1.05),'#755846',2)
 c.fillStyle='#547048';c.beginPath();c.ellipse(88,243,18,14,0,0,7);c.fill()
 c.fillStyle='#4c744b';c.beginPath();c.ellipse(-180,34,168,159,0,0,7);c.fill()
 for(let i=0;i<3;i++){
 let pts=Array.from({length:97},(_,j)=>[-180+(75+i*31)*Math.cos(j*Math.PI/48),35+(67+i*34)*Math.sin(j*Math.PI/48)])
 path(pts,'#c6b18e',5)
 }
 path([[-258,180],[-149,114],[-79,72],[-30,-5]],'#ffe1ae',9)
 roadLine([[-640,-85],[-43,-84],[148,-140],[664,-112]],11)
 roadLine([[-30,-303],[-30,126],[19,256]],10)
 path([[43,-194],[43,42]],'#dfbf9a',28)
 for(let j=-188;j<33;j+=7)path([[30,j],[56,j]],'#a28773',1)
 for(let s of [-1,1])path([[43+s*11,-194],[43+s*11,42]],'#ffedca',2)
}
let daeguLift=0
const daeguViews=document.createElement('select')
daeguViews.id='daeguViews'
daeguViews.setAttribute('aria-label','Daegu landmarks')
;['Daegu skyline','83 Tower','E-World','Suseong Lake','Dongseong-ro','Shopping street','Suseong towers'].forEach((s,i)=>daeguViews.add(new Option(s,i)))
daeguViews.onchange=()=>{
 daeguViews.blur()
 if(drive||vehicle||nova)return
 const [x,z,dist,tilt,angle,lift]=[[0,0,415,.213,0,0],[-179,21,239,.174,-.41,89],[-187,100,159,.46,.32,0],[195,257,202,.37,.07,0],[43,-89,142,.302,.005,53],[44,-57,83,.24,.004,2],[273,-62,225,.29,.42,66]][+daeguViews.value]
 daeguLift=lift;pos.set(x,0,z);alt=dist;pitch=tilt;yaw=angle;clearInput()
}

function harborDistricts(k,root,icon,bar,cyl,trees,beam){
 const cream=mat(0xf2e1ba),stone=mat(0xc5865c),white=mat(0xf3f6f2),iron=mat(0x304554),glass=mat(0x286683),gold=mat(0xd5a03d),green=mat(0x38776a),light=basic(0xffe599)
 const b=(g,m,x,y,z,w,h,d)=>box(x,y,z,w,h,d,m,g)
 function ball(g,m,x,y,z,w,h,d){
 let o=mesh(new T.SphereGeometry(1,24,14),m,g);o.position.set(x,y,z);o.scale.set(w,h,d)}
 function palms(x,z){
 cyl(root,stone,x,5,z,.53,.34,10,7)
 for(let j=0;j<6;j++)bar(root,green,[x,10,z],[x+4*Math.cos(j*1.047),8.7+(j%2)*2,z+4*Math.sin(j*1.047)],1.3)}
 function facade(g,m,x,z,w,h,d,rows){
 b(g,m,x,h/2,z,w,h,d)
 for(let j=0;j<rows;j++){
 b(g,cream,x,(j+1)*h/rows,z,w+1,1,d+1)
 for(let i=4;i<w;i+=7)b(g,(i+j)%7===1?light:iron,x+i-w/2,(j+.49)*h/rows,z+d/2,3,h*.61/rows,.55)}
 }
 if(k===9){
 const cyan=basic(0x78eaff),red=mat(0xab3427)
 let g=icon(367,76,156,150)
 for(let s of [-1,1]){
 mesh(new T.TorusGeometry(66,1.2,6,84),s>0?cyan:white,g).position.set(0,78,s*3)
 for(let t of [-1,1])bar(g,white,[s*20,0,t*15],[0,78,t*5],3)}
 for(let j=0;j<28;j++){
 let a=j*Math.PI/14,x=66*Math.cos(a),y=78+66*Math.sin(a)
 bar(g,white,[0,78,0],[x,y,3],.56)
 ball(g,glass,x,y,0,4,3,6);b(g,light,x,y-2,0,6,.65,9)}
 g=icon(182,48,117,68)
 cyl(g,glass,0,12,0,19,35,23,32)
 for(let j=0;j<10;j++){
 let a=j*Math.PI/5,h=29+11*Math.sin(a)
 let geo=new T.BoxGeometry(1,1,1,1,12,1),p=geo.attributes.position
 for(let i=0;i<p.count;i++){
 let t=p.getY(i)+.5,r=11+43*t,u=p.getX(i)*(6+19*t)
 p.setXYZ(i,r*Math.cos(a)-u*Math.sin(a),21+h*t*t+p.getZ(i)*11,r*Math.sin(a)+u*Math.cos(a))}
 geo.computeVertexNormals();mesh(geo,white,g)
 bar(g,glass,[49*Math.cos(a),18+h,49*Math.sin(a)],[53*Math.cos(a),23+h,53*Math.sin(a)],4)}
 g=icon(-351,128,60,52)
 cyl(g,cream,0,3,0,29,26,6,24)
 for(let j=0;j<8;j++)cyl(g,white,0,7+j*3,-5+j*.8,13-j*.7,10-j*.65,4,20)
 ball(g,white,0,35,1,10,11,10)
 for(let s of [-1,1]){
 ball(g,white,s*7,43,0,4,4,3);ball(g,iron,s*4,37,10,1,1,1)
 for(let i=0;i<5;i++)bar(g,cream,[s*8,41-i*3,5],[s*12,33-i*3,-6],3)}
 ball(g,white,0,33,11,6,4,5);ball(g,iron,0,35,15,3,1.4,1)
 for(let i=0;i<21;i++){
 let at=j=>[0,30+.76*j-.11*j*j,14+2.85*j]
 bar(g,cyan,at(i),at(i+1),1.1)}
 for(let s of [-1,1]){
 g=icon(214+s*54,-132,99,52)
 cyl(g,iron,0,7,0,47,47,14,32)
 ball(g,glass,0,13,0,47,35,43)
 for(let j=0;j<5;j++)for(let i=0;i<18;i++){
 let a=(i+j*.5)*Math.PI/9,t=.13+j*.29
 let o=cyl(g,cream,46*Math.cos(a)*Math.cos(t),14+35*Math.sin(t),43*Math.sin(a)*Math.cos(t),8*Math.cos(t)+1,.5,8,4)
 o.quaternion.setFromUnitVectors(V(0,1,0),V(Math.cos(a)*Math.cos(t),Math.sin(t),Math.sin(a)*Math.cos(t)))}}
 g=icon(-206,-163,125,72)
 for(let j=0;j<4;j++){
 let r=54-j*8,y=j*15
 b(g,red,0,y+6,0,r*1.66,12,r*1.52)
 for(let i=-4;i<=4;i++)b(g,cream,i*r*.17,y+6,r*.77,r*.105,8,1)
 cyl(g,iron,0,y+14,0,r*1.39,r*.68,7,4).rotation.y=.785
 for(let s of [-1,1])for(let t of [-1,1])bar(g,gold,[r*s*.67,y+12,r*t*.67],[s*r,y+16,t*r],1.5)}
 for(let i=0;i<160;i++){
 let a=i*2.4,r=Math.sqrt(i/160)
 beam(trees,-181+97*Math.cos(a)*r,4,19+45*Math.sin(a)*r,4,4+i%4,4)}
 for(let j=0;j<36;j++){
 let pt=(i,s)=>[218+i*3.7,12+6*Math.sin(i*.78+s),113+6*Math.cos(i*.78+s)]
 for(let s of [0,Math.PI])bar(root,s?light:cyan,pt(j,s),pt(j+1,s),.77)}
 b(root,iron,285,10,113,136,2,10)
 return
 }
 if(k===10){
 let g=icon(-524,-97,190,52)
 cyl(g,cream,0,6,0,83,90,12,52).scale.z=.79
 b(g,mat(0x439352),0,13,0,100,1,62)
 for(let s of [-1,1]){
 b(g,white,0,13.6,s*29,96,.3,.7)
 b(g,white,48*s,13.6,0,.7,.3,58)}
 b(g,white,0,13.6,0,.7,.3,58)
 for(let j=0;j<48;j++){
 let a=j*Math.PI/24,x=Math.cos(a),z=Math.sin(a)
 for(let i=0;i<4;i++)b(g,i%2?glass:gold,x*(64+6*i),14+i*4,z*(49+5*i),9,5,12).rotation.y=-a
 bar(g,cream,[80*x,0,63*z],[92*x,35,73*z],2)
 b(g,white,78*x,36,60*z,33,3,13).rotation.y=-a}
 g=icon(437,129,154,196)
 const granite=mat(0x746e62)
 for(let i=0;i<20;i++){
 let r=72*Math.sqrt(1-(i/20)**2),t=72*Math.sqrt(1-((i+1)/20)**2)
 cyl(g,i<5?green:granite,0,4.5+i*9,0,r,t,9,32).scale.z=.83}
 const ridge=mat(0x908575)
 for(let j=0;j<33;j++){
 let a=j*2.4
 let pt=i=>{let r=72*Math.sqrt(1-(i/180)**2);return [r*Math.cos(a),i,r*.83*Math.sin(a)]}
 for(let y=41;y<153;y+=28)bar(g,j%3?ridge:iron,pt(y),pt(y+28),1+j%4)
 let p=pt(38+j%19)
 ball(g,green,...p,6,9,6)}
 b(g,cream,0,181,0,30,8,18);b(g,stone,0,186,0,34,2,20)
 for(let s of [-1,1]){
 bar(g,iron,[0,185,s*5],[-158,43,s*5],.72)
 let x=s===1?-55:-106,y=185+x*142/158
 bar(g,iron,[x,y,s*5],[x,y-6,s*5],1)
 b(g,glass,x,y-9,s*5,12,7,9);b(g,gold,x,y-13,s*5,13,2,10)}
 let station=icon(279,129,47,46)
 facade(station,cream,0,0,43,36,25,3)
 b(station,iron,0,40,0,46,6,28)
 for(let n=0;n<2;n++){
 g=icon(28+n*85,-141,85,41)
 for(let i=0;i<2;i++){
 let y=i*19
 b(g,white,0,y+18,0,85,3,8)
 for(let j=-2;j<=2;j++){
 let x=j*17
 b(g,white,x-8,y+6,0,3,13,7)
 for(let m=0;m<6;m++){
 let pt=l=>[x+7*Math.cos(l*Math.PI/6),y+10+7*Math.sin(l*Math.PI/6),0]
 bar(g,white,pt(m),pt(m+1),2.6).scale.z=7}}
 b(g,white,41,y+6,0,3,13,7)}}
 g=icon(118,-310,125,95)
 cyl(g,cream,0,44,0,60,18,88,48)
 for(let j=0;j<16;j++)cyl(g,iron,0,j*5+3,0,60-j*2.39,59-j*2.39,2,48)
 for(let i=0;i<4;i++){
 let a=i*Math.PI/2
 bar(g,glass,[61*Math.cos(a),0,61*Math.sin(a)],[18*Math.cos(a),88,18*Math.sin(a)],8)}
 for(let i=-22;i<=23;i++){
 let x=i*20,z=shoreline(10,x)
 if(i%2===0)palms(x,z-43)
 for(let j=0;j<2;j++){
 let u=x+j*9,v=shoreline(10,u)-12-14*((i+j+24)%3)/2
 cyl(root,cream,u,2,v,.24,.24,4,6)
 cyl(root,[gold,white,green][(i+j+24)%3],u,4,v,3.8,.3,2,8)}}
 g=icon(-271,-92,148,49)
 facade(g,white,0,0,140,33,38,5)
 for(let s of [-1,1])facade(g,cream,s*55,15,29,39,36,5)
 for(let j=-4;j<=4;j++)cyl(g,cream,j*9,7,23,1.6,1.6,14)
 b(g,white,0,15,22,91,2,9)
 return
 }
 if(k===7){
 // Nathan Phillips Square and the two curved towers of City Hall
 let g=icon(151,-235,148,102)
 b(g,cream,0,.6,0,145,1,144)
 b(g,glass,0,1.3,40,78,.5,32)
 for(let s of [-1,1]){
 let h=s>0?100:76
 for(let j=-6;j<=6;j++){
 let a=j*.14,x=s*49*Math.cos(a),z=-18+46*Math.sin(a)
 b(g,glass,x,h/2,z,12,h,7.5).rotation.y=-s*a
 b(g,white,x+s*6*Math.cos(a),h/2,z+6*Math.sin(a),2,h,6).rotation.y=-s*a
 for(let i=1;i<9;i++)b(g,iron,x-s*6*Math.cos(a),h*i/9,z-6*Math.sin(a),.6,.7,7).rotation.y=-s*a
 b(g,cream,x,h,z,14,2,8).rotation.y=-s*a}}
 cyl(g,iron,0,9,-11,17,19,17)
 ball(g,white,0,17,-11,32,10,30)
 for(let z of [29,40,51])for(let i=-5;i<5;i++){
 let pt=j=>[j*8,2+10*(1-j*j/25),z]
 bar(g,white,pt(i),pt(i+1),1.35)}
 const map=texture(768,128,c=>{
 c.font='bold 128px Arial';c.textAlign='center'
 for(let [i,a] of [...'TORONTO'].entries()){
 c.fillStyle=['#ee3649','#ff9330','#20ada7','#3b7ef6','#cb428b','#ee6158','#038baf'][i];c.fillText(a,55+i*109,112)}})
 let letters=mesh(new T.PlaneGeometry(70,12),new T.MeshBasicMaterial({map,transparent:true,side:T.DoubleSide}),g)
 letters.position.set(0,7,59)
 // Union Station
 g=icon(33,-68,146,37)
 facade(g,cream,0,0,142,24,46,3)
 b(g,iron,0,13,24,78,22,1)
 for(let j=-7;j<=7;j++)cyl(g,cream,j*5.1,14,28,1.6,1.6,25)
 for(let j=0;j<5;j++)b(g,cream,0,j,30,86,1.1,21-j*3)
 b(g,cream,0,27,27,84,4,12)
 b(g,stone,0,30,27,80,2,11)
 // Gooderham Building
 g=icon(269,28,88,48)
 for(let i=0;i<14;i++){
 let d=11+2.6*i
 b(g,stone,i*5-33,16,0,5.2,32,d)
 for(let j=0;j<4;j++){
 b(g,iron,i*5-33,5+j*7,1+d/2,2.6,4,.6)
 b(g,cream,i*5-33,8+j*7,0,5.2,.72,d+2)}
 b(g,iron,i*5-33,33,0,5.2,3,d+3)}
 cyl(g,stone,-34,17,0,8,8,34)
 cyl(g,green,-34,40,0,10,.2,14)
 for(let i=0;i<4;i++)cyl(g,cream,-34,9+i*7,0,8.4,8.4,.8)
 // Casa Loma
 g=icon(-355,-365,149,83)
 facade(g,cream,0,0,121,32,44,4)
 for(let [x,h,r] of [[-52,51,13],[-17,64,15],[26,42,9],[54,47,12]]){
 cyl(g,cream,x,h/2,13,r,r,h,12)
 for(let i=0;i<5;i++)b(g,iron,x,6+i*h*.19,13+r,3,5,1)
 if(x!==-17)cyl(g,green,x,h+11,13,r+1,.2,24,12)
 else for(let j=0;j<12;j++)b(g,cream,x+r*Math.cos(j*.524),h,13+r*Math.sin(j*.524),4,6,4)}
 // Harbourfront
 for(let i=0;i<3;i++){
 let x=-302+i*57,z=shoreline(7,x)
 g=icon(x,z-33,55,28)
 facade(g,i===1?stone:cream,0,0,51,20,46,2)
 b(g,iron,0,21,0,54,3,48)
 b(root,cream,x,1,z+23,11,3,75)
 for(let s of [-1,1]){
 let boat=icon(x+s*14,z+31,21,26)
 ball(boat,white,0,1,0,5,2,12)
 cyl(boat,iron,0,13,0,.32,.32,26)
 let sail=cyl(boat,white,s*3,14,0,6,.1,20,3)
 sail.scale.z=.15;sail.rotation.z=s*.28}}
 return
 }
 if(k===8){
 const cyan=basic(0x82eaff),pink=basic(0xff649b)
 // Shanghai World Financial Center
 let g=icon(170,-131,72,251)
 for(let j=0;j<23;j++){
 let w=65-j*1.05
 b(g,glass,0,4.5+j*9,0,w,9,36)
 b(g,iron,0,9+j*9,0,w,.7,37)}
 for(let s of [-1,1]){
 bar(g,glass,[s*15,205,0],[s*20,244,0],9).scale.z=36
 bar(g,cyan,[s*32,0,19],[s*20,207,19],1.25)
 bar(g,cyan,[s*20,207,19],[s*24,248,19],1.25)}
 b(g,glass,0,245,0,48,10,36);b(g,cyan,0,250,0,49,1,37)
 // Jin Mao
 g=icon(-26,-182,65,218)
 for(let j=0;j<14;j++){
 let w=53-j*2.85,y=7+j*13
 b(g,iron,0,y,0,w,14,w)
 for(let s of [-1,1]){
 b(g,white,s*w*.5,y,0,1,14,w*.4)
 b(g,glass,0,y,s*w*.5,w*.63,13,1)}
 b(g,gold,0,y+6,0,w+2,1,w+2)}
 cyl(g,white,0,194,0,10,2,25,8);cyl(g,light,0,211,0,.7,.2,14)
 // Bund facades face the river
 for(let i=0;i<5;i++){
 let x=-151+i*73,z=shoreline(8,x)+151
 g=icon(x,z,68,i===2?93:71)
 let h=[30,37,41,36,31][i]
 facade(g,cream,0,0,67,h,45,4)
 b(g,iron,0,h*.48,-23,60,h*.78,1)
 for(let j=-5;j<=5;j++)cyl(g,cream,j*5.6,h/2,-25,1.45,1.45,h)
 b(g,gold,0,h,-24,66,2,8)
 if(i===1){
 cyl(g,cream,0,44,0,15,15,14)
 ball(g,green,0,51,0,16,15,16)}
 if(i===2){
 b(g,cream,0,60,0,23,42,23)
 for(let s of [-1,1]){
 cyl(g,light,0,69,s*12,9,9,1,24).rotation.x=Math.PI/2
 bar(g,iron,[0,69,s*13],[5,72,s*13],1.2)
 bar(g,iron,[0,69,s*13],[-2,75,s*13],1.2)}
 cyl(g,green,0,86,0,16,.3,12,4).rotation.y=.785}
 if(i===3)cyl(g,green,0,51,0,25,2,32,4).rotation.y=.785
 for(let j=-4;j<=4;j++){
 let u=x+j*8,v=shoreline(8,u)+107
 beam(trees,u,5,v,3,5,3)
 cyl(root,light,u,5,v-4,.38,.38,10,6)}}
 // Yu Garden
 g=icon(-342,258,161,55)
 b(g,green,0,.4,0,155,.8,149)
 b(g,glass,0,1,26,137,.6,79)
 for(let j=0;j<9;j++)bar(g,cream,[-63+14*j,2,30+j%2*14],[-49+14*j,2,44-j%2*14],4)
 for(let j=0;j<44;j++){
 let a=j*Math.PI/22
 beam(trees,-342+73*Math.cos(a),4+j%3,258+70*Math.sin(a),3+j%3,5+j%4,4)}
 for(let j=0;j<9;j++){
 let x=-63+14*j,z=30+j%2*14
 cyl(g,stone,x,4,z-2,1,1,5)
 ball(g,light,x,7,z-2,1.3,1.5,1.3)}
 const red=mat(0xb43b28)
 for(let x of [-49,0,49])for(let j=0;j<(x?1:3);j++){
 let r=21-j*3,y=1+j*15
 for(let s of [-1,1])for(let t of [-1,1]){
 cyl(g,red,x+s*r*.63,y+6,-25+t*r*.63,1.3,1.3,13)
 bar(g,iron,[x+s*r*.7,y+13,-25+t*r*.7],[x+s*r,y+16,-25+t*r],2)}
 b(g,cream,x,y+6,-25,r,11,r)
 b(g,red,x,y+11,-25,r*1.65,2,r*1.65)
 cyl(g,iron,x,y+14,-25,r*1.39,r*.42,6,4).rotation.y=.785}
 // illuminated twin pylons along the existing crossing
 for(let s of [-1,1]){
 g=icon(220,shoreline(8,220)+s*81,35,81)
 for(let t of [-1,1]){
 bar(g,white,[t*17,0,0],[t*4,80,0],4)
 for(let j=1;j<=8;j++)bar(g,j%2?cyan:pink,[t*5,80-j*3,0],[t*9,9,-s*j*10],.62)}
 b(g,white,0,75,0,14,4,5)}
 return
 }
 if(k===4){
 // Palm Jumeirah, with open channels between the fronds
 function spit(x,z,u,v,w){
 const o=b(root,cream,(x+u)/2,.25,(z+v)/2,Math.hypot(u-x,v-z)+2,3,w)
 o.rotation.y=-Math.atan2(v-z,u-x)}
 spit(-405,430,-852,430,34)
 for(let i=0;i<8;i++)for(let s of [-1,1]){
 let x=-540-39*i,l=91+87*Math.sin(i*.46)
 spit(x,430,x+45,430+s*l,19)
 for(let j=1;j<=5;j++){
 let a=x+7.5*j,z=430+s*j*l/6
 b(root,j%2?white:stone,a,3.7,z,9,4,8)
 beam(trees,a-6,5,z,2,4,2)}}
 const rim=t=>[-684-230*Math.cos(t),430+230*Math.sin(t)]
 for(let j=-23;j<23;j++)if(![-14,13].includes(j))spit(...rim(j*.1),...rim((j+1)*.1),28)
 let g=icon(-914,430,128,84)
 b(root,cream,-914,.1,430,133,3,53)
 for(let s of [-1,1]){
 facade(g,stone,s*36,0,47,43,26,5)
 for(let x of [19,53]){
 cyl(g,stone,s*x,29,0,9,8,58,8)
 cyl(g,green,s*x,64,0,10,.3,16,8)
 cyl(g,gold,s*x,74,0,.8,.3,7)}
 bar(g,stone,[s*14,39,0],[0,56,0],9).scale.z=22}
 b(g,stone,0,58,0,36,10,21)
 // Gold frame
 g=icon(330,-146,96,137)
 for(let s of [-1,1]){
 b(g,gold,40*s,67,0,13,134,18)
 b(g,glass,40*s,65,9,8,118,.5)
 for(let j=0;j<14;j++)for(let t of [-1,1])bar(g,gold,[40*s+t*5,6+j*8,10],[40*s-t*5,14+j*8,10],1.2)}
 for(let y of [5,129]){
 b(g,gold,0,y,0,94,12,19)
 b(g,iron,0,y,10,79,4,.6)}
 // Museum shell with an asymmetric aperture and inlaid bands
 g=icon(-251,-115,109,85)
 ball(g,green,0,0,0,54,12,44)
 const shell=new T.TorusGeometry(30,13,20,72),p=shell.attributes.position
 for(let i=0;i<p.count;i++){
 let x=p.getX(i),y=p.getY(i)
 p.setXYZ(i,x*1.16+y*.18,y*.84,p.getZ(i)*1.46)}
 shell.computeVertexNormals()
 mesh(shell,white,g).position.y=46
 for(let j=0;j<54;j++){
 let pt=(a,r)=>[r*Math.cos(a)*1.16+r*Math.sin(a)*.18,46+r*Math.sin(a)*.84,18.6]
 let t=j*Math.PI/27
 bar(g,j%4?iron:light,pt(t,27),pt(t+.06,33),1.05)
 bar(g,iron,pt(t+.06,33),pt(t+.1,30),.75)}
 // Dubai Mall and the fountain pools
 g=icon(309,151,159,44)
 facade(g,cream,0,0,153,24,102,2)
 for(let x of [-48,0,48]){
 cyl(g,glass,x,15,47,16,16,30)
 ball(g,gold,x,30,47,16,8,16)}
 for(let i=0;i<58;i++){
 let t=i*Math.PI/29,x=62+84*Math.cos(t),z=175+34*Math.sin(t),h=4+14*Math.cos(3*t)**4
 cyl(root,i%4?white:light,x,h/2,z,1,.15,h,6)}
 g=icon(-376,265,54,164)
 for(let j=0;j<32;j++){
 let a=j*Math.PI/64
 b(g,glass,0,j*5+2.5,0,37,5,33).rotation.y=a
 b(g,white,0,j*5+5,0,38,.72,34).rotation.y=a}
 for(let i=0;i<14;i++)palms(-55+17*i,277)
 return
 }
 // Sydney Tower
 let g=icon(93,-162,57,207)
 cyl(g,iron,0,76,0,6,4,152)
 for(let i=0;i<12;i++){
 let a=i*Math.PI/6
 bar(g,white,[19*Math.cos(a),0,19*Math.sin(a)],[8*Math.cos(a),146,8*Math.sin(a)],.47)}
 for(let [y,r,t,h,m] of [[141,7,19,12,gold],[154,19,19,16,gold],[165,19,9,6,gold],[185,2,.4,39,white]])cyl(g,m,0,y,0,r,t,h,28)
 for(let y of [149,154,159])cyl(g,iron,0,y,0,19.4,19.4,2,28)
 cyl(g,light,0,205,0,1,1,2)
 // Queen Victoria Building
 g=icon(-147,-190,149,61)
 facade(g,stone,0,0,145,29,41,3)
 b(g,green,0,31,0,143,5,38)
 for(let x of [-63,-37,0,37,63]){
 let r=x?7:16
 cyl(g,cream,x,34,0,r,r,10)
 ball(g,green,x,39,0,r,r,r)
 cyl(g,gold,x,40+r,0,1,.2,5)}
 // St Mary's
 g=icon(323,-170,113,91)
 b(g,cream,0,17,0,50,34,104)
 cyl(g,stone,0,34,0,26,26,102,3).rotation.x=Math.PI/2
 for(let s of [-1,1]){
 b(g,stone,s*18,26,44,15,52,21)
 cyl(g,cream,s*18,70,44,11,0,37,8)
 for(let j=-5;j<=4;j++)b(g,stone,26*s,14,j*10,4,28,3)
 for(let i=-1;i<=1;i++)b(g,iron,s*18+i*4,40,55,2,14,1)}
 cyl(g,glass,0,28,55,9,9,2,24).rotation.x=Math.PI/2
 for(let i=0;i<8;i++)b(g,cream,0,28,56.2,.47,17,.5).rotation.z=i*Math.PI/8
 // Circular Quay
 for(let i=0;i<5;i++){
 let x=41+i*22,z=shoreline(6,x)
 let pier=icon(x,z+18,16,12)
 b(pier,stone,0,2,-4,14,4,65)
 b(pier,white,0,6,0,10,5,42)
 b(pier,green,0,9,0,12,1,44)
 if(i%2===0){
 let ferry=icon(x,z+68,30,14)
 for(let [y,w,d,m] of [[2,13,32,green],[5,12,28,gold],[8,11,25,glass],[10,12,26,white],[12,7,11,green]])b(ferry,m,0,y,0,w,3,d)
 for(let s of [-1,1])for(let j=-4;j<=4;j++)b(ferry,white,s*5.5,8,j*2.6,.5,2,.5)}
 }
 for(let i=0;i<255;i++){
 let t=i*2.4+i*.013*Math.sin(i),r=Math.sqrt(i/255),x=252+94*r*Math.cos(t),z=5+76*r*Math.sin(t)
 if(z<shoreline(6,x)-7&&Math.abs(x-252)>9)beam(trees,x,4,z,3+i%3,4+i%5,4)}
 // Barangaroo, curved glass tower
 g=icon(-486,-101,68,153)
 for(let j=0;j<24;j++){
 let a=j*.085,r=24-7*Math.sin(j*.125)
 for(let s of [-1,1]){
 let x=s*9*Math.cos(a),z=s*9*Math.sin(a)
 cyl(g,glass,x,j*6+3,z,r,r,6)
 cyl(g,white,x,j*6+6,z,r+.3,r+.3,.55)}}
}
function riverCapitals(k,icon,bar,cyl){
 const cream=mat(0xefe1c4),sand=mat(0xc3a178),slate=mat(0x434859),white=mat(0xf6f1df),gold=mat(0xce9636),blue=mat(0x317ba2),glass=mat(0x447696),light=basic(0xffdb91)
 const b=(g,m,x,y,z,w,h,d)=>box(x,y,z,w,h,d,m,g)
 function dome(g,m,x,y,z,r,h){
 let o=mesh(new T.SphereGeometry(1,24,12,0,Math.PI*2,0,Math.PI/2),m,g)
 o.position.set(x,y,z);o.scale.set(r,h,r)}
 function roof(g,x,y,z,w,h,m=slate){
 let o=cyl(g,m,x,y+h/2,z,w*.707,.18,h,4)
 o.geometry.rotateY(Math.PI/4);return o}
 function wing(g,x,z,w,h,d,m,side=false){
 const part=(c,a,y,f,u,v,l)=>side?b(g,c,x+f,y,z+a,l,v,u):b(g,c,x+a,y,z+f,u,v,l)
 part(m,0,h/2,0,w,h,d)
 for(let j=0;j<=3;j++)part(cream,0,j*h/3+.5,0,w+1,1,d+1)
 part(slate,0,h+2,0,w,3,d)
 for(let i=3;i<w;i+=6){
 for(let j=0;j<3;j++)part((i+j)%5?slate:light,i-w/2,(j+.52)*h/3,d/2,2.5,h*.21,.6)
 part(cream,i-w/2,h+3,d*.36,2,3,2)}
 }
 function rotunda(g,x,z,y,r,m){
 cyl(g,cream,x,y+6,z,r,r,12)
 for(let j=0;j<16;j++){
 let a=j*Math.PI/8
 cyl(g,white,x+r*Math.cos(a),y+6,z+r*Math.sin(a),1,1,12,8)}
 cyl(g,sand,x,y+12,z,r+2,r+2,2)
 dome(g,m,x,y+13,z,r+1,r*1.27)
 cyl(g,gold,x,y+16+r*1.27,z,1.6,.45,8)
 }
 if(k===3){
 // Cour Napoleon
 let g=icon(102,-64,160,39)
 b(g,sand,0,.44,0,156,.7,148)
 wing(g,0,-59,150,24,22,cream)
 for(let s of [-1,1]){
 wing(g,60*s,7,114,21,22,sand,true)
 for(let z of [-57,58]){
 b(g,cream,60*s,14,z,26,28,26);roof(g,60*s,28,z,27,11)}
 for(let t of [-1,1])b(g,blue,s*31,1,t*28,18,.5,22)}
 const crystal=new T.MeshStandardMaterial({color:0x7ed7ef,metalness:.42,roughness:.13,transparent:true,opacity:.76,side:T.DoubleSide})
 roof(g,0,1,7,50,32,crystal)
 for(let s of [-1,1])for(let t of [-1,1]){
 bar(g,white,[s*25,1,7+t*25],[0,33,7],.7)
 for(let i=1;i<9;i++){
 let u=i/9
 bar(g,cream,[s*25,1,7+t*(50*u-25)],[s*25*u,33-32*u,7+t*25*u],.26)
 bar(g,cream,[s*(50*u-25),1,7+t*25],[s*25*u,33-32*u,7+t*25*u],.26)
 }}
 // Notre-Dame
 g=icon(368,87,106,88)
 b(g,cream,0,17,0,49,34,90)
 b(g,slate,0,36,0,26,14,86)
 for(let s of [-1,1]){
 b(g,cream,s*17,30,37,16,60,19)
 for(let y of [22,38,59])b(g,sand,s*17,y,37,18,2,21)
 for(let i=-1;i<=1;i++){
 b(g,slate,s*17+i*4,49,47,2.3,14,1)
 if(s===1)b(g,slate,i*15,8,46,8,14,2)}
 for(let j=-4;j<=2;j++){
 bar(g,cream,[s*14,38,j*10],[s*33,17,j*10],2.6)
 b(g,cream,s*33,9,j*10,3,19,4)}
 }
 for(let [r,m,z] of [[9,sand,46],[7,glass,47]])cyl(g,m,0,29,z,r,r,1,24).rotation.x=Math.PI/2
 for(let i=0;i<8;i++)b(g,cream,0,29,48,.5,14,.6).rotation.z=i*Math.PI/8
 cyl(g,slate,0,65,-4,5,0,46,8)
 // Montmartre
 g=icon(-296,-429,124,106)
 for(let j=0;j<10;j++)b(g,sand,0,1+j*1.5,0,120-j*4,1.7,118-j*6)
 b(g,white,0,25,0,74,23,46)
 for(let s of [-1,1])rotunda(g,s*26,2,36,10,white)
 cyl(g,cream,0,47,0,19,19,22)
 rotunda(g,0,0,58,18,white)
 for(let j=-2;j<=2;j++){
 b(g,slate,j*12,23,23,8,15,1)
 dome(g,white,j*12,36,19,6,7)}
 // Grande Arche
 g=icon(-585,-581,116,109)
 for(let s of [-1,1]){
 b(g,white,s*45,54,0,21,108,51)
 b(g,glass,s*45,54,26,16,103,1)
 for(let i=0;i<20;i++)b(g,white,s*45,4+5*i,27,17,.6,1)}
 b(g,white,0,99,0,111,20,52)
 for(let i=0;i<9;i++)b(g,cream,0,i,0,84,1,90-i*6)
 return
 }
 // Westminster
 let g=icon(-54,-17,117,69)
 wing(g,0,0,115,32,37,sand)
 for(let i=-4;i<=4;i++){
 b(g,cream,12*i,19,19,1.6,38,2)
 roof(g,12*i,38,19,3,6)}
 for(let x of [-49,49]){
 b(g,sand,x,25,0,19,50,40)
 roof(g,x,50,0,21,17)
 for(let s of [-1,1])for(let t of [-1,1])cyl(g,gold,x+9*s,53,18*t,1.5,.1,15)}
 // Shard
 g=icon(-344,220,69,194)
 for(let s of [-1,1])for(let t of [-1,1]){
 const h=177+s*10+t*6
 let panel=cyl(g,s===t?glass:blue,6*s,h/2,6*t,25,1,h,4)
 panel.rotation.y=.785
 for(let j=1;j<=4;j++)bar(g,white,[s*(j*4),0,t*24],[s*6,h,t*6],.47)
 }
 for(let i=1;i<23;i++){
 let r=23-i*.86
 b(g,i%5?glass:light,0,7*i,r,2*r,.52,.7)}
 // Tower Bridge on the existing river crossing
 for(let s of [-1,1]){
 let z=shoreline(5,-215)+s*40
 g=icon(-215,z,31,74)
 for(let t of [-1,1]){
 b(g,cream,t*11,30,0,10,60,20)
 for(let h of [10,26,45,59])b(g,sand,t*11,h,0,12,1.5,22)
 roof(g,t*11,60,0,13,14)
 for(let j=0;j<5;j++)b(g,slate,t*16,16+j*9,0,1,5,7)
 for(let j of [-1,1])cyl(g,gold,t*15,63,j*9,.9,.1,12)
 b(g,blue,t*9,48,-s*20,3,4,40)
 for(let j=0;j<8;j++){
 let at=u=>[t*9,12+39*(1-u/8)**2,s*u*6]
 bar(g,blue,at(j),at(j+1),1.6)
 bar(g,white,at(j),[t*9,9,s*j*6],.7)}
 }
 b(g,cream,0,39,0,23,27,18);roof(g,0,52,0,22,18)}
 // St Paul's
 g=icon(180,-190,112,107)
 wing(g,0,-9,100,28,43,cream)
 b(g,cream,0,35,0,55,24,46)
 rotunda(g,0,0,54,23,slate)
 for(let i=-4;i<=4;i++)cyl(g,white,i*6,17,29,1.7,1.7,34)
 b(g,cream,0,35,28,56,4,12);roof(g,0,37,28,53,9).scale.z=.32
 // City of London
 g=icon(-370,-174,56,137)
 const p=(j,i)=>{let a=j*Math.PI/6,r=2+23*Math.sqrt(Math.max(0,1-((i-4)/8)**2));return [r*Math.sin(a),i*11,r*Math.cos(a)]}
 for(let i=0;i<12;i++){
 cyl(g,i%2?blue:glass,0,i*11+5.5,0,p(0,i)[2],p(0,i+1)[2],11,24)
 for(let j=0;j<12;j++)bar(g,j%3?slate:white,p(j,i),p(j+(i%2?1:-1),i+1),.75)}
 dome(g,white,0,132,0,3,3)
 g=icon(388,-51,158,45)
 wing(g,0,-23,150,29,40,cream)
 for(let s of [-1,1])wing(g,s*61,13,57,26,28,cream,true)
 for(let j=-3;j<=3;j++)cyl(g,white,j*6,15,2,1.5,1.5,30)
 b(g,white,0,30,1,46,3,16);roof(g,0,31,1,48,9).scale.z=.36
 b(g,sand,0,.5,33,89,.6,65)
 cyl(g,cream,0,5,44,9,3,10);dome(g,gold,0,10,44,3,6)
}
function landmarks(k,icon,rod,cyl,walls){
 let cream=mat(0xead9b0),white=mat(0xf2f6fa),iron=mat(0x435365),gold=mat(0xb58b46),red=mat(0xcc404a),dark=walls[2].material[0],blue=walls[5].material[0]
 function orb(g,x,y,z,w,h,d,m){let o=mesh(new T.SphereGeometry(1,20,14),m,g);o.position.set(x,y,z);o.scale.set(w,h,d);return o}
 if(k===5){
 let g=icon(-133,-11,38,151)
 box(0,52,0,24,104,24,cream,g)
 for(let s of [-1,1])for(let t of [-1,1])box(12*s,54,12*t,3,108,3,gold,g)
 for(let y of [64,79,103,111])box(0,y,0,29,3,29,gold,g)
 for(let s of [-1,1]){
 orb(g,0,91,12*s,10,10,1,white)
 rod(g,iron,[0,91,s*13],[6,95,s*13],1);rod(g,iron,[0,91,s*13],[-2,98,s*13],1)
 }
 cyl(g,iron,0,129,0,19,.5,38,4)
 for(let s of [-1,1]){
 for(let i=0;i<12;i++){
 let a=i*Math.PI/6
 box(8*Math.sin(a),91+8*Math.cos(a),s*13,1,2,.6,iron,g).rotation.z=-a}
 for(let j=-2;j<=2;j++)box(j*4,36,s*12,1.6,50,1,gold,g)
 for(let t of [-1,1])cyl(g,gold,s*12,114,t*12,2,0,19)}
 let wheel=icon(145,280,129,133)
 let ring=mesh(new T.TorusGeometry(59,1.5,6,60),white,wheel);ring.position.y=68
 for(let j=0;j<32;j++){let x=Math.cos(j*Math.PI/16)*59,y=68+Math.sin(j*Math.PI/16)*59;orb(wheel,x,y,0,4.5,2.6,2.8,white);rod(wheel,white,[0,68,0],[x,y,0],.44);orb(wheel,x,y,0,3,2,3,iron)}
 for(let s of [-1,1])rod(wheel,cream,[s*18,0,0],[0,68,0],4)
 }
 if(k===6){
 let g=icon(-58,60,154,89)
 box(0,6,0,130,12,72,cream,g)
 for(let j=0;j<3;j++)for(let s of [-1,1]){
 let x=-41+j*40,h=43+(j===1?29:6)
 let shell=new T.SphereGeometry(1,22,17,0,Math.PI,0,Math.PI*.5)
 let o=mesh(shell,white,g);o.scale.set(26,h,29);o.position.set(x,12,s*3);o.rotation.z=-.34;if(s<0)o.rotation.y=Math.PI
 for(let n=-3;n<=3;n++){
 let edge=t=>{
 let u=n*.205*Math.cos(t),a=26*u,v=h*Math.sin(t)
 return [x+a*Math.cos(.34)+v*Math.sin(.34),12+v*Math.cos(.34)-a*Math.sin(.34),s*(3+29.3*Math.sqrt(1-(n*.205)**2)*Math.cos(t))]}
 for(let i=0;i<7;i++)rod(g,cream,edge(i*.215),edge((i+1)*.215),.54)}
 box(x,10,34*s,37,4,1,iron,g)
 for(let i=-4;i<=4;i++)box(x+i*4,10,35*s,.45,4,1,cream,g)
 let pane=mesh(new T.CircleGeometry(1,24,0,Math.PI),dark,g);pane.scale.set(25,h*.97,1);pane.position.set(x,12,s*3);pane.rotation.z=-.34
 for(let n=-2;n<=2;n++)rod(g,cream,[x+n*9,12,s*3.6],[x+h*.31,11+h*.92,s*3.6],.8)
 }
 for(let j=0;j<7;j++)box(0,1+j*1.55,39-j,110,1.6,11,cream,g)
 let bridge=icon(-276,65,220,102)
 box(0,25,0,219,3,18,iron,bridge)
 for(let i=-9;i<=9;i++)box(i*10,26.7,0,5,.25,.65,white,bridge)
 for(let s of [-1,1]){
 box(0,26,s*10,218,4,6,iron,bridge)
 for(let j=-10;j<10;j++){let y=x=>31+58*(1-x*x/100)
 rod(bridge,iron,[j*10,y(j),s*10],[j*10+10,y(j+1),s*10],4)
 rod(bridge,iron,[j*10,y(j),s*10],[j*10,26,s*10],1)
 rod(bridge,iron,[j*10,y(j)+10,s*10],[j*10+10,y(j+1)+10,s*10],2)
 rod(bridge,iron,[j*10,y(j)+(j%2?0:10),s*10],[j*10+10,y(j+1)+(j%2?10:0),s*10],1.4)
 if(s===1)rod(bridge,iron,[j*10,y(j),10],[j*10,y(j),-10],1.4)}
 box(s*101,24,0,12,48,28,cream,bridge)
 }}
 if(k===7){
 let g=icon(-60,55,52,282)
 cyl(g,cream,0,92,0,13,4,184);cyl(g,white,0,216,0,3,.55,132)
 for(let [y,w,h,m] of [[164,13,9,white],[171,21,7,iron],[176,20,4,white],[182,13,8,dark],[224,6,10,iron]])cyl(g,m,0,y,0,w,w,h)
 for(let j=0;j<3;j++){
 let a=j*2.094
 rod(g,cream,[23*Math.cos(a),0,23*Math.sin(a)],[4*Math.cos(a),161,4*Math.sin(a)],4)}
 for(let j=0;j<6;j++)cyl(g,red,0,239+j*7,0,2,2,3)
 cyl(g,basic(0xff4545),0,175,0,21,21,1)
 let dome=icon(62,52,130,57);orb(dome,0,8,0,64,43,60,white);cyl(dome,iron,0,8,0,64,64,16)
 for(let j=0;j<48;j++){
 let a=j*Math.PI/24
 cyl(dome,cream,64*Math.cos(a),8,64*Math.sin(a),1.5,1.5,16,6)}
 for(let x of [-40,-20,0,20,40])for(let i=-6;i<6;i++){
 let pt=j=>[x,8+44*Math.cos(j*.226)*Math.sqrt(1-x*x/4096),61*Math.sin(j*.226)*Math.sqrt(1-x*x/4096)]
 rod(dome,cream,pt(i),pt(i+1),1.35)}
 }
 if(k===8){
 let g=icon(-136,-129,82,243)
 for(let i=-1;i<=1;i++)rod(g,cream,[i*33,0,0],[i*7,59,0],6)
 cyl(g,cream,0,112,0,9,6,146)
 for(let [y,r] of [[57,30],[159,20],[205,8]]){orb(g,0,y,0,r,r,r,red);cyl(g,iron,0,y,0,r+1,r+1,4)}
 cyl(g,white,0,207,0,3,.2,71)
 for(let i=0;i<5;i++)orb(g,0,95+i*10,0,10,5,10,red)
 for(let s of [-1,1])rod(g,white,[s*13,63,0],[s*10,160,0],3)
 for(let [y,r] of [[57,30],[159,20]])for(let s of [-1,1])cyl(g,basic(0xff74bc),0,y+s*8,0,r-1,r-1,1)
 let twist=icon(64,-102,64,303)
 for(let j=0;j<35;j++){let w=48-j*.64;box(0,4+j*8.4,0,w,8.6,w*.83,blue,twist).rotation.y=j*.058
 box(0,8+j*8.4,0,w+.4,.62,w*.83+.4,j%7?iron:basic(0x6be8ff),twist).rotation.y=j*.058}
 }
 if(k===9){
 let g=icon(0,32,196,137)
 for(let j=-1;j<=1;j++){
 box(j*63,60,0,36,120,35,blue,g)
 for(let i=-2;i<=2;i++)rod(g,white,[j*63+i*8,0,27],[j*63+i*8,120,17],1.65)
 }
 box(0,124,0,194,9,43,cream,g);box(0,130,0,188,3,38,mat(0x377857),g)
 box(0,132,10,173,1,12,mat(0x40cfed),g)
 for(let i=-8;i<=8;i++)orb(g,i*10,134,-9,4,5,4,mat(0x368458))
 for(let i=0;i<5;i++){let tree=icon(-249+i*34,20,32,65)
 cyl(tree,iron,0,21,0,6,3,42)
 cyl(tree,basic(0xeb7ddf),0,60,0,16,16,1)
 for(let j=0;j<9;j++)orb(tree,10*Math.cos(j*.698),61,10*Math.sin(j*.698),5,3,5,mat(0x4e875a))
 cyl(tree,mat(0xa7467e),0,49,0,3,16,19)
 for(let j=0;j<10;j++)rod(tree,cream,[0,26,0],[15*Math.cos(j*.628),61,15*Math.sin(j*.628)],.65)}
 }
 if(k===11){
 // Duryu Park, observation deck and the illuminated crown of 83 Tower.
 const g=icon(-180,20,67,227),glass=mat(0x395b79),ruby=basic(0xff5145),ice=basic(0x8beaff)
 cyl(g,cream,0,26,0,26,15,52,8)
 cyl(g,white,0,95,0,12,6,122,8)
 for(let j=0;j<8;j++){
 const a=(j+.5)*Math.PI/4,x=Math.sin(a),z=Math.cos(a)
 rod(g,glass,[11*x,41,11*z],[5.8*x,153,5.8*z],2.35)
 rod(g,ice,[12.6*x,45,12.6*z],[7.4*x,143,7.4*z],.52)
 rod(g,white,[18*x,28,18*z],[8*x,112,8*z],2.2)
 }
 for(let [y,r,top,h,m] of [[144,8,19,12,white],[151,20,21,3,ice],[156,20,20,7,glass],[161,22,22,3,cream],[167,22,18,10,glass],[173,19,19,2,ruby],[177,18,9,6,white],[181,10,10,3,ice],[185,8,3,7,iron]]){
 cyl(g,m,0,y,0,r,top,h,8)
 }
 for(let j=0;j<16;j++){
 let a=j*Math.PI/8
 rod(g,cream,[19.6*Math.cos(a),151,19.6*Math.sin(a)],[18*Math.cos(a),173,18*Math.sin(a)],.88)
 }
 for(let j=0;j<7;j++)cyl(g,j%2?white:red,0,190+j*5.5,0,2.6-j*.31,2.3-j*.31,5.5)
 orb(g,0,225,0,1.5,1.5,1.5,ruby)
 // Observation deck, mast lights and E-World's wooded hillside.
 const rose=basic(0xff89b4),champagne=basic(0xffdc86),slate=mat(0x223759)
 const badge=(text,bg,fg='#fff')=>new T.MeshBasicMaterial({map:texture(512,112,c=>{
 c.fillStyle=bg;c.fillRect(0,0,512,112);c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle'
 c.font='bold 69px "Malgun Gothic", Arial';c.fillText(text,256,58,478)
 })})
 for(let i=0;i<8;i++){
 let a=i*Math.PI/4+Math.PI/8
 const x=Math.sin(a),z=Math.cos(a)
 rod(g,slate,[18.9*x,150,18.9*z],[18.9*x,172,18.9*z],.78)
 rod(g,champagne,[15*x,36,15*z],[7*x,140,7*z],.43)
 }
 for(let y of [152,159,165,171,177])cyl(g,y===171?ruby:champagne,0,y,0,y>174?15:21.5,y>174?15:21.5,.54,8)
 box(0,155.8,19.1,13,3,.5,badge('83 TOWER','#1c294c'),g)
 const gate=icon(-149,114,65,53)
 box(0,8,0,49,16,13,cream,gate)
 box(0,6,6.7,11,12,1,slate,gate)
 box(0,16,7.1,24,5,.9,badge('E-WORLD','#a82e55','#fff9d1'),gate)
 for(let j=-2;j<=2;j++){
 let h=22+(2-Math.abs(j))*7
 cyl(gate,white,j*11,h/2,-2,5,4,h,10)
 cyl(gate,j%2?red:mat(0x3677bc),j*11,h+6,-2,6,.15,13,10)
 cyl(gate,gold,j*11,h+13,-2,.23,.23,4)
 box(j*11+1.6,h+14,-2,3,1.6,.25,ruby,gate)
 for(let l=0;l<3;l++)box(j*11,6+l*5,2.6,2,3,.3,champagne,gate)
 }
 let ride=icon(-271,72,128,75)
 const rail=t=>[56*Math.cos(t),35+14*Math.sin(3*t)+12*Math.cos(2*t)+.73*elevation(-271+56*Math.cos(t),72+33*Math.sin(t)),33*Math.sin(t)]
 for(let j=0;j<64;j++){
 let t=j*Math.PI/32,a=rail(t),b=rail(t+Math.PI/32)
 for(let r of [-1,1])rod(ride,ruby,[a[0],a[1],a[2]+r],[b[0],b[1],b[2]+r],.85)
 if(j%3===0){
 rod(ride,cream,[a[0]-3,0,a[2]],a,1)
 rod(ride,cream,[a[0]+3,0,a[2]],a,1)
 }
 }
 for(let j=0;j<6;j++){let [x,y,z]=rail(5+j*.087);box(x,y+1.8,z,4,2.6,3.6,j%2?gold:ice,ride)}
 let drop=icon(-88,53,33,102)
 cyl(drop,red,0,47,0,3,2.5,94,8)
 for(let j=0;j<4;j++)rod(drop,ice,[Math.cos(j*1.57)*3,0,Math.sin(j*1.57)*3],[Math.cos(j*1.57)*3,94,Math.sin(j*1.57)*3],.55)
 cyl(drop,gold,0,68,0,9,9,5);cyl(drop,red,0,95,0,7,2,7)
 for(let i=0;i<14;i++)box(Math.cos(i*.449)*9,69,Math.sin(i*.449)*9,2,4,2,slate,drop)
 let carousel=icon(-242,161,49,32)
 for(let j=0;j<16;j++){
 let x=16*Math.cos(j*Math.PI/8),z=16*Math.sin(j*Math.PI/8)
 cyl(carousel,champagne,x,8,z,.39,.39,16,6)
 orb(carousel,j%2?x:x*.92,5+j%3,z,2,1.4,1.6,j%2?rose:ice)
 }
 cyl(carousel,gold,0,1,0,21,21,2);cyl(carousel,rose,0,19,0,22,5,10);cyl(carousel,champagne,0,25,0,6,.4,9)
 // Dongseong-ro pedestrian corridor and rooftop Ferris wheel.
 const wheel=icon(43,-235,92,123)
 box(0,19,0,90,38,68,slate,wheel)
 for(let j=0;j<6;j++){
 box(0,4+j*6,0,91,1.24,69,white,wheel)
 box(0,6+j*6,34.5,83,2.45,.3,j%2?glass:iron,wheel)
 }
 box(0,31,35,35,7,.7,badge('SPARK','#af1739'),wheel)
 for(let z of [-3,3]){
 let ring=mesh(new T.TorusGeometry(36,1.4,6,60),ruby,wheel);ring.position.set(0,81,z)
 for(let s of [-1,1])rod(wheel,red,[s*17,38,z*2],[0,81,z],2.3)
 }
 for(let j=0;j<24;j++){
 const a=j*Math.PI/12,p=[36*Math.cos(a),81+36*Math.sin(a),0]
 rod(wheel,white,[0,81,0],p,.49);box(...p,4.7,4.7,7,j%3?ruby:champagne,wheel)
 }
 const signs=['\ub3d9\uc131\ub85c','\ubba4\uc9c1','\ucc45\ubc29','\uce74\ud398','STUDIO','\uc601\ud654\uad00','\ubd84\uc2dd','\ud328\uc158','COFFEE','\ub178\ub798\ubc29','\ud654\uc7a5\ud488','\uc57d\uad6d'].map((s,i)=>badge(s,['#d93753','#2860a8','#16675d','#b25f23','#402569','#152337'][i%6]))
 for(let s of [-1,1])for(let j=0;j<6;j++){
 let shop=icon(43+32*s,-162+j*32,32,43)
 for(let i=0;i<2;i++){
 let z=i*15-7.5,h=14+((j*5+i*3+s+1)%6)*4
 box(0,h/2,z,29,h,14.7,[cream,iron,white][(i+j)%3],shop)
 for(let y=3;y<h-1;y+=5){
 box(-s*14.6,y,z,.32,3.7,13,glass,shop)
 box(0,y,z+7.38,26,3.4,.2,slate,shop)
 }
 const sign=signs[(j*2+i+(s+1)*2)%12]
 box(-s*15,7,z,.6,3.4,14,sign,shop)
 box(0,h-3,z+7.6,25,5.2,.4,sign,shop)
 box(-s*16,4,z,4,.6,14,j%2?rose:champagne,shop)
 box(-s*16,h-4,z-5,2.5,9,1.4,j%2?ice:ruby,shop)
 box(-s*16,h-4,z-4.2,9,2.4,.32,sign,shop).rotation.z=Math.PI/2
 for(let n=0;n<5;n++){
 box(-s*14.95,2,z-5+n*2.5,.31,3.8,2.1,n===2?slate:champagne,shop)
 box(-s*16,4.3,z-6+n*3,3.9,.34,1.45,white,shop)
 }
 box(-6,h+.71,z,6,1.4,3,iron,shop)
 for(let k=0;k<4;k++)box(-8+k*5,2,z+7.5,4.5,3.5,.19,k===1?glass:champagne,shop)
 box(0,4,z+8.2,23,.32,2.5,i?red:cream,shop)
 box(6,h+.7,z,3,1.4,4,cream,shop)
 for(let y=3;y<h-1;y+=5)box(s*14.56,y,z,.27,3.4,12,glass,shop)
 }
 }
 const arch=icon(43,21,33,19)
 for(let s of [-1,1])box(14*s,8,0,1,16,1,iron,arch)
 box(0,15,0,30,5,.9,signs[0],arch)
 // Five residential towers on the Beomeo skyline.
 const porcelain=mat(0xe1e4dc),graphite=mat(0x334453)
 for(let [i,x,z,h] of [[0,222,-92,164],[1,264,-115,181],[2,313,-89,168],[3,238,-37,175],[4,291,-32,159]]){
 let t=icon(x,z,42,h+9)
 box(0,6,0,41,12,41,graphite,t)
 for(let y of [3,7,11])box(0,y,0,42,.8,42,cream,t)
 box(0,(h+12)/2,0,30,h-12,26,blue,t)
 for(let r of [-1,1]){
 box(r*12,h*.5,0,7,h,30,porcelain,t)
 box(r*11,h*.51,15.1,4,h*.96,.7,graphite,t)
 box(r*15.6,h*.51,0,1,h*.96,14,blue,t)
 box(r*16.2,h*.51,0,.35,h*.96,1.4,porcelain,t)
 box(r*12,h*.51,-15.2,4,h*.96,.5,blue,t)
 box(r*8.1,h*.5,13.4,.84,h,1,cream,t)
 }
 for(let y=15;y<h;y+=3.35)box(0,y,0,32.6,.39,30.8,white,t)
 for(let r of [-1,1]){
 box(r*14,h*.49,-14,2.3,h*.97,2.3,graphite,t)
 box(r*6,h*.49,-13.2,1.5,h*.96,1.5,porcelain,t)
 box(r*14,h-8,15.25,.46,18,.61,champagne,t)
 }
 box(0,h,0,33,3,31,porcelain,t);box(0,h+4,0,19,7,19,iron,t)
 box(0,h+1.5,0,33.4,.76,31.5,i%2?ice:champagne,t)
 box(0,h-9,13.8,11,3,.6,badge('W  10'+(1+i),'#2e4656'),t)
 }
 // Low oval stadium east of the center.
 let arena=icon(591,114,155,43)
 for(let j=0;j<32;j++){
 let a=j*Math.PI/16,x=61*Math.cos(a),z=42*Math.sin(a),h=19+12*Math.abs(Math.sin(a))
 box(x,h/2,z,14,h,15,iron,arena).rotation.y=-a
 let cap=box(x,h,z,26,3,15,white,arena)
 cap.rotation.set(0,-a,.23,'YXZ')
 rod(arena,white,[x,h,z],[x*1.12,h+10,z*1.12],1.1)
 }
 }
 if(k===12||k===14){
 // Independent deck sections keep damage local to the struck span.
 const sf=k===14,paint=sf?mat(0xc44b2c):mat(0xb9d2e1),bulb=basic(sf?0xffc86e:0x6ee6ff)
 let z=sf?277:226
 const cable=x=>Math.abs(x)<=240?50+76*(x/240)**2:126-(Math.abs(x)-240)*.34
 for(let j=-5;j<=5;j++){
 let x=j*80,tower=Math.abs(j)===3,g=icon(x,z,80,tower?136:Math.max(cable(x-40),cable(x+40))+3)
 box(0,27,0,80,4,23,paint,g)
 box(0,29.3,0,80,1,21,iron,g)
 if(!sf)box(0,19,0,80,3,21,white,g)
 for(let s of [-1,1]){
 if(tower){
 box(0,67,13*s,8,134,7,paint,g)
 box(0,6,13*s,15,12,12,iron,g)
 box(0,134,13*s,4,2,4,bulb,g)
 }
 box(0,30,11*s,80,.75,.9,bulb,g)
 for(let a=-40;a<40;a+=16){
 rod(g,paint,[a,cable(x+a),s*12],[a+16,cable(x+a+16),s*12],1.64)
 rod(g,paint,[a,28,s*12],[a,cable(x+a),s*12],.68)
 if(!sf)rod(g,white,[a,19,s*10],[a+16,27,s*10],1)
 }
 }
 if(tower)for(let y of [24,55,89,122])box(0,y,0,7,5,29,paint,g)
 }
 if(sf){
 let g=icon(66,-127,54,188)
 cyl(g,cream,0,82,0,34,2,164,4).rotation.y=Math.PI/4
 for(let s of [-1,1])box(16*s,68,0,5,77,9,white,g)
 cyl(g,iron,0,173,0,2,.45,24)
 let dome=icon(-127,-16,59,191)
 cyl(dome,blue,0,79,0,27,21,158,24)
 for(let y=4;y<161;y+=7)cyl(dome,white,0,y,0,28-y*.039,28-y*.039,1,24)
 orb(dome,0,158,0,21,32,21,blue)
 }else{
 for(let j=0;j<3;j++){
 let h=[186,233,161][j],g=icon(48+j*58,-111-j*32,53,h)
 for(let l=0;l<14;l++){
 let w=21-4*(l/14)**3,y=(l+.5)*h/14
 let shell=cyl(g,blue,0,y,0,w,w-.4,h/14,18);shell.scale.z=.7
 let trim=cyl(g,white,0,y+h/28-1,0,w+.35,w+.35,1.1,18);trim.scale.z=.74
 }
 for(let s of [-1,1])rod(g,white,[s*19,0,0],[s*13,h,6],2.55)
 }
 }
 }
 if(k===13){
 let g=icon(35,-86,70,299),jade=mat(0x20676a),trim=mat(0x90c6bf),light=basic(0xffdb83)
 box(0,18,0,59,36,59,jade,g)
 for(let j=0;j<8;j++){
 let y=36+j*26
 for(let l=0;l<5;l++){
 let w=36+l*2.5
 box(0,y+l*5+2.5,0,w,5,w,jade,g)
 box(0,y+l*5+4.8,0,w+.6,.6,w+.6,trim,g)
 }
 box(0,y+25,0,48,1.7,48,light,g)
 for(let s of [-1,1])for(let r of [-1,1])rod(g,trim,[s*18,y,r*18],[s*24,y+26,r*24],2)
 }
 for(let j=0;j<4;j++)box(0,247+j*5,0,29-j*5,5,29-j*5,j%2?trim:jade,g)
 cyl(g,iron,0,280,0,2.2,.45,34)
 orb(g,0,298,0,1,1,1,light)
 let hall=icon(-217,-44,110,74)
 for(let j=0;j<5;j++)box(0,2+j*3,0,104-j*7,4,104-j*7,cream,hall)
 box(0,30,0,56,32,56,white,hall)
 for(let j=0;j<2;j++)cyl(hall,mat(0x204275),0,51+j*11,0,48-j*12,21-j*14,14,8)
 orb(hall,0,71,0,3,3,3,gold)
 }

 if(k===10){
 let g=icon(-127,-334,110,207)
 cyl(g,mat(0x436248),0,64,0,55,17,128)
 cyl(g,iron,0,131,0,14,12,10)
 cyl(g,white,0,158,0,13,8,46);orb(g,0,191,0,7,10,7,white)
 for(let s of [-1,1]){
 rod(g,white,[0,178,0],[s*47,181,0],9)
 orb(g,s*50,181,0,5,2,3,white)
 rod(g,white,[s*8,164,0],[s*33,178,0],6)
 for(let j=1;j<4;j++)rod(g,cream,[s*j*4,136,6],[s*j*2,176,6],1.4)}
 for(let j=0;j<48;j++){
 let a=j*2.4,y=13+j*2,r=55-y*.295
 orb(g,mat(0x385743),r*Math.cos(a),y,r*Math.sin(a),10,15,9)}
 }
}

function coast(k,x,z){
 if(k>=5)return waterDistance(k,x,z)>-24
 if(k===2)return z>bay(x)||Math.abs(x-(415+66*Math.sin(z*.008)))<25
 if(k===3)return Math.abs(z-seine(x))<69
 return x<shore(z)||lagoon(x,z)<1||Math.abs(z+335+68*Math.sin(x*.009))<21
}
function makeDistrict(k){
 let group=joint(scene),walls=[],icons=[],tokyo=k===2,paris=k===3
 let groundMap=texture(2048,2048,c=>{
 c.scale(2048/2080,2048/2080);c.translate(1040,1040)
 c.fillStyle=k>=5?['#918d85','#a7af93','#70757f','#24223d','#738570','#d2bf8e','#848a79','#929da1','#788780','#9c9385','#859798','#817870','#5d6b73','#9a9389','#b1b599','#938b87','#c4a788','#baae97','#8493a0','#a99980','#82968d','#aaa89e','#99a78f'][k-5]:tokyo?'#172440':paris?'#94877b':'#d1ac7c';c.fillRect(-1040,-1040,2080,2080)
 function path(points,color,w){
 c.beginPath();for(let [x,z] of points)c.lineTo(x,z);c.strokeStyle=color;c.lineWidth=w;c.stroke()}
 function roadLine(pts,w){
 path(pts,tokyo?'#a06a63':'#bdb3a6',w+3);path(pts,tokyo?'#1f2434':'#494954',w)
 path(pts,tokyo?'#ffc682':'#e6c794',.8)}
 for(let i=-26;i<=26;i++){
 let a=i*40
 roadLine([[a,-1040],[a,1040]],4);roadLine([[-1040,a],[1040,a]],4)
 }
 for(let j=0;j<21;j++){
 let a=j*2.4
 if(paris)roadLine([[-319,-152],[-319+2340*Math.cos(a),-152+2340*Math.sin(a)]],9)
 else roadLine([[-1040,Math.sin(a)*1070],[1040,Math.cos(a)*1090]],7)
 }
 if(k===6){
 c.fillStyle='#56815a';c.beginPath();c.ellipse(252,5,106,86,0,0,7);c.fill()
 for(let r of [37,74]){c.beginPath();c.ellipse(252,5,r*1.21,r,0,0,7);c.strokeStyle='#dacf9c';c.lineWidth=3;c.stroke()}
 path([[252,-81],[252,89]],'#dacf9c',5)}
 if(paris){
 c.fillStyle='#517554';c.fillRect(-157,-431,132,486)
 c.fillStyle='#b4bd88';c.fillRect(-115,-420,50,451)
 for(let j=0;j<6;j++)roadLine([[-154,-55-j*65],[-27,-55-j*65]],3)
 }
 if(k>=5){
 for(let s of (k===5||k===8||k===11||k===13?[-1,1]:[-1])){
 let pts=[];for(let x=-1040;x<=1040;x+=5)pts.push([x,shoreline(k,x)+s*(k===5?69:k===8?108:k===11?66:k===13?83:14)])
 roadLine(pts,9)}
 if(k===10){
 let strip=(d,w,color,a=0)=>path(Array.from({length:1041},(_,i)=>{let x=2*i-1040;return [x,shoreline(k,x)-d+a*Math.sin(x*.21)]}),color,w)
 strip(22,57,'#f6d59e');strip(39,15,'#fff8da')
 for(let d of [36,42])strip(d,2.6,'#343335',3)
 strip(57,10,'#454851')}
 }else{
 for(let j=-1040;j<1040;j+=.7){
 let ranges=tokyo?[[415+66*Math.sin(j*.008)-25,50]]:paris?[]:[[-1040,1040+shore(j)]]
 for(let [x,w] of ranges){c.fillStyle=tokyo?'#1a3053':'#288fa4';c.fillRect(x,j,w,1.4)}
 let z=tokyo?bay(j):paris?seine(j):-335-68*Math.sin(j*.009)
 let w=tokyo?0:paris?47:21
 c.fillStyle=tokyo?'#11294b':paris?'#567e88':'#339db0';c.fillRect(j,z-w,1.5,tokyo?1080:2*w)
 }
 for(let side of [-1,1]){
 let pts=[]
 for(let x=-1040;x<1040;x+=6)pts.push([x,tokyo?bay(x)-10:paris?seine(x)+side*53:-335-68*Math.sin(x*.009)+side*29])
 roadLine(pts,7)
 }
 if(!tokyo&&!paris){
 for(let r of [1.09,1,.94]){
 c.beginPath();c.ellipse(62,175,151*r,89*r,0,0,7);c.fillStyle=r>1?'#ddcab4':r===1?'#55cccf':'#148d9e';c.fill()}
 for(let n=0;n<130;n++){let t=n*.05;c.fillStyle='#a7f9ff';c.fillRect(62+89*Math.cos(t),175+38*Math.sin(t),2,2)}
 }
 if(tokyo){
 for(let i=-5;i<6;i++){
 let x=i*170+20,z=bay(x)+146
 c.fillStyle='#373b51';c.fillRect(x-54,z-70,108,140)
 roadLine([[x,z-247],[x,z]],7)
 }}
 }
 if(k>=18)civicGround(k,c,path,roadLine)
 else if(k>=15)portGround(k,c,path,roadLine)
 if(k===11)daeguStreets(c,path,roadLine)
 for(let n=0;n<40000;n++){let x=rnd()*2080-1040,z=rnd()*2080-1040
 if(coast(k,x,z)){c.fillStyle='#deeefe33';c.fillRect(x,z,rnd()*13,.65)}
 }
 })
 let plane=mesh(new T.PlaneGeometry(2080,2080),new T.MeshStandardMaterial({map:groundMap,emissiveMap:groundMap,emissive:tokyo?0x9995b5:0x514d46}),group)
 plane.rotation.x=-Math.PI/2;plane.receiveShadow=true;maskSurface(plane)
 let horizon=mesh(new T.SphereGeometry(3900,48,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,
 uniforms:{k:{value:k===8?2:k===6||k===9?3:k}},vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 v;uniform float k;void main(){
 vec3 d=normalize(v);float h=d.y+.003*sin(d.x*31.);
 vec3 low=k<2.5?vec3(.8,.42,.49):k<3.5?vec3(1.,.856,.695):vec3(1.,.777,.51);
 vec3 high=k<2.5?vec3(.115,.13,.31):k<3.5?vec3(.38,.62,.84):vec3(.29,.56,.79);
 if(k==3.)low=vec3(.78,.86,.94);vec3 col=mix(low,high,smoothstep(-.02,k<2.5?.116:.24,h));
 float sun=distance(d,normalize(vec3(.438,.069,-1.)));
 col+=vec3(1.,.78,.49)*(.24*exp(-sun*8.)+1.-smoothstep(.028,.03,sun));
 gl_FragColor=vec4(col,1.);}`}),group)
 function instances(m,n){let g=batch(m,n);group.add(g);g.count=0;return g}
 for(let i=0;i<7;i++){
 let map=texture(256,384,c=>{
 c.fillStyle=(tokyo?['#45536b','#292d42','#59657a','#43445e','#6f6c75','#8a8890','#2e3d5b']:paris?['#dbc6ac','#ead9be','#d4bc9f','#e7cfa7','#cdc1b4','#ded2c2','#bbb6af']:['#5287a2','#ab9478','#42758c','#759db3','#d4c2a8','#6291a6','#436583'])[i]
 c.fillRect(0,0,256,384)
 let dx=paris?29:13,dy=paris?57:16
 for(let y=7;y<380;y+=dy){
 let lit=rnd()<.27
 c.fillStyle=paris?'#9c8775':'#a0b5ca66';c.fillRect(0,y,256,paris?4:1)
 for(let x=4;x<253;x+=dx){
 c.fillStyle=rnd()<(tokyo?(lit?.72:.3):.14)?['#fff3b4','#ffbd69','#f2f8ff'][Math.floor(rnd()*3)]:paris?'#41434d':tokyo?'#12213d':'#2d5369'
 c.fillRect(x,y+5,paris?14:10,paris?33:9)
 if(paris){c.fillStyle='#d4c9b8';c.fillRect(x+6,y+6,1,29);c.fillStyle='#3e3940';c.fillRect(x-2,y+32,19,3)}
 }}
 if(tokyo&&i%2){c.fillStyle=i===1?'#ff3954':'#55dfff';c.fillRect(2,4,252,4)}
 if(!tokyo&&!paris){for(let x=0;x<256;x+=26){c.fillStyle='#f9efdaaa';c.fillRect(x,0,2,384)}}
 })
 let m=new T.MeshStandardMaterial({map,emissiveMap:map,emissive:tokyo?0xb5a8b8:0x383735,roughness:paris?.88:.36}),roof=mat(paris?0x514d50:0x667285)
 let o=instances([m,m,roof,roof,m,m],1250);o.castShadow=o.receiveShadow=true;walls.push(o)
 }
 let deck=instances(mat(paris?0xb4a08a:0x43485b),1300),glints=instances(basic(tokyo?0xffbc69:0xffdf9c),4800)
 maskSurface(deck);maskSurface(glints)
 function beam(g,x,y,z,w,h,d){put(g,g.count++,x,y,z,w,h,d)}
 if(k===5||k===8||k===11||k===13)for(let x of [-710,-215,220,720]){
 let z=shoreline(k,x),l=k===5||k===11?166:k===13?196:240
 beam(deck,x,7,z,18,3,l)
 for(let s of [-1,1]){beam(deck,x,4,z+s*42,19,8,7);for(let j=-5;j<=5;j++)beam(glints,x+s*8,11,z+j*l/11,1,3,1)}
 }
 if(k<5)for(let i=-5;i<=5;i++){
 let x=i*177+17,z=paris?seine(x):-335-68*Math.sin(x*.009)
 if(tokyo){let a=i*172;beam(deck,415+66*Math.sin(a*.008),5,a,94,2,12);continue}
 beam(deck,x,5,z,15,3,paris?137:92)
 for(let j=-2;j<=2;j++){beam(deck,x,1.5,z+j*19,13,5,3);for(let s of [-1,1])beam(glints,x+s*7,8,z+j*19,1,2,1)}
 }
 if(tokyo)for(let j=-420;j<=420;j++){
 let x=j*2,z=bay(x)-16;beam(glints,x,3,z,1.3,1,1)
 }
 let ivy=instances(mat(0x315641),1900);ivy.geometry=new T.IcosahedronGeometry(1,0);maskSurface(ivy)
 if(k>=18)civicLandscape(k,ivy,deck,glints,beam)
 else if(k>=15)portLandscape(k,group,ivy,deck,glints,beam)
 if(k===11)daeguWaterfront(group,ivy,glints,deck,beam)
 if(paris)for(let i=0;i<960;i++){
 let x=-90+(rnd()<.5?1:-1)*(31+30*rnd()),z=rnd()*407-397
 beam(ivy,x,4,z,3,3+4*rnd(),3)}
 function icon(x,z,w,h){
 let g=joint(group,x,0,z);icons.push({x,z,w,h,g});return g}
 function rod(g,m,a,b,w){
 let p=V(...a),q=V(...b),dir=q.clone().sub(p)
 let o=box(0,0,0,w,dir.length(),w,m,g);o.position.lerpVectors(p,q,.5);o.quaternion.setFromUnitVectors(V(0,1,0),dir.normalize());return o}
 function cyl(g,m,x,y,z,r,rt,h,n=18){
 let o=mesh(new T.CylinderGeometry(rt,r,h,n),m,g);o.position.set(x,y,z);return o}
 const amber=basic(0xffba53),white=basic(0xfff5d7),red=basic(0xff4e2a),iron=mat(0x554636)
 if(tokyo||paris){
 let g=icon(tokyo?-64:-90,0,80,tokyo?179:167)
 if(tokyo){
 for(let y of [66,70,110]){
 let w=y===110?10:23
 box(0,y,0,w,3,w,mat(0x36465b),g)
 for(let s of [-1,1])for(let j=-4;j<=4;j++)box(j*w*.104,y,s*w*.51,w*.075,1.6,.4,amber,g)
 }}
 let stages=tokyo?[[0,31],[21,21],[46,12],[68,8],[91,6],[115,3],[134,1.5]]:[[0,39],[27,24],[55,14],[84,8],[109,5],[137,3],[145,2]]
 for(let i=1;i<stages.length;i++){
 let [y,w]=stages[i-1],[h,r]=stages[i],color=tokyo?(i%3===2?white:red):iron
 for(let s of [-1,1])for(let v of [-1,1]){
 rod(g,color,[s*w,y,v*w],[s*r,h,v*r],i<3?3.3:1.85)
 if(tokyo||i>1)rod(g,tokyo?amber:iron,[s*w,y,v*w],[-s*r,h,v*r],1.05)
 if(tokyo||i>1)rod(g,color,[s*w,y,v*w],[s*r,h,-v*r],.91)
 if(i<=4){
 let offset=i===1?4:1.8
 rod(g,color,[s*(w-offset),y,v*w],[s*(r-offset*.7),h,v*r],1.47)
 for(let j=0;j<5;j++){
 let l=j/5,at=(f,shift)=>[s*(w+(r-w)*f-shift),y+(h-y)*f,v*(w+(r-w)*f)]
 rod(g,color,at(l,0),at(l+.2,offset*.8),.65)
 }}
 if(paris)rod(g,amber,[s*(w+.7),y,v*(w+.7)],[s*(r+.7),h,v*(r+.7)],.44)
 }
 box(0,h,0,r*2+3,1.35,r*2+3,color,g)
 }
 if(paris){
 for(let i=0;i<12;i++){
 let a=i*Math.PI/12,b=a+Math.PI/12
 for(let s of [-1,1]){
 let pt=t=>[32*Math.cos(t),3+22*Math.sin(t),s*(37-13*Math.sin(t))]
 rod(g,iron,pt(a),pt(b),2.3)
 }}
 }
 for(let [y,w] of (paris?[[27,54],[55,33],[141,13]]:[[68,26],[117,13]])){
 box(0,y,0,w,paris?3:7,w,tokyo?walls[1].material[0]:iron,g)
 box(0,y+2,0,w+1,1,w+1,amber,g)}
 for(let j=0;j<(tokyo?9:4);j++)cyl(g,tokyo&&j%2?red:white,0,(tokyo?134:145)+j*5+2.5,0,1.7-j*.14,1.5-j*.14,5)
 }
 if(tokyo){
 metroDetails(true,group,icon,walls)
 let g=icon(284,-400,40,246),steel=mat(0xb5c9e9),violet=basic(0xb686ff)
 cyl(g,steel,0,84,0,11,3,168)
 for(let j=0;j<10;j++){
 let r=14-j,y=2+j*13
 cyl(g,j%3?steel:violet,0,y,0,r,r,1)
 for(let s of [-1,1])rod(g,steel,[s*r*.72,y,r*.72],[-s*(r-1)*.72,y+13,(r-1)*.72],.88)
 }
 for(let i=0;i<9;i++){
 let c=Math.cos(i*.698),s=Math.sin(i*.698);rod(g,i%3?steel:violet,[c*15,0,s*15],[c*4,172,s*4],1.5)}
 for(let [y,r] of [[137,15],[173,10]]){
 cyl(g,steel,0,y,0,r*.62,r,12);cyl(g,violet,0,y+5,0,r,r,2)}
 cyl(g,white,0,209,0,3.1,.6,72);cyl(g,red,0,246,0,1,1,2)
 }
 if(paris){
 let g=icon(-319,-152,38,33),rock=mat(0xd9c095)
 for(let s of [-1,1])box(s*12,13,0,10,26,17,rock,g)
 box(0,28,0,36,10,18,rock,g)
 for(let y of [25,29,33])box(0,y,0,38,1,20,white,g)
 for(let s of [-1,1]){
 for(let t of [-1,1]){
 box(s*12,2,t*9,11,3,2,rock,g)
 box(s*12,11,t*9,7,13,1,white,g)
 for(let j=-1;j<=1;j++)rod(g,rock,[s*12+j*2,5,t*10],[s*12-j,14-Math.abs(j)*3,t*10],1.45)
 box(s*12,18,t*9,10,1,2,white,g)}
 for(let i=-8;i<=8;i++)box(i*2,31,s*9,.55,2,.5,iron,g)}
 for(let i=0;i<5;i++){
 let z=-90-i*65
 for(let s of [-1,1]){
 beam(deck,-90+s*21,.56,z,1,.3,54)
 for(let j=-3;j<=3;j++)beam(ivy,-90+s*18,1,z+j*7,1.6,1.1,2.2)
 }
 beam(deck,-90,.55,z,2,.3,55)
 }
 for(let s of [-1,1])for(let t of [-1,1]){
 let x=17+s*7,z=seine(17)+t*49
 beam(deck,x,12,z,3,17,3);beam(glints,x,22,z,4,4,4)}

 for(let j=0;j<8;j++){
 let point=t=>[7*Math.cos(t),15+9*Math.sin(t),0]
 let o=rod(g,rock,point(j*Math.PI/8),point((j+1)*Math.PI/8),3);o.scale.z=17}
 let dome=icon(178,-114,54,75)
 box(0,13,0,52,26,38,rock,dome);cyl(dome,rock,0,35,0,15,14,21)
 for(let j=0;j<8;j++)cyl(dome,mat(0xcfa34c),0,46+2*j,0,15*Math.cos(j*.18),15*Math.cos((j+1)*.18),2)
 cyl(dome,amber,0,68,0,2,.55,14)
 }
 if(k===4){
 let g=icon(4,17,79,312),m=walls[3].material[0],trim=mat(0xd1dce1)
 for(let j=0;j<18;j++){
 let r=17-j*.79,y=j*14+7
 cyl(g,m,0,y,0,r,r,14)
 for(let a=0;a<3;a++){
 let t=a*2.094+.57,d=Math.max(0,24-j*1.26-(a+j)%3*3)
 let x=d*Math.cos(t),z=d*Math.sin(t)
 cyl(g,m,x,y,z,r*.62,r*.62,14)
 cyl(g,trim,x,y+6.8,z,r*.64,r*.64,.65)
 }}
 cyl(g,trim,0,280,0,3,.2,60)
 let sail=icon(-507,131,69,152)
 cyl(group,mat(0xe4d3af),-507,0,131,49,44,5,36)
 box(-453,3,131,64,2,9,white,group)
 for(let j=0;j<6;j++)for(let s of [-1,1])rod(sail,white,[s*24,8+j*16,16],[-s*19,24+j*16,16],1.35)
 for(let j=0;j<22;j++){
 let y=j*5+6,w=8+19*Math.sin(j*.13+.23)
 box(0,y,0,w*2,5,29,walls[0].material[0],sail)
 box(0,y+2.4,0,w*2+1,.65,30,white,sail)}
 for(let s of [-1,1])rod(sail,white,[s*27,0,0],[3,128,0],3)
 cyl(sail,trim,3,139,0,1,.5,26);cyl(sail,white,23,103,0,10,10,2)
 }
 if(k>=18)capitalMonuments(k,icon,rod,cyl,walls)
 else if(k>=15)portBuildings(k,group,icon,rod,cyl,walls)
 else if(k>=5)landmarks(k,icon,rod,cyl,walls)
 if([4,6,7,8,9,10].includes(k))harborDistricts(k,group,icon,rod,cyl,ivy,beam)
 if(k===3||k===5)riverCapitals(k,icon,rod,cyl)
 return {group,walls,icons,horizon}
}
function loadDistrict(k){
 seed=423+k
 if(!districtCache.has(k))districtCache.set(k,makeDistrict(k))
 district=districtCache.get(k);district.group.visible=true
 seed=253+k;let {walls,icons}=district
 for(let g of walls){g.count=0;g.boundingSphere=null}
 scene.fog.color.set([0,0,0x726b9b,0xf4d9bc,0xf6d5b0][k]??cities[k][2]);scene.fog.density=[0,0,.00064,.00068,.00074][k]??.00053
 sun.color.set([0,0,0xb0b2eb,0xffe3bf,0xffebc1][k]??cities[k][3]);sun.intensity=k===2?.51:2.3
 if(k>=5){
 scene.fog.color.set(cities[k][2]);scene.fog.density=cities[k][5];sun.color.set(cities[k][3]);sun.intensity=k===8?.81:2.04
 for(let o of walls)o.material[0].emissive.set(k===8?0xd0a5ff:0x484746)
 }
 for(let j=-26;j<26;j++)for(let i=-26;i<26;i++){
 let x=i*40+20,z=j*40+20
 if(k===2&&((Math.abs(x+305)<72&&Math.abs(z-70)<72)||(Math.abs(x-170)<76&&Math.abs(z+490)<72)))continue
 if(k===6&&((x>141&&x<361&&z> -90&&z<94)||(x>10&&x<154&&z>99)))continue
 if(coast(k,x,z)||elevation(x,z)>1||icons.some(t=>Math.abs(t.x-x)<t.w/2+16&&Math.abs(t.z-z)<t.w/2+16))continue
 if(k===3&&(Math.abs(x+90)<67&&z<60&&z>0||Math.abs(x+90)<80&&z>-430&&z<57||Math.hypot(x+319,z+152)<54))continue
 if(k===4&&(lagoon(x,z)<1.37||Math.abs(x-shore(z))<22||rnd()<.15))continue
 let r=rnd(),w=19+rnd()*15,d=18+rnd()*17,h=13+r*r*46
 if(k===2){
 let center=Math.min(Math.hypot(x+320,z+223),Math.hypot(x-136,z+17))
 h=9+r*r*(50+121*Math.exp(-center/122));if(z>100&&Math.abs(x)<180)h*=.59;if(x>150&&z> -320&&z<129)h*=.58
 if(Math.abs(x-100)<113&&z>-85&&z<86)h=Math.min(h,12+r*11)
 if(Math.abs(x-170)<150&&Math.abs(z+490)<160)h*=.49
 if(Math.abs(x+64)<76&&z>0&&z<175)h*=.39
 }
 if(k===3){w=33+rnd()*4;d=27+rnd()*9;h=11+r*12;if(z>170&&z<310)h*=.66;if(x< -443&&z< -420)h=35+rnd()*92;if(x>-659&&x< -442&&z>-540&&z< -406)h*=.23}
 if(k===4){
 let dist=Math.min(Math.abs(x+204),Math.abs(x-215))
 h=12+r**1.45*(45+145*Math.exp(-dist/115))
 if(z>230&&Math.abs(x)<260)h*=.19
 if(z>-100&&z<135&&Math.abs(x)>145)h*=.26
 if(x< -312&&z>230)h*=.49
 }
 if(k===27){
 if(ansanReserve(x,z))continue
 const factory=x< -375&&z> -60,apt=z>55||x>235||z< -285
 w=factory?35:apt?30:26;d=factory?33:apt?17:27
 h=factory?7+10*r:apt?32+Math.floor(r*6)*8:13+37*r*r
 if(z>150||z< -425)h*=.56
 }else if(k>=18){
 if(civicZone(k,x,z))continue
 w=28+r*6;d=24+rnd()*10
 if(k>=21){
 let [cx,cz]=[[-410,-330],[-515,-296],[-98,-132],[310,-160],[-30,-90],[-268,458]][k-21]
 let peak=Math.exp(-Math.hypot(x-cx,z-cz)/270)
 h=9+r*r*([24,39,62,48,52,35][k-21]+peak*[12,26,144,91,112,29][k-21])
 if(k===21){w=33;d=29;h=11+r*15}
 if(k===22){w=29;d=24;h*=z>365?.73:1}
 if(k===23&&x<130&&x>-380&&z>-365&&z<135)h*=1.24
 if(k===24&&z>0&&z<280)h*=.64
 if(k===25&&Math.abs(x)<210&&z<170)h*=1.25
 if(k===26&&z>310){d=18;w=32;h=36+Math.floor(r*5)*11}
 }else if(k===18){
 h=10+r*r*(28+142*Math.exp(-Math.hypot(x-382,z+218)/157))
 if(Math.abs(x)<245)h*=.62
 }else if(k===19){
 h=11+r*16
 if(Math.abs(x)<360&&z>320)h=9+r*6
 }else{
 h=12+r*r*(34+84*Math.exp(-Math.hypot(x+433,z+184)/126))
 if(z>240&&Math.abs(x)<350)h*=.48
 }
 }else if(k===15){
 if(Math.hypot(x/344,(z-58)/120)<1.04)continue
 h=18+r**1.36*(57+71*Math.exp(-Math.hypot(x+50,z+93)/302))
 if(z>110&&Math.abs(x)<356)h*=.29
 if(Math.abs(x)>318){w=32;d=17;h=58+11*Math.floor(r*5)}
 }else if(k===16){
 if(Math.max(Math.abs(x-155),Math.abs(z+173))<122)continue
 h=9+r*r*(37+111*Math.exp(-Math.hypot(x+210,z+223)/128))
 if(Math.abs(x)<260&&z> -60)h=Math.min(h,21)
 w=28;d=29
 }else if(k===17){
 let shore=shoreline(k,x)
 if(z<shore)h=44+r**1.3*(101+89*Math.exp(-Math.abs(x)/295))
 else h=14+r*31
 if(z>340&&Math.abs(x)<323)h*=.45
 if(z>527&&Math.abs(x)>235)h*=2.4
 if(z<shore&&z>shore-265)h*=.52
 w=29;d=25
 }else if(k>=11){
 const dist=(a,b)=>Math.hypot(x-a,z-b)
 let focus=k===11?Math.min(dist(211,-204),dist(-322,-95)):k===12?dist(114,-164):k===13?dist(58,-165):dist(-34,-134)
 h=8+r**1.48*([37,72,49,45][k-11]+[80,134,108,129][k-11]*Math.exp(-focus/159))
 if(k===11){
 if(dist(-180,32)<168||Math.abs(x-43)<26&&z>-196&&z<40)continue
 if(x>141&&x<536&&z> -304&&z<369){
 w=32;d=17;h=54+Math.floor(r*4)*13
 if(z>115&&x<385)h=10+12*r
 if(z>0&&z<155&&x<425)h*=.62
 }else if(x> -152&&x<142&&z>-288&&z<53){w=33;d=31;h=11+r*17}
 else h=9+r*r*38
 if(z>75&&Math.abs(x)<315)h=Math.min(h,18)
 if(z>357&&x<420&&x>-70)h=Math.min(h,14)
 }
 if(k===13&&z>shoreline(k,x))h*=.47
 if(k===12||k===14)h*=.68+.38*Math.min(1,Math.abs(z)/180)
 if(k===14&&x< -200)h=10+13*r
 }else if(k>=5){
 let center=Math.hypot(x-(k===8?176:-142),z+232)
 h=9+r**1.5*([25,69,75,116,99,46][k-5]+(k===10?16:98)*Math.exp(-center/216))
 if(k===7&&z> -180)h*=.42
 if(k===7&&x< -240&&z> -301&&z< -112)h*=.26
 if(k===8&&z>shoreline(k,x))h*=.62
 if(k===8&&z> -95&&z<shoreline(k,x))h*=.26
 if(k===6&&z> -138)h*=.48
 if(k===5&&x<180)h*=.54
 if(k===5&&Math.abs(x+215)<72&&Math.abs(z-76)<135)h*=.48
 if(k===9&&z> -110)h*=.32
 if(k===10){if(z>shoreline(k,x)-70)continue;w=28;d=24;h=13+h*.49}
 if(z>0&&Math.abs(x)<240)h*=.41
 if((k===5||k===8)&&z>shoreline(k,x))h*=.44
 }
 let group=walls[Math.floor(rnd()*7)],b={x,z,w,d,h,group,i:group.count++,id:buildings.length,spire:0}
 buildings.push(b);place(b)
 if(k===3)put(roofs,b.id,x,h+2.45,z,w*1.02,4.9,d*1.02)
 else if(h>80)put(roofs,b.id,x,h+4,z,w*.72,8,d*.74)
 }
 for(let t of icons){
 t.g.visible=true
 let group=walls[0],b={x:t.x,z:t.z,h:t.h,w:t.w,d:t.w,icon:t.g,group,i:group.count++,id:buildings.length}
 buildings.push(b);put(group,b.i,0,-100,0,.01,.01,.01);put(roofs,b.id,0,-100,0,.01,.01,.01)}
 roofs.count=buildings.length;roofs.boundingSphere=null;trees.count=0
}

// Use connected, dry road segments only. Each lane wraps at its own ends.
const lanes=batch(mat(0x353c48),2200),cars=batch(mat(0xffffff),4096),glassCars=batch(mat(0x263449),4096),headlights=batch(basic(0xfff1b3),4096),taillights=batch(basic(0xff3621),4096)
const stripes=batch(basic(0xb7a67b),2200)
maskSurface(stripes);maskSurface(lanes)
let traffic=[]
const nightUniform={value:0}
const cityAmbient=scene.children.find(o=>o.isHemisphereLight)
const cycleSky=new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,uniforms:{night:nightUniform},
 vertexShader:`varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 d;uniform float night;
 float hash(vec2 a){return fract(sin(dot(a,vec2(12.897,43.376)))*45781.78);}
 float noise(vec2 a){vec2 p=floor(a),s=smoothstep(0.,1.,fract(a));return mix(mix(hash(p),hash(p+vec2(1,0)),s.x),mix(hash(p+vec2(0,1)),hash(p+1.),s.x),s.y);}
 void main(){
 vec3 v=normalize(d);float y=max(v.y,0.);
 vec2 uv=v.xz/(.17+max(v.y,-.1))*3.4;
 float haze=noise(uv)*.54+noise(uv*2.1)*.27+noise(uv*4.3)*.13+noise(uv*9.)*.06;
 haze*=smoothstep(-.005,.12,v.y);
 float dist=distance(v,normalize(vec3(.25,.155,-1.)));
 vec3 sky=mix(vec3(.79,.88,.98),vec3(.13,.49,.89),smoothstep(-.09,.61,y));
 sky=mix(sky,vec3(1.),.79*smoothstep(.49,.82,haze));
 sky+=vec3(1.,.87,.65)*(.3*exp(-8.*dist)+1.-smoothstep(.035,.037,dist));
 vec3 dark=mix(vec3(.19,.247,.367),vec3(.018,.038,.109),smoothstep(-.06,.31,y));
 dark+=vec3(.105,.049,.032)*exp(-16.*abs(y))*(.37+.63*noise(v.xz*7.));
 dark+=vec3(.06,.082,.119)*smoothstep(.08,.47,haze)*smoothstep(.02,.13,y);
 vec2 s=v.xy*540.+v.z*117.;
 dark+=smoothstep(.994,1.,hash(floor(s)))*(1.-smoothstep(.04,.39,length(fract(s)-.5)))*smoothstep(.03,.25,y);
 dark+=vec3(.58,.74,1.)*(.39*exp(-21.*dist)+1.-smoothstep(.033,.034,dist));
 dark+=vec3(.08,.078,.12)*smoothstep(.45,.79,haze);
 gl_FragColor=vec4(mix(sky,dark,night),1.);
 }`
})
const windowMaterials=new WeakSet()
// Local coordinates stay anchored to the original building when it splits.
function facadeStamp(g,id,b,x,y,z){
 if(g.geometry===cube)g.geometry=cube.clone()
 let info=g.geometry.getAttribute('facadeInfo')
 if(!info){
 info=new T.InstancedBufferAttribute(new Float32Array(g.instanceMatrix.count*4),4)
 g.geometry.setAttribute('facadeInfo',info)
 }
 info.setXYZW(id,x-b.x,y,z-b.z,b.design)
 info.needsUpdate=true
}
function facadeStyle(b){
 const hash=(b.id*47+cityId*31)%101
 // 0 curtain wall, 1 ribbed glass, 2 brick, 3 balconies, 4 limestone, 5 strip windows
 let style=b.h>65?[0,1,0,5,1][hash%5]:[3,2,4,5,3,0][hash%6]
 if(cityId===3&&b.h<46)style=4
 if(cityId===1&&b.h<52&&hash<65)style=2
 if(cityId===0&&b.h<52&&hash<56)style=3
 if(cityId===15)style=b.h>54&&Math.abs(b.x)>318?[3,5,1,3,0][hash%5]:hash%2
 if(cityId===16)style=[2,3,5,0][hash%4]
 if(cityId===18)style=b.h>62?hash%2:[2,3,5][hash%3]
 if(cityId===19)style=hash<78?4:2
 if(cityId===21)style=hash<78?4:2
 if(cityId===22)style=[4,3,2,3][hash%4]
 if(cityId===23)style=b.h>60?hash%2:[2,4,2,5][hash%4]
 if(cityId===24)style=b.h>50?hash%2:[3,5,3,2][hash%4]
 if(cityId===25)style=b.h>45?hash%2:[3,4,5][hash%3]
 if(cityId===26)style=b.z>310?3:[4,5,3,4][hash%4]
 if(cityId===27)style=b.h>40?3:b.x< -375?4:[1,4,5][hash%3]
 if(cityId===20)style=b.h>55?hash%2:[4,2,4,3][hash%4]
 if(cityId===17)style=b.h>68?hash%2:[3,5,3][hash%3]
 if(cityId===4&&b.h>35)style=hash%2
 if(cityId===2&&b.h<38)style=[5,3,2][hash%3]
 if(cityId===11&&b.x>141&&b.x<536&&b.h>=48)style=3
 const floors=Math.max(2,Math.round(b.h/(style===4?3.8:style===3?3:3.45)))
 return 100*(style+1)+Math.min(99,floors)+b.h/1000
}
const elevationVertex=`
attribute vec4 facadeInfo;
varying vec4 front;
varying vec3 faceDir;
`
const elevationCoord=`
 front=vec4(0.);
 faceDir=normal;
 #ifdef USE_INSTANCING
 vec3 span=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
 front=vec4(position*span+facadeInfo.xyz,facadeInfo.w);
 #endif
`
const elevationFragment=`
varying vec4 front;
varying vec3 faceDir;
float roomHash(vec2 p){
 vec3 v=fract(p.xyx*vec3(.1031,.103,.0973));
 v+=dot(v,v.yzx+33.33);
 return fract((v.x+v.y)*v.z);
}
float lineAA(float p,float width,float aa){return 1.-smoothstep(width-aa,width+aa,abs(p));}
`
const paintFacade=`
 if(front.w>90.){
 float style=floor(front.w/100.)-1.;
 float floors=floor(mod(front.w,100.));
 float height=fract(front.w)*1000.;
 bool glass=style<1.5;
 bool stone=style==4.;
 bool balcony=style==3.;
 bool strip=style==5.;
 float axis=abs(faceDir.x)>.5?front.z:front.x;
 float unit=glass?2.08:strip?2.42:balcony?3.82:3.04;
 vec2 grid=vec2(axis/unit,front.y*floors/max(.5,height));
 vec2 cell=floor(grid),p=fract(grid),edge=abs(p-.5);
 vec2 aa=clamp(fwidth(grid)*.48,.006,.31);
 float micro=1.-smoothstep(.12,.49,max(aa.x,aa.y));
 float seed=dot(vec3(height,style,floors),vec3(.71,13.5,17.));
 float room=roomHash(cell+floor(seed*92.));
 float floorLight=roomHash(vec2(cell.y,seed));
 float hue=fract(seed);
 vec3 shell=glass?vec3(.15,.23,.32):style==2.?mix(vec3(.29,.135,.089),vec3(.49,.31,.21),hue):stone?vec3(.79,.65,.48):mix(vec3(.42,.51,.58),vec3(.84,.79,.67),hue);
 shell*=.86+.26*hue;
 float bay=glass?.452:strip?.474:balcony?.396:stone?.267:.335;
 float sill=glass?.402:strip?.264:stone?.356:.326;
 vec2 mask=1.-smoothstep(vec2(bay,sill)-aa,vec2(bay,sill)+aa,edge);
 float windowArea=mask.x*mask.y;
 float inset=lineAA(edge.x-bay,.027,aa.x)*mask.y+lineAA(edge.y-sill,.032,aa.y)*mask.x;
 float cornice=lineAA(p.y-.965,.029,aa.y);
 float lintel=lineAA(p.y-.88,.064,aa.y);
 shell*=1.-.26*lintel+.42*cornice;
 if(style==2.){
 vec2 brick=vec2(axis*1.85+mod(floor(front.y*4.2),2.)*.5,front.y*4.2);
 shell*=1.+micro*(roomHash(floor(brick))-.55)*.26;
 }
 vec3 eyeDir=normalize(vViewPosition);
 vec3 mirror=reflect(-eyeDir,normalize(normal));
 float reflected=mirror.y+.15*front.y/max(height,1.);
 float band=smoothstep(.04,.12,abs(fract((axis+front.y*.52)*.062+seed)-.46));
 float skyline=.065+.32*roomHash(vec2(floor(axis*.46),floor(seed)));
 float dawn=smoothstep(-.62,.38,reflected);
 vec3 pane=mix(vec3(.051,.094,.155),mix(vec3(.23,.54,.78),vec3(.45,.67,.78),hue),dawn);
 pane*=.72+.28*smoothstep(skyline-.03,skyline+.03,reflected+.15);
 pane*=.76+.26*room+.19*band;
 pane+=vec3(.22,.28,.31)*pow(max(0.,1.-abs(dot(eyeDir,normal))),3.);
 float frame=lineAA(p.x-.5,.018,aa.x)*micro;
 if(!glass)pane*=.63;
 pane*=1.-.48*frame-.37*smoothstep(.62,.88,p.y);
 float shade=step(.61,room)*smoothstep(.46+room*.31,.51+room*.31,p.y);
 pane=mix(pane,vec3(.56,.56,.48),shade*.55);
 vec3 wall=mix(shell,pane,windowArea);
 wall*=1.-.34*min(1.,inset)*micro;
 if(style==1.||stone){
 float rib=lineAA(edge.x-.475,stone?.052:.044,aa.x);
 wall=mix(wall,shell*1.6,rib);
 }
 if(balcony){
 float rail=lineAA(p.y-.417,.021,aa.y);
 float bars=lineAA(fract(p.x*9.)-.5,.086,.06)*micro*step(.13,p.y);
 wall=mix(wall,vec3(.16,.23,.28),max(rail,bars*step(p.y,.44))*mask.x);
 wall=mix(wall,shell*1.17,lineAA(p.y-.13,.074,aa.y));
 wall*=1.-.36*smoothstep(.71,.99,p.y);
 }
 float base=1.-smoothstep(.0,.24,front.y/max(height,1.));
 wall*=1.-.27*base;
 float trim=glass?lineAA(mod(grid.y,9.)-.075,.069,aa.y):0.;
 wall=mix(wall,shell*1.65,trim);
 // Light groups of rooms, with office floors and residential apartments on separate schedules.
 float sideSeed=seed+dot(faceDir.xz,vec2(17.64,87.45));
 float occupancy=roomHash(vec2(floor(seed*17.),style));
 bool office=glass||strip;
 float suite=roomHash(vec2(floor((cell.x+floorLight*4.)/(office?5.:2.)),cell.y)+sideSeed);
 float renting=roomHash(vec2(floor(cell.y/3.),floor(seed*8.)));
 float openPlan=step(.72-.32*occupancy,floorLight*.61+renting*.39);
 float lit=office?openPlan*step(.26,suite):step(.93-.32*occupancy,.83*suite+.17*room);
 float strength=office?.31+.53*suite:.42+.69*room;
 float neutral=office?.41+.57*renting:.04+.47*roomHash(vec2(floor(cell.x/2.),cell.y)+seed);
 vec3 lamp=mix(vec3(1.16,.56,.26),vec3(.61,.82,1.),neutral);
 float curtain=1.-smoothstep(.57+.36*suite,.61+.36*suite,p.y)*.64;
 float indoor=(.37+.63*smoothstep(.04,.86,p.y))*curtain*(1.-.7*frame)*(.78+.22*band);
 float detail=1.-smoothstep(.31,1.55,max(fwidth(grid.x),fwidth(grid.y)));
 float nightWindow=mix(office?.62:.32,windowArea,detail);
 float litArea=mix(office?openPlan*.26:.045+.08*occupancy,lit*strength*indoor,detail);
 float shop=(1.-smoothstep(.65,1.16,grid.y))*step(.48,occupancy);
 vec3 signColor=mix(vec3(.54,.26,.12),vec3(.14,.36,.56),hue);
 vec3 interior=lamp*litArea*nightWindow;
 vec3 reflection=vec3(.028,.066,.115)*(.31+.54*dawn+.16*band)*nightWindow;
 float corniceGlow=trim*step(.86,hue)*.28;
 vec3 streetGlow=(signColor*shop*(.19+.77*nightWindow)+vec3(.132,.066,.035)*base*base)*(.32+.68*occupancy);
 diffuseColor.rgb=mix(wall,wall*vec3(.49,.62,.81),isNight);
 totalEmissiveRadiance=mix(pane*.22*windowArea,interior+reflection+streetGlow+signColor*corniceGlow+wall*.032,isNight);

 }
`

function lightWindows(m){
 if(!m.map||windowMaterials.has(m))return
 windowMaterials.add(m)
 const old=m.onBeforeCompile,key=m.customProgramCacheKey()
 m.customProgramCacheKey=()=>key+'-lightcycle'
 m.onBeforeCompile=(shader,renderer)=>{
 old.call(m,shader,renderer)
 shader.vertexShader=elevationVertex+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+elevationCoord)
 shader.uniforms.isNight=nightUniform
 shader.fragmentShader=elevationFragment+'uniform float isNight;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',`
 vec3 pane=texture2D(map,vMapUv).rgb;
 float warm=smoothstep(.055,.36,pane.r-pane.b)*smoothstep(.19,.68,pane.r);
 float cool=smoothstep(.67,.94,pane.b)*smoothstep(.59,.94,pane.g);
 float lit=max(warm,cool);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.15,.235,.335),lit*(1.-isNight)*.9);
 totalEmissiveRadiance=isNight*(pane*.046+vec3(.69,.45,.32)*warm+vec3(.34,.55,.72)*cool);
 ${paintFacade}
 `)
 }
 m.needsUpdate=true
}
const lampPoles=batch(mat(0x455163),6000),lampHeads=batch(basic(0xffe0bb),6000)
function poolBatch(color,capacity,beam){
 const geo=new T.PlaneGeometry(1,1);geo.rotateX(-Math.PI/2)
 const shader=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
 uniforms:{color:{value:new T.Color(color)},holes:{value:cuts}},
 vertexShader:`varying vec2 st;varying vec2 xz;void main(){st=uv;vec4 p=instanceMatrix*vec4(position,1.);xz=p.xz;gl_Position=projectionMatrix*viewMatrix*p;}`,
 fragmentShader:`varying vec2 st;varying vec2 xz;uniform vec3 color;uniform sampler2D holes;void main(){
 if(texture2D(holes,xz/2084.+.5).r>.19)discard;
 float a=${beam?'(1.-smoothstep(.02,.14+.36*st.y,abs(st.x-.5)))*(1.-st.y)':'pow(max(0.,1.-length(st-.5)*2.),2.)'};
 gl_FragColor=vec4(color,a*.79);}`})
 const o=new T.InstancedMesh(geo,shader,capacity);o.frustumCulled=false;scene.add(o);return o
}
const pools=poolBatch(0xffbd8c,6000,false),beams=poolBatch(0xfff6cd,4096,true)
const lampSites=[]
function syncLamps(){
 let i=0
 for(let [x,z] of lampSites){
 if(elevation(x,z)<-.18)continue
 put(lampPoles,i,x,2.35,z,.16,4.7,.16)
 put(lampHeads,i,x,4.8,z,.78,.32,.78)
 put(pools,i,x,.405,z,21,1,21)
 i++
 }
 lampHeads.count=lampPoles.count=pools.count=i
}
function cityLighting(light){
 const dark=!light
 tide.material.uniforms.harbourLights.value=dark?1:0
 nightUniform.value=dark?1:0
 const dome=district?.horizon||(cityId===0?hanSky:nySky)
 dome.material=cycleSky
 scene.fog.color.set(dark?0x27395b:0xc8e0f7)
 sun.color.set(dark?0x8db1f5:0xfff2dc);sun.intensity=dark?.58:2.25
 cityAmbient.color.set(dark?0x94b4fa:0xf6faff);cityAmbient.intensity=dark?.43:1.67
 cityAmbient.groundColor.set(dark?0x343863:0xaaaed0)
 for(const g of [...sets,...facades,...nyWalls,...(district?.walls||[]),...panels])lightWindows(g.material[0])
 for(const o of [headlights,taillights,lampHeads,pools,beams])o.visible=dark&&!erased
 tide.material.uniforms.skyTint.value.set(dark?0x1c325a:0xc6e5ff).convertLinearToSRGB()
 tide.material.uniforms.deep.value.set(dark?0x050f25:cities[cityId][4]).convertLinearToSRGB()
}

function layStreets(){
 lampSites.length=0
 traffic=[];lanes.count=stripes.count=0
 let spacing=[30,24,40,40,40][cityId]??40,limit=[630,440,1000,1000,1000][cityId]??1000
 for(let vertical of [false,true]){
 if(vertical&&cityId===1)continue
 for(let line=cityId===0?-585:cityId===1?-630:-960;line<limit;line+=spacing){
 let blockers=buildings.filter(b=>Math.abs((vertical?b.x:b.z)-line)<(vertical?b.w:b.d)*.5+1.9)
 let start=null
 for(let t=-limit;t<=limit;t+=5){
 let x=vertical?line:t,z=vertical?t:line
 let dry=cityId===0?!(span(z)>0&&Math.abs(x-river(z))<span(z)+7):cityId===1?x>banks(z)[0]+6&&x<banks(z)[1]-6:!coast(cityId,x,z)
 if(cityId===1&&Math.abs(x+166)<50&&Math.abs(z+12)<50)dry=false
 if(cityId===2&&((Math.abs(x+305)<73&&Math.abs(z-70)<73)||(Math.abs(x-170)<71&&Math.abs(z+490)<68)))dry=false
 if(cityId===10&&z>shoreline(10,x)-57)dry=false
 if(cityId===6&&Math.hypot((x-252)/106,(z-5)/86)<1)dry=false
 if(cityId===0&&inRoyalGrounds(x,z,3))dry=false
 if(cityId>=18&&civicZone(cityId,x,z))dry=false
 if(cityId===11&&(Math.hypot(x+180,z-32)<164||Math.abs(x-43)<23&&z> -201&&z<42))dry=false
 if(t<limit&&dry&&elevation(x,z)<.2&&!(cityId===3&&Math.abs(x+90)<70&&z>-430&&z<50)&&!(cityId===1&&z< -168&&z> -515&&x>-128&&x< -6)&&!blockers.some(b=>Math.abs((vertical?b.z:b.x)-t)<(vertical?b.d:b.w)/2+3)){
 start??=t;continue
 }
 if(start===null)continue
 let len=t-start-5
 if(len>=65){
 for(let s=start+12;s<start+len-4&&lampSites.length<6000;s+=28)lampSites.push(vertical?[line+2.1,s]:[s,line+2.1])
 let mid=start+len/2
 put(lanes,lanes.count++,vertical?line:mid,.19,vertical?mid:line,vertical?4:len,.16,vertical?len:4)
 put(stripes,stripes.count++,vertical?line:mid,.29,vertical?mid:line,vertical?.13:len,.03,vertical?len:.13)
 for(let dir of [-1,1]){
 let n=Math.ceil(len/(79+rnd()*65)),offset=rnd(),speed=10+rnd()*13
 for(let i=0;i<n;i++){
 let bus=rnd()<.08
 traffic.push({vertical,line:line+dir*.94,start,len,speed:dir*speed,u:(i+offset)*len/n,bus,color:new T.Color([0xeae8dc,0x24293b,0x4e7599,0xffb820,0xe84834,0xbec8d1,0xffffff][Math.floor(rnd()*7)])})
 }
 }
 }
 start=null
 }
 }
 }
 syncLamps();moveCars(0)
}
function moveCars(dt){
 let n=0
 for(let a of traffic){
 a.u=(a.u+dt*a.speed+a.len)%a.len
 let v=a.vertical,q=a.start+a.u,x=v?a.line:q,z=v?q:a.line
 if(elevation(x,z)<-.25)continue
 let len=a.bus?7:3.8,dir=Math.sign(a.speed)
 function part(g,offset,y,w,h,d){put(g,n,x+(v?0:offset),y,z+(v?offset:0),v?w:d,h,v?d:w)}
 part(cars,0,.77,1.55,.92,len);cars.setColorAt(n,a.color)
 part(glassCars,-dir*.17,1.49,1.34,a.bus?1.2:.61,len*.64)
 if(nightUniform.value){
 const dist=dir*(len*.5+5)
 dummy.position.set(x+(v?0:dist),.38,z+(v?dist:0))
 dummy.rotation.y=v?(dir>0?Math.PI:0):-dir*Math.PI/2
 dummy.scale.set(5.2,1,10);dummy.updateMatrix();beams.setMatrixAt(n,dummy.matrix);dummy.rotation.y=0
 }
 part(headlights,dir*len/2,.84,1.36,.4,.44)
 part(taillights,-dir*len/2,.92,1.33,.32,.4)
 n++
 }
 beams.count=n;beams.instanceMatrix.needsUpdate=true
 for(let g of [cars,glassCars,headlights,taillights])g.count=n
 if(n)cars.instanceColor.needsUpdate=true
}
function buildCity(){
 cityId=+city.value;let k=cityId, [, ,fog,light,water,density]=cities[k]
 seed=5723+k*127;nt=0;buildings=[];tiles.count=bridges.count=hills.count=0
 for(let g of sets){g.count=0;g.boundingSphere=null
 let wall=g.material[0];wall.color.set([0xffffff,0xe2edff,0x817bb2,0xffe9c3,0xe0faff][k]??0xffffff)
 wall.emissiveMap=wall.map;wall.emissive.set(k===2?0xffb6ee:0x000000);wall.emissiveIntensity=.82;wall.needsUpdate=true}
 roofs.geometry=k===3?mansard:cube;roofs.material.color.set([0x78899f,0x72869a,0x453859,0x485468,0xd2c1ae][k]??0x657284)
 scene.fog.color.set(fog);scene.fog.density=density;sun.color.set(light);sun.intensity=k===2?.6:2.3
 sky.material.uniforms.haze.value.set(fog).convertLinearToSRGB()
 sky.material.uniforms.zenith.value.set(k===2?0x10112e:0x3868aa).convertLinearToSRGB()
 ocean.material.color.set(water);tiles.material.color.set(k===4?0xffdca2:k===2?0x595485:0xffffff)
 capital.visible=k===0;ny.visible=k===1;ocean.visible=k!==1;sky.visible=false
 if(district)district.group.visible=false;district=null
 cam.fov=[29,31,35,32,38][k]??37;cam.far=5200;cam.updateProjectionMatrix()
 mountains(k)
 if(k===0){seoul();for(let tower of summitObjects){tower.visible=true;tower.position.y=0};expandDistricts()}
 else if(k===1){newYork();expandDistricts()}
 else loadDistrict(k)
 if(portTours[k]){
 portViews.replaceChildren()
 portTours[k].forEach(([name],i)=>portViews.add(new Option(name,i)))
 city.after(portViews)
 }else portViews.remove()
 if(k===11){city.after(daeguViews);daeguViews.value=0}else daeguViews.remove()
 skyline();layStreets();fillWater(k);cityLighting(document.documentElement.classList.contains("light"))
}
// Swept wings and twin engine nacelles
const jet=new T.Group();cam.add(jet)
const modelCache={}
function equipment(kind){
 if(modelCache[kind])return modelCache[kind].clone()
 let g=new T.Group(),gray=0x89939d,metal=0x3a434d,black=0x182127,windowBlue=0x3f627d,sand=0xd5b886,olive=0x464b42
 let paints=new Map()
 function add(geo,color,x,y,z){
 if(!paints.has(color))paints.set(color,mat(color))
 let o=mesh(geo,paints.get(color),g);o.position.set(x,y,z);return o}
 function slab(x,y,z,w,h,d,c){let o=add(cube,c,x,y,z);o.scale.set(w,h,d);return o}
 function round(x,y,z,w,h,d,c){let o=add(new T.SphereGeometry(1,14,10),c,x,y,z);o.scale.set(w,h,d);return o}
 function pipe(x,y,z,r,l,c,axis=2,tip=r){let o=add(new T.CylinderGeometry(tip,r,l,12),c,x,y,z);if(axis===2)o.rotation.x=Math.PI/2;if(axis===0)o.rotation.z=Math.PI/2;return o}
 function skin(rows,c){
 let arr=[],idx=[]
 for(let [z,y,w,h,r] of rows){
 let j=arr.length/3
 arr.push(-w*r,y+h,z,w*r,y+h,z,w,y,z,-w,y,z)
 if(j)for(let a=0;a<4;a++){let b=(a+1)%4;idx.push(j+a,j+b,j-4+a,j-4+a,j+b,j-4+b)}
 }
 let n=arr.length/3-4;idx.push(0,1,2,0,2,3,n,n+2,n+1,n,n+3,n+2)
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(arr,3));geo.setIndex(idx)
 if(['ship','sub','battleship'].includes(kind))geo=geo.toNonIndexed()
 geo.computeVertexNormals();add(geo,c,0,0,0)
 }
 if(kind==='b2'){
 // Folded wing panels share a shallow central ridge and a sawtooth trailing edge.
 const sections=[[0,17,-9,3.3],[4,14,-13,2.9],[9,10,-8,2],[15,5,-14,1.45],[21,0,-9,1],[39,-14,-18,.24]]
 for(let s of [-1,1]){
 const section=([x,front,rear,h])=>[[s*x,0,front],[s*x,h,front*.58+rear*.42],[s*x,0,rear],[s*x,-h*.6,front*.58+rear*.42]]
 for(let i=1;i<sections.length;i++){
 const a=section(sections[i-1]),b=section(sections[i])
 for(let j=0;j<4;j++){
 let k=(j+1)%4,geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute([...a[j],...a[k],...b[k],...b[j]],3))
 geo.setIndex(s>0?[0,2,1,0,3,2]:[0,1,2,0,2,3]);geo.computeVertexNormals()
 add(geo,j>1?0x222835:[0x485262,0x37404e,0x414a58][(i+j)%3],0,0,0)
 }}
 round(s*6.6,1.8,1,2.7,1.38,8.5,0x394352)
 round(s*6.6,2.55,6,2,.65,2.7,0x101824)
 slab(s*6.6,1.58,-7.1,4.8,.44,4,0x171b21)
 for(let n=-2;n<=2;n++)slab(s*6.6+n*.74,1.85,-7,.14,.12,3.5,0x68727e)
 round(s*38.5,.18,-15.5,.5,.24,.58,s>0?0xf94733:0x56ffa5)
 round(s*1.05,3.02,10,1.12,.72,2.1,0x203e56).rotation.y=-s*.24
 }
 round(0,2.35,7.1,3.15,1.28,6.7,0x424b57)
 slab(0,3.61,9,.16,.1,3.5,0x76818f)
 }
 if(kind==='bomber'||kind==='strike'){
 let heavy=kind==='bomber',n=heavy?30:16
 round(0,0,0,heavy?3:2,heavy?3:2,n,gray)
 round(0,1.4,n*.68,1.8,1.4,4,windowBlue)
 slab(0,4,-n*.79,.75,heavy?12:7,7,metal).rotation.x=-.37
 for(let s of [-1,1]){
 slab(s*n*.58,0,-2,n*1.29,1.1,heavy?10:6,gray).rotation.y=s*(heavy?.46:.09)
 slab(s*6,2,-n*.81,13,.64,4,gray).rotation.y=s*.29
 for(let j of [1,2]){
 let x=s*n*.42*j,z=heavy?4-j*6:-2
 if(heavy){
 slab(x,-1,z,1,4,3,metal)
 for(let q of [-1,1]){pipe(x+q*1.4,-3,z,1.4,8,metal);pipe(x+q*1.4,-3,z+4,1,.4,black)}
 }else{
 pipe(x,-1,z,.58,7,sand);pipe(x,-1,z+4,.6,2,black,2,.1)
 }
 }
 if(!heavy){pipe(3*s,1,-7,1.5,9,metal);slab(s*6,3,-13,.5,5,4,gray)}
 }}
 if(kind==='flak'){
 slab(0,2,0,9,3,15,olive)
 for(let s of [-1,1]){
 slab(s*4,1,0,2,2.5,15,black)
 for(let z=-6;z<=6;z+=2)pipe(s*4.8,1,z,1,.6,olive,0)
 for(let j of [0,1])pipe(s*3,7+j,5,.36,12,metal).rotation.x-=.45
 }
 pipe(0,5,0,4,4,olive,1,3);round(0,9,-3,3,2.5,.6,gray)
 }

 if(kind==='rocket'||kind==='howitzer'){
 const rocket=kind==='rocket',hull=rocket?0x556541:0x9c9368
 slab(0,2,0,8,2.5,16,hull)
 slab(0,3.15,0,8.5,.6,16,metal)
 for(let s of [-1,1]){
 if(!rocket)slab(s*3.8,1.1,0,1.65,2.5,16.1,black)
 for(let i=0;i<(rocket?4:7);i++){
 let z=rocket?[-6,-3,3.3,6][i]:i*2.22-6.66
 pipe(s*3.94,1,z,rocket?1.43:1.04,1.52,black,0)
 pipe(s*4.77,1,z,.78,.22,hull,0);pipe(s*4.91,1,z,.33,.18,metal,0)
 }
 slab(s*3.1,3.73,7.92,1,.44,.26,0xffecaf)
 slab(s*3.5,2.5,-8,.83,.37,.2,0xee452b)
 pipe(s*3.5,5.4,1.9,.073,5.4,metal,1)
 }
 if(rocket){
 slab(0,4.64,5.55,7.8,3.6,4.8,hull)
 for(let s of [-1,1]){
 slab(s*1.85,5.24,7.98,3.35,1.36,.12,windowBlue).rotation.x=-.13
 slab(s*3.96,5.24,5.85,.15,1.35,2.65,windowBlue)
 slab(s*2.1,6.81,5.5,2.5,.3,3.5,olive)
 }
 for(let j=0;j<4;j++)slab(0,3.4+j*.24,8.04,3,.14,.21,black)
 pipe(0,4,-2.7,3.4,1.8,metal,1)
 slab(0,7,-2.7,8.7,4.65,11,olive).rotation.x=-.54
 for(let i=-2;i<=2;i++)for(let j of [-1,1]){
 let x=i*1.62,y=7+j*.75,z=-2.7-j*.45
 pipe(x,y,z,.79,11.4,hull).rotation.x-=.54
 pipe(x,y+2.95,z+4.93,.65,.24,black).rotation.x-=.54
 pipe(x,y-2.95,z-4.93,.63,.22,metal).rotation.x-=.54
 }
 }else{
 slab(0,5.03,-1.8,7.65,3.56,8.65,hull)
 for(let s of [-1,1]){
 slab(s*3.64,5,-1,1.2,3.48,6.4,olive).rotation.z=s*.22
 for(let i=0;i<5;i++)slab(s*4.24,5.18,-4+i*1.31,.26,1.62,1.1,hull)
 }
 pipe(-1.62,7,-3,1.44,.61,metal,1)
 slab(1.77,7.21,-1.12,1.7,1.18,1.6,olive)
 slab(1.77,7.35,-.26,1.23,.61,.16,windowBlue)
 for(let [d,r,l,col] of [[2,1.15,5,olive],[8,.58,13,hull],[14,.81,2.35,metal],[15.2,.5,.15,black]]){
 pipe(0,5.85+d*.479,2+d*.878,r,l,col).rotation.x-=.5
 }
 }
 }else if(kind==='drone'){
 skin([[-8,0,.66,.84,.66],[0,-.72,1.46,2.38,.56],[6,-.58,1.34,2.1,.7],[8,0,.48,.64,.5]],0xa6afb6)
 round(0,-1.04,5,1.07,1.12,1.13,metal);round(0,-1.23,5.88,.59,.57,.32,windowBlue)
 for(let s of [-1,1]){
 slab(s*8,.48,-.6,16,.46,2.62,gray).rotation.y=s*.13
 slab(s*15.75,1,-1.66,.22,1.55,2,metal).rotation.z=-s*.3
 slab(s*2.5,1.18,-6.74,6,.29,2.12,metal).rotation.z=s*.49
 for(let j of [4,7]){
 slab(s*j,-.18,-.42,.3,1.5,1.43,metal)
 pipe(s*j,-1,.18,.36,5.24,0xd6d9d7)
 pipe(s*j,-1,3.14,.37,.87,black,2,.04)
 }
 }
 pipe(0,.36,-8.45,.6,1.4,black)
 }else
 if(kind==='tank'){
 skin([[-7,1,4,3,1],[4,1,4,3,1],[8,1,3.8,1.4,1]],sand)
 skin([[-5,4,3.8,2.5,.93],[1,4,3.9,2.5,.8],[5,4,2.6,1.7,.8]],0xc3a576)
 pipe(0,5.2,11,.34,15,sand);pipe(0,5.2,7,.51,6,0xa8895c);pipe(0,5.2,18.35,.39,.5,black)
 pipe(1,6.9,-1,1,1,sand,1);pipe(1,7.6,1,.12,5,black)
 for(let s of [-1,1]){
 slab(s*3.6,1.4,0,1.75,2.6,14,black);slab(s*4,3,0,1.6,2.1,14,sand)
 for(let i=-3;i<=3;i++)pipe(s*4.5,1.15,i*1.91,.86,.32,0x8d754f,0)
 for(let i=0;i<4;i++)slab(4.6*s,3,i*3.4-5,.54,1.88,3.27,0xdac095)
 slab(3.7*s,5.3,-2,.9,1.8,5,olive)
 pipe(2.4*s,7,-4,.065,4,black,1)
 }}
 if(kind==='heli'){
 round(0,0,0,2.6,3.4,10,olive)
 pipe(0,1,-13,1,17,olive,2,2.1)
 slab(0,3,-21,.7,6,3,olive).rotation.x=-.34
 slab(.59,4,-21,.31,8,.56,black).rotation.x=.71
 round(0,2,4,2.22,2.68,5.8,windowBlue)
 for(let i of [2,5,8])slab(0,3.8-(i-2)*.23,i,4.28,.48,.46,olive)
 slab(0,4.2,4,.37,.42,9,olive).rotation.x=.21
 pipe(0,5,0,.54,6,metal,1);pipe(0,8,0,1.3,.9,black,1)
 round(0,-1,9,1.52,1.55,1.62,black);pipe(0,-3,8,.24,6,black)
 for(let s of [-1,1]){
 pipe(s*3,1,-2,1.7,8,olive);pipe(s*3,1,2,1.24,.37,black)
 slab(s*6,0,-1,9,.58,3,olive)
 pipe(s*9,-1.6,0,1.25,5,olive)
 for(let i=0;i<7;i++)pipe(s*9+.72*Math.sin(i*.9),-1.6+.72*Math.cos(i*.9),2.6,.23,.32,black)
 for(let i of [5,6])pipe(s*i,-1.4,0,.37,6,metal)
 slab(2.6*s,-3,2,.45,4,.46,metal).rotation.z=s*.4
 pipe(3.35*s,-5,2,1,.72,black,0)
 }}
 if(kind==='jet'){
 skin([[-9,-.55,2.9,1.5,.88],[1,-.56,3,1.69,.82],[5,-.62,1.3,1.62,.89],[12,0,.07,.1,1]],gray)
 round(0,1.05,3,1.16,1.05,3.14,black);round(0,1.35,3.5,.95,.92,2.45,windowBlue)
 pipe(0,.17,9,1.18,6,metal,2,.04)
 for(let s of [-1,1]){
 let o=slab(s*5,0,-1.9,9,.31,4.6,gray);o.rotation.y=s*.55
 slab(s*4,.15,-7.7,5,.27,3,gray).rotation.y=s*.4
 slab(s*2.45,2.07,-7.4,.32,4.7,2.9,metal).rotation.set(-.38,0,-s*.22)
 pipe(s*1.65,.12,-3,1.13,12,0x687581)
 slab(s*2.12,-.09,3,1.88,1.74,.51,black)
 pipe(s*1.65,.12,-9.2,.96,1,black);pipe(s*1.65,.12,-9.8,.74,.3,0x70dafa)
 for(let i of [4,6,8])pipe(s*i,-.58,2-i*.55,.23,4.8,0xe1e4de)
 }}
 // Fine details are baked into the same vertex-colored draw as the vehicle.
 const ivory=0xd9dedd,navy=0x263548,steel=0x606e7c,caution=0xeeb04d,glass=0x42869e
 const luminous=new Set([0xacecff,0xf94733,0x56ffa5,0xffecaf,0x70dafa,0xffbf61])
 const light=(x,y,z,r,c)=>round(x,y,z,r,r*.73,r,c)
 function strut(a,b,w,c){
 let start=V(...a),end=V(...b),p=start.clone().lerp(end,.5)
 let o=slab(p.x,p.y,p.z,w,w,start.distanceTo(end),c)
 o.quaternion.setFromUnitVectors(V(0,0,1),end.sub(start).normalize())
 }
 function exhaust(x,y,z,r){
 pipe(x,y,z,r,.65,steel,2,r*1.15)
 pipe(x,y,z-.35,r*.91,.15,black)
 pipe(x,y,z-.46,r*.57,.1,0x70dafa)
 for(let j=0;j<10;j++){
 let a=j*Math.PI/5
 slab(x+r*Math.sin(a),y+r*Math.cos(a),z,.32*r,.12*r,1,j%2?metal:gray).rotation.z=-a
 }}
 // Naval fittings are baked with the hull, including the guard rails and rigging.
 if(['carrier','battleship','ship','sub'].includes(kind)){
 const cv=kind==='carrier',bb=kind==='battleship',sub=kind==='sub'
 const hull=0x536578,side=0x8194a4,top=0xabbac4,deck=0x475563,port=0x142634
 const sides=[-1,1],tau=Math.PI*2
 function ringMark(x,y,z,r,c,n=24){
 for(let i=0;i<n;i++){
 const pt=a=>[x+r*Math.sin(a),y,z+r*Math.cos(a)]
 strut(pt(i*tau/n),pt((i+1)*tau/n),.16,c)
 }}
 // Longitudinal sections: z, half beam, optional deck sheer.
 function shell(rows,y,h,base,lip,c){
 const verts=[]
 for(let s of sides){
 const course=rows.map(([z,r,l=0])=>[[s*r*base,y+l,z],[s*r*lip,y+h+l,z]])
 const quad=(a,b,d,e)=>verts.push(...a,...b,...d,...a,...d,...e)
 for(let j=1;j<course.length;j++){
 const [a,b]=course[j-1],[d,e]=course[j]
 quad(a,b,e,d)
 quad(b,[0,b[1],b[2]],[0,e[1],e[2]],e)
 }
 for(let [a,b] of [course[0],course.at(-1)])quad(a,b,[0,b[1],b[2]],[0,a[1],a[2]])
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.computeVertexNormals()
 add(geo,c,0,0,0)
 }
 function radar(x,y,z,r){
 pipe(x,y,z,r*.84,r,steel,1)
 round(x,y+r*.76,z,r,r,r,ivory)
 pipe(x,y+r*.62,z,r*1.01,.12,gray,1)
 }
 function hullNumber(x,y,z,s,angle){
 // Seven-segment pennant numbers on the sloping bow.
 for(let j=0;j<2;j++){
 let digit=(bb?['6','3']:['7','5'])[j]
 for(let [i,[dx,dy,w,h]] of [[0,1,1.14,.21],[.5,.5,.21,1],[.5,-.5,.21,1],[0,-1,1.14,.21],[-.5,-.5,.21,1],[-.5,.5,.21,1],[0,0,1.14,.21]].entries()){
 if(!({'6':'023456','3':'01236','7':'012','5':'02536'})[digit].includes(i))continue
 let u=(j-.5)*1.49+dx
 slab(s*(x+.15*dy)+u*Math.sin(angle),y+dy,z-s*u*Math.cos(angle),.28,h,w,ivory).rotation.y=-s*angle
 }}
 }
 function lattice(x,y,z,h,r){
 for(let s of sides)for(let d of sides){
 const pt=(s,d,t)=>[x+s*r*(1-.81*t),y+h*t,z+d*r*.65*(1-.81*t)]
 strut(pt(s,d,0),pt(s,d,1),.29,side)
 for(let j=0;j<3;j++)strut(pt(s,d,j/3),pt(-s,d,(j+1)/3),.15,steel)
 }
 for(let i=0;i<3;i++){
 const Y=y+h*(.27+i*.29),w=r*(4-i*.66)
 slab(x,Y,z,w,.28,1.3,top)
 for(let s of sides){
 strut([x,Y-1.75,z],[x+s*w*.48,Y,z],.16,gray)
 pipe(x+s*w*.47,Y+.86,z,.09,2.1,steel,1)
 }
 }
 pipe(x,y+h+2,z,.17,6,steel,1)
 slab(x,y+h,z,r*2,.31,1.6,black)
 light(x,y+h+5,z,.35,0xf94733)
 }
 function bridge(x,y,z,w,d){
 slab(x,y,z,w,.52,d,ivory)
 slab(x,y+1.15,z,w-.7,2,d-.6,port)
 for(let s of sides){
 for(let i=-3;i<=3;i++)slab(x+i*w*.13,y+1.2,z+s*(d*.5-.25),w*.107,1.14,.14,glass)
 for(let i=-2;i<=2;i++)slab(x+s*(w*.5-.28),y+1.2,z+i*d*.18,.16,1.14,d*.15,glass)
 light(x+s*w*.49,y+.35,z,.27,s===1?0xf94733:0x56ffa5)
 }
 slab(x,y+2.28,z,w+.45,.47,d+.42,top)
 }
 if(sub){
 // Streamlined pressure hull and tapered stern.
 const profile=[[-46,1.4],[-39,3.2],[-31,5.7],[-23,6.65],[-12,7],[15,7],[28,6.65],[36,5.92],[41,4.5],[44,2.9],[45,.2]]
 for(let j=1;j<profile.length;j++){
 const [z,r]=profile[j-1],[b,t]=profile[j]
 pipe(0,-1,(z+b)/2,r,b-z,j>=8?0x182431:0x27333e,2,t)
 }
 for(let z of [-23,-12,15,28])pipe(0,-1,z,z===28||z===-23?6.7:7.04,.18,steel)
 slab(0,5.8,-3,5,.44,42,0x344653)
 skin([[-4,5,1.5,8,.68],[1,5,2.05,10,.82],[8,5,2,10,.86],[11,5,.48,8,.78]],0x344652)
 slab(0,15,4.6,3.4,.43,7.4,black)
 for(let i=0;i<4;i++){
 let z=2+i*1.52,h=[4.2,6.2,3,5.1][i]
 pipe(0,15+h/2,z,.18,h,steel,1)
 slab(0,15+h,z,.53,.55,1.15,port)
 }
 light(0,21.5,3.5,.24,0xf94733)
 for(let s of sides){
 slab(s*1.91,13.3,6,.24,.59,5.2,port)
 slab(s*5,10,5,7,.46,3.3,hull).rotation.y=s*.18
 for(let j=0;j<7;j++){
 let z=-21+j*2.77
 pipe(s*1.38,6.04,z,1.16,.22,steel,1)
 pipe(s*1.38,6.16,z,.98,.14,0x17222e,1)
 }
 for(let j=0;j<19;j++)slab(s*5.64,2.87,-18+j*2,.25,.46,1.09,black)
 for(let d of sides){
 let fin=slab(s*4.8,d*4.8-1,-38,11,.68,6,hull)
 fin.rotation.order='ZXY';fin.rotation.z=s*d*.785;fin.rotateY(s*.31)
 }}
 pipe(0,-1,-46,2.8,4,black,2,3.2)
 pipe(0,-1,-48.1,1.25,.84,steel)
 for(let i=0;i<7;i++){
 let a=i*tau/7
 slab(Math.cos(a)*1.85,-1+Math.sin(a)*1.85,-48.18,2,.47,.54,0xb59b60).rotation.z=a+.35
 }
 }else{
 const rows=cv?[[-56,10],[-43,12],[-17,13],[24,12.6],[43,9],[54,4],[59,.45]]:
 bb?[[-56,4],[-52,8],[-38,11],[-19,12.3],[21,12.3],[38,10],[51,6.1,1],[61,.26,2]]:
 [[-42,6.4],[-33,7.5],[-14,8.2],[15,8.2],[28,6.3,.5],[38,3.8,1.28],[47,.14,2.5]]
 const y=cv?7:bb?7:5
 shell(rows,-4,4.6,.61,.84,0x743d38)
 shell(rows,.6,.76,.84,.87,0x202f40)
 shell(rows,1.36,y-1.36,.87,1,hull)
 shell(rows,y,.32,1,1,bb?0x9d8b70:deck)
 for(let s of sides){
 if(!cv){
 hullNumber(bb?8.55:5.14,bb?4.85:3.9,bb?42:31,s,bb?.27:.22)
 const front=bb?54:41
 strut([s*1.4,y+1.8,front],[s*2.3,y+.86,front-7],.31,black)
 pipe(s*2.3,y+1.2,front-7,.7,.88,steel,1)
 }
 for(let j=1;j<rows.length;j++){
 let [z,w,l=0]=rows[j-1],[Z,W,L=0]=rows[j]
 let p=t=>[s*(w+(W-w)*t),y+.3+l+(L-l)*t,z+(Z-z)*t]
 let a=p(0),b=p(1)
 strut(a,b,.24,side)
 if(!cv){
 strut([a[0],a[1]+1,a[2]],[b[0],b[1]+1,b[2]],.095,ivory)
 const n=Math.ceil((Z-z)/3.7)
 for(let i=0;i<n;i++){
 let [x,Y,k]=p(i/n)
 slab(x,Y+.55,k,.11,1.1,.11,top)
 if(j<rows.length-1)slab(x*.96,Y-1.48,k,.31,.45,.81,port)
 }}
 }
 for(let j=0;j<3;j++){
 let z=j*10-10,x=s*(cv?13:bb?11.8:8)
 slab(x,y-.22,z,1.5,1.7,6,steel)
 for(let l of [-1,1])pipe(x+s*.56,y+.5,z+l*1.4,.59,2.36,ivory)
 }
 }
 if(cv){
 const flight=[[-58,15],[-54,17],[-32,17],[-26,20],[13,20],[22,17],[49,17],[58,13]]
 shell(flight,7.3,1.7,.93,1,0x394652)
 for(let s of sides){
 for(let j=1;j<flight.length;j++){
 let [z,w]=flight[j-1],[Z,W]=flight[j]
 strut([s*w,9.08,z],[s*W,9.08,Z],.23,ivory)
 for(let i=0;i<Z-z;i+=6)light(s*(w+(W-w)*i/(Z-z)),9.32,z+i,.23,0x70dafa)
 }
 for(let z of [-47,-13,30,46]){
 slab(s*16,6,z,3,2,8,side)
 strut([s*16,6,z],[s*9,1,z],1.2,hull)
 pipe(s*17,8,z,1.1,2,steel,1)
 }
 }
 // Angled landing strip and twin launch lanes.
 const runway=(x,z)=>[x-9+(z+56)*.091,9.12,z]
 for(let s of sides)strut(runway(s*6,-56),runway(s*6,49),.32,ivory)
 for(let z=-55;z<50;z+=6)strut(runway(0,z),runway(0,z+3.5),.31,caution)
 for(let z=-32;z<-17;z+=4)strut(runway(-6,z),runway(6,z),.22,black)
 for(let x of [-9,-3]){
 slab(x,9.14,35,.63,.1,39,black)
 slab(x,9.21,35,.17,.1,39,gray)
 for(let i=0;i<5;i++)slab(x-1.25+i*.59,9.18,55,.34,.12,3,ivory)
 }
 for(let i=0;i<8;i++)slab(-14+i*1.4,9.16,-54,.74,.1,4,ivory)
 for(let z of [-46,-30,23,39]){
 let x=8
 slab(x,9.09,z,14,.14,14,steel)
 for(let s of sides){
 slab(x+s*6.8,9.18,z,.18,.1,13,caution)
 slab(x+s*3,10.4,z,6.5,.33,3.3,side).rotation.y=s*.48
 slab(x+s*1.44,11.47,z-4.1,.34,2.6,2.8,gray).rotation.z=-s*.35
 pipe(x+s,10.36,z-4,.68,3,black)
 slab(x+s*1.98,10.47,z-5,3,.28,1.73,top)
 }
 round(x,10.36,z,1.4,1.05,7,top);round(x,11.25,z+2.47,.76,.58,2,glass)
 }
 slab(13,13,-4,9,8,25,side)
 for(let s of sides){
 for(let j=0;j<5;j++){
 let z=-14+j*5
 strut([13+s*4.45,12,z],[13+s*5.82,16.9,z],.37,steel)
 }
 slab(13+s*5.1,16.91,-4,1.5,.34,24,ivory)
 for(let i=0;i<3;i++)slab(13+s*4.55,11.43,-11+i*6,.38,2.8,3.6,hull)
 }
 for(let j=0;j<3;j++)pipe(13+j*1.3,23,-10,.18,10-j,steel,1)
 for(let s of sides){
 slab(13,12,-4+s*12.56,8,1.24,.24,steel)
 slab(13,15.8,-4+s*12.58,9.55,.27,.5,ivory)
 for(let i=0;i<7;i++)slab(10+i,14,-4+s*12.64,.72,.86,.22,navy)
 }
 for(let i=0;i<8;i++)slab(17.55,13.9,-13+i*2.65,.27,1.1,1.92,navy)
 for(let j=0;j<5;j++)slab(8.45,14,-13+j*4,.2,1.5,2.8,navy)
 bridge(13,17,-3,11,20)
 slab(13,21,-1,7,4,12,hull);bridge(13,23,2,9,9)
 radar(13,21,-11,2.22);radar(16,26,3,1.24)
 lattice(12,25,-1,11,2.55)
 for(let j=0;j<6;j++)slab(13,18,-13.8+j*3.8,10,.24,.17,ivory)
 }else if(bb){
 // Raised superfiring turrets and individual barrel collars.
 for(let z of [-38,-23,23,38]){
 let s=Math.sign(z),h=Math.abs(z)>30?10:15
 pipe(0,(7+h)/2,z,6.37,h-6,steel,1,5.8)
 pipe(0,h,z,5.96,.58,navy,1)
 skin([[-6,0,4.4,4.3,.92],[-3,0,6,4.8,.84],[3,0,5.7,4,.79],[5,0,5,3.2,.77]],side)
 const mount=g.children.at(-1);mount.position.set(0,h,z);mount.rotation.y=s<0?Math.PI:0
 pipe(0,h+4.7,z-s*2,1.68,.68,steel,1)
 for(let x of [-3,0,3]){
 const p=t=>[x,h+2+t*.139,z+s*t]
 strut(p(3),p(7),1.55,navy)
 for(let [a,b,r,c] of [[5,11,.77,gray],[11,20,.51,steel],[19.56,20.11,.62,black]]){
 let [X,Y,Z]=p((a+b)*.5)
 pipe(X,Y,Z,r,b-a,c).rotation.x-=s*.138
 }}
 }
 for(let s of sides)for(let z of [-13,-4,5,14]){
 pipe(s*9,9,z,2.38,3.4,hull,1,1.9)
 for(let d of sides)strut([s*9,10,z+d*.58],[s*14,11,z+d*.58],.42,steel)
 }
 slab(0,11,0,13,7.6,32,side)
 for(let s of sides){
 slab(0,12,s*16,12,1,1,steel)
 for(let j=0;j<4;j++){
 let z=-13+j*9
 slab(s*6.6,10,z,.35,4.8,1,steel)
 strut([s*6.6,11,z],[s*7.8,14.4,z],.31,gray)
 }
 slab(s*7,14.6,0,2,.4,31,top)
 for(let i=0;i<2;i++){
 round(s*5,15.47,-6+i*8,1,1,3.46,ivory)
 slab(s*5,16,-6+i*8,1.45,.69,4.7,steel)
 }
 for(let i=0;i<10;i++)slab(s*6.55,13.5,i*3-14,.24,.7,1.44,port)
 for(let z of [-10,10])radar(s*5.3,15,z,1.4)
 }
 for(let z of [-7,0]){
 pipe(0,19,z,3.23,11,steel,1,2.92)
 pipe(0,24,z,3.1,2,navy,1)
 pipe(0,25.05,z,2.57,.21,black,1)
 for(let y of [17,19,21])pipe(0,y,z,3.23,.19,top,1)
 }
 for(let j=0;j<3;j++){
 slab(0,16+j*4,10,11-2*j,4,10-j,side)
 slab(0,18+j*4,10,12-2*j,.45,11-j,steel)
 }
 bridge(0,24,11,11,8);lattice(0,26,10,12,2.72)
 bridge(0,15,-13,10,6);lattice(0,18,-13,10,2)
 for(let s of sides)strut([0,36,10],[s*1.5,27,-13],.09,black)
 }else{
 // Guided-missile destroyer with inclined faces, hangar and a marked landing pad.
 skin([[-21,5,6.5,7,.81],[-8,5,7,8,.78],[9,5,7.4,11,.74],[17,5,5.8,8,.78]],side)
 for(let i=-5;i<=4;i++)for(let s of sides){
 const z=i*3,y=9.42+z*.06
 slab(s*6.26,y,z,.32,.74,1.45,navy)
 slab(s*6.53,6.7,z,.24,1.96,.16,top)
 }
 slab(0,8.56,-21.14,9,5.8,.24,navy)
 for(let j=0;j<6;j++)slab(0,6.45+j*.87,-21.3,8.57,.61,.16,steel)
 for(let s of sides){
 light(s*5,11.4,-21.5,.25,0xffecaf)
 slab(s*6.06,11.47,-13,1.38,.34,14,steel)
 for(let z of [-17,-12,-7]){
 strut([s*6.49,8.7,z],[s*6.85,11.4,z],.28,gray)
 strut([s*6.68,11.5,z],[s*6.6,12.6,z],.11,ivory)
 }
 slab(s*6.62,12.6,-12,.1,.1,10,ivory)
 round(s*6.49,8.46,-12,.86,.86,3.6,navy)
 slab(s*6.96,8.58,-12,.91,.6,5,caution)
 slab(s*5.92,13,8,.36,4.7,6,steel).rotation.z=.24*s
 for(let z of [-13,-6]){
 slab(s*1.97,15,z,3.6,5,4.8,gray)
 slab(s*1.97,17.6,z,3.56,.55,4.68,port)
 for(let k=-2;k<=2;k++)slab(s*1.97,18,z+.8*k,3.2,.1,.16,hull)
 }
 radar(s*4,14,-1,1.66)
 }
 bridge(0,16,10,12,8)
 lattice(0,14,2,15,2.54);radar(0,18.6,11,1.53)
 slab(0,5.38,-31,12,.1,17,0x394d55)
 ringMark(0,5.51,-31,5.17,caution)
 slab(0,5.6,-31,4,.13,.48,ivory)
 for(let s of sides){
 slab(s*2,5.6,-31,.5,.13,5.7,ivory)
 for(let z of [-39,-24])light(s*5.8,5.67,z,.23,0x56ffa5)
 }
 for(let z of [19,21,23,25])for(let x=-4;x<=4;x+=2)slab(x,5.66,z,1.74,.66,1.69,navy)
 pipe(0,6.8,30,3.87,2,hull,1)
 pipe(0,9,30,3.6,3.8,top,1,2.16)
 strut([0,9,31],[0,10.72,40],.75,steel)
 }
 }
 }
 if(['tank','flak','rocket','howitzer'].includes(kind)){
 let wheeled=kind==='rocket',base=kind==='tank'?sand:kind==='howitzer'?0xaf9d6c:olive
 for(let s of [-1,1]){
 for(let j=0;j<7;j++){
 let z=j*2.04-6
 if(!wheeled){
 slab(s*4.25,2.93,z,1.09,1.28,1.91,j%3?base:0x72684c).rotation.z=-s*.16
 slab(s*4.83,3.2,z,.12,.19,1.3,metal)
 pipe(s*4.73,1.18,z,.46,.18,base,0)
 }}
 light(s*3,3.21,7.36,.29,0xffecaf);light(s*3,3,-7.65,.26,0xf94733)
 for(let j=0;j<5;j++)slab(s*2.3,3.54,-7.38+j*.44,2.2,.26,.24,metal)
 if(!wheeled){
 pipe(2.8*s,5,-4.7,.065,6.3,black,1)
 for(let j=0;j<3;j++)pipe(3.46*s,5.36,1+j*.62,.29,1.75,metal,1).rotation.z=-s*.6
 }
 }
 if(kind==='tank'||kind==='howitzer'){
 for(let s of [-1,1]){
 pipe(s*1.64,6.84,-1.2,1.27,.51,metal,1)
 pipe(s*1.64,7.13,-1.2,1.07,.19,base,1)
 slab(s*1.64,7.4,-.32,1.09,.43,.37,black)
 slab(s*1.64,7.42,-.1,.91,.28,.13,glass)
 for(let j=0;j<4;j++)slab(s*3.3,6.24,-3.65+j*1.65,1.29,.78,1.54,base).rotation.z=-s*.45
 }
 for(let j=0;j<4;j++)round(j*1.63-2.45,5.5,-5.75,.85,.87,1,olive)
 if(kind==='tank')for(let z of [8,9,15,15.7,18])pipe(0,5.2,z,.42,.29,metal)
 }else if(wheeled){
 for(let z of [-6,-3,0])slab(0,9.7+(z+2.7)*.6,z,9.2,.39,.5,metal).rotation.x=-.54
 for(let x of [-3.8,3.8])slab(x,7,6,.28,.27,3,metal)
 }else{
 for(let j=-3;j<=3;j++)slab(j*.69,9,-3.62,.13,2.9,.2,black)
 for(let s of [-1,1])slab(s*3.35,6.43,1,1.86,2.66,5,olive)
 }
 }
 if(['jet','strike','drone','bomber','heli'].includes(kind)){
 let heavy=kind==='bomber',jet=kind==='jet',heli=kind==='heli',drone=kind==='drone'
 let span=heavy?34:jet?8.8:heli?10:drone?15.8:19
 for(let s of [-1,1]){
 let z=heavy?-10:jet?-4:heli?-1:drone?-1.6:-2.85
 light(span*s,heavy?.65:.46,z,heavy?.5:.28,s>0?0x56ffa5:0xf94733)
 if(heli){
 exhaust(s*3,1,-6.41,1.24)
 slab(s*1.8,2.7,4,.25,.38,8,olive).rotation.x=.21
 for(let i=0;i<5;i++)slab(s*2.44,1.3,-7+i*.67,.42,.28,.38,metal)
 pipe(5*s,-1.4,3.42,.36,.85,ivory,2,.02)
 }else{
 let h=jet?.18:drone?.74:.57
 for(let i=0;i<6;i++){
 let f=.29+.111*i,x=span*s*f,mid=jet?-1.9-(Math.abs(x)-5)*.61:drone?-.6-(Math.abs(x)-8)*.13:-2-(Math.abs(x)-span*.5)*(heavy?.5:.09)
 slab(x,h,mid,.08,.05,heavy?8:jet?3.6:drone?2:4.9,steel)
 }
 if(jet){
 exhaust(s*1.65,.12,-9.62,.94)
 slab(s*2.88,3.64,-7.95,.48,.36,2.71,caution).rotation.x=-.37
 }else if(heavy){
 for(let i of [1,2])for(let q of [-1,1])exhaust(s*12.6*i+q*1.4,-3,-i*6,1.14)
 }else if(!drone)exhaust(s*3,1,-11.5,1.31)
 }
 }
 if(heli){
 light(0,4.8,-20,.29,0xf94733)
 light(0,-.9,10.53,.61,0xacecff)
 for(let y of [5.1,5.88])pipe(0,y,0,1.19,.33,gray,1)
 }else if(!drone){
 let n=heavy?30:jet?5:16
 for(let s of [-1,1]){
 strut([s*(jet?.68:1.54),jet?1.51:1.88,n*.68-2],[s*.57,jet?2.18:2.73,n*.68],.17,metal)
 strut([s*.57,jet?2.18:2.73,n*.68],[s*.72,jet?1.26:1.91,n*.68+2.6],.16,metal)
 }
 if(heavy)slab(0,8.2,-25,1,.8,6,caution).rotation.x=-.37
 }else{
 light(0,-1.21,6.19,.34,0xacecff)
 for(let i=0;i<6;i++)slab(0,1.51,-4+i*.61,1.8,.12,.26,metal)
 }
 }

 if(kind==='missile'||kind==='bomb'||kind==='heavyBomb'){
 let rocket=kind==='missile',heavy=kind==='heavyBomb',r=rocket?.78:heavy?2.8:1.5
 let shell=rocket?ivory:heavy?steel:olive
 pipe(0,0,0,r,6,shell)
 if(rocket)pipe(0,0,4.6,r,3.2,metal,2,.05)
 else round(0,0,3,r,r,r*1.35,shell)
 for(let z of [-2.6,1.7,2.2])pipe(0,0,z,r+.035,.23,z<0?black:caution)
 pipe(0,0,-3.82,r*.61,1.66,metal,2,r)
 for(let s of [-1,1])for(let axis of [0,1]){
 let x=axis?s*r:0,y=axis?0:s*r
 slab(x,y,-3.7,axis?r*1.65:.16,axis?.16:r*1.65,2.7,shell)
 if(rocket)slab(x*.74,y*.74,.42,axis?1.43:.1,axis?.1:1.43,1.4,steel)
 }
 if(rocket){
 pipe(0,0,-7,.04,5,0xffbf61,2,.72)
 pipe(0,0,-5.46,.4,2,0xffecaf,2,.82)
 }
 }
 let pos=[],colors=[],glow=[],normals=[]
 for(let o of g.children){
 o.updateMatrix()
 let geo=o.geometry,a=geo.attributes.position,nm=new T.Matrix3().getNormalMatrix(o.matrix)
 let light=luminous.has(o.material.color.getHex())
 for(let i=0;i<(geo.index?.count??a.count);i++){
 let p=V().fromBufferAttribute(a,geo.index?geo.index.getX(i):i).applyMatrix4(o.matrix)
 pos.push(p.x,p.y,p.z);colors.push(...o.material.color.toArray())
 let n=V().fromBufferAttribute(geo.attributes.normal,geo.index?geo.index.getX(i):i).applyNormalMatrix(nm)
 normals.push(n.x,n.y,n.z);glow.push(light?1:0)
 }
 }
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
 geo.setAttribute('lamp',new T.Float32BufferAttribute(glow,1))
 let finish=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.49,metalness:.23})
 finish.onBeforeCompile=shader=>{
 shader.uniforms.nightTint=nightUniform
 shader.vertexShader='attribute float lamp;varying float signalLight;varying vec3 hullPos;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nsignalLight=lamp;hullPos=position;')
 shader.fragmentShader='varying float signalLight;varying vec3 hullPos;uniform float nightTint;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',`
 #include <emissivemap_fragment>
 float grain=fract(sin(dot(floor(hullPos*6.),vec3(11.81,5.66,21.74)))*4238.);
 diffuseColor.rgb*=.91+.13*grain;
 totalEmissiveRadiance+=diffuseColor.rgb*(nightTint*.24+signalLight*(1.1+nightTint*2.4));
 `)
 }
 let o=new T.Mesh(geo,finish)
 modelCache[kind]=o;return o.clone()
}
function unitModel(i){
 let kind=['ship','jet','heli','tank','rocket','drone','howitzer','tank','heli','jet'][i%10]
 if(i>=30&&kind==='ship')kind='jet'
 let g=joint(scene),rotor=joint(g,0,6.1,0)
 const variant=({0:'carrier',1:'bomber',5:'battleship',7:'flak',8:'sub',9:'strike'})[i]
 if(i===20)kind='drone'
 if(i===5||i===8)kind='ship'
 g.add(equipment(variant||kind))
 if(variant==='carrier'){
 rotor.add(equipment('jet'))
 rotor.position.set(-9,11,-37)
 }
 if(kind==='heli')for(let j=0;j<2;j++)box(0,0,0,35,.26,1,steelWar,rotor).rotation.y=j*1.571
 if(kind==='ship')g.foam=shipWake(g,variant||kind)
 if(kind==='drone'){
 rotor.position.set(0,.38,-9.23)
 for(let j=0;j<3;j++)box(0,0,0,5.6,.19,.19,steelWar,rotor).rotation.z=j*1.047
 }
 g.visible=false;return {g,rotor,i,kind,variant,air:['jet','heli','drone'].includes(kind)}
}


const personalJet=equipment('jet');personalJet.rotation.y=Math.PI;personalJet.scale.setScalar(.48);jet.add(personalJet)
for(let s of [-1,1])box(s*.8,.05,4.8,.49,.45,.22,basic(0x69dfff),jet)
// Pilot aircraft
// Civil-defense-siren-waver.ogg by Techtonic, public domain
let master,streetBus,alarmUntil=0,lastDamage=0,ambienceReady=false
const samples={}
async function decodeCity(){
 const ctx=new OfflineAudioContext(1,1,24000)
 await Promise.all(Object.entries(cityTracks).map(async ([key,encoded])=>{
 let bytes=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0))
 let buffer=await ctx.decodeAudioData(bytes.buffer),data=buffer.getChannelData(0)
 let levels=[],peak=0
 for(let n=0;n<data.length;n+=2400){
 let sum=0
 for(let j=n;j<Math.min(data.length,n+2400);j++){sum+=data[j]*data[j];peak=Math.max(peak,Math.abs(data[j]))}
 levels.push(Math.sqrt(sum/2400))
 }
 let loud=Math.max(...levels),segments=[],start=-1
 for(let i=0;i<=levels.length;i++){
 if(levels[i]>loud*.085){if(start<0)start=i}
 else if(start>=0&&(!levels[i+1]||levels[i+1]<=loud*.085)){
 if(i-start>=3)segments.push([Math.max(0,start*.1-.07),(i-start)*.1+.13])
 start=-1
 }}
 samples[key]={buffer,segments,peak,loud}
 }))
 ambienceReady=true
 if(damage>0)cityAudio()
}
decodeCity().catch(e=>console.warn('Audio decoding failed',e))
function silenceStreet(){
 if(streetBus){streetBus.disconnect();streetBus=null}
 alarmUntil=lastDamage=0
}
function cityAudio(){
 if(!on||!audio||damage<=lastDamage||!ambienceReady)return
 lastDamage=damage
 if(!streetBus){
 streetBus=audio.createGain();streetBus.connect(master)
 let reverb=audio.createConvolver(),ir=audio.createBuffer(2,Math.ceil(audio.sampleRate*2.45),audio.sampleRate)
 for(let ch=0;ch<2;ch++){
 let a=ir.getChannelData(ch)
 for(let j=Math.floor(audio.sampleRate*.055);j<a.length;j++)a[j]=(Math.random()*2-1)*(1-j/a.length)**3.8
 }
 reverb.buffer=ir
 let wet=audio.createGain();wet.gain.value=.46;reverb.connect(wet).connect(streetBus)
 streetBus.room=reverb
 }
 let now=audio.currentTime
 function sample(key,offset,d,delay,level,rate,pan,cut){
 let s=samples[key],src=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain(),stereo=audio.createStereoPanner()
 src.buffer=s.buffer;src.playbackRate.value=rate
 filter.frequency.value=cut;filter.Q.value=.45;stereo.pan.value=pan
 let t=now+delay,len=Math.min(d,(s.buffer.duration-offset)/rate)
 if(len<.16)return
 let amp=Math.min(.48/Math.max(s.peak,.01),level/Math.max(.001,s.loud))
 gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(amp,t+Math.min(len*.18,.55))
 gain.gain.setValueAtTime(amp,t+len*.69);gain.gain.linearRampToValueAtTime(0,t+len)
 src.connect(filter).connect(gain).connect(stereo);stereo.connect(streetBus);stereo.connect(streetBus.room)
 src.start(t,offset);src.stop(t+len)
 }
 if(now>=alarmUntil){
 alarmUntil=now+10.8
 let offset=9+Math.random()*37
 sample('siren',offset,11.5,.13,.116,1,-.32,3900)
 sample('siren',offset,11.3,.46,.055,.983,.64,1750)
 }
}
let audio,noise,on=true
function unlock(){
 if(document.documentElement.classList.contains("reading"))return
 if(!on)return
 try{
 if(!audio){audio=new AudioContext();master=audio.createGain();master.connect(audio.destination);noise=audio.createBuffer(1,audio.sampleRate*2,audio.sampleRate);let data=noise.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1}
 if(audio.state!=='running')audio.resume()
 }catch{$('#sound').textContent='Audio error'}
}
function play(f,end,d,volume,type='sine'){
 if(!on||!audio)return
 let t=audio.currentTime,v=audio.createGain(),o,p
 if(type==='noise'){o=audio.createBufferSource();o.buffer=noise;let filter=audio.createBiquadFilter();p=filter.frequency;o.connect(filter).connect(v)}
 else{o=audio.createOscillator();o.type=type;p=o.frequency;o.connect(v)}
 p.setValueAtTime(f,t);p.exponentialRampToValueAtTime(end,t+d)
 v.gain.setValueAtTime(volume,t);v.gain.exponentialRampToValueAtTime(.001,t+d);v.connect(master);o.start();o.stop(t+d)
}
window.addEventListener('pointerdown',unlock,true)
$('#sound').onclick=()=>{on=!on;if(!on)silenceStreet();if(master)master.gain.value=on?1:0;$('#sound').textContent=on?'🔊 Sound on':'🔇 Sound off';unlock();play(540,900,.25,.24)}
let defenseLost=false
let mode=0,next=0,held=false,keys={},yaw=.36,alt=205,pos=V(0,0,50),shake=0,damage=0
function select(i,explicit=false){$("#catalogButton").hidden=!(explicit&&i===9);if(i>=12){clearInput();if(rotateMode)$("#orbit").click();if(vehicle&&mode===i)i=0}$('#breed').hidden=i!==9;mode=i;next=0;Array.from($('nav').children).forEach((el,j)=>el.classList.toggle('active',i===j))}
weapons.forEach(([name,,,path],i)=>{let el=document.createElement('button');el.innerHTML='<small>'+(i>=12?'':i===11?'M':i===10?'X':(i+1)%10)+'</small><svg viewBox="0 0 100 46"><path fill-rule="evenodd" d="'+path+'"/></svg>'+name;el.onclick=()=>{el.blur();select(i,true);play(400+i*75,800,.13,.16)};$('nav').append(el)})
select(0)
const ray=new T.Raycaster(),pointer=new T.Vector2(),ground=new T.Plane(V(0,1,0),0)
function target(){
 ray.setFromCamera(pointer,cam)
 for(let g of panels)g.boundingSphere=null
 let hit=ray.intersectObjects(cityId===1?[...nyWalls,...panels,roofs,...nyIcons.filter(t=>t.g.visible).map(t=>t.g),...nyPieces.children.filter(o=>o.visible&&!o.userData.falling)]:cityId===0?[...facades,...panels,roofs,...royalSites.filter(t=>t.g.visible).map(t=>t.g),...nyPieces.children.filter(o=>o.visible&&!o.userData.falling),...(landmark.visible?landmark.children:towerPieces.children.filter(o=>o.visible&&!o.userData.falling))]:[...district.walls,...panels,roofs,...district.icons.filter(t=>t.g.visible).map(t=>t.g),...nyPieces.children.filter(o=>o.visible&&!o.userData.falling)],true)[0]
 if(!drive&&(vehicle||mode!==9))for(let a of pack){
 a.root.updateMatrixWorld(true)
 let contact=ray.intersectObject(a.root,true)[0]
 if(contact&&contact.distance<(hit?.distance??Infinity)){hit=contact;hit.victim=a}
 }
 if(cityId===0&&summitObjects[0]?.visible){let top=ray.intersectObject(summitObjects[0],true)[0];if(top&&top.distance<(hit?.distance??Infinity))return V(98,elevation(98,-739),-739)}
 let hillside=mountainHit(ray.ray,Math.min(hit?.distance??3600,3600),ray.near)
 if(hillside)return hillside
 if(hit){let p=hit.point;if(hit.victim){p.victim=hit.victim;p.surface=hit.object;p.normal=hit.face?.normal.clone().applyNormalMatrix(new T.Matrix3().getNormalMatrix(hit.object.matrixWorld))};if(hit.object===roofs)p.y=Math.min(p.y,buildings[hit.instanceId].h);return p}
 let p=ray.ray.intersectPlane(ground,V())
 if(!p||p.distanceTo(cam.position)>3500)return null
 return p
}
let effects=[],shots=[]
const sphere=new T.SphereGeometry(1,10,8),ring=new T.RingGeometry(.94,1,48)
function effect(geo,color,p,size,d,v=V(),grow=0){
 let m=basic(color);m.transparent=true;m.depthWrite=false;m.side=T.DoubleSide
 let o=mesh(geo,m);o.position.copy(p);o.scale.setScalar(size)
 if(geo===ring)o.rotation.x=-Math.PI/2
 effects.push({o,v,d,age:0,size,grow});return o
}
function score(){cityAudio();if(damage>0)dailyRun.hit();let p=Math.min(100,Math.floor((damage+.00001)*10000/buildings.length)/100);$('progress').value=p;$('b').textContent=p+'%';$('output').textContent=p===100?'City destroyed!　R to restart':''}
// Rectangles in a three-bay floor plan double as the fracture mask.
// Standing seams and weathering on service rooms and mansard roofs.
roofs.material.map=texture(256,256,c=>{
 c.fillStyle='#e4e8ee';c.fillRect(0,0,256,256)
 for(let x=0;x<256;x+=32){
 c.fillStyle='#9ba6b3';c.fillRect(x,0,3,256)
 c.fillStyle='#fbfcff';c.fillRect(x+3,0,1,256)
 for(let y=9;y<256;y+=48){c.fillStyle='#788594';c.fillRect(x+6,y,2,2)}
 }
 c.fillStyle='#445469';c.fillRect(0,244,256,12)
 c.fillStyle='#a2b4bf';c.fillRect(0,6,256,4)
})
const rooftop=batch(mat(0xffffff),84000)
rooftop.receiveShadow=true
const trimTint=new T.Color(),roofTransform=new T.Matrix4()
function dressRoof(b,part,capHeight,paris){
 let [x,z,w,d]=part,W=w*b.w/3,D=d*b.d/3,X=b.x+(x+w/2-1.5)*b.w/3,Z=b.z+(z+d/2-1.5)*b.d/3
 const style=Math.floor(b.design/100)-1
 b.trim=[]
 function block(dx,y,dz,sx,sy,sz,col,level=-1){
 if(rooftop.count>=rooftop.instanceMatrix.count)return
 const i=rooftop.count++
 put(rooftop,i,X+dx,b.h+y,Z+dz,sx,sy,sz)
 rooftop.setColorAt(i,trimTint.set(col))
 b.trim.push(i)
 if(level>=0)(b.balconyLevels??=new Map()).set(i,level)
 }
 const edge=style<2?0xa7c2d1:style===2?0xad7960:0xdcd6c4
 if(style===3&&b.h>10){
 const floors=Math.floor(b.design%100),layers=Math.max(3,Math.ceil(b.h/9))
 for(let j=1;j<floors;j++){
 let y=(j+.11)*b.h/floors,level=Math.min(layers-1,Math.floor(y*layers/b.h))
 let span=b.plan.find(p=>p[4]<=level&&level<p[5])
 if(!span)continue
 let [left,back,width,depth]=span
 let px=b.x+(left+width/2-1.5)*b.w/3-X,pz=b.z+(back+depth-1.5)*b.d/3-Z
 let length=width*b.w*.26
 block(px,y-b.h,pz+.45,length,.17,1.15,edge,level)
 block(px,y-b.h+.52,pz+.96,length,.83,.11,0x537181,level)
 block(px,y-b.h+.99,pz+.96,length,.13,.14,0xc2c8ce,level)
 }
 }
 if(paris){
 for(let s of [-1,1]){
 block(s*W*.31,capHeight*.49,0,1.25,capHeight+.9,1.45,0x996353)
 block(s*W*.31,capHeight+.45,0,1.42,.43,1.62,0xdac8ad)
 }
 return
 }
 block(0,-.15,0,W+.45,.37,D+.45,0x394453)
 for(let s of [-1,1]){
 block(s*W*.5,.24,0,.32,.62,D+.33,edge)
 block(0,.24,s*D*.5,W,.62,.32,edge)
 }
 if(b.h>48||b.id%5===0){
 const mast=b.h>65?5+b.id%10:3
 block(W*.12,capHeight+mast*.5,0,.2,mast,.2,0x484f60)
 block(W*.12,capHeight+mast,0,.38,.54,.38,0xce3e2b)
 block(W*.12,capHeight+mast*.68,0,1.77,.13,.21,0xc1ced1)
 }
 if(Math.min(W,D)<8)return
 let u=Math.min(3,W*.19,D*.18)
 if(cityId===1&&b.id%4===1){
 block(W*.31,1.24,D*.29,u,2.48,u,0x323948)
 block(W*.31,3.48,D*.29,u*1.3,2.94,u*1.3,0x985e45)
 block(W*.31,5,D*.29,u*1.49,.31,u*1.49,0x454450)
 }else{
 for(let s of [-1,1]){
 block(s*u*.61,.55,D*.384,u,1.1,u,0xb6c2c6)
 block(s*u*.61,1.13,D*.384,u*.72,.12,u*.72,0x374451)
 }
 }
 if(b.id%3===0&&W>13){
 block(-W*.36,.64,0,W*.136,1,D*.54,0x233d57)
 for(let i=-1;i<=1;i++)block(-W*.36,1.18,i*D*.15,W*.142,.12,.14,0xadc2d0)
 }
}
function hideTrim(b){
 for(let id of b.trim||[])put(rooftop,id,0,-500,0,.001,.001,.001)
}
function bindTrim(b){
 if(!b.trim?.length)return
 let m=new T.Matrix4(),inv=new T.Matrix4()
 const levels=Array.from({length:b.layers},()=>[])
 for(let c of b.cells)if(c.live)levels[c.l].push(c)
 for(let id of b.trim){
 rooftop.getMatrixAt(id,m)
 const p=V().setFromMatrixPosition(m)
 const roofCells=levels[b.balconyLevels?.get(id)??(b.layers-1)]
 let a=roofCells.reduce((a,c)=>c.p.distanceToSquared(p)<a.p.distanceToSquared(p)?c:a)
 a.batch.getMatrixAt(a.id,inv)
 ;(a.trim??=[]).push({id,local:inv.invert().multiply(m).clone()})
 }
}

function skyline(){
 rooftop.count=0
 for(let b of buildings){
 if(b.icon||b.tower)continue
 let g=b.group,paris=cityId===3&&b.h<31
 let style=Math.floor(rnd()*8)
 const suseong=cityId===11&&b.x>141&&b.x<536&&b.h>=54
 if(cityId===19)style=b.id%3<2?0:3
 if(suseong)style=0
 b.h=Math.max(6,b.h*(paris?.68+.68*rnd():.52+.97*rnd()))
 if(suseong){b.h=Math.max(48,Math.min(111,b.h));b.w=36;b.d=16}
 if(cityId===0&&b.z>265)b.h=Math.min(38,b.h)
 if(cityId===0&&Math.abs(b.x)<640&&Math.abs(b.z)<640){
 b.x=Math.round(b.x/30)*30;b.z=Math.round(b.z/30)*30
 b.w=Math.min(24,b.w);b.d=Math.min(24,b.d)
 }
 if(cityId===3){b.w=Math.min(b.w,34);b.d=Math.min(b.d,34)}
 if(style===0)b.w*=.69
 if(style===1)b.d*=.64
 let n=Math.max(3,Math.ceil(b.h/9)),low=Math.ceil(n*(.24+rnd()*.38))
 let parts=[[0,0,3,3,0,n]]
 if(style===2)parts=[[0,0,2,3,0,n],[2,0,1,1,0,n]]
 if(style===3)parts=[[0,1,3,2,0,n],[2,0,1,1,0,n]]
 if(style===4)parts=[[0,0,3,3,0,low],[1,0,2,3,low,n]]
 if(style===5)parts=[[0,0,3,3,0,low],[0,1,2,2,low,n]]
 if(style===6)parts=[[0,0,3,2,0,n],[0,2,3,1,0,low]]
 if(style===7)parts=[[0,0,3,3,0,low],[1,0,1,3,low,n]]
 if(b.h>72&&style>=4)parts=[[0,0,3,3,0,2],[0,0,2,3,2,n-2],[0,1,2,2,n-2,n]]
 b.plan=parts;b.extras=[];b.design=facadeStyle(b)
 let tint=new T.Color().setHSL(.05+rnd()*.58,.08+rnd()*.24,.69+rnd()*.3)
 b.shade=tint
 for(let [x,z,w,d,start,end] of parts){
 let id=start===0&&x===parts[0][0]&&z===parts[0][1]?b.i:g.count++
 if(id!==b.i)b.extras.push(id)
 put(g,id,b.x+(x+w/2-1.5)*b.w/3,(start+end)*b.h/(2*n),b.z+(z+d/2-1.5)*b.d/3,w*b.w/3,(end-start)*b.h/n,d*b.d/3)
 facadeStamp(g,id,b,b.x+(x+w/2-1.5)*b.w/3,(start+end)*b.h/(2*n),b.z+(z+d/2-1.5)*b.d/3)
 g.setColorAt(id,tint)
 }
 g.instanceColor.needsUpdate=true
 let crown=parts.find(a=>a[5]===n),[x,z,w,d]=crown
 let h=paris?3+rnd()*4:b.h>55&&rnd()<.39?7+rnd()*13:1+rnd()*4
 let size=paris?1.01:h>7?.23:.27+rnd()*.51
 put(roofs,b.id,b.x+(x+w/2-1.5)*b.w/3,b.h+h/2,b.z+(z+d/2-1.5)*b.d/3,w*b.w/3*size,h,d*b.d/3*size)
 dressRoof(b,crown,h,paris)
 }
 if(rooftop.instanceColor)rooftop.instanceColor.needsUpdate=true
}
function place(b){
 renderer.shadowMap.needsUpdate=true
 put(b.group,b.i,b.x,b.h/2,b.z,b.w,b.h,b.d)
 put(roofs,b.id,b.x,b.h+1+b.spire/2,b.z,b.spire?3:b.w*.56,2+b.spire,b.spire?3:b.d*.5)
}
// Preserve the facade's continuous UV coordinates across subdivided walls.
const panels=[],fallingWalls=[],wallPose=new T.Object3D()
function wallBatch(b){
 let group=panels.find(g=>g.source===b.group&&(g.free.length||g.count<g.instanceMatrix.count))
 if(group)return group
 let wall=b.group.material[0].clone(),roof=b.group.material[2]
 wall.onBeforeCompile=shader=>{
 shader.vertexShader='attribute vec4 edges; attribute vec4 cell; varying float insideWall;\n'+shader.vertexShader.replace('#include <uv_vertex>',`
 #include <uv_vertex>
 float side=normal.x>0.5?2.-cell.y:normal.x<-.5?cell.y:normal.z>.5?cell.x:2.-cell.x;
 vec2 panelUV=vec2((side+uv.x)/3.,(cell.z+uv.y)/cell.w);
 vMapUv=panelUV;
 #ifdef USE_EMISSIVEMAP
 vEmissiveMapUv=panelUV;
 #endif
 insideWall=abs(normal.y)>.5?1.:(normal.x>.5?edges.x:normal.x<-.5?edges.y:normal.z>.5?edges.z:edges.w);
 `)
 shader.fragmentShader='varying float insideWall;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',`
 #include <emissivemap_fragment>
 if(insideWall>.5){diffuseColor.rgb=vec3(.055,.049,.045);totalEmissiveRadiance=vec3(0.);}
 `)
 }
 lightWindows(wall)
 let geo=cube.clone(),size=2048
 geo.setAttribute('edges',new T.InstancedBufferAttribute(new Float32Array(size*4),4))
 geo.setAttribute('cell',new T.InstancedBufferAttribute(new Float32Array(size*4),4))
 group=new T.InstancedMesh(geo,[wall,wall,roof,roof,wall,wall],size)
 group.source=b.group;group.free=[];group.count=0;group.frustumCulled=false;group.castShadow=group.receiveShadow=true
 panels.push(group);scene.add(group);return group
}
function freePanel(b,a){
 if(a.trim)hideTrim({trim:a.trim.map(o=>o.id)})
 put(a.batch,a.id,0,-100,0,.01,.01,.01);a.batch.free.push(a.id)
 if(a.roof)put(roofs,b.id,0,-100,0,.01,.01,.01)
}
function resetPanels(){
 for(let g of panels){scene.remove(g);g.dispose();g.geometry.dispose();g.material[0].dispose()}
 panels.length=fallingWalls.length=0
}
function wallMatrix(a,m){
 if(a.trim){for(let o of a.trim)rooftop.setMatrixAt(o.id,roofTransform.multiplyMatrices(m,o.local));rooftop.instanceMatrix.needsUpdate=true}
 a.batch.setMatrixAt(a.id,m);a.batch.instanceMatrix.needsUpdate=true
 if(a.roof){roofs.setMatrixAt(a.building,m.clone().multiply(a.roof));roofs.instanceMatrix.needsUpdate=true;roofs.boundingSphere=null}
}
function dropWalls(dt){
 for(let i=fallingWalls.length-1;i>=0;i--){
 let {b,a,p,v,spin,rot}=fallingWalls[i]
 v.y-=63*dt;p.addScaledVector(v,dt)
 if(p.y<elevation(p.x,p.z)+2.2){
 freePanel(b,a);fallingWalls.splice(i,1)
 toss(p,v.multiplyScalar(.17),3+rnd()*4,true)
 if(rnd()<.15)puff(p,7,1.6,false)
 continue
 }
 rot.x+=spin.x*dt;rot.z+=spin.z*dt;rot.y+=spin.y*dt
 wallPose.position.copy(p);wallPose.rotation.copy(rot);wallPose.scale.set(b.w/3,b.dy,b.d/3);wallPose.updateMatrix();wallMatrix(a,wallPose.matrix)
 }
 if(fallingWalls.length)renderer.shadowMap.needsUpdate=true
}

const rubble=batch(mat(0xffffff),4400),moving=[],broken=new Set()
rubble.count=0;rubble.castShadow=true
let cursor=0
const towerPieces=new T.Group(),fallingGlass=[]
capital.add(towerPieces)
const slabMaterial=mat(0x34445b)
function clearTower(){
 for(let part of nyPieces.children)part.traverse(o=>{if(o.geometry)o.geometry.dispose()});nyPieces.clear()
 for(let part of towerPieces.children)part.traverse(o=>{if(o.geometry)o.geometry.dispose()})
 towerPieces.clear();fallingGlass.length=0
}
// Slice the original facade triangles, including their normals and texture coordinates.
function clipFace(poly,axis,limit,sign){
 let out=[]
 for(let i=0;i<poly.length;i++){
 let a=poly[i],b=poly[(i+1)%poly.length],da=(a[axis]-limit)*sign,db=(b[axis]-limit)*sign
 if(da>=0)out.push(a)
 if((da>=0)!=(db>=0))out.push(a.map((v,k)=>v+(b[k]-v)*da/(da-db)))
 }
 return out
}
function sliceTower(b,landmarkModel=landmark,pieces=towerPieces){
 landmarkModel.visible=false
 let faces=[]
 for(let o of landmarkModel.children){
 o.updateMatrix()
 let g=o.geometry,ix=g.index,attr=g.attributes,nm=new T.Matrix3().getNormalMatrix(o.matrix)
 let verts=Array.from({length:attr.position.count},(_,i)=>{
 let p=V().fromBufferAttribute(attr.position,i).applyMatrix4(o.matrix)
 let n=V().fromBufferAttribute(attr.normal,i).applyMatrix3(nm).normalize()
 return [...p.toArray(),...n.toArray(),attr.uv.getX(i),attr.uv.getY(i)]
 })
 for(let i=0;i<ix.count;i+=3)faces.push({m:o.material,tri:[0,1,2].map(j=>verts[ix.getX(i+j)])})
 }
 if(!b.icon){pieces.position.copy(landmarkModel.position);pieces.scale.copy(landmarkModel.scale)}
 let height=b.icon?b.h:185.34;b.h=height*landmarkModel.scale.y;b.dy=b.h/b.layers
 for(let l=0;l<b.layers;l++){
 let y=l*height/b.layers,high=(l+1)*height/b.layers,cy=(y+high)/2
 let radius=b.icon?b.w*.5:16-9*Math.min(1,cy/149),step=radius*2/3
 let rows=Array.from({length:9},()=>new Map())
 function addFace(tri,m){
 let strip=clipFace(clipFace(tri,1,y,1),1,high,-1)
 if(strip.length<3)return
 for(let i=0;i<3;i++)for(let j=0;j<3;j++){
 let poly=strip
 if(i)poly=clipFace(poly,0,(i-1.5)*step,1)
 if(i<2)poly=clipFace(poly,0,(i-.5)*step,-1)
 if(j)poly=clipFace(poly,2,(j-1.5)*step,1)
 if(j<2)poly=clipFace(poly,2,(j-.5)*step,-1)
 if(poly.length<3)continue
 let map=rows[i*3+j]
 if(!map.has(m))map.set(m,[])
 let data=map.get(m)
 for(let n=1;n<poly.length-1;n++)for(let v of [poly[0],poly[n],poly[n+1]])data.push(...v)
 }}
 for(let f of faces)addFace(f.tri,f.m)
 if(!b.icon&&y<149)for(let n=0;n<40;n++){
 let r=(16-9*y/149)*.989
 let rim=k=>[Math.sin(k*Math.PI/20)*r,y,Math.cos(k*Math.PI/20)*r,0,1,0,0,0]
 addFace([[0,y,0,0,1,0,0,0],rim(n),rim(n+1)],slabMaterial)
 }
 rows.forEach((map,k)=>{
 let i=Math.floor(k/3),j=k%3,part=new T.Group(),x=(i-1)*step,z=(j-1)*step
 part.position.set(x,cy,z);part.userData.anchor=part.position.clone()
 for(let [material,data] of map){
 let attr=new T.InterleavedBuffer(new Float32Array(data),8),geo=new T.BufferGeometry()
 for(let [key,size,offset] of [['position',3,0],['normal',3,3],['uv',2,6]])geo.setAttribute(key,new T.InterleavedBufferAttribute(attr,size,offset))
 let o=mesh(geo,material,part);o.position.set(-x,-cy,-z);o.castShadow=true
 }
 if(b.icon){part.position.add(landmarkModel.position);part.userData.anchor.copy(part.position)}
 if(map.size)pieces.add(part)
 let p=b.icon?part.position.clone():part.position.clone().multiply(landmarkModel.scale).add(landmarkModel.position)
 b.cells.push({p,l,i,j,part,live:!!map.size})
 })
 }
 b.mass=b.cells.filter(a=>a.live).length
 renderer.shadowMap.needsUpdate=true
}
function removeCell(b,a,falling=false){
 a.live=false;damage+=1/(b.mass||b.cells.length)
 if(a.part){a.part.visible=false;return}
 if(!falling)freePanel(b,a)
}
function updateGlass(dt){
 for(let i=fallingGlass.length-1;i>=0;i--){
 let {part,v,spin}=fallingGlass[i]
 v.y-=63*dt;part.position.addScaledVector(v,dt/.85)
 part.rotation.x+=spin.x*dt;part.rotation.z+=spin.z*dt
 if(part.position.y<4+elevation(part.parent===nyPieces?part.position.x:68,part.parent===nyPieces?part.position.z:222)){
 let p=part.parent===nyPieces?part.position.clone():part.position.clone().multiply(landmark.scale).add(landmark.position)
 part.visible=false;fallingGlass.splice(i,1);toss(p,v.multiplyScalar(.12),5,true);puff(p,7,1.5,false)
 }
 }
 if(fallingGlass.length)renderer.shadowMap.needsUpdate=true
}

function split(b){
 if(b.cells)return
 for(let id of b.extras||[])put(b.group,id,0,-100,0,.001,.001,.001)
 broken.add(b);b.cells=[];b.layers=Math.max(3,Math.ceil(b.h/9));b.dy=b.h/b.layers
 if(b.tower)return sliceTower(b)
 if(b.icon)return sliceTower(b,b.icon,nyPieces)
 put(b.group,b.i,b.x,-100,b.z,.001,.001,.001)
 for(let l=0;l<b.layers;l++)for(let i=0;i<3;i++)for(let j=0;j<3;j++){
 let p=V(b.x+(i-1)*b.w/3,(l+.5)*b.dy,b.z+(j-1)*b.d/3)
 if(b.plan&&!b.plan.some(([x,z,w,d,start,end])=>l>=start&&l<end&&i>=x&&i<x+w&&j>=z&&j<z+d)){
 b.cells.push({p,l,i,j,live:false});continue
 }
 let batch=wallBatch(b),id=batch.free.pop()??batch.count++
 let a={id,batch,p,l,i,j,live:true}
 facadeStamp(batch,id,b,p.x,p.y,p.z)
 batch.setColorAt(id,b.shade);batch.instanceColor.needsUpdate=true
 b.cells.push(a);put(batch,id,p.x,p.y,p.z,b.w/3,b.dy,b.d/3)
 let inner=(u,v)=>+b.plan.some(([x,z,w,d,start,end])=>l>=start&&l<end&&u>=x&&u<x+w&&v>=z&&v<z+d)
 let edges=batch.geometry.attributes.edges;edges.setXYZW(id,inner(i+1,j),inner(i-1,j),inner(i,j+1),inner(i,j-1));edges.needsUpdate=true
 let uv=batch.geometry.attributes.cell;uv.setXYZW(id,i,j,l,b.layers);uv.needsUpdate=true
 if(l===b.layers-1&&i===1&&j===1){
 let m=new T.Matrix4();roofs.getMatrixAt(b.id,m)
 a.roof=dummy.matrix.clone().invert().multiply(m);a.building=b.id
 }
 }
 bindTrim(b)
 b.mass=b.cells.filter(a=>a.live).length
 renderer.shadowMap.needsUpdate=true
}
function toss(p,v,size,flat=false){
 let id=cursor++%4400;resting.delete(id)
 rubble.count=Math.min(cursor,4400)
 let a={id,p:p.clone(),v,size,spin:V(rnd()*6-3,rnd()*6-3,rnd()*6-3),rot:new T.Euler(),flat,bounces:0}
 moving[id]=a
 rubble.setColorAt(id,new T.Color([0x534e50,0x99928b,0x38414b,0x756861][Math.floor(rnd()*4)]));rubble.instanceColor.needsUpdate=true
}
function detach(b,a,p,collapse){
 removeCell(b,a,true)
 cityFires.hit(b,a.p,collapse)
 let v=a.p.clone().sub(p).normalize().multiplyScalar(collapse?3:12+rnd()*32)
 if(collapse){v.x+=b.lean.x*(2+a.l*1.2);v.z+=b.lean.z*(2+a.l*1.2);v.y=-5}
 else v.y+=10
 if(a.part){
 a.part.visible=true;a.part.userData.falling=true
 fallingGlass.push({part:a.part,v,spin:V(rnd()*3-1.5,0,rnd()*3-1.5)})
 }else{
 let mat=new T.Matrix4();a.batch.getMatrixAt(a.id,mat)
 fallingWalls.push({b,a,p:V().setFromMatrixPosition(mat),v,rot:new T.Euler(),spin:V(rnd()*3-1.5,rnd()*2-1,rnd()*3-1.5)})
 }
 if(rnd()<.16)puff(a.p,6,2.6,false)
 renderer.shadowMap.needsUpdate=true
}
function support(b,p){
 let below=null
 for(let l=0;l<b.layers;l++){
 let row=b.cells.slice(l*9,l*9+9),base=row.filter((a,i)=>a.live&&(!below||below[i].live&&!below[i].fall))
 for(let a of row)if(a.live&&!a.fall){
 let supported=b.icon&&cityId>=2?base.length>0:base.some(q=>Math.abs(a.i-q.i)+Math.abs(a.j-q.j)<=1)
 if(!supported||l>0&&base.length<(b.icon?1:2)){
 b.lean??=V(p.x-b.x+.1,0,p.z-b.z+.1).normalize()
 a.fall=.08+l*.055+rnd()*.15
 }}
 below=row
 }}
function fracture(p,m,r){
 if(war&&battle&&drive&&m===9&&drive.action)for(let u of troops)if(u.g.visible&&u.g.position.distanceTo(p)<r+9)defeatUnit(u,beast)
 dig(p,m,r)
 for(let b of buildings){
 let dx=Math.max(0,Math.abs(b.x-p.x)-b.w/2),dz=Math.max(0,Math.abs(b.z-p.z)-b.d/2),dy=Math.max(0,p.y-b.h)
 if(b.casting||Math.hypot(dx,dy,dz)>r)continue
 split(b)
 for(let a of b.cells)if(a.live){
 let dist=a.p.distanceTo(p)
 if(dist<r*(.8+rnd()*.32)+4){
  if(dist<10||r<=11)detach(b,a,p,false)
  else if(!a.wave||a.wave>dist/118){a.wave=dist/118;a.origin=p}
 }
 }
 support(b,p)
 }
 score()
}
function physics(dt){
 groundStep()
 dropWalls(dt)
 let changed=false
 for(let b of broken){
 if(b.casting)continue
 let live=false,waveHit=false
 for(let a of b.cells)if(a.live){
 live=true
 if(a.wave&&(a.wave-=dt)<=0){detach(b,a,a.origin,false);changed=true;waveHit=a.origin;continue}
 if(a.fall){
 a.fall-=dt
 if(a.fall<=0){detach(b,a,b.cells[0].p,true);changed=true}
 else{
 let tilt=Math.max(0,1-a.fall/.36)*a.l*.68
 if(a.part)a.part.position.copy(a.part.userData.anchor).addScaledVector(b.lean,tilt/.86)
 else {put(a.batch,a.id,a.p.x+b.lean.x*tilt,a.p.y-tilt*.24,a.p.z+b.lean.z*tilt,b.w/3,b.dy,b.d/3);if(a.roof)wallMatrix(a,dummy.matrix)}
 }
 }
 }
 if(waveHit)support(b,waveHit);if(!live)broken.delete(b)
 }
 if(changed)score()
 let obj=new T.Object3D()
 for(let a of moving)if(a){
 let {p,v,size:s,id,rot,spin}=a
 v.y-=63*dt;p.addScaledVector(v,dt)
 rot.x+=spin.x*dt;rot.y+=spin.y*dt;rot.z+=spin.z*dt
 let floor=elevation(p.x,p.z)+s*.28
 if(p.y<floor){
 p.y=floor;v.y=Math.abs(v.y)*.23;v.x*=.52;v.z*=.52
 if(!a.bounces&&s>5&&rnd()<.26)puff(p,9,2,false)
 if(++a.bounces>2||v.y<2){resting.set(id,a);moving[id]=null;renderer.shadowMap.needsUpdate=true}
 }
 obj.position.copy(p);obj.rotation.copy(rot);obj.scale.set(s,s*(a.flat?.33:.64),s*.72);obj.updateMatrix();rubble.setMatrixAt(id,obj.matrix)
 }
 rubble.instanceMatrix.needsUpdate=true
}
const smokeMap=texture(128,128,c=>{
 for(let i=0;i<230;i++){
 let theta=rnd()*6.283,r=Math.sqrt(rnd())*43,x=64+Math.cos(theta)*r,y=64+Math.sin(theta)*r
 let g=c.createRadialGradient(x,y,0,x,y,8+rnd()*14)
 g.addColorStop(0,'rgba(255,255,255,.39)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(x-23,y-23,46,46)
 }})
// One shared batch per layer, independent of the debris and weapon particle budgets.
const cityFires=(()=>{
 const sites=new Map(),limit=220,clock={value:0}
 let seed=43
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const bytes=Uint8Array.from({length:128*128*4},()=>random()*256)
 const grain=new T.DataTexture(bytes,128,128)
 grain.wrapS=grain.wrapT=T.RepeatWrapping
 grain.minFilter=grain.magFilter=T.LinearFilter;grain.needsUpdate=true
 function layer(order,body){
 const g=new T.InstancedBufferGeometry(),quad=new T.PlaneGeometry(1,1)
 g.setIndex(quad.index);g.setAttribute('position',quad.attributes.position);g.setAttribute('uv',quad.attributes.uv)
 const attr=name=>{
 const a=new T.InstancedBufferAttribute(new Float32Array(limit*4),4).setUsage(T.DynamicDrawUsage)
 g.setAttribute(name,a);return a}
 const anchor=attr('anchor'),data=attr('fireParams')
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:order===1?T.NormalBlending:T.AdditiveBlending,
 uniforms:{grain:{value:grain},t:clock},
 vertexShader:`
 attribute vec4 anchor,fireParams;
 varying vec2 st; varying vec3 f;
 void main(){
 st=uv;f=fireParams.yzw;
 vec4 p=modelViewMatrix*vec4(anchor.xyz,1.);
 p.xy+=vec2(position.x*anchor.w,uv.y*fireParams.x);
 gl_Position=projectionMatrix*p;
 }`,
 fragmentShader:`
 uniform sampler2D grain;
 uniform float t;
 varying vec2 st; varying vec3 f;
 float noiseAt(vec2 p){return texture2D(grain,p/128.).r;}
 float cloud(vec2 p){return .52*noiseAt(p)+.28*noiseAt(2.1*p+3.)+.14*noiseAt(4.3*p)+.06*noiseAt(9.*p);}
 void main(){
 float x=st.x*2.-1.,y=st.y,s=f.x,a=f.y,u=f.z;
 `+body+'}'})
 const o=new T.Mesh(g,m);o.frustumCulled=false;o.renderOrder=order;scene.add(o);g.instanceCount=0
 return {g,add(x,y,z,w,h,s,a,u){
 let i=g.instanceCount++;anchor.setXYZW(i,x,y,z,w);data.setXYZW(i,h,s,a,u)
 },flush(){o.visible=g.instanceCount>0;if(o.visible)anchor.needsUpdate=data.needsUpdate=true}}
 }
 const smoke=layer(1,`
 x+=.23-.63*y*y+.09*sin(t*1.4+s+6.*y)*y;
 float n=cloud(vec2(x*5.+s,8.*y-t*1.65));
 float d=1.-abs(x)/(.12+.56*y)+1.7*(n-.52);
 float opacity=smoothstep(.01,.65,d)*smoothstep(0.,.14,y)*(1.-smoothstep(.37,1.,y));
 vec3 c=mix(vec3(.055,.048,.055),vec3(.42,.39,.39),n*n+.25*y);
 c+=vec3(.66,.16,.025)*exp(-10.*y)*u;
 gl_FragColor=vec4(c,a*opacity*.86);
 `)
 const flames=layer(2,`
 x+=.095*sin(y*6.-t*5.+s)*y-.16*y*y;
 float n=cloud(vec2(x*6.+s,y*3.4-t*6.));
 float d=.88-abs(x)*1.26-y+1.34*(n-.5);
 float burn=smoothstep(.0,.19,d);
 vec3 c=mix(vec3(1.,.105,.006),vec3(1.,.86,.24),smoothstep(.13,.64,d))*burn;
 c+=vec3(.78,.13,.014)*max(0.,1.-length(vec2(x,y)))*.59;
 vec2 q=vec2(x*19.+s,y*15.-t*8.);
 c+=vec3(1.,.49,.08)*step(.944,noiseAt(floor(q)+.5))*(1.-smoothstep(.02,.23,length(fract(q)-.5)));
 gl_FragColor=vec4(c,a*smoothstep(0.,.055+.18*abs(x)+.08*n,y)*(1.-smoothstep(.73,1.,y))*(1.-smoothstep(.68,1.,abs(x))));
 `)
 const blast=layer(3,`
 vec2 p=vec2(x,y*2.-1.);
 float r=length(p),n=cloud(p*4.+s-u*2.);
 float fire=1.-smoothstep(.42,.72,r+.63*(.5-n)+u*.26);
 float ring=1.-smoothstep(.0,.033,abs(r-.86));
 float sparks=step(.77,noiseAt(vec2(floor(atan(p.y,p.x)*18.)+.5,s)))*smoothstep(.35,.58,r);
 vec3 c=vec3(1.,.37,.06)*(fire*(1.+n)+.42*ring+.85*sparks+.56*(1.-r));
 c+=vec3(1.,.89,.55)*fire*(1.-smoothstep(.05,.64,u))*2.;
 gl_FragColor=vec4(c,a*(1.-smoothstep(.89,1.,r)));
 `)
 const layers=[smoke,flames,blast]
 function hit(b,p,collapse){
 if(erased)return
 let v=sites.get(b)
 if(!v){
 if(sites.size>=limit)sites.delete(sites.keys().next().value)
 v={age:0,rise:0,life:31+random()*21,s:random()*110,count:0,burst:2,top:0,
 size:Math.min(35,8+Math.sqrt(b.w*b.d)*.62+b.h*.05),collapsed:false}
 sites.set(b,v)
 }
 v.age=0;v.count++
 if(v.count===1||collapse&&!v.collapsed||v.burst>4){
 v.burst=0;v.top=p.y;v.x=p.x;v.z=p.z
 }
 if(collapse)v.collapsed=true
 }
 function step(dt){
 clock.value=(clock.value+dt)%4096
 for(let l of layers)l.g.instanceCount=0
 if(erased)sites.clear()
 for(let [b,v] of sites){
 v.age+=dt;v.burst+=dt;v.rise+=dt
 const left=v.life-v.age
 if(left<=-8){sites.delete(b);continue}
 const y=elevation(b.x,b.z),s=v.s,u=v.burst/.98
 const h=v.size*(.56+.44*Math.min(1,v.count/9)),heat=Math.min(1,Math.max(0,left/9))
 const t=clock.value
 if(u<1){
 let w=h*(.55+2.45*Math.sqrt(u))
 blast.add(v.x,v.top-w*.45+h*u*.65,v.z,w,w,s,1-u*u,u)
 }
 const x=b.x+.23*h*Math.sin(s*4),z=b.z+.21*h*Math.cos(s*3)
 const flame=Math.min(1,(v.life*.55-v.age)/7)
 if(flame>0)flames.add(x,y-h*.08,z,h*.62*(2.55+.54*Math.cos(s)),h*.55*(1.57+.49*Math.sin(s)+.22*Math.sin(s+8*t)+.12*Math.cos(s+14*t)),s,flame*.68*(.84+.16*Math.sin(s+t*3)),0)
 smoke.add(x+h*.51,y+h*.25,z,h*4.4,h*(4.6+1.24*Math.sin(s))*Math.min(1,.18+v.rise*.36),s,Math.min(1,(left+8)/12),heat)
 }
 for(let l of layers)l.flush()
 }
 return {hit,step,clear(){sites.clear();step(0)},get count(){return sites.size}}
})()
let fumes=[]
function puff(p,size,d,fire){
 if(fumes.length>260){let old=fumes.shift();dispose(old.o)}
 let o=new T.Sprite(new T.SpriteMaterial({map:smokeMap,depthWrite:false,transparent:true,rotation:rnd()*6,blending:fire?T.AdditiveBlending:T.NormalBlending}))
 o.position.copy(p);scene.add(o)
 fumes.push({o,size,d,fire,age:0,v:V(rnd()*10-1,fire?13:6+rnd()*12,rnd()*8-4)})
}
function atmosphere(dt){
 cityFires.step(dt)
 fumes=fumes.filter(a=>{
 let {o,size,d,fire}=a,u=(a.age+=dt)/d
 if(u>=1){dispose(o);return false}
 o.material.rotation+=dt*.32;o.position.addScaledVector(a.v,dt)
 o.scale.setScalar(size*(.7+Math.sqrt(u)*2.6))
 o.material.color.set(fire?0xffb458:0x302c30).lerp(new T.Color(fire?0xff3400:0xb1a799),Math.sqrt(u))
 o.material.opacity=(fire?.68:.69)*(1-u*u)
 return true})
 flash.intensity*=Math.exp(-dt*11)
}
const flash=new T.PointLight(0xff8737,0,270);scene.add(flash)
// Warp the rendered skyline in screen space around the projected singularity.
let hole=null;const blasts=[]
const screen=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,2)
let capture
const lens=new T.ShaderMaterial({
 depthTest:false,depthWrite:false,
 uniforms:{cityView:{value:null},center:{value:new T.Vector2()},radius:{value:0},aspect:{value:1},time:{value:0}},
 vertexShader:'varying vec2 tc; void main(){tc=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`
 varying vec2 tc;
 uniform sampler2D cityView;
 uniform vec2 center;
 uniform float radius,aspect,time;
 void main(){
 vec2 ratio=vec2(aspect,1.);
 vec2 q=(tc-center)*ratio/radius;
 float r=max(.001,length(q));
 if(r>5.)discard;
 float strength=1.-smoothstep(1.,5.,r);
 float angle=.52*strength/r;
 vec2 bent=mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*q;
 vec2 uv=center+bent*(1.-1.45*strength/(r*r))*radius/ratio;
 vec3 col=texture2D(cityView,clamp(uv,vec2(.001),vec2(.999))).rgb;
 col*=1.-.48*strength;
 col+=vec3(.42,.14,.95)*exp(-abs(r-1.16)*3.);
 col*=smoothstep(.985,1.02,r);
 col+=vec3(1.,.81,.62)*exp(-abs(r-1.02)*48.);
 vec2 d=mat2(.977,.213,-.213,.977)*q;
 float bend=.64*exp(-d.x*d.x*.58);
 float y=d.y+bend;
 float t=length(vec2(d.x,y*4.9));
 float a=atan(y*4.9,d.x);
 float streak=.68+.17*sin(t*41.+a*3.-time*6.)+.15*sin(t*83.-a*5.+time*8.);
 float disk=(1.-smoothstep(1.35,3.9,t))*smoothstep(.8,1.2,t)*streak;
 disk*=smoothstep(-.22,.03,y);
 vec3 heat=mix(vec3(1.,.28,.09),vec3(1.,.93,.65),clamp(2.3-t,0.,1.));
 col+=heat*disk*1.65+vec3(1.,.43,.14)*exp(-abs(y)*8.)*(1.-smoothstep(1.,4.,abs(d.x)))*.6;
 col+=vec3(1.,.56,.21)*exp(-abs(r-1.14)*14.)*smoothstep(-.1,.8,d.y);
 gl_FragColor=vec4(col,1.);
 }`
})
mesh(new T.PlaneGeometry(2,2),lens,screen)
function renderWorld(){
 renderer.render(scene,cam)
 if(!hole)return
 let q=hole.p.clone().project(cam)
 if(q.z>1||q.z<0||hole.size<.2)return
 let w=cv.width,h=cv.height
 if(!capture||capture.image.width!==w||capture.image.height!==h){
 capture?.dispose();capture=new T.FramebufferTexture(w,h);capture.minFilter=capture.magFilter=T.LinearFilter
 }
 renderer.copyFramebufferToTexture(new T.Vector2(),capture)
 let u=lens.uniforms
 u.cityView.value=capture;u.center.value.set(q.x*.5+.5,q.y*.5+.5)
 u.aspect.value=cam.aspect;u.time.value=hole.age
 u.radius.value=Math.min(.32,hole.size*cam.projectionMatrix.elements[5]/(2*Math.abs(hole.p.clone().applyMatrix4(cam.matrixWorldInverse).z)))
 renderer.autoClear=false;renderer.render(screen,ortho);renderer.autoClear=true
}
const stream=batch(mat(0xffffff),7000)
stream.count=0
function openHole(point){
 let p=point.clone();p.y=Math.max(72,p.y+34)
 let queue=buildings.map(b=>({b,d:Math.hypot(b.x-p.x,b.z-p.z)})).filter(x=>x.d<196).sort((a,b)=>b.d-a.d)
 hole={p,age:0,size:0,queue,bits:[]}
 play(165,32,5,.39,'triangle');play(85,440,4,.28,'noise')
}
function swallow(h,p,size){
 let offset=p.clone().sub(h.p)
 h.bits.push({offset,size,t:0,life:.76+rnd()*.74,spin:rnd()*4,shade:new T.Color([0x635871,0xabadc9,0x393548,0xffac53][Math.floor(rnd()*4)])})
}
function gravity(dt){
 if(!hole)return
 let h=hole,t=h.age+=dt
 h.size=39*Math.min(1,t*2.1,Math.max(0,(6-t)*1.65))
 while(h.queue.length&&h.queue.at(-1).d<t*61){
 let {b}=h.queue.pop();if(b.casting)continue;split(b)
 for(let a of b.cells)if(a.live)a.pull=t+rnd()*.43+(b.h-a.p.y)*.003
 }
 let changed=false
 for(let b of broken)if(!b.casting)for(let a of b.cells)if(a.live&&a.pull&&a.pull<=t){
 removeCell(b,a);changed=true;swallow(h,a.p,5+rnd()*6)
 }
 if(changed){score();renderer.shadowMap.needsUpdate=true}
 for(let a of moving)if(a&&a.p.distanceTo(h.p)<Math.min(224,t*90)){
 swallow(h,a.p,a.size);moving[a.id]=null;put(rubble,a.id,0,-100,0,.01,.01,.01)}
 for(let a of fumes)if(a.o.position.distanceTo(h.p)<210){
 a.o.position.lerp(h.p,Math.min(1,dt*2));if(a.o.position.distanceTo(h.p)<36)a.age=a.d}
 stream.count=0
 h.bits=h.bits.filter(a=>{
 let u=(a.t+=dt)/a.life
 if(u>=1)return false
 let angle=u*u*4.6+u*.45,c=Math.cos(angle),s=Math.sin(angle),v=a.offset,k=1-u*u
 dummy.position.set(h.p.x+(c*v.x-s*v.z)*k,h.p.y+v.y*(1-u)**2+Math.sin(u*Math.PI)*16,h.p.z+(s*v.x+c*v.z)*k)
 dummy.rotation.set(u*7+a.spin,angle,u*4)
 dummy.scale.set(a.size*k,a.size*.59*k,a.size*k)
 dummy.updateMatrix()
 if(stream.count<7000){stream.setColorAt(stream.count,a.shade);stream.setMatrixAt(stream.count++,dummy.matrix)}
 return true})
 dummy.rotation.set(0,0,0);stream.instanceMatrix.needsUpdate=true
 if(stream.instanceColor)stream.instanceColor.needsUpdate=true
 if(t>=6){hole=null;stream.count=0;play(185,42,.6,.34);shake=2}
}
const flare=document.createElement('div')
flare.style.cssText='position:absolute;inset:0;pointer-events:none;background:#fff2ca;opacity:0'
$('main').append(flare)
const plasma=mesh(new T.SphereGeometry(1,112,72),new T.ShaderMaterial({
 uniforms:{age:{value:0}},transparent:true,depthWrite:false,
 vertexShader:`
 varying vec3 v;varying float rim;uniform float age;
 void main(){
 v=position;
 float a=age*3.;
 float warp=sin(9.*v.x+a)*sin(v.y*13.-a)*cos(10.*v.z+a)+.42*sin(22.*v.z-a)*cos(23.*v.x+a);
 rim=abs(dot(normalMatrix*normal,normalize(-(modelViewMatrix*vec4(position,1.)).xyz)));
 gl_Position=projectionMatrix*modelViewMatrix*vec4(v*(1.+warp*.054),1.);
 }`,
 fragmentShader:`
 varying vec3 v;varying float rim;uniform float age;
 float hash(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
 float noise3(vec3 p){
 vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 vec2 v=vec2(0,1);
 return mix(mix(mix(hash(i),hash(i+v.yxx),f.x),mix(hash(i+v.xyx),hash(i+v.yyx),f.x),f.y),
 mix(mix(hash(i+v.xxy),hash(i+v.yxy),f.x),mix(hash(i+v.xyy),hash(i+v.yyy),f.x),f.y),f.z);
 }
 void main(){
 vec3 q=v*5.-vec3(0.,age*1.8,0.);
 q+=1.05*noise3(q+age);
 float n=0.,w=.56;
 for(int i=0;i<5;i++){n+=w*noise3(q);q=q*2.14+3.3;w*=.52;}
 float h=n*1.67+rim*.29-age*.26;
 vec3 fire=mix(vec3(.115,.033,.024),vec3(1.,.225,.015),smoothstep(.1,.54,h));
 fire=mix(fire,vec3(1.,.82,.19),smoothstep(.45,.88,h));
 fire=mix(fire,vec3(1.,1.,.93),smoothstep(.75,1.1,h));
 gl_FragColor=vec4(fire,1.-smoothstep(1.45,2.95,age));
 }`
}))
plasma.visible=false;plasma.renderOrder=3
const haloMap=texture(256,256,c=>{
 let g=c.createRadialGradient(128,128,0,128,128,128)
 g.addColorStop(0,'white');g.addColorStop(.41,'#ff9233ce');g.addColorStop(.65,'#ff480048');g.addColorStop(1,'#ff480000')
 c.fillStyle=g;c.fillRect(0,0,256,256)})
let halo=new T.Sprite(new T.SpriteMaterial({map:haloMap,blending:T.AdditiveBlending,depthWrite:false}))
scene.add(halo);halo.visible=false;halo.renderOrder=4
function inferno(p,t,plasma,halo,scale=1){
 plasma.visible=halo.visible=t<3
 if(t>3)return
 let r=104*(1-Math.exp(-t*3.7))*scale,lift=(20+42*t)*scale
 plasma.position.set(p.x,p.y+lift,p.z)
 plasma.scale.set(r,r*(.96-.12*t),r)
 plasma.material.uniforms.age.value=t
 halo.position.copy(plasma.position);halo.scale.setScalar(r*4.2);halo.material.opacity=.53*Math.max(0,1-t/2.6)
 flash.position.copy(plasma.position);flash.intensity=720000*Math.exp(-1.64*t)*scale*scale
}
let storm=null,orbital=null
function rayFX(a,b,width,color,duration){
 let o=effect(cube,color,a.clone().lerp(b,.5),1,duration)
 o.lookAt(b);o.scale.set(width,width,a.distanceTo(b));o.material.fog=false;return o
}
function strike(p){
 let a=p.clone().add(V(0,405,0))
 for(let j=15;j>=0;j--){
 let b=p.clone().add(V(j?rnd()*29-14:0,j*25,j?rnd()*29-14:0))
 rayFX(a,b,4,0x865fff,.32);rayFX(a,b,1.8,0xffffff,.23)
 if(j%4===1)rayFX(a,b.clone().add(V(rnd()*75-37,-32,12)),1,0xc9caff,.23)
 a=b
 }
 hurtMonsters(p,7,36);fracture(p,7,36);effect(ring,0xaaaaff,p,1,.55,V(),48);play(4900,96,.51,.52,'noise')
 shake=1.4;flash.position.copy(p);flash.position.y+=12;flash.intensity=72000
}
function living(b){if(b.casting)return false;return !b.cells||b.cells.some(a=>a.live&&!a.fall)}
function nearby(p,r){
 return buildings.filter(b=>Math.hypot(b.x-p.x,b.z-p.z)<r&&living(b))
}
function attacks(dt){
 if(storm){
 storm.wait-=dt
 if(storm.wait<=0){
 let list=nearby(storm.p,169),b=list[Math.floor(rnd()*list.length)]
 strike(b&&storm.left<9?V(b.x,b.h*.53,b.z):storm.p)
 storm.wait=.24;if(!--storm.left)storm=null
 }}
 if(orbital){
 let a=orbital,t=a.age+=dt
 if(t>=a.next){
 let p=a.p.clone().addScaledVector(a.dir,(t-1.15)*155)
 let start=p.clone().add(V(58,575,15))
 for(let [w,c] of [[24,0xff3c13],[15,0xffb91b],[7,0xffffff]])rayFX(start,p,w,c,.18)
 effect(ring,0xffc148,p,2,.41,V(),52)
 hurtMonsters(p,8,51);fracture(p,8,51);puff(p,26,.45,true);puff(p,17,2,false)
 shake=1.6;flash.position.copy(p);flash.intensity=98000
 a.next=t+.073
 }
 if(t>2.3)orbital=null
 }}
// Two original articulated creatures, built in joint-local coordinates.
// Sculpted sections along a curved spine. Each station stores position and two radii.
function joint(parent,x=0,y=0,z=0){let g=new T.Group();parent.add(g);g.position.set(x,y,z);return g}
const skinTexture=texture(512,512,c=>{
 c.fillStyle='#686868';c.fillRect(0,0,512,512)
 for(let n=0;n<3400;n++){
 let x=rnd()*512,y=rnd()*512,r=2+rnd()*11
 let g=c.createRadialGradient(x-1,y-2,0,x,y,r)
 g.addColorStop(0,'#eeeeee');g.addColorStop(.68,'#aaaaaa');g.addColorStop(1,'#454545')
 c.fillStyle=g;c.beginPath();c.ellipse(x,y,r*.93,r*.65,rnd()*.8,0,7);c.fill()
 }
 for(let i=0;i<21000;i++){c.fillStyle=rnd()<.5?'#0003':'#fff4';c.fillRect(rnd()*512,rnd()*512,2,2)}
})
function sculpt(parent,m,path,rough=.055,sides=16){
 let pts=path.map(v=>V(...v.slice(0,3))),curve=new T.CatmullRomCurve3(pts),steps=(pts.length-1)*4
 let frames=curve.computeFrenetFrames(steps,false),verts=[],uv=[],idx=[]
 let u=V(1,0,0),first=frames.tangents[0]
 if(Math.abs(first.x)>.88)u.set(0,0,1)
 for(let k=0;k<=steps;k++){
 let f=k/steps,q=curve.getPointAt(f),axis=frames.tangents[k],t=f*(path.length-1),i=Math.min(path.length-2,Math.floor(t))
 u.addScaledVector(axis,-u.dot(axis)).normalize()
 let v=V().crossVectors(axis,u),a=path[i],b=path[i+1],w=T.MathUtils.lerp(a[3],b[3],t-i),h=T.MathUtils.lerp(a[4]??a[3],b[4]??b[3],t-i)
 for(let j=0;j<=sides;j++){
 let theta=j/sides*6.2831853,r=1+rough*(Math.sin(theta*5+k*.43)+Math.cos(theta*9-k*.31)*.52+Math.sin(k*2.63)*.44)
 let p=q.clone().addScaledVector(u,w*r*Math.cos(theta)).addScaledVector(v,h*r*Math.sin(theta))
 verts.push(...p.toArray());uv.push(j/sides,f)
 if(k&&j){let n=k*(sides+1)+j;idx.push(n-sides-2,n-sides-1,n,n-sides-2,n,n-1)}
 }}
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals()
 let o=mesh(geo,m,parent);o.castShadow=true;o.receiveShadow=true;return o
}
function monster(winged){
 let root=joint(scene),body=joint(root,0,winged?43:67,0),head=joint(body,0,winged?29:25,winged?49:23),jaw=joint(head,0,-3,1)
 let skin=(color,scale)=>new T.MeshStandardMaterial({color,map:skinTexture,bumpMap:skinTexture,bumpScale:scale,roughness:.79,side:T.DoubleSide})
 let hide=skin(winged?0x566769:0x625954,1.65),plate=skin(winged?0x324752:0x433937,1.1),ridge=skin(winged?0x73928a:0x99816a,.75),ivory=skin(0xe7d4a5,.32)
 let mouth=mat(0x36151b),black=mat(0x0b0a0b),eye=basic(winged?0x87ffdc:0xffb12c)
 let limbs=[],tail=[],wings=[],back=winged?-34:-11
 function muscle(g,m,x,y,z,w,h,d,rx=0,rz=0){
 let o=mesh(sphere,m,g);o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(rx,0,rz);o.castShadow=true;return o}
 function spike(g,m,a,b,c,r){return sculpt(g,m,[[...a,r],[...b,r*.61],[...c,.04]],.075,9)}
 if(winged){
 sculpt(body,hide,[[0,-4,-52,3],[0,0,-32,17,18],[0,1,-5,20,21],[0,3,18,18,20],[0,11,30,13],[0,24,39,10],[0,29,52,8]])
 for(let j=0;j<9;j++){
 let z=-34+8*j,y=16+Math.sin(j*.45)*5
 spike(body,plate,[0,y,z],[0,y+5,z-4],[0,y+11,z-14],5)
 }
 }else{
 sculpt(body,hide,[[0,-38,-8,9],[0,-22,-5,22,17],[0,0,1,27,21],[0,17,1,39,25],[0,28,3,32,24],[0,34,10,17,14],[0,32,20,8]])
 for(let s of [-1,1]){
 muscle(body,hide,16*s,13,15,20,13,11,.14,s*.26)
 for(let i=0;i<4;i++)sculpt(body,plate,[[s*4,17-i*3,24,1],[s*15,20-i*3,26,3],[s*27,22-i*3,20,3.8],[s*34,21-i*3,12,1]],.09,10)
 for(let i=0;i<7;i++){
 let x=(8+i*4)*s
 spike(body,plate,[x,23,2],[x*1.16,35+Math.sin(i)*3,-4],[x*1.37,49-i*1.1,-20-i*1.5],10-i*.52)
 for(let j=0;j<3;j++)spike(body,ridge,[x+j*s,27,-3],[x*1.15+j*s,35,-10],[x*1.29,42-i,-18],1.7)
 }
 for(let j=0;j<6;j++)sculpt(body,plate,[[s*19,7-j*4,6,4],[s*13,6-j*4,16,4],[s*3,3-j*4,20-j*.6,1]],.08,10)
 }}
 let snout=winged?34:21
 sculpt(head,hide,[[0,1,-12,6],[0,3,0,winged?11:17,13],[0,2,10,winged?10:15,9],[0,0,snout-4,winged?5:11,6],[0,-1,snout,2,3]])
 sculpt(jaw,plate,[[0,1,-5,10,5],[0,-4,5,winged?9:13,5],[0,-4,snout-5,winged?5:10,4],[0,-2,snout-1,1]])
 muscle(jaw,mouth,0,-1,snout*.48,winged?6:9,2,snout*.51)
 for(let s of [-1,1]){
 let x=winged?9:14
 muscle(head,black,s*x,4,8,3.2,3.4,6)
 muscle(head,eye,s*(x+.55),4.3,10,2.8,1.12,4.6,0,s*.23)
 muscle(head,eye,s*(x-1.4),4.4,12,3.1,1.06,1.9,0,s*.31)
 sculpt(head,plate,[[s*(x-6),5,15,2],[s*x,8,10,4,3],[s*(x+2),10,0,5],[s*(x+4),12,-8,2]])
 muscle(head,black,s*(winged?3:6),2,snout-3,1.6,1.2,2.6)
 for(let n=0;n<8;n++){
 let f=n/8,z=7+(snout-8)*f,d=s*(x-2-(winged?5:3)*f)
 spike(head,ivory,[d,-2,z],[d,-4,z+.5],[d*.95,-6-(n%3===0?2:0),z+.8],1.05)
 spike(jaw,ivory,[d*.92,-2,z],[d*.9,0,z],[d*.87,2,z+.6],.84)
 }
 if(winged){
 for(let n=0;n<5;n++)spike(head,n%2?ridge:plate,[s*8,7-n*2,0],[s*(13+n*2),13-n*4,-11],[s*(15+3*n),19-n*6,-34+n*3],4)
 spike(head,ivory,[s*6,6,-1],[s*8,13,-17],[s*6,17,-40],3.7)
 }else{
 sculpt(head,ivory,[[s*10,-8,10,5],[s*15,-9,19,4],[s*17,-4,26,2.7],[s*16,6,29,.15]],.026)
 spike(head,ridge,[s*10,9,0],[s*18,18,-5],[s*30,24,-19],6)
 for(let j=0;j<5;j++)spike(head,plate,[s*14,3-j*2,2],[s*18,-j*3,-4],[s*19,-8-j*3,-11],4)
 }
 let hip=joint(root,s*(winged?14:18),winged?39:47,winged?-26:-4),knee=joint(hip,0,-22,8),foot=joint(knee,0,winged?-12:-20,-7)
 sculpt(hip,hide,[[0,7,0,6],[0,0,0,14,16],[s*2,-12,4,14],[0,-22,8,9]])
 sculpt(knee,hide,[[0,1,0,10],[0,-6,-6,11],[0,foot.position.y,-7,6]])
 muscle(foot,hide,0,0,5,10,6,15)
 for(let j=-1;j<=1;j++)spike(foot,ivory,[j*6,1,10],[j*7,2,16],[j*8,-4,22-Math.abs(j)*3],3.6)
 let arm=joint(root),fore=joint(root),hand=joint(root)
 const r=winged?7.7:13
 sculpt(arm,hide,[[0,5,0,r*.5],[0,0,0,r*1.25],[0,-.43,0,r],[0,-1,0,r*.71]].map(([x,y,z,w])=>[x,y>0?.13:y,z,w]))
 sculpt(fore,hide,[[0,.08,0,r*.62],[0,-.2,0,r*1.09],[0,-.69,0,r*.88],[0,-1,0,r*.65]])
 for(let j=0;j<4;j++){
 muscle(fore,plate,s*r*.45,-.19-j*.15,2,r*.78,.14,r*.88,0,0)
 muscle(fore,ridge,s*r*.83,-.21-j*.15,5,r*.42,.052,3.5)
 }
 muscle(hand,hide,0,0,0,r,8,r*.93)
 for(let j=-2;j<2;j++){
 let u=(j+.5)*r*.46
 sculpt(hand,hide,[[u,0,3,3.5],[u*1.2,-3,9,3.2],[u*1.25,-7,12,2.5]],.08,9)
 spike(hand,ivory,[u*1.25,-6,12],[u*1.24,-10,15],[u,-15,13],2.6)
 }
 limbs.push({hip,knee,foot,arm,fore,hand,s})
 if(winged){
 let wing=joint(body,14*s,14,8);wings.push({wing,s})
 let elbow=[s*36,41,-8],points=[[s*107,54,-46],[s*93,22,-65],[s*67,7,-77],[s*39,-2,-73],[s*12,-6,-55],[0,-5,-22]]
 sculpt(wing,plate,[[0,0,0,8],[s*17,13,8,6],[...elbow,4],[s*81,49,-32,2.5],[...points[0],.15]])
 let verts=[...elbow,s*81,49,-32,...points[0]],ids=[0,1,2],uv=[0,0,.5,1,1,0]
 for(let i=0;i<points.length-1;i++){
 let start=verts.length/3
 for(let j=0;j<=10;j++)for(let k=0;k<=10;k++){
 let f=j/10,g=k/10,tip=V(...points[i]).lerp(V(...points[i+1]),g),q=V(...elbow).lerp(tip,f)
 q.y+=Math.sin(g*Math.PI)*f*f*9;q.z+=Math.sin(Math.PI*g)*Math.sin(f*Math.PI)*6
 verts.push(...q.toArray());uv.push(g,f)
 if(k&&j){let n=start+j*11+k;ids.push(n-12,n-11,n,n-12,n,n-1)}
 }
 }
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(ids);geo.computeVertexNormals()
 mesh(geo,skin(0x447575,.28),wing).castShadow=true
 for(let pt of points)spike(wing,ridge,elbow,V(...elbow).lerp(V(...pt),.48).toArray(),pt,2.6)
 spike(wing,ivory,elbow,[s*36,47,-5],[s*33,53,2],3)
 }}
 let prev=root
 for(let i=0;i<15;i++){
 let n=joint(prev,0,i?0:winged?34:42,i?-8:back)
 let r=(winged?11:14)*(1-i/18)
 sculpt(n,hide,[[0,0,2,r],[0,0,-4,r],[0,0,-9,r*.91]],.08,10)
 spike(n,plate,[0,r*.64,-1],[0,r+2,-5],[0,r+6,-13],r*.52)
 if(i>10)for(let s of [-1,1])spike(n,winged?ridge:ivory,[s*r*.52,0,-4],[s*9,1,-8],[s*(winged?18:12),2,-15],4)
 tail.push(n);prev=n
 }
 if(!winged)muscle(prev,plate,0,0,-8,10,9,14)
 root.visible=false;root.scale.setScalar(winged?1.34:1.46)
 return {root,body,head,jaw,tail,limbs,wings,winged}
}
function wildBeast(type){
 const crab=type===2,tusk=type===3,serpent=type===4
 const root=joint(scene),body=joint(root),head=joint(body,0,crab?3:tusk?13:42,crab?31:tusk?33:23),jaw=joint(head,0,-4,6)
 let limbs=[],tail=[],wings=[],extras=[],necks=[]
 const clay=color=>new T.MeshStandardMaterial({color,map:skinTexture,bumpMap:skinTexture,bumpScale:1.2,roughness:.69,side:T.DoubleSide})
 const skin=clay([0,0,0x77332d,0x55483e,0x355647][type]),shell=clay([0,0,0xb95027,0x897464,0x224331][type]),edge=clay([0,0,0xd19151,0xc2ab84,0x76a466][type]),boneMat=clay(0xf6dfb1)
 let tint=[0,0,0xff913a,0xffca76,0xa3ff48][type],lit=basic(tint),black=mat(0x140e18)
 function lump(g,m,x,y,z,w,h,d,rx=0,rz=0){
 let o=mesh(m===shell?shellGeoWild:sphere,m,g);o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(rx,0,rz);o.castShadow=true;return o}
 function horn(g,m,a,b,c,r){sculpt(g,m,[[...a,r],[...b,r*.62],[...c,.09]],.055,10)}
 function scale(g,m,path){return sculpt(g,m,path,.045,14)}
 if(crab){
 lump(body,skin,0,0,0,48,22,38)
 lump(body,shell,0,11,-3,50,23,42)
 for(let i=-3;i<=3;i++){
 let y=31-i*i*1.15
 scale(body,shell,[[i*10,y-9,21,5],[i*10,y,4,7],[i*11,y-3,-16,7],[i*13,y-8,-37,1]])
 horn(body,edge,[i*10,y,-8],[i*12,y+7,-18],[i*14,y+11,-31],4)
 }
 lump(head,shell,0,1,2,19,10,11)
 for(let s of [-1,1]){
 horn(head,edge,[s*8,1,4],[s*14,11,7],[s*17,17,7],4)
 lump(head,black,s*16,15,7,5,5,4);lump(head,lit,s*16,16,10,3,2,2)
 horn(jaw,boneMat,[s*11,0,3],[s*8,-7,13],[s*2,-4,15],4)
 for(let n=0;n<3;n++){
 let joint1=joint(body,32*s,-1,16-n*15);extras.push({joint1,s,n})
 let dx=(19-n*16)
 scale(joint1,shell,[[0,0,0,8],[s*17,10,dx*.44,8],[s*31,15,dx,5],[s*41,-7,dx*1.25,4],[s*51,-43,dx*1.6,.35]])
 horn(joint1,edge,[s*27,14,dx],[s*35,21,dx],[s*38,26,dx],4)
 }
 }
 }else if(tusk){
 lump(body,skin,0,0,-3,33,34,49)
 lump(body,shell,0,14,1,34,30,45)
 lump(head,skin,0,2,1,24,26,21)
 scale(head,shell,[[0,16,8,12],[0,5,17,11],[0,-13,22,9],[0,-31,31,7],[0,-32,45,6],[0,-20,51,4]])
 for(let s of [-1,1]){
 lump(head,shell,s*22,0,-5,16,25,8,.14,s*.32)
 lump(head,lit,s*14,2,16,3.4,1.6,2)
 scale(head,boneMat,[[s*13,-9,13,6],[s*23,-18,29,5],[s*30,-18,46,4],[s*33,-7,59,3],[s*29,15,69,.08]])
 for(let i=0;i<6;i++){
 let z=-37+12*i
 horn(body,edge,[s*13,22,z],[s*17,39,z-3],[s*(20+i),47+i*2,z-12],7)
 lump(body,shell,s*25,8,z,10,23,10,.3,s*.18)
 for(let j=0;j<4;j++)horn(body,skin,[s*30,3,z+j*2],[s*31,-7,z+j*2],[s*30,-23-rnd()*9,z+j*2-3],3)
 }}
 }else{
 lump(body,skin,0,0,0,26,24,36)
 for(let j=0;j<6;j++)lump(body,shell,0,9,-30+j*10,28,20,9,.23)
 for(let k of [-1,0,1]){
 let parent=k?joint(body,k*13,9,5):body
 let skull=k?joint(parent,k*32,35,13):head
 let lower=k?joint(skull,0,-3,6):jaw
 if(k)necks.push({parent,skull,lower,k})
 scale(parent,skin,[[k*3,1,2,12],[k*15,18,0,10],[k*29,29,6,8],[k*32,k?35:42,k?14:23,7]])
 lump(skull,shell,0,1,4,13,10,18)
 lump(lower,skin,0,-2,7,9,3,13)
 for(let s of [-1,1]){
 lump(skull,lit,s*9,3,13,3,1.5,3,0,s*.27)
 horn(skull,boneMat,[s*7,7,1],[s*11,14,-6],[s*12,19,-19],3)
 for(let n=0;n<4;n++){
 horn(skull,edge,[s*8,3-n*2,-4],[s*17,7-n*4,-10],[s*24,8-n*6,-18],3)
 horn(skull,boneMat,[s*(9-n),0,9+n*3],[s*(9-n),-3,9+n*3],[s*(8-n),-7,10+n*3],1.3)
 }}
 }}
 for(let s of [-1,1]){
 let hip=joint(root,s*(crab?25:17),43,-20),knee=joint(hip,0,-20,6),foot=joint(knee,0,-18,-4)
 scale(hip,skin,[[0,6,0,9],[0,0,0,13],[0,-20,7,9]])
 scale(knee,shell,[[0,3,0,10],[0,-8,-4,8],[0,-18,-4,8]])
 lump(foot,skin,0,0,4,11,6,13)
 for(let i=-1;i<=1;i++)lump(foot,edge,i*6,0,12,3,4,5)
 let arm=joint(root),fore=joint(root),hand=joint(root)
 for(let g of [arm,fore]){
 let r=crab?8:tusk?12:8
 scale(g,g===arm?skin:shell,[[0,.08,0,r*.6],[0,-.16,0,r],[0,-.65,0,r*.9],[0,-1,0,r*.67]])
 }
 if(crab){
 lump(hand,shell,0,0,3,16,14,20)
 horn(hand,shell,[s*7,1,13],[s*14,4,32],[s*3,1,50],10)
 horn(hand,edge,[-s*6,0,13],[-s*14,1,26],[-s*3,1,39],7)
 for(let j=0;j<5;j++)horn(hand,edge,[s*13,7,j*6],[s*16,10,j*6],[s*18,14,j*6-2],3)
 }else{
 lump(hand,skin,0,0,2,11,9,13)
 for(let j=-1;j<=1;j++)horn(hand,boneMat,[j*6,1,9],[j*7,-1,16],[j*7,-6,tusk?18:25],3.6)
 }
 limbs.push({hip,knee,foot,arm,fore,hand,s})
 }
 let prev=root
 for(let n=0;n<15;n++){
 let o=joint(prev,0,n?0:39,n?-8:-30),r=(tusk?12:10)*(1-n/19)
 scale(o,n%2?shell:skin,[[0,0,2,r],[0,0,-3,r*1.08],[0,0,-9,r*.9]])
 if(n%2===0)horn(o,edge,[0,r,-3],[0,r+4,-5],[0,r+7,-11],r*.38)
 tail.push(o);prev=o
 }
 if(crab)horn(prev,edge,[0,0,0],[0,9,-13],[0,27,-10],9)
 if(tusk){lump(prev,shell,0,0,-6,15,12,17);for(let s of [-1,1])horn(prev,edge,[s*9,0,-5],[s*17,0,-6],[s*23,0,-9],6)}
 if(serpent)for(let s of [-1,1])horn(prev,edge,[0,0,0],[s*11,0,-13],[s*16,0,-29],6)
 root.visible=false;root.scale.setScalar(crab?1.33:tusk?1.41:1.51)
 return {root,body,head,jaw,limbs,tail,wings,winged:false,extras,necks,tint,base:crab?46:tusk?53:52}
}
const shellGeoWild=new T.IcosahedronGeometry(1,2)

function heavyMove(a,dt,drive){
 let t=a.t,kind=drive?drive.action:['slam','rush','jump'][a.type%3],x=drive?drive.clock:t-7.13
 if(!['slam','rush','jump'].includes(kind)||x<0||x>1.92)return null
 let sm=(l,r)=>T.MathUtils.smoothstep(x,l,r),f=V(Math.sin(a.root.rotation.y),0,Math.cos(a.root.rotation.y)),p=a.root.position
 let lift=0,smash=0,run=0,air=0
 if(!a.started){a.started=true;roar();play(68,201,.53,.24,'triangle')}
 if(kind==='rush'){
 run=sm(.05,.32)-sm(1.16,1.52)
 if(!drive&&roaming){p.addScaledVector(f,dt*run*205);p.clampScalar(-1020,1020)}
 if(x>.24&&x<1.44){
 let tip=p.clone().addScaledVector(f,58);tip.y=32
 swingHit(a,'ram',tip,43,true,'hand')
 if(x>a.dust){a.dust=x+.1;puff(p.clone().setY(6),19,1.5,false);shake=1.6}
 }
 }else{
 let jump=kind==='jump',hit=jump?1.24:.83
 lift=sm(.03,.48)-sm(hit-.24,hit)
 smash=sm(hit-.26,hit)-sm(hit+.13,hit+.52)
 if(jump){
 let u=T.MathUtils.clamp((x-.26)/.98,0,1)
 air=4*u*(1-u)
 p.y+=air*111
 if(!drive&&roaming&&air>0){p.addScaledVector(f,dt*115);p.x=T.MathUtils.clamp(p.x,-1020,1020);p.z=T.MathUtils.clamp(p.z,-1020,1020)}
 }
 if(x>=hit&&!a.landed){
 a.landed=true
 let q=p.clone().addScaledVector(f,jump?6:60);q.y=6
 fracture(q,9,jump?96:65);shake=jump?6:4
 effect(ring,a.tint||0xffcf88,q,3,.73,V(),jump?136:91)
 play(114,22,.93,.56,'triangle');play(1700,61,1.12,.72,'noise')
 for(let j=0;j<22;j++){
 let angle=j*2.4,v=V(Math.sin(angle),0,Math.cos(angle))
 puff(q.clone().addScaledVector(v,19+rnd()*42),14,1.7,false)
 toss(q,v.multiplyScalar(23+rnd()*51).setY(20+rnd()*44),2+rnd()*5)
 }
 }
 }
 return {lift,smash,run,air,kind}
}

let beast=null,breed=0
const newSpecies=['Giant Bird · Skywing','Serpent · Goldscale','Kraken · Abyss','Spider · Silkfang','Magma Ape · Caldera','Glacier Stag · Frosthorn','Scorpion · Nightsting']
newSpecies.forEach((name,i)=>$('#breed').add(new Option(name,i+5)))
function exotic(type){
 let k=type-5,root=joint(scene),body=joint(root),head=joint(body),jaw=joint(head),parts=[]
 let tint=[0xffdc74,0xd3ff4a,0x36ffed,0xeb53ff,0xff500c,0x7dfaff,0xffb132][k]
 const hide=color=>new T.MeshStandardMaterial({color,map:skinTexture,bumpMap:skinTexture,bumpScale:2,roughness:.81})
 let skin=hide([0x413445,0x376149,0x703260,0x302439,0x3b302e,0x9abed2,0x333f49][k]),armor=hide([0xb57847,0xbf9b38,0x236477,0x743769,0x693427,0xd3f3ff,0x845036][k]),ivory=hide(0xe5ca98),light=basic(tint),dark=mat(0x120f1a)
 function bulb(g,m,x,y,z,w,h,d){let o=mesh(sphere,m,g);o.scale.set(w,h,d);o.position.set(x,y,z);o.castShadow=true;return o}
 function rod(g,m,...points){return sculpt(g,m,points,.058,10)}
 function spike(g,m,x,y,z,u,v,w,r){return rod(g,m,[x,y,z,r],[x+u*.59,y+v*.46,z+w*.38,r*.62],[x+u,y+v,z+w,.12])}
 let [w,h,d,base,hy,hz]=[[22,20,43,147,13,41],[16,16,18,94,0,10],[31,52,28,72,-16,17],[32,19,39,38,0,33],[36,43,23,63,26,20],[19,22,41,62,37,40],[29,17,44,29,3,37]][k]
 bulb(body,skin,0,0,0,w,h,d)
 head.position.set(0,hy,hz);bulb(head,armor,0,0,0,15,13,k===1?23:15)
 if([1,4].includes(k))bulb(jaw,dark,0,-7,9,12,5,12)
 for(let s of [-1,1]){
 bulb(head,dark,s*10,3,10,5,4,5)
 bulb(head,light,s*10,3,13,3.4,1.9,3)
 if(k===1||k===4)for(let j=0;j<4;j++)spike(head,ivory,s*(4+j*2),-3,17-j,0,-(j===2?9:4),1,1.25)
 }
 if(k===0){
 spike(head,ivory,0,1,10,0,-10,25,9)
 for(let j=-4;j<=4;j++)spike(body,armor,j*3,0,-25,j*9,5,-63+Math.abs(j)*6,7)
 for(let s of [-1,1]){
 let g=joint(body,s*13,6,0),tip=joint(g,s*69,9,-5);parts.push({g,tip,s})
 rod(g,skin,[0,0,0,17],[s*36,13,3,15],[s*72,8,-6,9])
 for(let j=0;j<19;j++){
 let out=j>=9,x=out?(j-9)*5:j*7
 rod(out?tip:g,j%3?skin:armor,[s*x,out?0:8,1,7],[s*(x+16),out?2:4,-21,9],[s*(x+(out?54:25)),out?-9:-4,-64+j*1.85,.15])
 }
 for(let i=-1;i<=1;i++)spike(body,ivory,s*11,-14,i*5,3*s,-26,18,4)
 spike(head,armor,s*6,8,0,s*9,22,-19,6)
 }}
 if(k===1){
 for(let s of [-1,1]){
 bulb(body,armor,s*16,-13,-7,16,32,7).rotation.z=s*.35
 for(let j=0;j<5;j++)bulb(body,dark,s*(18+j),-j*5,-.5,7,1.5,2)
 spike(head,ivory,s*9,-3,17,-s*3,-16,7,3)
 spike(jaw,light,0,-5,16,s*4,-1,22,.9)
 }
 for(let i=0;i<35;i++){
 let g=joint(root),r=17*(1-(i/36)**2)
 bulb(g,i%4===0?armor:skin,0,0,0,r,r,r*1.14+5)
 spike(g,armor,0,r*.78,0,0,r*.74,-9,r*.28)
 parts.push({g,i})
 }}
 if(k===2){
 for(let j=0;j<10;j++){
 let g=joint(body,0,-24,0);g.rotation.y=j*.628
 let chain=[],p=g
 for(let i=0;i<8;i++){
 let r=11-i*1.24,o=joint(p,0,0,i?17:9)
 rod(o,i%2?skin:armor,[0,0,-3,r],[0,0,8,r],[0,0,19,r*.86])
 bulb(o,i%3?ivory:light,0,-r,7,r*.48,1.5,r*.5)
 chain.push(o);p=o
 }
 parts.push({chain,j})
 }
 for(let j=-2;j<=2;j++)spike(body,armor,j*7,28,0,j*6,39,-16,8)
 }
 if(k===3||k===6){
 for(let s of [-1,1])for(let i=0;i<4;i++){
 let g=joint(body,s*17,0,24-i*16),knee=joint(g,s*48,32,24-i*16)
 rod(g,armor,[0,0,0,8],[s*23,14,10-i*6,6],[s*48,32,24-i*16,5])
 spike(knee,skin,0,0,0,s*25,-base-34,18-i*12,6)
 spike(knee,ivory,0,0,0,s*7,11,-4,4)
 parts.push({g,s,i})
 }
 if(k===3){
 bulb(body,armor,0,13,-35,38,33,39)
 for(let j=-3;j<=3;j++)bulb(head,light,j*3,7,12,1.5,1.5,2)
 for(let s of [-1,1])spike(head,ivory,s*10,-3,6,s*6,-24,14,5)
 }else{
 let p=body,chain=[]
 for(let i=0;i<9;i++){let g=joint(p,0,0,i?-16:-33);bulb(g,i%2?armor:skin,0,0,-6,10-i*.55,9,13);chain.push(g);p=g}
 spike(p,light,0,0,-10,0,-11,-35,9);parts.push({chain})
 for(let s of [-1,1]){
 let g=joint(body,s*21,0,20);bulb(g,armor,s*22,0,34,21,14,28)
 for(let v of [-1,1])spike(g,skin,s*22+v*11,0,45,v*6,1,39,9)
 parts.push({g,s,claw:true})
 }
 }}
 if(k===4||k===5){
 for(let s of [-1,1]){
 for(let i=0;i<2;i++){
 let arm=k===4&&i===0,g=joint(body,s*(arm?35:14),arm?21:0,i?-23:20)
 let reach=arm?80:base
 rod(g,skin,[0,0,0,arm?21:11],[s*6,-reach*.48,-10,arm?15:8],[s*9,-reach,7,arm?18:5])
 bulb(g,armor,s*9,-reach,9,arm?21:7,arm?16:6,arm?21:10)
 if(arm)for(let j=-2;j<=2;j++)bulb(g,light,s*9+j*6,-reach,25,2,8,4)
 parts.push({g,s,i,arm})
 }
 if(k===5){
 rod(body,skin,[0,0,19,16],[0,22,31,13],[0,40,39,10])
 rod(head,armor,[s*7,8,0,5],[s*23,25,-6,4],[s*48,48,-13,2],[s*57,68,-17,.1])
 for(let j=0;j<5;j++)spike(head,j%2?light:armor,s*(15+j*8),18+j*7,-j*3,s*(j*3-12),28,5,3)
 }else for(let j=0;j<6;j++){
 spike(body,armor,s*(8+j*5),32,0,s*11,31-j*2,-17,8)
 rod(body,light,[s*(j*4+3),30,15,1.5],[s*(j*4+7),10,21,1],[s*(j*4+2),-19,20,.3])
 }
 }}
 root.visible=false
 return {root,body,head,jaw,parts,base,tint,winged:k===0}
}
function exoticMotion(a,dt,d){
 let {body,head,root,parts,base}=a,k=a.type-5,p=root.position,t=a.t,u=t%3.45
 let action=d?d.action:['fist','tail','special'][Math.floor(t/3.45)%3],clock=d?d.clock:u
 let strike=action==='special'?1.19:action==='jump'?1.21:action==='slam'?.94:.61
 let force=action&&action!=='beam'?Math.exp(-((clock-strike)**2)*11):0
 let walk=d?d.walk:t*3
 if(!d){
 if(!a.aim||a.turn!==Math.floor(t/3.45)){
 a.turn=Math.floor(t/3.45)
 let b=nearby(p,330).sort((b,c)=>Math.abs(Math.hypot(b.x-p.x,b.z-p.z)-124)-Math.abs(Math.hypot(c.x-p.x,c.z-p.z)-124))[0]
 a.aim=b?V(b.x,b.h*.45,b.z):V(0,0,0)
 }
 let delta=a.aim.clone().sub(p).setY(0),r=delta.length(),angle=Math.atan2(delta.x,delta.z)-root.rotation.y
 root.rotation.y+=Math.atan2(Math.sin(angle),Math.cos(angle))*Math.min(1,dt*5)
 if(roaming&&(r>68||k===0))p.addScaledVector(delta.normalize(),dt*(k===0?64:27))
 }
 if(!d&&roaming)p.clampScalar(-1015,1015)
 p.y=elevation(p.x,p.z)-(d?0:155*Math.max(0,1-t/.8)**2)
 let dive=k===0?force*98:force*base*.24
 body.position.set(k===1?Math.sin(t*2)*12:0,base+Math.sin(walk)*(k===0?13:3)-dive+(action==='jump'?Math.sin(Math.min(1,clock/1.21)*Math.PI)*95:0),force*23)
 body.rotation.set(.05*Math.sin(t*4)+force*.38,action==='tail'?force*2.6:0,Math.sin(walk)*.08)
 head.rotation.x=force*.41;a.jaw.rotation.x=.18+force*.64
 for(let {g,tip,s,i,j,chain,arm,claw} of parts){
 if(k===0){g.rotation.z=s*(.54*Math.sin(t*4.2)+force*.4);tip.rotation.z=s*(.53*Math.sin(t*4.2-.85)-.26)}
 if(k===1){
 let r=Math.min(1,i/10)
 g.position.set(Math.sin(t*2-i*.36)*(12+24*r),body.position.y*(1-r)+r*(16-i*.25),body.position.z*(1-r)-Math.max(0,i-6)*9)
 g.rotation.x=(1-r)*1.5
 }
 if(k===2)chain.forEach((o,n)=>{o.rotation.x=n===0?.74+force*Math.cos(j*.628):-.14+Math.sin(t*3+j+n*.7)*.18;o.rotation.y=Math.sin(t*2+j+n*.55)*.22})
 if(k===3||k===6){
 if(chain)chain.forEach((o,n)=>o.rotation.x=(n===0?.86:.31)+.08*Math.sin(t*4+n*.5)+force*.14)
 else if(claw)g.rotation.y=-s*force*.64
 else {g.rotation.y=s*Math.sin(walk+i*2)*.24;g.rotation.z=s*Math.max(0,Math.cos(walk+i*2+s))*.18}
 }
 if(k===4||k===5)g.rotation.x=Math.sin(walk+i*3.14)*.43*s-(arm?force*1.44:0)
 }
 if(d&&action==='beam')breath(a)
 if(!action||clock<strike)a.fired=false
 if(action&&action!=='beam'&&clock>=strike&&!a.fired){
 a.fired=true
 let forward=V(Math.sin(root.rotation.y),0,Math.cos(root.rotation.y))
 let q=d?p.clone().addScaledVector(forward,action==='tail'?-65:79):a.aim.clone()
 q.y=Math.max(elevation(q.x,q.z)+8,Math.min(34,q.y))
 let special=action==='special',radius=special?74:action==='slam'||action==='jump'?61:42
 if(special){
 for(let i=-2;i<=2;i++){
 let end=q.clone().add(V(forward.z,0,-forward.x).multiplyScalar(i*(k===3?41:25)))
 if(k===2)end=p.clone().add(V(Math.sin(i*1.26)*88,8,Math.cos(i*1.26)*88))
 if(k===1||k===3||k===5||k===6)rayFX(head.getWorldPosition(V()),end,4,a.tint,.52)
 else rayFX(end.clone().add(V(i*18,k===4?190:79,0)),end,7,a.tint,.39)
 fracture(end,9,32)
 }
 }
 fracture(q,9,radius);effect(ring,a.tint,q,3,.67,V(),radius*1.5);shake=3;play(145,28,.7,.36,'triangle');play(1900,87,.72,.39,'noise')
 for(let j=0;j<9;j++)puff(q.clone().add(V(rnd()*35-17,5,rnd()*35-17)),17,1.3,k===4)
 }
}

let war=false,battle=null
const troops=[],military=mat(0x59664b),steelWar=mat(0x222c34),visor=mat(0x277592),beacon=basic(0x57f4ff)
const rounds=[],roundPool=[]
function acquireRound(air,bomb=false){
 let item=roundPool.find(o=>o.air===air&&o.bomb===bomb&&!o.g.visible)
 if(!item){
 let g=joint(scene)
 if(bomb||air){
 g.add(equipment(bomb?'bomb':'missile'))
 }else{
 let shell=mesh(sphere,basic(0xffe8a0),g);shell.scale.set(1.22,1.22,2.65)
 let tracer=mesh(sphere,basic(0xff7b27),g);tracer.scale.set(.8,.8,2.5);tracer.position.z=-2.7
 }
 item={air,bomb,g};roundPool.push(item)
 }
 item.g.visible=true
 return item.g
}
function clearRounds(){
 for(let r of rounds)r.g.visible=false
 rounds.length=0
}
const volley={carrier:[2,.2,3.2],sub:[1,0,2.9],battleship:[3,.14,2.8],flak:[6,.09,1.6],bomber:[4,.16,5.25],strike:[4,.12,2.6]}
function launchRound(u,a){
 let ship=u.kind==='ship',jet=u.kind==='jet',rocket=u.kind==='rocket',gun=u.kind==='howitzer',drone=u.kind==='drone',air=u.air||rocket
 u.side=-(u.side||1)
 let start=u.g.localToWorld(rocket?V(((u.salvo%5)-2)*1.62,10,2.23):gun?V(0,13.14,15.35):drone?V(4*u.side,-1,3):ship?V(0,9,36):jet?V(6*u.side,-1,1):air?V(9*u.side,-1.6,3):V(0,5.2,18))
 const v=u.variant
 if(v){
 air=['sub','carrier','strike'].includes(v)
 if(v==='carrier')start=u.rotor.getWorldPosition(V())
 else start=u.g.localToWorld(v==='sub'?V(0,5,17):v==='battleship'?V(u.side*3,13,54):v==='flak'?V(u.side*3,10,10):V(3*u.side,-3,0))
 }
 let part=u.i%3===0?a.head:a.body,end=part.getWorldPosition(V()),dist=start.distanceTo(end)
 let g=acquireRound(air,v==='bomber')
 g.position.copy(start);g.lookAt(end);g.scale.setScalar(ship||gun?1.48:1)
 let power=.68*(({bomber:8,carrier:9,battleship:6,flak:1.6,strike:3,sub:13})[v]??(rocket?3.2:gun?16:drone?5:ship?11:jet?7:air?5:6))*(.095+.905*Math.min(850,a.maxHp)/628)
 rounds.push({v,a,part,g,start,end,air,ship,gun,rocket,power,age:0,smoke:0,duration:v==='bomber'?1.28:T.MathUtils.clamp(dist/(gun?245:rocket?315:air?425:560),gun?1.07:air?.45:.29,2.65),
 arc:v==='bomber'?0:v==='sub'?148:v==='carrier'?20:v==='flak'?4:gun?Math.max(89,dist*.38):rocket?68:ship?Math.min(174,dist*.24):air?20:Math.min(44,dist*.15),bend:air?u.side*29:0})
 effect(sphere,0xffde85,start,air?1.7:3,.13,V(),ship?8:3)
 puff(start,gun?11:ship?7:3,.57,false)
 if(gun||rocket){
 u.recoil=gun?1:.24
 effect(sphere,0xffa336,start,2,.15,V(),gun?9:3)
 play(gun?122:890,gun?26:133,gun?.73:.28,gun?.18:.07,gun?'triangle':'noise')
 if(gun){play(1450,36,.54,.16,'noise');effect(ring,0xd6b890,u.g.position,4,.54,V(),18)}
 }
 if(u.i%3===0||ship){
 play(air?2300:480,air?350:53,air?.5:.27,ship?.16:.064,'noise')
 if(!air)play(ship?130:170,41,.32,.092,'triangle')
 }
}
function updateRounds(dt){
 for(let i=rounds.length-1;i>=0;i--){
 let r=rounds[i],p=r.g.position
 let t=Math.min(1,(r.age+=dt)/r.duration),live=pack.includes(r.a)
 // Missiles keep tracking. Shells commit to the last aim point during final descent.
 if(live&&(r.air||t<.72))r.part.getWorldPosition(r.end)
 let q=r.start.clone().lerp(r.end,t)
 if(r.v==='bomber')q.y=T.MathUtils.lerp(r.start.y,r.end.y,t*t)
 if(r.v==='sub')q.lerpVectors(r.start,r.end,t*t)
 q.y+=4*t*(1-t)*r.arc
 q.x+=Math.sin(t*Math.PI)*r.bend
 if(p.distanceToSquared(q)>.01)r.g.lookAt(q)
 if(r.air&&(r.smoke-=dt)<=0){
 r.smoke=.07;puff(p,3.7,.82,false)
 }
 p.copy(q)
 if(t<1)continue
 rounds.splice(i,1);r.g.visible=false
 combatLight(q,r.gun||r.ship?74000:29000)
 if(live){
 const hit=r.part.getWorldPosition(V()),miss=hit.distanceTo(q)
 if(miss<48&&r.a.type===18)effect(ring,r.a.tint,hit,9,.35,V(),41)
 else if(miss<48)injure(r.a,miss>16?hit:q,r.power*(miss>30?.55:1))
 }
 puff(q,r.ship?14:8,.39,true);puff(q,r.ship?10:6,1.17,false)
 if(r.gun||r.rocket||r.v==='bomber'||r.v==='battleship'){
 let size=r.v==='bomber'?26:r.v==='battleship'?19:r.gun?16:8
 effect(sphere,0xffb03e,q,2,.28,V(0,4,0),size)
 effect(ring,0xffdc99,q,2,.38,V(),size*1.65)
 for(let j=0;j<5;j++)effect(cube,0xffaa54,q,1.1,.51,V(rnd()*64-32,rnd()*62,rnd()*54-27))
 puff(q,size,1.38,false)
 play(520,44,.36,.08,'noise')
 }
 if(r.ship)play(230,38,.54,.12,'noise')
 }
}

function alignBattleStatus(){
 const bar=$('aside')
 $('#battle').style.top=bar.offsetTop+bar.offsetHeight+8+'px'
}
new ResizeObserver(alignBattleStatus).observe($('aside'))
window.addEventListener('resize',alignBattleStatus)
function defenseLock(lost){
 defenseLost=lost
 helm.disabled=false
 jet.visible=!drive&&!vehicle
 if(lost){clearRounds();$('#battle').textContent='Defenses lost · Solo defense'}
}
function clearWar(){
 defenseLock(false)
 clearBattleEffects()
 clearRounds()
 for(let u of troops)u.g.visible=false
 battle=null;$('#battle').hidden=!war
 if(war)$('#battle').textContent='Standby　·　Click to deploy a monster'
}
$('#rules').onchange=()=>{
 war=$('#rules').value==='war';$('#rules').blur();reset();select(war?9:0)
}
function mobilize(){
 if(!war||battle||defenseLost)return
 clearBattleEffects();battle={time:0,kills:0,deployed:10}
 for(let i=0;i<40;i++){
 let u=troops[i]??(troops[i]=unitModel(i))
 u.g.rotation.set(0,0,0);u.lock=null;u.center=null;u.salvo=0;u.recoil=0;u.lane=null;u.dead=false;u.g.visible=false;u.delay=.45+i*.16;u.reload=.4+(i%5)*.21
 }
 play(320,760,1.4,.22,'triangle')
}
const counterShots=[],wrecks=[]
const combatFlash=new T.PointLight(0xffac52,0,155)
scene.add(combatFlash)
function combatLight(p,energy){
 if(combatFlash.intensity>energy)return
 combatFlash.position.copy(p);combatFlash.intensity=energy
}
function blastUnit(p,r){
 combatLight(p,54000)
 effect(sphere,0xffb839,p,r*.18,.41,V(0,7,0),r)
 effect(sphere,0xfff4b0,p,r*.28,.22,V(),r*.52)
 effect(ring,0xffbc68,p,2,.56,V(),r*1.6)
 for(let j=0;j<9;j++){
 let a=j*2.4,d=22+rnd()*39
 effect(cube,j%3?0xff8627:0x333231,p,1+rnd(),.38+rnd()*.62,V(d*Math.sin(a),28+rnd()*45,d*Math.cos(a)))
 }
 puff(p,r,.52,true);puff(p,r*.84,2.3,false)
 play(1200,44,.61,.14,'noise');play(114,33,.38,.11,'triangle')
}
// Player vehicles participate in counterattacks without being counted as reinforcements.
function threatenPilot(dt){
 let v=vehicle
 if(!v||!pack.length||nova||erased)return
 let u=v.target
 if(u.dead||counterShots.some(r=>r.u===u))return
 let nearest=null,distance=Infinity
 for(let a of pack){
 if(a.life<.65||a.departing||!a.root.visible)continue
 let d=u.g.position.distanceTo(a.body.getWorldPosition(V()))
 if(d<distance){nearest=a;distance=d}
 }
 if(!nearest)return
 v.threat-=dt
 if(v.threat>0&&!(distance<78&&v.threat<1.5))return
 v.threat=distance<95?2.4:3.6
 counterFire(nearest,u)
}
function hitPilot(u,a){
 let v=vehicle
 if(!v||v.target!==u)return
 let p=u.g.position.clone(),near=p.distanceTo(a.body.getWorldPosition(V()))<95
 let amount=(near?45:30)+(a.type>=12?8:0)
 v.hp=Math.max(0,v.hp-amount)
 v.flash=.48
 blastUnit(p,v.hp?8:v.sea&&!v.flying?32:22)
 if(!v.hp){
 pos.set(p.x,0,p.z)
 disembark()
 }
}
function defeatUnit(u,a){
 if(u.dead)return
 if(u.player){hitPilot(u,a);return}
 u.dead=true
 let p=u.g.position.clone()
 blastUnit(p,u.kind==='ship'?25:13)
 let v=u.g.getWorldDirection(V()).multiplyScalar(u.air?(u.kind==='heli'?28:112):0)
 wrecks.push({u,v,age:0,smoke:0,landed:!u.air})
}
function counterFire(a,u){
 let p=a.head.getWorldPosition(V()),distance=p.distanceTo(u.g.position)
 if(distance<68){defeatUnit(u,a);return}
 let color=a.tint||0xff8628
 let rock=mesh(gemGeo,mat(0x473832));rock.scale.set(5,6,5);rock.position.copy(p)
 rock.material.emissive.set(color);rock.material.emissiveIntensity=.36
 counterShots.push({a,u,p,rock,color,t:0,d:T.MathUtils.clamp(distance/335,.42,1.48)})
 puff(p,13,.44,true);play(155,41,.47,.15,'triangle')
}
function battleEffects(dt){
 combatFlash.intensity*=Math.exp(-dt*12)
 for(let i=counterShots.length-1;i>=0;i--){
 let shot=counterShots[i],{a,u,p,rock,color}=shot
 let t=Math.min(1,(shot.t+=dt)/shot.d)
 let live=!u.dead&&pack.includes(a)&&!a.departing&&(u.player?vehicle?.target===u:!!battle)
 if(!live||t>=1){
 if(t>=1&&live){
 if(u.player&&shot.aim&&shot.aim.distanceTo(u.g.position)>42)blastUnit(shot.aim,9)
 else defeatUnit(u,a)
 }
 dispose(rock);counterShots.splice(i,1);continue
 }
 // Commit to the projected intercept on final approach so a course change can dodge it.
 if(u.player&&t>.62&&!shot.aim)shot.aim=u.g.position.clone().addScaledVector(vehicle.velocity,(1-t)*shot.d)
 rock.position.lerpVectors(p,shot.aim||u.g.position,t);rock.position.y+=138*t*(1-t)
 rock.rotation.x+=dt*9;rock.rotation.z+=dt*4
 effect(sphere,color,rock.position,4,.17);puff(rock.position,5,.62,false)
 }
 for(let i=wrecks.length-1;i>=0;i--){
 let w=wrecks[i],{u,v}=w,p=u.g.position
 w.age+=dt
 if((w.smoke-=dt)<=0){w.smoke=.13;puff(p,9,1.58,false);if(w.age<2)puff(p,6,.46,true)}
 if(!w.landed){
 v.y-=129*dt;p.addScaledVector(v,dt)
 u.g.rotation.z+=dt*2.4;u.g.rotation.x+=dt*.64
 if(p.y<=Math.max(0,elevation(p.x,p.z))+3){
 w.landed=true;blastUnit(p,18)
 }
 }else if(u.kind==='ship'){u.g.rotation.z+=dt*.28;p.y-=dt*5}
 else p.y-=dt*(w.age>2?8:.35)
 if(w.age>4.3){u.g.visible=false;wrecks.splice(i,1)}
 }
}
function clearBattleEffects(){
 combatFlash.intensity=0
 for(let r of counterShots)dispose(r.rock)
 for(let w of wrecks)w.u.g.visible=false
 counterShots.length=wrecks.length=0
}
function fireControl(u,enemies){
 let best=null,cost=Infinity
 for(let a of enemies){
 let remaining=a.hp
 for(let r of rounds)if(r.a===a)remaining-=r.power
 if(remaining<=0)continue
 let d=u.g.position.distanceTo(a.root.position)
 let flying=a.winged||[5,13,15,16].includes(a.type)
 let rank=d+remaining/a.maxHp*106
 if(flying)rank+=u.variant==='flak'?-600:u.air?-140:100
 if(u.kind==='howitzer'||u.kind==='rocket')rank-=Math.min(d,450)*.8
 if(u.kind==='drone')rank+=remaining*.24
 if(rank<cost){best=a;cost=rank}
 }
 return best
}
function warStep(dt){
 battleEffects(dt)
 if(defenseLost||nova||erased)return
 if(!war||!battle)return
 if(!troops.slice(0,battle.deployed).some(u=>!u.dead)){
 defenseLock(true)
 return
 }
 updateRounds(dt)
 let b=battle,t=b.time+=dt
 let enemies=pack.filter(a=>a.life>.65||drive&&a===beast)
 let needed=[0,10,16,21,26,30][Math.min(5,enemies.length)]
 if(needed>b.deployed){
 let first=b.deployed
 for(let u of troops.slice(first,needed))u.delay=t+.6+(u.i-first)*.105
 b.deployed=needed
 }
 let active=troops.slice(0,b.deployed).filter(u=>!u.dead)
 if(enemies.length&&active.length){
 for(let u of active){
 if(t<u.delay)continue
 if(!enemies.includes(u.lock))u.lock=fireControl(u,enemies)||enemies[0]
 let a=u.lock,anchor=a.root.position,aim=a.body.getWorldPosition(V()),g=u.g,p=g.position
 let angle=u.i*2.4+(u.air?t*.25:0),dx=Math.sin(angle),dz=Math.cos(angle)
 if(u.kind==='ship'){
 g.visible=true
 let slot=u.i===5?1:u.i===8?2:u.i===10?2:u.i/10
 let patrol=t+(u.i===10?34:0)
 p.copy(fleetPoint(slot,patrol))
 let heading=fleetPoint(slot,patrol+.1).sub(p)
 g.rotation.y=Math.atan2(heading.x,heading.z);g.rotation.z=.026*Math.sin(t*1.5+slot)
 if(u.variant==='sub')p.y-=7+7*Math.sin(t*.82)
 if(g.foam)updateWake(g.foam,dt,24,p.y)
 if(u.variant==='carrier'){
 let phase=Math.max(0,t-u.delay)%7/7
 let flight=f=>V(-9+Math.sin(2*Math.PI*f)*130,11+Math.sin(Math.PI*f)**2*176,-37+Math.sin(2*Math.PI*f)*212+Math.sin(Math.PI*f)**2*202)
 u.rotor.position.copy(flight(phase))
 u.rotor.lookAt(g.localToWorld(flight(phase+.002)))
 }
 }else if(u.kind==='drone'){
 g.visible=true
 let f=t*.39+u.i,phase=260+u.i*1.5
 if(!u.center)u.center=anchor.clone()
 u.center.addScaledVector(anchor.clone().sub(u.center).setY(0).clampLength(0,49),dt)
 p.set(u.center.x+Math.cos(f)*phase,248+Math.sin(f*2)*18,u.center.z+Math.sin(f)*phase)
 g.rotation.set(-.1*Math.cos(f*2),-f,.24,'YXZ');u.rotor.rotation.z+=dt*53
 }else if(u.kind==='jet'){
 g.visible=true
 let f=t*.75+u.i*2.4
 if(u.variant==='bomber'||u.variant==='strike'){
 let heavy=u.variant==='bomber',phase=heavy?t*.48-1.26:t*.71+u.i
 let run=q=>V(Math.sin(q)*(heavy?412:324),(heavy?310:154)+48*Math.cos(q*2),Math.sin(2*q)*112)
 p.copy(anchor).add(run(phase))
 g.lookAt(anchor.clone().add(run(phase+.01)))
 g.rotateZ(.35*Math.sin(phase))
 }else{
 if(!u.center)u.center=anchor.clone()
 u.center.addScaledVector(anchor.clone().sub(u.center).setY(0).clampLength(0,84),dt)
 p.set(u.center.x+Math.cos(f)*264,202+u.i*2+Math.sin(f*2)*47,u.center.z+Math.sin(f)*264)
 g.rotation.set(-.22*Math.cos(f*2),-f,.37,'YXZ')
 }
 }else{
 if(!g.visible){
 g.visible=true;p.set(anchor.x+dx*310,0,anchor.z+dz*310)
 }
 let range=u.kind==='rocket'?325:u.kind==='howitzer'?272:u.air?157:99
 let goal=V(anchor.x+dx*range,0,anchor.z+dz*range).clampScalar(-1015,1015)
 if(!u.air&&traffic.length){
 if(!u.lane||u.lane.distanceTo(goal)>105||t<u.delay+.09){
 let best=Infinity
 for(let lane of traffic){
 let v=lane.vertical,along=T.MathUtils.clamp(v?goal.z:goal.x,lane.start,lane.start+lane.len)
 let x=v?lane.line:along,z=v?along:lane.line,d=(x-goal.x)**2+(z-goal.z)**2
 if(d<best){best=d;u.lane=V(x,0,z)}
 }
 }
 if(u.lane)goal.copy(u.lane)
 }
 let delta=goal.sub(p).setY(0),distance=delta.length()
 p.addScaledVector(delta.normalize(),Math.min(distance,dt*(u.air?113:73)))
 p.y=elevation(p.x,p.z)+(u.air?115+u.i*3+Math.sin(t*2+u.i)*7:1)
 g.rotation.y=Math.atan2(aim.x-p.x,aim.z-p.z);u.rotor.rotation.y+=dt*32;u.recoil*=Math.exp(-dt*8);g.rotation.x=-u.recoil*.13
 }
 if((u.reload-=dt)<=0){
 if(u.variant==='bomber'&&!u.salvo){
 let phase=t*.48-1.26
 if(Math.abs(Math.sin(phase+.68))>.15)continue
 }
 let target=fireControl(u,enemies)
 if(!target)continue
 u.lock=target
 if(!u.air&&u.kind!=='ship')g.rotation.y=Math.atan2(target.root.position.x-p.x,target.root.position.z-p.z)
 if(u.variant){
 let [count,gap,pause]=volley[u.variant]
 u.salvo=(u.salvo+1)%count
 u.reload=u.salvo?gap:pause
 }else if(u.kind==='rocket'){
 u.salvo=(u.salvo+1)%5
 u.reload=u.salvo===0?3.31:.17
 }else u.reload=u.kind==='howitzer'?3.04:u.kind==='drone'?1.84:1.56+(u.i%4)*.085
 launchRound(u,target)
 }
 }
 for(let a of enemies){
 a.counter??=a.type===18?1.3:3.8+(a.type%3)*.23
 if((a.counter-=dt)>0)continue
 let nearest=active.filter(u=>!u.dead&&u.g.visible&&!counterShots.some(r=>r.u===u)).sort((l,r)=>l.g.position.distanceToSquared(a.root.position)-r.g.position.distanceToSquared(a.root.position))[0]
 if(!nearest)continue
 counterFire(a,nearest)
 a.counter=a.type===18?1.12:enemies.length>5?2.55:enemies.length>=4?3.55:3.95
 }
 }
 let left=troops.slice(0,b.deployed).filter(u=>!u.dead),air=left.filter(u=>u.air).length
 if(!left.length){defenseLock(true);return}
 let status=!pack.length?'City defended':t<3?'Mobilizing':left.length<=6?'Last stand':left.length<=b.deployed*.68?'Calling reinforcements':'In combat'
 let counts={tank:'Tanks',heli:'Helicopters',jet:'Jets',ship:'Ships',howitzer:'Howitzers',rocket:'MLRS',drone:'Drones'}
 let regular=Object.entries(counts).flatMap(([kind,name])=>{
 let n=left.filter(u=>u.g.visible&&!u.variant&&u.kind===kind).length
 return n?[name+' '+n]:[]
 })
 const reinforcements=left.filter(u=>u.g.visible&&u.variant).map(u=>({carrier:'Carrier',sub:'Submarine',battleship:'Battleship',bomber:'Heavy bomber',strike:'Strike aircraft',flak:'AA gun'})[u.variant])
 $('#battle').textContent=status+'　'+regular.join(' · ')+'　Kills '+b.kills+(reinforcements.length?'　◆ '+reinforcements.join(' · '):'')
 if(!pack.length){clearRounds();for(let u of troops)if(!u.dead)u.g.visible=false;battle=null}
}


const healthList=[640,540,720,800,680,590,680,780,600,790,650,720,1680,1370,1510,1590,1430,1940,6000]
const roster=Array.from({length:healthList.length},()=>[]),pack=[]
function cancelMonsterAttacks(a){
 if(a.sun)a.sun.visible=false
 for(let i=sequences.length-1;i>=0;i--){
 if(sequences[i].a!==a)continue
 freeShow(sequences[i]);sequences.splice(i,1)
 }
 for(let i=fortressShots.length-1;i>=0;i--){
 if(fortressShots[i].owner!==a)continue
 dispose(fortressShots[i].o);fortressShots.splice(i,1)
 }
 // Leave buildings already in motion to finish collapsing.
 for(let i=volumes.length-1;i>=0;i--){
 const v=volumes[i]
 if(v.owner!==a||v.t>=0)continue
 v.b.casting=false;volumes.splice(i,1)
 }
 if(a.type===15&&!pack.some(b=>b!==a&&b.type===15))squall.hold=0
}
function retire(a){cancelMonsterAttacks(a);for(let w of a.wounds)w.removeFromParent();a.wounds.length=0;a.bar?.remove();a.root.visible=false;let i=pack.indexOf(a);if(i>=0)pack.splice(i,1);if(beast===a)beast=pack.at(-1)||null;renderer.shadowMap.needsUpdate=true}
function roar(){
 play(85,24,1.6,.31,'sawtooth');play(208,39,1.3,.24,'triangle');play(680,85,1.7,.57,'noise')
}
const roamButton=$('#roam')
let roaming=false
function setRoaming(enabled){
 roaming=enabled
 roamButton.setAttribute('aria-pressed',String(enabled))
 roamButton.classList.toggle('active',enabled)
 roamButton.textContent=enabled?'Roaming on':'Roaming off'
 roamButton.blur()
}
roamButton.onclick=()=>setRoaming(!roaming)
function summon(point,manual=false){
 let type=menu.value==='auto'?breed++%12:menu.value==='elite'?12+rareIndex++%elites.length:+menu.value
 if(pack.length>=8)retire(pack[0])
 let pool=roster[type],model=pool.find(o=>!o.root.visible)
 if(!model){model=createSpecies(type);pool.push(model)}
 let p=point.clone();p.y=0
 let candidates=nearby(p,360).sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))
 if(roaming&&!drive&&!manual&&candidates.length&&Math.hypot(candidates[0].x-p.x,candidates[0].z-p.z)>70)p.set(candidates[0].x,0,candidates[0].z)
 if(roaming&&!drive&&!manual&&pack.length){
 let best=p,dist=-1
 for(let i=0;i<24;i++){
 let angle=i*2.4,r=i===0?0:115+5*i
 let delta=i===1?157:i===2?-157:Math.cos(angle)*r,depth=i===1||i===2?0:Math.sin(angle)*r
 let v=V(T.MathUtils.clamp(p.x+Math.cos(yaw)*delta+Math.sin(yaw)*depth,-1015,1015),0,T.MathUtils.clamp(p.z-Math.sin(yaw)*delta+Math.cos(yaw)*depth,-1015,1015))
 let score=Math.min(...pack.map(o=>v.distanceTo(o.root.position)))
 if(score>dist){dist=score;best=v}
 if(score>133)break
 }
 p=best
 }
 model.root.position.copy(p);model.root.visible=true;model.root.rotation.y=yaw+.68
 bindMoves(type);beast={...model,type,cues:new Set(),pulseAt:0,punches:0,sweeps:0,dust:0,t:0,origin:p,step:1.4,cycle:-1,old:new Map(),hits:{hand:0,tail:0},crash:0}
 beast.hp=beast.maxHp=healthList[type];beast.wounds=[];beast.smokeTime=0;beast.life=0;beast.recoil=0
 beast.bar=document.createElement('div');beast.bar.className='health'
 beast.bar.innerHTML='<span></span>';document.body.append(beast.bar)
 pack.push(beast);mobilize()
 fracture(V(p.x,18,p.z),9,38)
 shake=4;roar()
 for(let i=0;i<36;i++)toss(p,V(rnd()*90-45,rnd()*75,rnd()*90-45),2+rnd()*5)
}
const down=V(0,-1,0)
function bone(o,start,end){
 let dir=end.clone().sub(start)
 o.position.copy(start);o.scale.y=dir.length();o.quaternion.setFromUnitVectors(down,dir.normalize())
}
function swingHit(a,key,point,r,active,kind){
 let old=a.old.get(key);a.old.set(key,point)
 if(!active||!old)return
 let delta=point.clone().sub(old),len=delta.lengthSq()||1,contact=V()
 let changed=false
 if(war&&battle&&drive&&a===beast)for(let u of troops)if(u.g.visible&&u.g.position.distanceTo(point)<r+10)defeatUnit(u,a)
 for(let b of buildings){
 if(b.casting||Math.min(point.x,old.x)-r>b.x+b.w/2||Math.max(point.x,old.x)+r<b.x-b.w/2||Math.min(point.z,old.z)-r>b.z+b.d/2||Math.max(point.z,old.z)+r<b.z-b.d/2||Math.min(point.y,old.y)-r>b.h)continue
 split(b)
 let struck=false
 for(let c of b.cells)if(c.live){
 let u=T.MathUtils.clamp(contact.copy(c.p).sub(old).dot(delta)/len,0,1)
 contact.copy(old).addScaledVector(delta,u)
 if(c.p.distanceToSquared(contact)>(r+4)**2)continue
 detach(b,c,contact.clone().addScaledVector(delta,-.55),false)
 if(!struck)puff(c.p,10,1.42,false)
 struck=changed=true;a.hits[kind]++
 }
 if(struck)support(b,point)
 }
 if(changed){
 score();shake=kind==='hand'?3.1:1.85
 if(a.t>a.crash){a.crash=a.t+.17;play(1750,71,.62,.62,'noise');play(130,29,.44,.4,'triangle')}
 }}
let drive=null
const airHelp=$('footer').textContent
function drivingUI(enabled){
 document.body.classList.toggle('piloting',enabled)
 $('#drive').textContent=enabled?'Return to jet · B':'Pilot monster · B'
 $('#breed').hidden=!enabled&&mode!==9
 $('footer').textContent=enabled?'WASD Move · Q/E or right-drag to rotate · Scroll to zoom · Click to punch · B Return':airHelp
 clearInput();jet.visible=!enabled
 if(rotateMode)$('#orbit').click()
}
function leaveBeast(){
 if(!drive)return
 if(beast){pos.set(beast.root.position.x,0,beast.root.position.z);if(!war)retire(beast);else{beast.t=.9;beast.cycle=-1;beast.step=1.4;beast.turn=-1;beast.seq=-1}}
 cam.fov=drive.fov;cam.updateProjectionMatrix();yaw=drive.savedYaw;pitch=drive.savedPitch
 drive=null;drivingUI(false);renderer.shadowMap.needsUpdate=true;next=0
}
function enterBeast(){
 if(mode>=12)select(0)
 disembark()
 if(erased||nova)return
 if(drive){leaveBeast();return}
 if(!beast)summon(pos,true)
 bindMoves(beast.type)
 drive={fov:cam.fov,savedPitch:pitch,savedYaw:yaw,distance:365,offset:0,clock:0,side:1,action:'',walk:0,move:0,beamAt:0}
 pitch=.4;cam.fov=61;cam.updateProjectionMatrix()
 beast.t=Math.max(beast.t,.85);beast.root.position.y=0;beast.root.rotation.y=yaw+Math.PI
 cancelMonsterAttacks(beast);beast.departing=false;beast.old.clear();beast.aim=beast.root.position.clone()
 drivingUI(true)
}
$('#drive').onclick=()=>{enterBeast();$('#drive').blur()}
$('#breed').onchange=()=>{
 if(drive){
 let p=beast.root.position.clone().setY(0);retire(beast)
 summon(p);beast.root.position.copy(p);beast.t=1;beast.root.rotation.y=yaw+Math.PI
 clearInput();drive.action='';drive.move=drive.walk=drive.clock=0;beast.aim=p.clone()
 }
 $('#breed').blur()
}
function manualAttack(kind){
 if(!drive||drive.action||!dailyRun.accept(kind))return
 let d=drive,a=beast
 if(kind==="special"){a.cues.clear();a.pulseAt=0;a.old.delete("tusk1");a.old.delete("tusk-1")}
 if(kind==="fist")a.punches++;if(kind==="tail"){a.sweeps++;a.whipHit=false}
 a.lastEdge=null;a.stage=0;a.fired=false;a.landed=a.started=false;a.dust=0;a.old.delete("ram");d.action=kind;d.clock=0;d.beamAt=0;d.side*=-1;a.swoosh=false
 if(kind==='fist'){
 let p=a.root.position,forward=V(-Math.sin(yaw),0,-Math.cos(yaw))
 let goal=p.clone().addScaledVector(forward,83),best=Infinity
 for(let b of nearby(p,119)){
 let dx=b.x-p.x,dz=b.z-p.z,f=dx*forward.x+dz*forward.z
 if(f<19||Math.abs(dx*forward.z-dz*forward.x)>53)continue
 let cost=Math.hypot(b.x-goal.x,b.z-goal.z)
 if(cost<best){best=cost;a.aim.set(b.x,Math.min(73,b.h*.57),b.z)}
 }
 if(best===Infinity)a.aim.copy(goal).setY(24)
 play(140,370,.35,.27,'noise')
 }else if(kind==='beam'){play(100,830,.35,.18);roar()}
}
for(let el of document.querySelectorAll('#moves button')){
 el.onclick=()=>{manualAttack(el.dataset.action);el.blur()}
}
function pilot(dt){
 const a=beast,d=drive,p=a.root.position
 yaw+=axis('Q','E')*dt*1.85
 let forward=V(-Math.sin(yaw),0,-Math.cos(yaw)),right=V(Math.cos(yaw),0,-Math.sin(yaw))
 let velocity=forward.clone().multiplyScalar(axis('W','S')).addScaledVector(right,axis('D','A'))
 d.move=velocity.lengthSq()>0?1:0
 let speed=(keys.ShiftLeft?127:85)*(d.action==='fist'?.34:1)
 if(d.move){p.addScaledVector(velocity.normalize(),speed*dt);d.walk+=dt*speed*.053}
 if(d.move)p.clampScalar(-1020,1020)
 a.root.rotation.y=yaw+Math.PI
 if(!d.action&&!dailyRun.active){
 if(keys.KeyJ||held)manualAttack('fist')
 else if(keys.KeyK)manualAttack('tail')
 else if(keys.KeyH)manualAttack("special")
 else if(keys.KeyL)manualAttack('beam')
 }
 if(d.action){
 d.clock+=dt
 if(d.clock>(a.type>=12&&d.action==='special'?4.9:({fist:1.03,tail:1.17,beam:1.8,slam:1.46,rush:1.56,jump:1.87,special:2.44})[d.action]))d.action=''
 }
 for(let el of document.querySelectorAll('#moves button'))el.classList.toggle('active',el.dataset.action===d.action)
 d.offset=T.MathUtils.lerp(d.offset,d.action==="beam"?1:d.action?.38:0,1-Math.exp(-dt*10))
 const portrait=dailyRun.active?T.MathUtils.smoothstep(1-cam.aspect,0,.56):0
 let dist=d.distance+(a.type===18?370:a.type>=12?62:0)+75*d.offset+810*portrait;d.actual=dist
 cam.position.copy(p).addScaledVector(forward,-dist*Math.cos(pitch)).addScaledVector(right,dist*(.205+.205*d.offset)*(1-portrait))
 cam.position.y=(a.type===18?155:a.type===5||a.type===13||a.type===15?204:105)+dist*Math.sin(pitch)+Math.max(-65,elevation(p.x,p.z))*.6+shake*(rnd()-.5)
 cam.rotation.set(-pitch+.095,yaw,0,'YXZ')
 // Hold the aim ray on its original world point while pulling back for an attack.
 if(d.offset>.001&&a.type!==18){
 let sight=V(0,-.06*Math.tan(cam.fov*Math.PI/360),-1).applyQuaternion(cam.quaternion).normalize()
 let baseline=p.clone().addScaledVector(forward,-d.distance*Math.cos(pitch)).addScaledVector(right,d.distance*.205)
 baseline.y=(a.type===5?204:105)+d.distance*Math.sin(pitch)
 let anchor=baseline.addScaledVector(sight,Math.min(d.distance+520,baseline.y/Math.max(.05,-sight.y)))
 let aimLine=anchor.sub(cam.position).normalize()
 cam.rotation.set(Math.asin(aimLine.y)+Math.atan(.06*Math.tan(cam.fov*Math.PI/360)),Math.atan2(-aimLine.x,-aimLine.z),0,'YXZ')
 }
 sky.position.copy(cam.position)
 if(cityId===0)hanSky.position.copy(cam.position)
 if(cityId===1)nySky.position.copy(cam.position)
}
function breath(a){
 let d=drive
 if(d.clock<.21||d.clock<d.beamAt)return
 d.beamAt=d.clock+.075
 let start=a.head.localToWorld(V(0,-4,a.winged?34:22)),p=pointer.clone()
 pointer.set(0,-.06)
 ray.near=d.actual+20;let end=target();ray.near=0
 pointer.copy(p)
 if(!end||end.distanceTo(cam.position)<d.actual+22)end=ray.ray.at(d.actual+350,V())
 if(end.y<2)end.y=2
 if(d.clock<.34)play(365,54,1.55,.15,'sawtooth')
 for(let [w,color] of [[10,a.tint??(a.winged?0x24caff:0xff4411)],[4,0xfffce2]])rayFX(start,end,w,color,.17)
 for(let {skull,k} of a.necks||[]){let q=end.clone().add(V(31*k,0,0));rayFX(skull.localToWorld(V(0,0,18)),q,5,a.tint,.17);fracture(q,9,25)}
 fracture(end,9,37);puff(end,13,.45,true);puff(end,10,1.1,false)
 shake=1.1;flash.position.copy(end);flash.intensity=58000
}

const signatureNames=['Flurry','Tempest wings','Pincer crush','Tusk strike','Triple beam','Storm dive','Venom spray','Tentacle fury','Web trap','Lava burst','Ice beam','Stinger volley']
function specialPose(a,x){
 let {root,head,body,jaw,type}=a
 const ease=(l,h)=>T.MathUtils.smoothstep(x,l,h)
 const pulse=(l,m,h)=>ease(l,m)-ease(m,h)
 const power=ease(0,.36)-ease(1.94,2.42)
 let pose={power,x,flap:0,arms:{}}
 let local=(r,h,f)=>root.localToWorld(V(r,h,f))
 function hit(key,time,p,r,color){
 if(x<time||a.cues.has(key))return
 a.cues.add(key)
 fracture(p,9,r);shake=3.7;play(124,30,.45,.4,'triangle');play(1720,66,.65,.58,'noise')
 effect(ring,color,p,3,.52,V(),r*1.24)
 for(let n=0;n<9;n++)puff(p.clone().add(V(rnd()*22-11,3,rnd()*22-11)),10,1.3,false)
 }
 if(!a.cues.has('roar')){a.cues.add('roar');roar()}
 jaw.rotation.x+=.28*power
 if(type===0){
 let twist=0
 for(let s of [-1,1]){
 let start=s===1?.25:.67
 let jab=pulse(start,start+.24,start+.65)+pulse(start+.84,start+1.08,start+1.49)
 let last=start+(x>start+.81?.84:0)
 twist+=s*jab
 pose.arms[s]={point:V(s*(45-25*jab),78-61*jab,12+64*jab),active:jab>.48}
 hit('f'+last,last+.23,local(s*20,13,76),32,0xff944a)
 }
 body.rotation.y-=twist*.63;body.rotation.x+=Math.abs(twist)*.44
 body.position.y-=Math.abs(twist)*11
 }else if(type===1){
 let beats=Math.cos((x-.33)*Math.PI*2/.73)*power
 pose.flap=beats*.94
 root.position.y+=power*(37+beats*14)
 body.rotation.x+=beats*.31
 for(let j=0;j<3;j++){
 let time=.64+j*.73
 if(x>=time&&!a.cues.has('wind'+j)){
 play(1900,83,.82,.7,'noise')
 for(let n=-2;n<=2;n++){
 let p=local(n*37,0,57+j*51);p.y=8
 hit('w'+j+'/'+n,time,p,36,0x87edff)
 let from=local(n*38,34,4)
 rayFX(from,p,1.8,0xb9fdff,.32)
 }
 a.cues.add('wind'+j)
 }}
 }else if(type===2){
 let close=pulse(.38,.75,1.17)+pulse(1.23,1.62,2.12)
 body.position.y-=11*close;body.rotation.x+=close*.32
 for(let s of [-1,1]){
 pose.arms[s]={point:V(s*(86-72*close),38-24*close,31+24*close),active:close>.2,angle:-s*(.18+.38*close)}
 }
 hit('pinch',.7,local(0,14,73),47,0xff9533)
 hit('crush',1.55,local(0,8,88),61,0xffca75)
 }else if(type===3){
 let crouch=pulse(0,.52,1.03),lift=pulse(.56,1.05,1.63)
 body.rotation.x+=crouch*.42-lift*.63
 body.position.y+=lift*14-crouch*13
 head.rotation.x+=crouch*.17-lift*.36
 head.rotation.y+=power*.44*Math.sin(x*4.7)
 for(let s of [-1,1]){
 let tip=head.localToWorld(V(29*s,15,69))
 swingHit(a,'tusk'+s,tip,23,x>.32&&x<1.72,'hand')
 pose.arms[s]={point:V(32*s,18+57*lift,50),active:lift>.3}
 }
 if(x>.68&&!a.cues.has('throw')){
 a.cues.add('throw')
 for(let j=0;j<39;j++)toss(local(rnd()*60-30,14,84),V(rnd()*56-28,68+rnd()*68,rnd()*66-33),3+rnd()*6,true)
 }
 hit('lift',.68,local(0,14,88),58,0xffcd86)
 hit('stomp',1.68,local(0,5,46),69,0xe4ad62)
 }else{
 let turn=ease(.26,1.85),spread=1-2*turn
 body.rotation.y+=Math.sin(x*3.1)*power*.22
 for(let {parent,skull,lower,k} of a.necks){
 parent.rotation.z-=k*.34*spread*power;skull.rotation.y=k*.8*spread;lower.rotation.x=.75*power}
 head.rotation.y=Math.sin(x*5)*.52*power;head.rotation.x=.28*power
 if(x>.33&&x<2.05&&x>=a.pulseAt){
 a.pulseAt=x+.083
 if(!a.cues.has('ray')){play(670,95,1.7,.2,'sawtooth');a.cues.add('ray')}
 for(let {skull,k} of [{skull:head,k:0},...a.necks]){
 let start=skull.localToWorld(V(0,-2,18))
 let end=local(k?spread*k*108:Math.sin(x*5)*54,8,k?105+45*turn:65+155*turn)
 rayFX(start,end,8,0x5bef60,.18);rayFX(start,end,3,0xf5ffbf,.18)
 fracture(end,9,34);puff(end,11,.65,true)
 }
 shake=1.5
 }}
 return pose
}

function rampage(dt){
 for(let a of pack.slice()){
 if(roaming&&(!drive||a!==beast))for(let other of pack){
 if(other===a)continue
 let p=a.root.position,delta=p.clone().sub(other.root.position).setY(0),d=delta.length()
 if(d>0&&d<105)p.addScaledVector(delta,(105-d)*dt*2/d)
 }
 animateMonster(a,dt,a===beast?drive:null)
 if(!a.root.visible)continue
 let injury=1-a.hp/a.maxHp
 a.recoil*=Math.exp(-dt*6);a.body.rotation.x+=injury*.21-a.recoil
 if(a.wounds.length&&a.life>=a.smokeTime){
 a.smokeTime=a.life+.49-injury*.38
 let spot=a.wounds[Math.floor(rnd()*a.wounds.length)].getWorldPosition(V())
 if(injury>.15)puff(spot,5+7*injury,1.32,false)
 if(injury>.53)puff(spot,6,.49,true)
 }
 let q=a.head.getWorldPosition(V());q.y+=19;q.project(cam)
 a.bar.hidden=!!drive||a.hp===a.maxHp||q.z>1||q.z<0
 a.bar.style.transform='translate('+((q.x+1)*innerWidth/2-37)+'px,'+((1-q.y)*innerHeight/2)+'px)'
 }
}
function animateMonster(a,dt,drive){
 let t=a.t+=dt,{root,head,body,jaw,origin,winged}=a,p=root.position
 if(!drive){
 a.life+=dt
 if(!war&&a.life>=56){retire(a);return}
 if(!war&&a.life>=55){
 if(!a.departing){a.departing=true;a.exitY=p.y;cancelMonsterAttacks(a)}
 p.y=a.exitY-260*(a.life-55)**2
 if(rnd()<.55)puff(V(p.x+rnd()*64-32,3,p.z+rnd()*64-32),20,1.2,false)
 return
 }
 a.departing=false
 if(a.type<5&&t>=9.96){t=a.t=.86;a.step=1.4;a.cycle=-1;a.started=false;a.cues.clear();a.beamed=0;a.pulseAt=0}
 }
 if(a.type>=12)return eliteMotion(a,dt,drive)
 if(a.illustration)regularMotion(a,t,drive?(drive.action?.72:0):Math.pow(Math.max(0,Math.cos((t-.65)*1.82)),8)*.63)
 if(a.type>=5)return exoticMotion(a,dt,drive)
 const smooth=(x,l,h)=>T.MathUtils.smoothstep(x,l,h)
 let cycle=Math.floor(Math.max(0,t-.85)/3.06),u=t-.85-cycle*3.06,side=cycle%2?1:-1
 if(drive){cycle=4;side=drive.side;u=drive.action==="fist"?drive.clock*1.64:drive.action==="tail"?1.36+drive.clock*1.57:0}
 p.y=drive?0:-185*Math.pow(Math.max(0,1-t/.84),2)
 const specialTime=drive?(drive.action==="special"?drive.clock:-1):t-4.18
 const special=specialTime>=0&&specialTime<2.44
 if(special){cycle=4;u=0}
 p.y+=elevation(p.x,p.z)
 const heavy=heavyMove(a,dt,drive)
 if(heavy){u=0;cycle=4}
 if(cycle!==a.cycle&&cycle<3){
 a.cycle=cycle
 let choices=nearby(p,235).map(b=>{
 let angle=Math.atan2(b.x-p.x,b.z-p.z)-yaw
 let d=Math.hypot(b.x-p.x,b.z-p.z)
 return {b,cost:Math.abs(d-107)+Math.abs(Math.sin((angle-.4)*.5))*45+Math.random()*30+(b.h<23?15:0)+(d<64?200:0)}
 }).sort((a,b)=>a.cost-b.cost)
 let b=choices[0]?.b
 a.aim=b?V(b.x,Math.min(55,b.h*.61),b.z):p.clone().add(V(70,25,42))
 a.goalYaw=Math.atan2(a.aim.x-p.x,a.aim.z-p.z)-side*.31
 a.swoosh=false
 }
 const hook=drive?drive.action==="fist"&&a.punches%2===0:cycle===1
 const whip=drive?drive.action==="tail"&&a.sweeps%2===0:cycle===2
 let wind=smooth(u,.05,.69),slam=smooth(u,.69,1.06),recover=smooth(u,1.16,1.68),raise=wind-slam,reach=slam-recover
 let sweep=smooth(u,1.73,2.55),twist=smooth(u,1.36,1.73)-2*sweep+smooth(u,2.55,3.04)
 let phase=drive?drive.walk:t*4.36,wave=Math.sin(phase)*(drive?drive.move:1)
 if(!drive&&u>0&&u<.71){
 let delta=a.goalYaw-root.rotation.y
 root.rotation.y+=Math.atan2(Math.sin(delta),Math.cos(delta))*Math.min(1,dt*7)
 let dir=a.aim.clone().sub(p);dir.y=0
 let distance=dir.length();if(roaming&&distance>81)p.addScaledVector(dir.normalize(),Math.min(distance-81,dt*81))
 }
 if(u>1.68&&!a.swoosh){a.swoosh=true;play(130,1300,.64,.35,'noise');roar()}
 body.rotation.set(.065+.06*Math.abs(wave)+.29*reach-.14*raise,twist*.54*side,side*(.15*reach-.12*raise)+wave*.035)
 body.position.y=(a.base??(winged?43:64))+Math.abs(wave)*2-9*reach
 if(heavy){
 body.rotation.x+=heavy.smash*.58-heavy.lift*.31+heavy.run*.42
 body.position.y-=heavy.smash*14+heavy.run*9
 wave+=Math.sin(t*11)*heavy.run
 }
 for(let {joint1,s,n} of a.extras||[]){joint1.rotation.y=s*Math.sin(t*4+n*2)*.16;joint1.rotation.z=s*.12*Math.max(0,Math.sin(t*4+n*2))}
 for(let {parent,skull,lower,k} of a.necks||[]){parent.rotation.z=k*.13*Math.sin(t*2+k);skull.rotation.y=k*.45+Math.sin(t*2.3+k)*.28;lower.rotation.x=.27+.26*Math.sin(t*4+k)}
 head.rotation.set(-.12-.17*Math.sin(t*3.1)-.18*raise,.22*Math.sin(t*2.4)-twist*.35*side,wave*.07)
 jaw.rotation.x=.1+.58*Math.max(0,Math.sin(t*3.1))+.22*reach
 if(hook)body.rotation.y+=side*(raise*.74-reach*.85)
 const pose=special?specialPose(a,specialTime):null
 if(drive?.action==="beam"){head.rotation.set(pitch*.55,-.28,0);jaw.rotation.x=.66;breath(a)}
 root.updateMatrixWorld(true)
 let targetPoint=root.worldToLocal(a.aim.clone())
 for(let {s,hip,knee,foot,arm,fore,hand} of a.limbs){
 let lift=Math.max(0,Math.cos(phase)*s),walk=drive?drive.move:u<.71?.96:.25
 hip.rotation.x=(s*wave*.4-lift*.35)*walk;knee.rotation.x=lift*.65*walk;foot.rotation.x=-hip.rotation.x-knee.rotation.x
 let shoulder=V(s*(winged?15:30),winged?6:14,winged?19:4).applyEuler(body.rotation).add(body.position)
 let wrist=V(s*(winged?22:38),winged?10+lift*9:20+wave*5*s,winged?32+s*wave*7:23+s*wave*12)
 if(heavy){
 wrist.lerp(V(s*34,winged?89:114,19),heavy.lift)
 wrist.lerp(V(s*20,7,44),heavy.smash)
 wrist.lerp(V(s*22,32+wave*14,49),heavy.run)
 }else if(s===side){
 wrist.lerp(hook?V(s*83,46,-13):V(s*39,winged?83:117,15),raise)
 wrist.lerp(targetPoint.clone().add(V(0,1,-5)),reach)
 if(hook){wrist.x-=s*36*reach*smooth(u,.87,1.28);wrist.z+=Math.sin(slam*Math.PI)*24}
 }
 let strikePose=pose?.arms[s];if(strikePose)wrist.lerp(strikePose.point,pose.power)
 let axis=wrist.clone().sub(shoulder),length=winged?39:49
 if(axis.length()>length*2-.1)wrist.copy(shoulder).addScaledVector(axis.normalize(),length*2-.1)
 let bend=V(s*.83,-.26,-1),line=wrist.clone().sub(shoulder).normalize()
 bend.addScaledVector(line,-line.dot(bend)).normalize()
 let elbow=shoulder.clone().lerp(wrist,.5).addScaledVector(bend,Math.sqrt(Math.max(0,length*length-shoulder.distanceToSquared(wrist)*.25)))
 bone(arm,shoulder,elbow);bone(fore,elbow,wrist)
 hand.position.copy(wrist);hand.rotation.set(.14+(s===side?raise*-.6+reach*.33:0),strikePose?.angle??(-.12*s),.14*s)
 swingHit(a,hand,hand.localToWorld(V(0,-3,a.type===2?22:6)),a.type===2?24:winged?15:20,strikePose?strikePose.active:heavy?heavy.smash>.25||heavy.run>.45:s===side&&u>.68&&u<1.31,'hand')
 }
 for(let {wing,s} of a.wings){wing.rotation.z=s*(.06+Math.sin(t*2.6)*.2+.19*raise+(pose?.flap||0));wing.rotation.y=s*(.22+wave*.16+(pose?.power||0)*.33)}
 a.tail.forEach((n,i)=>{
 let drag=u-i*.018,arc=smooth(drag,1.37,1.68)-2*smooth(drag,1.68,2.49)+smooth(drag,2.54,2.96)
 n.rotation.x=i===0?-.47:i<10?.042:.018
 n.rotation.y=i===0?side*arc*1.62+.33*Math.sin(t*2):.048*Math.sin(t*3-i*.4)+side*arc*.034
 if(whip){let tossUp=smooth(drag,1.35,1.81)-smooth(drag,1.81,2.16);n.rotation.x+=i===0?tossUp*1.35:0;n.rotation.y*=.35}
 if(i>0)swingHit(a,n,n.localToWorld(V(0,0,-5)),i>10?13:10,u>1.63&&u<2.85,'tail')
 })
 renderer.shadowMap.needsUpdate=true
 if(whip&&u>2.42&&!a.whipHit){a.whipHit=true;let q=a.tail[14].localToWorld(V(0,0,-8));q.y=5;fracture(q,9,62);effect(ring,0xffda99,q,1,.64,V(),81);shake=4;play(1500,52,.7,.55,"noise")}
 if(!whip)a.whipHit=false
 if(!special&&!heavy&&t>a.step&&(drive?drive.move:t<10)){
 a.step=t+(drive?.48:.71)
 let q=V(p.x+Math.cos(root.rotation.y)*wave*18,6,p.z-Math.sin(root.rotation.y)*wave*18)
 fracture(q,9,23);puff(q,13,1.3,false);shake=1.3
 play(94,31,.4,.39,'triangle');play(540,70,.32,.35,'noise')
 }
 if(winged&&u>2.78&&u<3.03&&cycle<3){
 let q=a.aim.clone().add(V(35*side,0,-45))
 rayFX(head.localToWorld(V(0,0,33)),q,4,0x55eaff,.1)
 if(!a.beamed||a.beamed!==cycle+1){fracture(q,9,41);a.beamed=cycle+1;play(730,91,.4,.17,'sawtooth')}
 }

}

function clearExpansion(){
 plasma.visible=halo.visible=false
 for(let a of pack.slice())retire(a)
 beast=storm=orbital=null
}

function clearSpecial(){
 strikes.length=0;readyAt.fill(0);for(let o of supportButtons)delete o.dataset.wait
 clearShows()
 clearWar()
 clearExpansion()
 hole=null;stream.count=0;flare.style.opacity=0
 for(let blast of blasts)endBlast(blast);blasts.length=0
}
function endBlast(b){
 for(let a of b.cloud)dispose(a.o)
 dispose(b.plasma);dispose(b.halo)
}
function detonate(point,scale=1){
 if(blasts.length>=10)endBlast(blasts.shift())
 let p=point.clone();p.y=Math.max(elevation(p.x,p.z),Math.min(35,p.y))
 let cloud=[]
 for(let i=0;i<142;i+=blasts.length>=2?3:2){
 let a=rnd()*6.283,cap=i<84,base=i>=118,r=cap?Math.sqrt(rnd())*90:base?rnd()*210:rnd()*19
 let y=cap?165+rnd()*36-r*.31:base?rnd()*12:rnd()*159
 let o=new T.Sprite(new T.SpriteMaterial({map:smokeMap,transparent:true,depthWrite:false,rotation:rnd()*6}))
 scene.add(o);o.position.copy(p)
 cloud.push({o,a,r:r*scale,y:y*scale,cap,base,size:(cap?51:base?60:33)*(rnd()*.65+.74)*scale,tone:rnd()})
 }
 let fireball=mesh(plasma.geometry,plasma.material.clone()),glow=new T.Sprite(halo.material.clone())
 scene.add(glow);fireball.renderOrder=3;glow.renderOrder=4
 blasts.push({p,cloud,scale,age:0,plasma:fireball,halo:glow})
 for(let i=0;i<22;i++)puff(p.clone().addScaledVector(V(rnd()*60-30,rnd()*60,rnd()*60-30),scale),46*scale,.8+rnd()*.56,true)
 shake=7*scale;flash.position.copy(p);flash.position.y+=32*scale;flash.intensity=460000*scale*scale
 play(190,29,2.8,.68,'triangle');play(3200,70,2,.86,'noise')
 hurtMonsters(p,6,225*scale);fracture(p,6,225*scale)
 effect(ring,0xffe8bb,V(p.x,p.y+4,p.z),1,2,V(),236*scale)
 effect(ring,0xffbd67,V(p.x,p.y+6,p.z),1,2.25,V(),244*scale)
}
function mushroom(dt){
 flare.style.opacity=0
 for(let i=0;i<blasts.length;i++){let blast=blasts[i]
 let {p,cloud}=blast,t=blast.age+=dt,rise=1-Math.exp(-t*.88)
 inferno(p,t,blast.plasma,blast.halo,blast.scale);flare.style.opacity=Math.max(+flare.style.opacity,.55*blast.scale*Math.exp(-6*t))
 for(let a of cloud){
 let {o,cap,base,tone}=a
 let r=a.r*(base?Math.min(1,t*.55):rise),angle=a.a+t*(base?.01:.044)
 o.position.set(p.x+Math.cos(angle)*r+t*2,p.y*(1-rise)+a.y*rise+(base?1:t*2.7)+Math.sin(angle*4+t)*4,p.z+Math.sin(angle)*r)
 o.scale.setScalar(a.size*(.36+rise*1.08+t*.034))
 o.material.opacity=Math.min(.91,(9-t)*.34)*(base?1:Math.min(1,t*.72))*(base?.52:1)
 o.material.rotation+=dt*(tone-.5)*.68
 let heat=Math.max(0,1-t/(base?.45:cap?1.1+tone*3.8:1.25+tone))
 o.material.color.setScalar(.029+tone*.15).lerp(new T.Color(0xff4a08),Math.min(1,heat*1.35)).lerp(new T.Color(0xfff5b4),heat**2.3)
 }
 if(t>=9){endBlast(blast);blasts.splice(i--,1)}
 }
}

// Store burn marks in the struck part's local space so they follow the pose.
const charred=mat(0x171114),ashPlate=mat(0x483637),ember=basic(0xff5417),hot=basic(0xffc356)
const plateGeo=new T.IcosahedronGeometry(1,0)
function scar(a,p,hit){
 let node=p.victim===a?p.surface:null,point=p.clone(),normal=p.normal
 if(!node||!normal){
 let q=a.body.getWorldPosition(V())
 let dir=p.clone().sub(q)
 if(dir.length()<26)dir.copy(cam.position).sub(q)
 dir.normalize()
 let ray=new T.Raycaster(q.clone().addScaledVector(dir,190),dir.negate(),0,225)
 let contact=ray.intersectObject(a.root,true).find(o=>o.face)
 if(!contact)return
 node=contact.object;normal=contact.face.normal.clone().applyNormalMatrix(new T.Matrix3().getNormalMatrix(node.matrixWorld));point=contact.point
 }
 let previous=a.wounds.find(w=>w.getWorldPosition(V()).distanceTo(point)<5)
 if(previous){
 if((previous.userData.hits??0)<4){previous.matrix.scale(V(1.1,1.09,1.035));previous.matrixWorldNeedsUpdate=true;previous.userData.hits=(previous.userData.hits||0)+1}
 return
 }
 let w=new T.Group(),s=Math.min(16,5+Math.sqrt(hit)*.92)
 w.position.copy(point);w.quaternion.setFromUnitVectors(V(0,0,1),normal);w.rotateZ(rnd()*6.28)
 w.scale.setScalar(s);w.updateMatrix()
 w.matrix.premultiply(node.matrixWorld.clone().invert());w.matrixAutoUpdate=false
 node.add(w);a.wounds.push(w)
 if(a.wounds.length>14)a.wounds.shift().removeFromParent()
 function chip(material,x,y,z,dx,dy,dz,ang){
 let o=mesh(plateGeo,material,w);o.raycast=()=>{};o.position.set(x,y,z);o.scale.set(dx,dy,dz);o.rotation.z=ang
 }
 chip(charred,0,0,0,1,.81,.35,0)
 for(let i=0;i<9;i++){
 let ang=i*2.4,x=Math.cos(ang),y=Math.sin(ang)
 chip(i%3?charred:ashPlate,x*.56,y*.45,.08,.28+rnd()*.39,.22,.17+rnd()*.15,ang)
 if(i%2)chip(i%3?ember:hot,x*.37,y*.34,.32,.18+rnd()*.32,.036+rnd()*.04,.055,ang+.77)
 }
 for(let i=0;i<5;i++)effect(cube,i%2?0xff9b2f:0x342a26,point,1+rnd()*1.5,.45+rnd()*.42,V(rnd()*50-25,15+rnd()*52,rnd()*50-25))
}
function hurtMonsters(p,m,r,direct){
 for(let a of pack.slice()){
 if(drive&&beast===a)continue
 let d=direct===a?0:Math.min(a.head.getWorldPosition(V()).distanceTo(p)-19,a.body.getWorldPosition(V()).distanceTo(p)-30,a.root.position.distanceTo(p)-21)
 if(d>r)continue
 let hit=[42,67,9,12,39,120,160,46,26][m]*T.MathUtils.clamp(1-d/r,.24,1)
 injure(a,p,hit)
 }
}
function injure(a,p,hit){
 a.hp-=hit
 a.recoil=Math.min(.24,.06+hit*.0017)
 if(!a.wounds.length||a.life>=a.nextWound||hit>30){scar(a,p,hit);a.nextWound=a.life+.26}
 a.bar.firstChild.style.width=Math.max(0,a.hp*100/a.maxHp)+'%'
 let q=a.body.getWorldPosition(V())
 effect(sphere,0xff6831,p,3,.18,V(),8)
 if(a.hp<=0){
 if(war&&battle)battle.kills++
 if(drive&&beast===a)leaveBeast()
 retire(a);shake=3;play(104,26,1.1,.42,'triangle')
 for(let i=0;i<16;i++)puff(q.clone().add(V(rnd()*48-24,rnd()*60-25,rnd()*48-24)),26,1.6,i%3===0)
 effect(ring,0xff8742,q,3,.6,V(),86)
 }
}
function impact(p,m,direct){
 if(m===5){hurtMonsters(p,m,165,direct);return openHole(p)}
 if(m===6)return detonate(p)
 let r=[47,69,6,11,41,128][m],small=m===2||m===3
 shake=Math.max(shake,small?.32:2.4)
 if(!small){play(2100,100,1.55,.68,'noise');play(145,38,1.2,.48,'triangle')}
 flash.position.copy(p);flash.position.y+=6;flash.intensity=r*r*14
 effect(ring,m===5?0xb47eff:0xffd696,p,2,.52,V(),r*1.5)
 if(m===5)effect(sphere,0x250338,p,7,.4,V(),r*.5)
 hurtMonsters(p,m,r,direct)
 fracture(p,m,r)
 for(let j=0;j<(small?5:42);j++){
 let v=V(rnd()-.5,rnd()*.78,rnd()-.5).multiplyScalar(45+r*.9)
 toss(p,v,1+rnd()*2)
 if(j%3===0){
 let q=p.clone().addScaledVector(v,.25)
 puff(q,r*.57,3+rnd()*3,false);puff(q,r*.36,.37+rnd()*.45,true)
 }
 }
}

let erased=false,hiddenMap=[],nova=null
const coronaGeo=new T.TorusGeometry(1,.012,6,128)
let magma=null
const lunarNoise=`
uniform sampler2D grain;
float noiseL(vec2 p){return texture2D(grain,p/256.).r;}
float terrainL(vec2 p){
 float sum=0.,amp=.51;
 for(int i=0;i<6;i++){
 sum+=amp*noiseL(p);p=mat2(1.6,1.23,-1.23,1.6)*p+7.2;amp*=.5;
 }
 return sum;
}`
function lunarSurface(){
 // Raised, overlapping impact basins in longitude and latitude.
 const map=texture(2048,1024,c=>{
 c.fillStyle='#888';c.fillRect(0,0,2048,1024)
 for(let i=0;i<3900;i++){
 let r=2+70*Math.pow(Math.random(),7)/(1+i*.012),x=Math.random()*2048,y=Math.random()*1024
 c.save();c.translate(x,y);c.scale(1/Math.max(.33,Math.sin(Math.PI*y/1024)),1)
 let g=c.createRadialGradient(-.18*r,-.17*r,0,0,0,r)
 for(let [u,col] of [[0,'#3339'],[.61,'#232323ad'],[.75,'#ddd9'],[.82,'#fff8'],[1,'#8880']])g.addColorStop(u,col)
 c.fillStyle=g;c.fillRect(-r,-r,r*2,r*2);c.restore()
 }
 })
 return new T.ShaderMaterial({
 uniforms:{grain:{value:cloudNoise},pits:{value:map},heat:{value:0}},
 vertexShader:`varying vec2 st;varying vec3 N;void main(){st=uv;N=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:lunarNoise+`
 varying vec2 st;varying vec3 N;uniform sampler2D pits;uniform float heat;
 void main(){
 vec3 n=normalize(N);vec2 p=st*vec2(36.,18.);
 float basin=terrainL(p),dust=terrainL(p*17.),pit=texture2D(pits,st).r;
 float albedo=.28+.55*smoothstep(.31,.69,basin)+.47*(dust-.5)+.9*(pit-.245);
 float light=.14+.98*max(0.,dot(n,normalize(vec3(-.8,.51,.37))));
 float rim=pow(1.-max(0.,n.z),2.);
 float scar=1.-smoothstep(.002,.028,abs(terrainL(p*2.+basin)-.5));
 vec3 rock=vec3(.92,.94,1.)*albedo*light;
 float fire=heat*(smoothstep(.25,1.,-n.y+basin*.54)+scar*heat+rim*2.);
 gl_FragColor=vec4(rock+rim*vec3(.45,.52,.64)+fire*vec3(1.9,.51,.095),1.);
 }`
 })
}
function beginMoon(targetPoint){
 let c=targetPoint.clone().setY(0).clampScalar(-310,310)
 beginNova(c)
 let n=nova
 n.moon=mesh(new T.SphereGeometry(365,112,80),lunarSurface(),n.fx)
 n.limit=n.queue[Math.floor(n.queue.length*.045)].d
 n.t=-2.4
 n.glow.material.color.set(0xff6936)
 n.loops.forEach(o=>o.material.color.set(0xffb34c))
 n.sparks.material.fog=false
 n.fog=scene.fog.density
 play(108,26,5,.47,'triangle');play(120,1900,4.85,.44,'noise')
}
function lunarLens(n){
 let t=n.t+2.4,u=t-4.8,c=n.center,s=T.MathUtils.smoothstep
 let blend=s(t,0,1.25)*(1-s(u,5.5,7.4)),a=n.angle+t*.061
 let rise=s(u,-.36,4),h=410+rise*1010,r=1610-rise*810
 let eye=c.clone().add(V(Math.sin(a)*r,h,Math.cos(a)*r))
 let aim=c.clone().setY((1-Math.min(1,t/4.8)**2.36)*885+201-rise*315)
 let q=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().lookAt(eye,aim,V(0,1,0)))
 cam.position.lerpVectors(t<2?n.start:cam.position.clone(),eye,blend)
 cam.quaternion.slerpQuaternions(t<2?n.rotation:cam.quaternion.clone(),q,blend)
 cam.fov=T.MathUtils.lerp(n.fov,68-10*s(t,3.7,6),blend);cam.updateProjectionMatrix()
 if(u>0)cam.position.y+=Math.sin(u*75)*41*Math.exp(-u*1.64)
 jet.visible=blend<.2
 scene.fog.density=T.MathUtils.lerp(n.fog,.00024,blend)
 sky.position.copy(cam.position)
 ;(district?.horizon||(cityId===0?hanSky:nySky)).position.copy(cam.position)
}
function fallingMoon(n,u){
 let f=Math.min(1,(u+4.8)/4.8),a=n.angle,side=410*(1-f)
 let o=n.moon
 o.position.copy(n.center).add(V(-Math.cos(a)*side,1420-1075*f**2.36-1280*Math.max(0,u),Math.sin(a)*side))
 o.rotation.set(.27+f*.26,f*.76,.24)
 o.material.uniforms.heat.value=f**4
 o.visible=u<.56
 n.beam.visible=false
 if(u>=0)return
 n.core.visible=false;n.loops.forEach(o=>o.visible=false)
 n.glow.position.copy(o.position);n.glow.scale.setScalar(1480);n.glow.material.opacity=f**3*.74
 for(let i=0;i<480;i++){
 let a=i*2.4,d=355+(i%17)*3,k=(i*.618+f*4)%1
 put(n.sparks,i,o.position.x+Math.cos(a)*d-83*k,o.position.y+680*k-40,o.position.z+Math.sin(a)*d,2*f,9+36*f,2*f)
 }
 for(let o of n.dust)o.visible=false
}
function fractureCrust(n){
 let c=n.center,r=Math.min(930,n.limit*.88)
 for(let i=0;i<soil.length;i++){
 let x=(i%gridN-260)*4-c.x,z=(Math.floor(i/gridN)-260)*4-c.z
 let a=Math.atan2(z,x),d=Math.hypot(x,z)/r
 let ridge=Math.sin(19*a+2*d)+.54*Math.sin(47*a+7*d)+.35*Math.sin(87*a)
 let fold=Math.sin(x*.041+Math.sin(z*.067))+Math.cos(z*.05+x*.012)+.48*Math.sin(z*.24+x*.11)
 d+=ridge*.026+fold*.009
 if(d>1.05)continue
 let lip=Math.max(0,1-Math.abs(d-.92)/.13)
 let depth=302*(1-T.MathUtils.smoothstep(d,.21,.95))
 let y=lip*44-depth+(fold*5+ridge*11+Math.random()*5)*Math.min(1,(1.05-d)*9)
 soil[i]=y;soilPoints.setY(i,y);exposed[i]=255
 let hot=Math.max(0,1-Math.abs(fold+.4*ridge)*6)*Math.max(0,1-d)*3
 let b=.048+.016*fold+.023*lip
 earthColor.setXYZ(i,b+hot,b*.59+.145*hot,b*.48)
 }
 earth.visible=dirtySoil=true;groundStep();updateSummits()
 magma=mesh(new T.CircleGeometry(r*.825,160),new T.ShaderMaterial({
 uniforms:{grain:{value:cloudNoise},clock:{value:0}},
 vertexShader:`varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:lunarNoise+`
 varying vec2 p;uniform float clock;
 void main(){
 vec2 q=p*.017;float t=clock*.18;
 float warp=terrainL(q*.57+t);q+=vec2(warp*2.,-t+warp);
 float v=terrainL(q),cracks=abs(v-.49),s=terrainL(q*5.+t);
 float heat=1.-smoothstep(.02,.16,cracks+.065*s);
 vec3 col=mix(vec3(.095,.025,.029)+s*.09,vec3(.94,.11,.013),heat);
 col+=vec3(.87,.58,.055)*(1.-smoothstep(.0,.055,cracks))*s*1.7;
 col+=vec3(.49,.43,.18)*(1.-smoothstep(.0,.012,cracks));
 gl_FragColor=vec4(col,1.);
 }`
 }))
 magma.rotation.x=-Math.PI/2;magma.position.copy(c).setY(-161)
 pos.copy(c);pitch=.88;alt=525
}
function clearMoon(){
 if(!magma)return
 magma.removeFromParent();magma.material.dispose();magma.geometry.dispose();magma=null
}

function beginNova(impactCenter){
 clearInput()
 held=false
 let center=pos.clone().setY(0);center.x*=.28;center.z*=.28;if(impactCenter)center.copy(impactCenter)
 let fx=new T.Group();scene.add(fx)
 let core=mesh(plasma.geometry,plasma.material.clone(),fx)
 core.renderOrder=3
 let glow=new T.Sprite(halo.material.clone());fx.add(glow);glow.renderOrder=4
 let loops=[]
 for(let i=0;i<6;i++){
 let o=mesh(coronaGeo,basic(i%2?0xffc364:0x8cf5ff),fx)
 o.material.transparent=true;o.material.depthWrite=false;o.material.fog=false;loops.push(o)
 }
 let beam=mesh(cube,basic(0xbdfaff),fx);beam.material.fog=false
 let sparks=batch(basic(0xffce6e),480);fx.add(sparks)
 let dust=[]
 for(let i=0;i<103;i++){
 let o=new T.Sprite(new T.SpriteMaterial({map:smokeMap,transparent:true,depthWrite:false,rotation:rnd()*6}))
 fx.add(o);dust.push(o)
 }
 let queue=buildings.map(b=>({b,d:Math.hypot(b.x-center.x,b.z-center.z)})).sort((a,b)=>b.d-a.d)
 nova={fov:cam.fov,fx,center,core,glow,loops,beam,sparks,dust,queue,t:0,start:cam.position.clone(),rotation:cam.quaternion.clone(),angle:yaw}
 if(impactCenter)return
 play(62,860,2.35,.24,'triangle');play(125,2280,2.3,.19,'noise')
}
function stopNova(){
 if(!nova)return
 if(nova.moon){
 scene.fog.density=nova.fog
 nova.moon.geometry.dispose();nova.moon.material.uniforms.pits.value.dispose()
 }
 nova.fx.traverse(o=>{o.material?.dispose();if(o.isInstancedMesh)o.dispose()})
 cam.fov=nova.fov;cam.updateProjectionMatrix();nova.fx.removeFromParent();nova=null;jet.visible=true;flare.style.opacity=0
}
function novaCamera(){
 if(nova.moon)return lunarLens(nova)
 let {t,center,start,rotation,angle}=nova
 let blend=T.MathUtils.smoothstep(t,0,2.35)*(1-T.MathUtils.smoothstep(t,7,8.8))
 let r=1280+Math.min(1,t/5)*435,a=angle+t*.051
 let eye=V(Math.sin(a)*r,690+90*t,Math.cos(a)*r).add(center)
 let q=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().lookAt(eye,center.clone().setY(145),V(0,1,0)))
 cam.position.lerpVectors(t<3?start:cam.position.clone(),eye,blend)
 cam.quaternion.slerpQuaternions(t<3?rotation:cam.quaternion.clone(),q,blend)
 cam.fov=T.MathUtils.lerp(nova.fov,54,blend*T.MathUtils.smoothstep(t,1.38,2.92));cam.updateProjectionMatrix()
 if(t>2.4)cam.position.y+=Math.sin(t*73)*32*Math.exp(-(t-2.4)*1.8)
 jet.visible=blend<.22
 let dome=district?.horizon||(cityId===0?hanSky:nySky);dome.position.copy(cam.position)
}
function novaStep(dt){
 let n=nova,t=n.t+=dt,u=t-2.4,f=Math.min(1,t/2.4)
 let {core,center:c,glow,beam,loops,sparks,dust,queue}=n
 if(n.moon){
 fallingMoon(n,u)
 if(u<0)return
 core.visible=true;loops.forEach(o=>o.visible=true)
 if(!n.fired){
 clearSpecial()
 for(let a of shots)dispose(a.o)
 shots=[];traffic=[];fractureCrust(n)
 }
 }
 let radius=Math.max(0,u)*745
 let size=u<0?6+78*f*f:80+523*(1-Math.exp(-u*2.25))
 core.position.copy(c);core.position.y=u<0?365-278*f**5:87+u*92
 core.scale.set(size,size*(u<0?1:.91),size)
 core.material.uniforms.age.value=u<0?.18+t*.16:u*.72
 glow.position.copy(core.position);glow.scale.setScalar(size*4.3);glow.material.opacity=u<0?.7:Math.max(0,.84-u*.23)
 beam.position.copy(c);beam.position.y=core.position.y+860;beam.scale.set(3+18*f**5,1720,3+18*f**5);beam.visible=!n.moon&&u<.35
 for(let i=0;i<6;i++){
 let o=loops[i]
 o.position.copy(core.position)
 if(u<0){
 o.scale.setScalar(95+235*(1-f)+i*12)
 o.rotation.set(i*.56+t,i+t*1.5,t*.4);o.material.opacity=.72
 }else{
 o.position.y=19+i*19+u*24;o.rotation.set(Math.PI/2,0,0)
 o.scale.setScalar(radius*(1-i*.071)+40);o.material.opacity=Math.max(0,1-u*.32)
 }
 }
 if(u>=0&&!n.fired){
 n.fired=true;play(168,22,4,.76,'triangle');play(3300,49,4.8,.85,'noise');play(76,27,5,.53,'sine')
 }
 if(u>=0)flare.style.opacity=.68*Math.exp(-u*3.8)
 for(let i=0;i<480;i++){
 let a=i*2.4,k=((i*73)%479)/479
 let d=u<0?(1-(k+t*.68)%1)*460:70+u*(125+510*k)
 let y=u<0?core.position.y+d*Math.sin(i*52):70+u*(120+355*Math.sin(i*8)**2)-u*u*100
 put(sparks,i,c.x+Math.cos(a)*d,y,c.z+Math.sin(a)*d,3,u<0?9:13,3)
 }
 for(let i=0;i<dust.length;i++){
 let o=dust[i],a=i*2.4,k=i%11/11
 o.visible=u>0
 if(u<=0)continue
 let d=Math.min(radius,1380)*(i<72?.82+.21*k:.16+.22*k)
 o.position.set(c.x+Math.cos(a)*d,(i<72?34:95+u*110)+k*u*52,c.z+Math.sin(a)*d)
 o.scale.setScalar(Math.min(1,u*2)*(140+130*k+u*75))
 o.material.color.set(0xff9032).lerp(new T.Color(0x413539),Math.min(1,u*.52))
 o.material.opacity=Math.min(.88,Math.max(0,((n.moon?4.9:6)-u)*.35))
 }
 while(queue.length&&queue.at(-1).d<radius&&(!n.moon||queue.at(-1).d<=n.limit)){
 let {b}=queue.pop()
 hideTrim(b)
 if(n.moon){
 if(!b.cells){damage++;b.cells=[]}
 else for(let cell of b.cells)if(cell.live)removeCell(b,cell)
 broken.delete(b)
 }
 if(b.icon)b.icon.visible=false
 if(b.tower)landmark.visible=false
 for(let id of [b.i,...b.extras||[]])put(b.group,id,0,-400,0,.001,.001,.001)
 put(roofs,b.id,0,-400,0,.001,.001,.001)
 if(b.cells)for(let a of b.cells)if(a.live){if(a.part)a.part.visible=false;else put(a.batch,a.id,0,-400,0,.001,.001,.001)}
 }
 if(n.moon){
 if(erased){if(u>=7.4)stopNova();return}
 if(radius>=n.limit){
 erased=true;held=false;renderer.shadowMap.needsUpdate=true
 }
 score()
 if(erased)$('output').textContent='Moonfall　·　R to reset'
 if(u>=7.4)stopNova()
 return
 }
 if(u>=0&&!erased){
 for(let a of pack.slice())if(a.root.position.distanceTo(c)<radius)retire(a)
 let percent=Math.floor(100*(1-queue.length/buildings.length))
 $('progress').value=percent;$('b').textContent=percent+'%'
 if(!queue.length)eraseMap()
 }
 if(t>=8.8)stopNova()
}

function eraseMap(){
 erased=true;held=false;clearSpecial();resetPanels();clearTower();broken.clear()
 for(let a of [...effects,...shots,...fumes])dispose(a.o)
 effects=[];shots=[];fumes=[];moving.length=0;rubble.count=0;traffic=[]
 clearSoil()
 let skyDome=district?.horizon||(cityId===0?hanSky:nySky)
 for(let obj of scene.children){
 if(skyDome.parent===obj){for(let child of obj.children)if(child!==skyDome&&child.visible){hiddenMap.push(child);child.visible=false};continue}
 if(obj===nova.fx||!obj.visible||obj.isLight||obj.isCamera||[earth,sky,hanSky,nySky,district?.horizon].includes(obj))continue
 if(obj.isMesh||obj.isGroup){hiddenMap.push(obj);obj.visible=false}
 }
 for(let b of buildings)b.cells=[]
 for(let i=0;i<soil.length;i++){
 let d=Math.hypot(i%gridN-260-nova.center.x/4,Math.floor(i/gridN)-260-nova.center.z/4)
 soil[i]=-8-95*Math.max(0,1-d/355)**2+rnd()*2
 soilPoints.setY(i,soil[i]);let x=i%gridN,z=Math.floor(i/gridN)
 let fold=Math.sin(x*.037+Math.sin(z*.071))+Math.cos(z*.041+Math.cos(x*.085))+Math.sin((x+z)*.121)*.34+Math.sin(x*.24-z*.22)*.13
 let heat=Math.max(0,1-Math.abs(fold)*14)*Math.max(0,1-d/340)
 let rock=.043+.025*Math.abs(fold)
 soil[i]+=fold*3.4-heat*2;soilPoints.setY(i,soil[i])
 earthColor.setXYZ(i,rock+heat*2,rock*.61+heat*.21,rock*.55)
 }
 exposed.fill(255);earth.visible=dirtySoil=true
 damage=buildings.length;score();shake=9;flash.intensity=0
 renderer.shadowMap.needsUpdate=true
 play(180,21,3,.47,'triangle');play(2400,58,3,.61,'noise')

}
function fire(t){
 if(mode>=12)return
 if(erased||nova)return
 if(mode===10){beginNova();return}
 if(mode===11){beginMoon(target()||pos);return}
 if((mode===5&&(hole||shots.some(a=>a.m===5)))||(mode===7&&storm)||(mode===8&&orbital))return
 let p=target();if(!p)return
 if(mode===6){
 if(lockPoint&&lockPoint.pointer.distanceTo(pointer)<.021&&lockPoint.camera.distanceTo(cam.position)<12&&Math.abs(lockPoint.yaw-yaw)<.01&&Math.abs(lockPoint.pitch-pitch)<.01)p=lockPoint.p.clone()
 else lockPoint={p:p.clone(),pointer:pointer.clone(),camera:cam.position.clone(),yaw,pitch}
 }
 let m=mode;next=t+[410,670,90,65,1150,6500,710,2500,2700,680][m]
 if(m===7){storm={p,left:9,wait:0};return}
 if(m===8){p.y=12;orbital={p,age:0,next:0,dir:V(Math.cos(yaw),0,-Math.sin(yaw))};play(220,45,2.4,.22,"sawtooth");return}
 if(m===9){summon(p);return}
 if(m===3)play(1100,240,.15,.13,'sawtooth')
 else if(m===2){play(4200,260,.16,.6,'noise');play(185,55,.12,.4)}
 else play(m===5?90:1400,m===5?550:160,.52,.37,m===5?'triangle':'noise')
 for(let i=0;i<(m===4?10:1);i++){
 let end=i===0?p:p.clone();if(i){end.x+=rnd()*240-120;end.z+=rnd()*240-120;end.y=4}
 let start=m===4?end.clone().add(V(110,320,-80)):jet.localToWorld(V(m===2?1:0,0,-3))
 let color=m===3?0x5affff:m===5?0xc985ff:0xffad38
 if(m===2||m===3){
 let beam=effect(cube,color,start.clone().lerp(end,.5),1,.085);beam.lookAt(end);beam.scale.set(m===2?.23:.58,.3,start.distanceTo(end));impact(end,m,p.victim);continue}
 let o
 if(m===0||m===1||m===6){
 o=equipment(m===0?'bomb':m===1?'missile':'heavyBomb')
 scene.add(o);o.userData.sharedModel=true;o.scale.setScalar(m===6?1.37:1)
 }else{
 o=mesh(sphere,basic(color));o.scale.setScalar(m===4?5:7)
 }
 o.visible=false;o.position.copy(start)
 shots.push({o,start,end,m,victim:i?null:p.victim,color,u:-i*.15})
 }}
function aim(e){pointer.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2)}
let lockPoint=null;let pitch=.43,drag=null,rotateMode=false
$('#orbit').onclick=()=>{rotateMode=!rotateMode;$('#orbit').classList.toggle('active',rotateMode);$('#orbit').textContent=rotateMode?'Attack mode':'Orbit';cv.style.cursor=rotateMode?'grab':'crosshair'}
cv.oncontextmenu=e=>e.preventDefault()
cv.onpointermove=e=>{
 if(!vehicle&&!drive&&!e.buttons&&e.pointerType==='mouse'&&drag?.id===e.pointerId)drag=null
 if(vehicle&&drag&&drag.id===e.pointerId){
 vehicle.orbit-=(e.clientX-drag.x)*.006
 vehicle.tilt=T.MathUtils.clamp(vehicle.tilt+(e.clientY-drag.y)*.005,.14,1.4)
 drag.x=e.clientX;drag.y=e.clientY
 }else if(drag&&drag.id===e.pointerId){
 yaw-=(e.clientX-drag.x)*.005
 pitch=T.MathUtils.clamp(pitch+(e.clientY-drag.y)*.004,drive?.09:.035,drive?1.12:1.51)
 drag.x=e.clientX;drag.y=e.clientY
 }else aim(e)
}
cv.onpointerdown=e=>{
 lockPoint=null
 cv.setPointerCapture(e.pointerId)
 if(e.button!==0||rotateMode||(!drive&&e.shiftKey)){held=false;drag={id:e.pointerId,x:e.clientX,y:e.clientY};return}
 aim(e);if(!drive&&mode>=12){held=false;deploySupport();return}held=true;if(vehicle){vehicleShoot();return}if(drive){manualAttack(dailyRun.opening?"special":"fist");return}let t=performance.now();if(t>=next)fire(t)
}
cv.onpointercancel=cv.onpointerup=cv.onlostpointercapture=()=>{held=false;drag=null}
cv.onwheel=e=>{if(vehicle){vehicle.zoom=T.MathUtils.clamp(vehicle.zoom+e.deltaY*.001,.6,2.8);return}if(drive)drive.distance=T.MathUtils.clamp(drive.distance+e.deltaY*.24,195,540);else alt=T.MathUtils.clamp(alt+e.deltaY*.2,78,magma?690:410)}
const padKeys=new Map()
function clearInput(){held=false;keys={};drag=null;padKeys.clear()}
window.addEventListener('blur',clearInput)
window.addEventListener('pageshow',clearInput)
window.addEventListener('keydown',e=>{if(e.metaKey||e.altKey||e.ctrlKey)clearInput()},true)
window.addEventListener('pagehide',clearInput)
document.addEventListener('visibilitychange',clearInput)
document.addEventListener('focusin',clearInput)
window.addEventListener('pointercancel',clearInput)
window.addEventListener('pointerup',e=>padKeys.delete(e.pointerId),true)
window.addEventListener('pointermove',e=>{if(!e.buttons)padKeys.delete(e.pointerId)},true)

const commentsPanel=$('#commentsPanel'),threadRoot=$('#disqus_thread')
const threadState=$('#commentState'),threadLink=$('#threadLink')
let threadScript=null,threadTimer
function threadFailed(){
 clearTimeout(threadTimer)
 threadState.textContent='Could not load comments. Check your connection and ad blocker settings.'
 threadLink.hidden=location.protocol!=='file:'
}
window.disqus_config=function(){
 this.page.url='https://leejisung120-hue.github.io/product_builder_practice/'
 this.page.identifier='product-builder-practice-demolition'
 this.page.title='DEMOLITION'
 this.language=document.documentElement.lang
 this.callbacks.onReady.push(()=>{
 clearTimeout(threadTimer)
 threadState.textContent=''
 threadLink.hidden=true
 })
}
function openComments(){
 if(commentsPanel.open)return
 clearInput()
 commentsPanel.showModal()
 if(threadScript)return
 threadState.textContent='Loading comments…'
 threadLink.hidden=location.protocol!=='file:'
 const script=document.createElement('script')
 script.async=true
 script.src='https://https-product-builder-practice-5st-pages-dev.disqus.com/embed.js'
 script.setAttribute('data-timestamp',Date.now())
 script.onerror=()=>{script.remove();threadScript=null;threadFailed()}
 threadScript=script
 threadTimer=setTimeout(()=>{
 if(threadRoot.querySelector('iframe'))threadState.textContent=''
 else threadFailed()
 },16000)
 document.head.appendChild(script)
}
$('#commentsOpen').onclick=openComments
$('#commentsClose').onclick=()=>commentsPanel.close()
commentsPanel.onclose=()=>{clearInput();$('#commentsOpen').focus()}
commentsPanel.onclick=e=>{if(e.target===commentsPanel&&e.clientX>commentsPanel.getBoundingClientRect().right)commentsPanel.close()}
window.onkeydown=e=>{if(document.documentElement.classList.contains("reading")||book.open||contact.open||commentsPanel.open)return;unlock();if(e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;if(dailyRun.active){
 if(document.getElementById('recap').open)return
 if(e.code==='KeyR'){dailyRun.start();return}
 if(e.code==='Escape'||e.code==='KeyB'){document.getElementById('exitDay').click();return}
 }
 keys[e.code]=1;if(vehicle){if(e.code==="KeyV"&&vehicle.key==="b2")downView.click();if(e.code==="Escape")disembark();if(e.code==="Space"){e.preventDefault();if(!e.repeat)auxiliary()}if(e.code==="KeyR")reset();return}if(e.code==="KeyB"&&!e.repeat){enterBeast();return}if(drive){if(e.code==="Escape")leaveBeast();if(e.code==="KeyR")reset();if(e.code==="KeyF"){pitch=.4;drive.distance=365}if(!e.repeat&&["KeyJ","KeyK","KeyL","KeyU","KeyI","KeyO","KeyH"].includes(e.code))manualAttack(({KeyJ:"fist",KeyK:"tail",KeyL:"beam",KeyU:"slam",KeyI:"rush",KeyO:"jump",KeyH:"special"})[e.code]);return}if(e.code==="KeyM")select(11);if(e.code==="KeyX")select(10);if(/^[0-9]$/.test(e.key))select((+e.key+9)%10,true);if(e.code==='KeyR')reset();if(e.code==='KeyF'){home()}}
window.addEventListener('keyup',e=>{delete keys[e.code]},true)
for(let el of document.querySelectorAll('#pad button')){
 el.style.touchAction='none'
 el.onpointerdown=e=>{if(e.button!==0)return;e.preventDefault();el.setPointerCapture(e.pointerId);padKeys.set(e.pointerId,el.dataset.k)}
 el.onpointerup=el.onpointercancel=el.onlostpointercapture=e=>padKeys.delete(e.pointerId)}
function dispose(o){if(o.userData.sharedModel){o.removeFromParent();return}if(o.userData.trail)o.geometry.dispose();scene.remove(o);o.material.dispose()}
function home(){
 if(cityId===11){daeguViews.value=0;daeguViews.onchange()}else portView(0)
}
function reset(){
 cityFires.clear()
 disembark();clearInput()
 stopNova()
 clearMoon();if(mode>=10)select(0)
 for(let o of hiddenMap)o.visible=true;hiddenMap=[];erased=false
 leaveBeast()
 silenceStreet()
 clearSpecial();clearTower();clearSoil()
 for(let a of fumes)dispose(a.o)
 fumes=[];resetPanels();cursor=rubble.count=moving.length=0;broken.clear();flash.intensity=0
 pitch=.43;lockPoint=null;drag=null;buildCity()
 for(let a of [...effects,...shots])dispose(a.o)
 effects=[];shots=[];damage=shake=next=0;pos.set(0,0,cityId===0?-20:cityId===1?185:0);home();score();if(war){breed=rareIndex=0;select(9)}
}
// A moving structure retains its original panels or landmark fragments until impact.
const sequences=[],volumes=[],splinters=[]
const splinterMesh=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshStandardMaterial({metalness:.27,roughness:.26,flatShading:true}),3600)
splinterMesh.frustumCulled=false;splinterMesh.count=0;scene.add(splinterMesh)
const frostMaterial=new T.ShaderMaterial({
 transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-4,
 vertexShader:`varying vec3 w;varying vec3 n;varying float age;
 void main(){vec4 p=instanceMatrix*vec4(position,1.);w=p.xyz;n=normal;age=instanceColor.r;
 gl_Position=projectionMatrix*viewMatrix*p;}`,
 fragmentShader:`varying vec3 w;varying vec3 n;varying float age;
 vec2 hash(vec2 p){return fract(sin(vec2(dot(p,vec2(17.4,53.1)),dot(p,vec2(124.6,21.4))))*43758.545);}
 void main(){
 vec2 q=(w.xz*(abs(n.y))+(w.xy+vec2(w.z*.78,0.))*(1.-abs(n.y)))*.16;
 q+=.09*sin(q.yx*4.5)+.023*sin(q.yx*19.);
 float d1=8.,d2=8.;
 for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
 vec2 v=vec2(float(i),float(j));vec2 a=v+hash(floor(q)+v)-fract(q);
 float d=dot(a,a);d2=min(d2,max(d,d1));d1=min(d1,d);}
 float crack=1.-smoothstep(.005,.045,d2-d1);
 vec3 c=mix(vec3(.05,.34,.53),vec3(.61,.96,1.),.37+.32*sin(w.y*.18+d1)+.16*n.y);
 c+=crack*vec3(.57,.96,1.)+pow(d1,.62)*.29;
 gl_FragColor=vec4(c,age*min(.97,.58+crack*.44+d1*.27));}`
})
const glaze=new T.InstancedMesh(cube,frostMaterial,12000);glaze.frustumCulled=false;glaze.count=0;glaze.setColorAt(0,new T.Color());scene.add(glaze)
const frostColor=new T.Color(),objFX=new T.Object3D()
const tones=[[0xff420b,0xffaf26,0xffe6a1,0x5e251b],[0xb683ff,0x594196,0xffdd92,0xe8daff],[0x96faff,0xeaffff,0x5ac1e9,0x4294dc]]
function spray(q,k,count,speed,scale=1){
 for(let i=0;i<count&&splinters.length<3600;i++){
 let ang=Math.random()*6.283,d=speed*(.22+.78*Math.random()),v=V(Math.sin(ang)*d,.48*d+Math.random()*speed,Math.cos(ang)*d)
 let size=(.25+Math.random()**2*1.5)*scale
 splinters.push({p:q.clone(),v,life:1.15+Math.random(),size,k,color:new T.Color(tones[k][i%4]).multiplyScalar(k===0?2:1.34),spin:Math.random()*11})
 }}
function flareAt(p,k,size,life){
 let o=new T.Sprite(new T.SpriteMaterial({map:haloMap,color:[0xff913d,0xe09bff,0x94eeff][k],blending:T.AdditiveBlending,transparent:true,depthWrite:false}))
 if(k!==0)o.material.map=smokeMap
 o.position.copy(p);o.scale.setScalar(size);scene.add(o)
 effects.push({o,v:V(),d:life,age:0,size,grow:size*.55})
}
function attackGround(q,r){
 dig(q,9,r)
 if(war&&battle&&beast)for(let u of troops)if(u.g.visible&&u.g.position.distanceTo(q)<r+9)defeatUnit(u,beast)
}
function claimBuilding(b,k,center,delay,ultimate,cut=0,push=V(1,0,0),owner=null){
 if(b.casting||volumes.length>=105||!living(b))return false
 split(b)
 let members=[]
 for(let c of b.cells)if(c.live&&c.p.y>=cut){
 let base=new T.Matrix4()
 if(!c.part)c.batch.getMatrixAt(c.id,base)
 members.push({c,base})
 }
 if(!members.length)return false
 let origin=V(b.x,cut,b.z)
 b.casting=true
 volumes.push({owner,b,k,center,delay,ultimate,cut,push,origin,members,t:-delay,spin:(Math.random()-.5)*.75})
 renderer.shadowMap.needsUpdate=true
 return true
}
function affectArea(a,q,r,k,ult=false){
 let hits=nearby(q,r).sort((a,b)=>Math.hypot(a.x-q.x,a.z-q.z)-Math.hypot(b.x-q.x,b.z-q.z))
 for(let b of hits){
 let distance=Math.hypot(b.x-q.x,b.z-q.z)
 claimBuilding(b,k,q,distance/(ult?218:310),ult,0,undefined,a)
 }
 if(!hits.length)attackGround(q,r*.68)
}
function finishVolume(v,at){
 let {b,members,k,cut,origin}=v
 if(k!==2&&members.length)cityFires.hit(b,at,true)
 for(let {c} of members)if(c.live)removeCell(b,c)
 b.casting=false
 if(k===0){
 for(let j=0;j<Math.min(15,b.h/6);j++)spray(at.clone().add(V(v.push.x*j*3,j*3,v.push.z*j*3)),0,6,41)
 b.lean=V(.4,0,.5)
 for(let c of b.cells)if(c.live&&c.p.y>=cut-b.dy*1.2&&rnd()<.42)c.fall=.24+rnd()*.4
 support(b,origin)
 }
 spray(at,k===3?0:k,Math.min(80,13+members.length),k===2?94:68,k===2?1.85:1.1)
 for(let j=0;j<Math.min(9,members.length);j++)toss(at,V(rnd()*66-33,10+rnd()*39,rnd()*66-33),2+rnd()*3)
 if(k===2)for(let y=12;y<b.h;y+=14)spray(V(b.x,y,b.z),2,13,71,1.85)
 if(k!==2)puff(at,18,1.25,false)
 else flareAt(at,2,40,.45)
 if(k===1)attackGround(at,Math.min(46,16+b.w*.65))
}
const upAxis=V(0,1,0),poseFX=new T.Matrix4(),localFX=new T.Matrix4(),matFX=new T.Matrix4(),pointFX=V()
function advanceStructures(dt){
 let changed=false;glaze.count=0
 for(let i=volumes.length-1;i>=0;i--){
 let v=volumes[i],{b,members,k,origin,center,ultimate}=v
 let t=v.t+=dt
 if(t<0)continue
 let dur=k===0?1.18:ultimate?2.32:1.45,u=Math.min(1,t/dur)
 let scale=1,at=origin.clone(),rot=new T.Euler()
 if(k===0){
 let fly=T.MathUtils.smoothstep(u,0,.73)
 at.addScaledVector(v.push,(18+b.w*.78)*fly)
 at.y+=Math.sin(Math.PI*u)*6-(v.cut+4)*u**3
 rot.z=-v.push.x*fly*.91;rot.x=v.push.z*fly*.91
 }else if(k===1){
 let rise=T.MathUtils.smoothstep(u,0,.56),drop=Math.max(0,(u-.67)/.33)**2
 at.lerp(center,rise*(ultimate?.56:.29));at.y=(ultimate?165:94)*rise*(1-drop)+Math.sin(u*12)*4
 rot.y=rise*v.spin*1.6;rot.x=v.spin*rise;rot.z=rise*.18
 scale=1-.966*T.MathUtils.smoothstep(u,.76,1)
 }else if(k===2){
 if(u>.78){at.x+=Math.sin(u*172)*.84;at.z+=Math.cos(u*140)*.7}
 }else{
 at.y=Math.sin(u*Math.PI)*(ultimate?72:28)
 rot.z=v.spin*u
 }
 objFX.position.copy(at);objFX.rotation.copy(rot);objFX.scale.set(1,scale,1);objFX.updateMatrix()
 poseFX.copy(objFX.matrix).multiply(localFX.makeTranslation(-origin.x,-origin.y,-origin.z))
 for(let {c,base} of members)if(c.live){
 if(c.part){
 pointFX.copy(c.p).applyMatrix4(poseFX)
 if(b.tower)pointFX.sub(landmark.position).divide(landmark.scale)
 c.part.position.copy(pointFX);c.part.rotation.copy(rot);c.part.scale.y=scale
 }else{
 matFX.multiplyMatrices(poseFX,base);wallMatrix(c,matFX)
 }
 if(k===2&&glaze.count<12000){
 let alpha=T.MathUtils.smoothstep(u*2.1-c.p.y/b.h,0,.48)
 if(alpha<=0)continue
 if(c.part)matFX.makeScale(b.w/3,b.dy,b.w/3).setPosition(c.p)
 matFX.scale(V(1.012,1.012,1.012));glaze.setMatrixAt(glaze.count,matFX);glaze.setColorAt(glaze.count++,frostColor.setRGB(alpha,alpha,alpha))
 }
 }
 if(k===1&&u<.62&&rnd()<.32)effect(cube,0xd0a4ff,at,1,.6,V(0,60,0))
 if(u===1){
 at.y=elevation(at.x,at.z)+5
 finishVolume(v,at);volumes.splice(i,1);changed=true
 }
 }
 if(glaze.count)glaze.instanceMatrix.needsUpdate=glaze.instanceColor.needsUpdate=true
 if(changed){score();renderer.shadowMap.needsUpdate=true}
}
function shardStep(dt){
 splinterMesh.count=0
 for(let i=splinters.length-1;i>=0;i--){
 let s=splinters[i];s.life-=dt
 s.v.y-=dt*(s.k===0?96:127);s.p.addScaledVector(s.v,dt)
 if(s.life<=0||s.p.y<elevation(s.p.x,s.p.z)){splinters.splice(i,1);continue}
 objFX.position.copy(s.p);objFX.rotation.set(s.spin*s.life,2*s.life,s.spin*.75*s.life)
 let w=s.size*Math.min(1,s.life*3);objFX.scale.set(w*.54,w*(s.k===2?3.5:1.85),w*.77)
 objFX.updateMatrix();splinterMesh.setMatrixAt(splinterMesh.count,objFX.matrix);splinterMesh.setColorAt(splinterMesh.count++,s.color)
 }
 if(splinterMesh.count)splinterMesh.instanceMatrix.needsUpdate=splinterMesh.instanceColor.needsUpdate=true
}
function edgeSweep(a,u,m){
 let weapon=a.weapon,spin=m===1
 let swing=T.MathUtils.smoothstep(u,.19,.82)
 weapon.rotation.y=spin?.35:-1.28+2.74*swing
 weapon.rotation.x=.16+.18*Math.sin(swing*Math.PI)
 weapon.rotation.z=.17
 let shoulder=weapon.getWorldPosition(V()),yaw=a.root.rotation.y+(spin?swing*6.283:-1.6+3.3*swing)
 let desired=V(Math.sin(yaw)*107,6-shoulder.y-16,Math.cos(yaw)*107).normalize()
 weapon.quaternion.copy(weapon.parent.getWorldQuaternion(new T.Quaternion()).invert()).multiply(new T.Quaternion().setFromUnitVectors(V(0,0,1),desired))
 if(u<.15||u>.91){a.lastEdge=null;return}
 let base=weapon.localToWorld(V(0,-7,16)),tip=weapon.localToWorld(V(0,10,116))
 let prev=a.lastEdge||[base,tip]
 let steps=Math.max(1,Math.ceil(prev[1].distanceTo(tip)/6))
 for(let i=1;i<=steps;i++){
 let q=prev[0].clone().lerp(base,i/steps),r=prev[1].clone().lerp(tip,i/steps)
 let dx=r.x-q.x,dz=r.z-q.z,len=dx*dx+dz*dz||1
 for(let b of buildings){
 if(b.casting||Math.abs(q.x-b.x)>165||Math.abs(q.z-b.z)>165)continue
 let t=T.MathUtils.clamp(((b.x-q.x)*dx+(b.z-q.z)*dz)/len,0,1)
 let h=q.y+t*(r.y-q.y)
 if(h>b.h+4||h< -4||Math.abs(q.x+t*dx-b.x)>b.w*.5+3||Math.abs(q.z+t*dz-b.z)>b.d*.5+3)continue
 let dy=b.h/Math.max(3,Math.ceil(b.h/9)),slice=T.MathUtils.clamp(Math.round(h/dy)*dy,dy,b.h-dy)
 let origin=V(b.x,slice,b.z),push=V(dz,0,-dx).normalize()
 if(!claimBuilding(b,0,origin,0,false,slice,push))continue
 let seam=effect(cube,0xffba39,origin,1,.59);seam.scale.set(b.w+1,1.65,b.d+1)
 spray(origin,0,44,64);flareAt(origin,0,47,.4);shake=2
 }
 }
 if(a.lastEdge){
 let geo=new T.BufferGeometry().setFromPoints([prev[0],prev[1],base,tip])
 geo.setIndex([0,1,2,1,3,2])
 let o=effect(geo,0xff6816,V(),1,.23);o.material.blending=T.AdditiveBlending;o.userData.trail=true
 }
 a.lastEdge=[base,tip]
 if(war&&battle)for(let unit of troops)if(unit.g.visible&&new T.Line3(base,tip).closestPointToPoint(unit.g.position,true,V()).distanceTo(unit.g.position)<17)defeatUnit(unit,a)
 if(swing>.1&&swing<.95)spray(tip,0,5,19,.62)
}
const sigilGeo=new T.PlaneGeometry(2,2)
const seals=[0,1,2].map(k=>texture(768,768,c=>{
 c.translate(384,384);c.strokeStyle='#fff';c.lineWidth=2;c.shadowBlur=8;c.shadowColor='#fff'
 function circle(r){c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.stroke()}
 function stroke(...ps){c.beginPath();for(let p of ps)c.lineTo(...p);c.stroke()}
 circle(360);circle(348);circle(298)
 for(let i=0;i<84;i++){stroke([0,348],[0,i%7?339:311]);c.rotate(Math.PI/42)}
 let n=[8,5,6][k]
 for(let j=0;j<n;j++){
 if(!k){stroke([0,21],[-28,180],[0,324],[28,180],[0,21]);stroke([-84,208],[0,266],[84,208])}
 if(k===1){c.beginPath();c.ellipse(0,0,91,318,.24,0,Math.PI*2);c.stroke();circle(68)}
 if(k===2){
 stroke([0,0],[0,318])
 for(let y of [72,156,217])stroke([-64,y+52],[0,y],[64,y+52])
 stroke([0,224],[-88,147],[0,73],[88,147],[0,224])
 }
 c.rotate(2*Math.PI/n)
 }
}))
const diskGeo=new T.RingGeometry(.29,1,112,8)
function vortexDisk(){
 return new T.ShaderMaterial({
 uniforms:{time:{value:0},alpha:{value:1}},transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending,
 vertexShader:`varying vec2 coord;void main(){coord=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 coord;uniform float time,alpha;
 void main(){
 float r=length(coord),a=atan(coord.y,coord.x);
 float spiral=a*4.+r*26.+time*6.;
 float gas=.5+.5*sin(spiral+sin(5.*a-3.*time+r*35.)*.42);
 float lines=.5+.5*sin(5.*spiral+sin(spiral)*3.);
 float power=pow(1.-r,1.3)*(.48+gas*.66+lines*.62);
 vec3 c=mix(vec3(1.,.65,.24),vec3(.38,.08,1.),smoothstep(.29,.55,r));
 c+=vec3(.67,.73,1.)*pow(gas,7.)*.51;
 gl_FragColor=vec4(c,alpha*(power+1.-smoothstep(.29,.34,r)));
 }`
 })
}
const frostSheet=new T.ShaderMaterial({
 uniforms:{radius:{value:0},shatter:{value:0}},side:T.DoubleSide,transparent:true,depthWrite:false,
 vertexShader:`varying vec2 q;void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 q;uniform float radius,shatter;
 vec2 hash(vec2 p){return fract(sin(vec2(dot(p,vec2(13.3,7.8)),dot(p,vec2(3.2,23.3))))*43758.545);}
 void main(){
 float t=length(q)+.024*sin(q.x*29.)*cos(q.y*37.);
 if(t>radius)discard;
 vec2 p=q*11.+.12*sin(q.yx*49.)+.027*cos(q.xy*227.);
 vec2 d=vec2(4.);
 for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
 vec2 o=vec2(float(i),float(j)),r=o+hash(floor(p)+o)-fract(p);
 float l=dot(r,r);d.y=min(d.y,max(l,d.x));d.x=min(l,d.x);}
 float crack=1.-smoothstep(.0,.035+shatter*.079,d.y-d.x);
 float alpha=.64*(1.-smoothstep(radius-.16,radius,t))*(1.-shatter);
 gl_FragColor=vec4(mix(vec3(.16,.58,.8),vec3(.9,1.,1.),crack+.31*d.x),alpha);
 }`
})

function shapeShow(n){
 let {fx,k,spires,core,halos}=n
 if(k===0){
 core.material.dispose();core.material=plasma.material.clone()
 core.geometry=plasma.geometry
 for(let o of spires){
 o.material.dispose();o.material=plasma.material.clone();o.geometry=sphere
 }
 }else if(k===1){
 n.disk=mesh(diskGeo,vortexDisk(),fx)
 core.material.fog=false
 }else{
 core.visible=false
 n.frost=mesh(sigilGeo,frostSheet.clone(),fx);n.frost.rotation.x=-Math.PI/2;n.frost.position.copy(n.p);n.frost.position.y=1.29;n.frost.scale.setScalar(222)
 for(let o of spires){
 o.material.dispose()
 o.material=new T.MeshStandardMaterial({color:0x7edbff,emissive:0x124464,flatShading:true,metalness:.37,roughness:.16,transparent:true})
 }
 }
 for(let h of halos)h.visible=k===1
}
function tuneShow(n,fade,charge){
 let {core,spires,k,p,halos,t}=n
 if(k===0){
 let v=T.MathUtils.smoothstep(t,3.1,3.92)
 core.material.uniforms.age.value=t<3.5?.5+t*.18:(t-3.5)*2.2
 core.scale.setScalar((37+131*v)*charge)
 for(let [j,o] of spires.entries()){
 o.material.uniforms.age.value=.6+Math.sin(t*4+j)*.39+Math.max(0,t-3.62)*1.89
 o.scale.y*=.66;o.scale.x*=1.5;o.scale.z*=1.5
 }
 if(t>3.2&&t<4.1)for(let j=0;j<5;j++)puff(p.clone().add(V(rnd()*160-80,15,rnd()*160-80)),48,1.85,false)
 }else if(k===1){
 let disk=n.disk
 disk.position.copy(core.position);disk.rotation.set(1.28,.19,.4)
 disk.scale.setScalar(core.scale.x*3.19)
 disk.material.uniforms.time.value=t;disk.material.uniforms.alpha.value=fade
 for(let [j,h] of halos.entries()){
 h.rotation.set(1.28+j*.08,.19,t*.2);h.scale.setScalar(core.scale.x*(1.1+j*.29));h.material.opacity=fade*.36
 }
 }else{
 for(let [j,o] of spires.entries()){
 n.frost.material.uniforms.radius.value=T.MathUtils.smoothstep(t,.31,1.86);n.frost.material.uniforms.shatter.value=T.MathUtils.smoothstep(t,3.31,4.25)
 o.material.opacity=fade*.89
 if(t>3.55){o.scale.y*=Math.max(0,1-(t-3.55)*3);if(t<3.96)spray(o.position,2,8,104,1.9)}
 }
 if(t>.75&&t<3.68)for(let j=0;j<14;j++){
 let r=randRange(55,210),ang=t*3+j*2.4
 let x=p.clone().add(V(Math.sin(ang)*r,142+rnd()*106,Math.cos(ang)*r))
 spray(x,2,2,16,.61)
 }
 }
}
function randRange(a,b){return a+(b-a)*rnd()}

function finale(a,k,p,f){
 let fx=new T.Group();scene.add(fx)
 let paint=(geo,c,alpha=1)=>mesh(geo,new T.MeshBasicMaterial({color:c,transparent:true,opacity:alpha,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending}),fx)
 let seal=paint(sigilGeo,a.tint);seal.material.map=seals[k];seal.rotation.x=-Math.PI/2
 let core=paint(sphere,a.tint)
 if(k===1){core.material.blending=T.NormalBlending;core.material.color.set(0x100727);core.material.depthWrite=true}
 let halos=[],spires=[]
 for(let i=0;i<4;i++)halos.push(paint(coronaGeo,i%2?0xfff5e7:a.tint))
 for(let i=0;i<18;i++){
 let o=paint(k===2?gemGeo:cube,i%3?a.tint:0xfff8ce)
 spires.push(o)
 }
 sequences.push({a,k,p:p.clone(),f,fx,seal,core,halos,spires,t:0})
 shapeShow(sequences.at(-1))
 play([49,105,360][k],[234,38,1230][k],2.3,.33,'triangle');play(88,940,2,.21,'noise')
}
function freeShow(n){
 n.fx.removeFromParent();for(let o of n.fx.children)o.material.dispose()
}
function showStep(dt){
 for(let i=sequences.length-1;i>=0;i--){
 let n=sequences[i],{a,k,p,seal,core,halos,spires}=n,t=n.t+=dt
 let charge=T.MathUtils.smoothstep(t,0,1.23),strike=t-3.55,fade=1-T.MathUtils.smoothstep(t,3.64,4.86)
 if(t>4.9){freeShow(n);sequences.splice(i,1);continue}
 if(n.myth){mythShow(n);continue}
 seal.position.copy(p);seal.position.y+=1.4;seal.scale.setScalar((35+175*charge)*(1+Math.max(0,strike)*.53))
 seal.rotation.z=t*(k===2?-.18:.32);seal.material.opacity=fade*.86
 let lift=k===0?235*(1-T.MathUtils.smoothstep(t,2.67,3.55)):k===1?193-168*T.MathUtils.smoothstep(t,2.65,3.54):98
 core.position.copy(p);core.position.y+=lift
 core.scale.setScalar(charge*(k===1?56:27)*(strike<0?1:Math.max(0,1-strike*4)))
 core.material.opacity=k===2?.42:1
 for(let j=0;j<4;j++){
 let h=halos[j];h.position.copy(core.position)
 h.scale.setScalar((k===1?82+23*j:46+j*24)*charge*(1+Math.max(0,strike)*3))
 h.rotation.set(k===1?1.13+.19*j:Math.PI/2,t*.44+j*.52,t)
 h.material.opacity=fade
 }
 for(let j=0;j<18;j++){
 let o=spires[j],angle=j*2.39996,r=57+(j%7)*22
 let v=T.MathUtils.smoothstep(t,.36+j*.051,1.21+j*.051)
 o.material.opacity=fade*.8
 if(k===0){
 let height=v*(52+84*Math.sin(j*2)**2)*(1+Math.max(0,strike))
 o.position.set(p.x+r*Math.sin(angle),p.y+height*.5,p.z+r*Math.cos(angle))
 o.scale.set(3+v*6,height,6);o.rotation.set(.09*Math.sin(t*8+j),angle,.16*Math.cos(t*4+j))
 if(v&&rnd()<.27){let q=o.position.clone();q.y+=height*.5;puff(q,19,.93,true);spray(q,0,7,43)}
 }else if(k===1){
 let d=r+40*(1-charge);angle+=t*1.89
 o.position.set(p.x+Math.sin(angle)*d,p.y+v*140+49*Math.cos(angle*2),p.z+Math.cos(angle)*d)
 o.lookAt(core.position);o.scale.set(1.6,1.6,33)
 }else{
 o.position.set(p.x+r*Math.sin(angle),p.y+v*14,p.z+r*Math.cos(angle))
 o.scale.set(14*v,(89+j%5*18)*v,14*v);o.rotation.set(.44*Math.cos(angle),0,-.44*Math.sin(angle))
 if(v&&rnd()<.33)spray(o.position,2,3,61,.62)
 }
 }
 tuneShow(n,fade,charge)
 if(!n.bound&&t>.78){
 n.bound=true;affectArea(a,p,190,k===0?3:k,true)
 if(k===2)play(990,2610,2.54,.11,'sine')
 }
 if(!n.impact&&strike>=0){
 if(k===2){play(7800,830,1.1,.38,'noise');for(let j=0;j<4;j++)play(810+j*349,521+j*240,.76,.056,'sine')}
 if(k===1)play(430,29,1.26,.23,'sawtooth')
 n.impact=true;shake=8;attackGround(p,171)
 effect(ring,a.tint,p,36,1.13,V(),265);flareAt(p,k,346,.81)
 play(167,23,1.75,.52,'triangle');play(k===2?6200:1350,70,1.95,.52,'noise')
 for(let j=0;j<19;j++){
 let q=p.clone().add(V(Math.sin(j*2.4)*j*8,21,Math.cos(j*2.4)*j*8))
 spray(q,k,31,119,1.66);puff(q,31,1.41,k===0)
 }
 }
 }
}
function clearShows(){
 for(let b of detonations)releaseBlast(b)
 detonations.length=0;squall.hold=squall.flash=squall.strength=0;weatherStep(0)
 for(let b of fortressShots)dispose(b.o);fortressShots.length=0
 for(let n of sequences)freeShow(n)
 for(let v of volumes)v.b.casting=false
 sequences.length=volumes.length=splinters.length=glaze.count=splinterMesh.count=0
}
function combatLens(){
 if(drive&&beast?.type===18&&drive.action==='special'){
 let t=drive.clock,weight=T.MathUtils.smoothstep(t,0,.98)*(1-T.MathUtils.smoothstep(t,4.23,4.9))
 let p=beast.root.position,angle=beast.root.rotation.y,f=V(Math.sin(angle),0,Math.cos(angle)),side=V(f.z,0,-f.x)
 let eye=p.clone().addScaledVector(side,Math.max(695,480/cam.aspect)+45*Math.sin(t)).addScaledVector(f,-272+t*85)
 eye.y+=268+77*Math.cos(t*1.3)+shake*(rnd()-.5)
 let focus=p.clone().addScaledVector(f,103).add(V(0,162-85*T.MathUtils.smoothstep(t,3.5,4.3),0))
 let original=cam.quaternion.clone()
 cam.position.lerp(eye,weight);cam.lookAt(focus);cam.quaternion.slerp(original,1-weight)
 for(let skybox of [sky,hanSky,nySky])skybox?.position.copy(cam.position)
 return
 }
 if(!drive||!sequences.length)return
 let n=sequences.find(s=>s.a===beast)
 if(!n)return
 let weight=T.MathUtils.smoothstep(n.t,0,.96)*(1-T.MathUtils.smoothstep(n.t,3.85,4.89))
 let eye=n.p.clone().addScaledVector(n.f,-345).addScaledVector(V(n.f.z,0,-n.f.x),(n.k===1?-1:1)*(440+80*Math.cos(n.t*1.28)))
 eye.y+=n.k===1?301:226
 if(n.myth){
 let s=n.t/4.9,side=V(n.f.z,0,-n.f.x)
 if(n.k===0){
 eye.copy(n.p).addScaledVector(n.f,-610).addScaledVector(side,340*Math.cos(s*2))
 eye.y+=126+92*s
 }else if(n.k===1){
 eye.copy(n.p).addScaledVector(n.f,-420+188*s).addScaledVector(side,332+129*Math.sin(s*3))
 eye.y+=150+201*s
 }else{
 eye.copy(n.p).addScaledVector(n.f,-420).addScaledVector(side,236+291*s)
 eye.y+=138+261*s
 }
 }
 cam.position.lerp(eye,weight)
 let rot=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().lookAt(eye,n.p.clone().addScaledVector(n.f,-54).add(V(0,n.myth&&n.k===0?161:98,0)),upAxis))
 cam.quaternion.slerp(rot,weight)
}

const elites=[
 {name:'Ember',title:'Volcanic swordsman',color:'#ff8650',hp:1680,style:'Melee · Ground rupture',desc:'A swordsman clad in obsidian. His greatsword splits the ground and unleashes lava beneath the city.',moves:['Quick draw','Spin slash','Lava rift','Magma hammer','Flame rush','Falling blade','Eruption']},
 {name:'Nebula',title:'Star-eating ray',color:'#c998ff',hp:1370,style:'Aerial · Gravity control',desc:'Six wings carry this ray through spinning rings of light. It draws debris into a gravity field and crushes it.',moves:['Star barrage','Orbit slash','Sky strike','Gravity crush','Warp','Meteor fall','Star collapse']},
 {name:'Whiteout',title:'Nine-tailed ice fox',color:'#68edff',hp:1510,style:'Speed · Area freeze',desc:'A hunter that gathers frost in nine tails. It raises ice spikes and shatters rings of frost in succession.',moves:['Ice claw','Nine tails','Frost breath','Ice forest','Snow dash','Moon strike','Permafrost']},
 {name:'Raiden',title:'Storm dragon',color:'#69dcff',hp:1590,desc:'A sky dragon with five floating pearls. Lightning arcs between buildings before converging in the eye of the storm.',moves:['Storm fang','Thunder tail','Chain lightning','Bolt prison','Flash dash','Storm dive','Divine storm']},
 {name:'Scarlet',title:'Petal assassin',color:'#ff77ad',hp:1430,desc:'Six petal wings carry this hunter over the skyline. Twin scythes and razor petals slice the tops off towers.',moves:['Cross cut','Petal vortex','Petal flurry','Thorn field','Shadow cut','Petal dive','Full bloom']},
 {name:'Ironpeak',title:'Walking fortress',color:'#ffcf68',hp:1940,desc:'A giant turtle with hexagonal armor and a golden citadel. Six cannons rain shells on the city as it pounds the ground.',moves:['Armor ram','Broadside','Six-gun salvo','Quake','Rush fire','Earth slam','Thunder salvo']},
 {name:'Mugeuk',title:'Eclipse Sovereign',color:'#ffba64',hp:6000,desc:'Absorbs all military fire. Only player attacks penetrate its golden barrier.',moves:['Crescent Cut','Orbit Blades','Eclipse Ray','Gravity Lock','Flash Rush','Skyfall','End of the Sun']}
]
const abilityCodes=['fist','tail','beam','slam','rush','jump','special'],letters='JKLUIOH'
const commonMoves=['Punch','Tail sweep','Beam','Slam','Charge','Leap strike','Signature']
function bindMoves(type){
 let names=elites[type-12]?.moves||[...commonMoves.slice(0,6),signatureNames[type]]
 document.querySelectorAll('#moves button').forEach((el,i)=>{el.textContent=letters[i]+'　'+names[i];el.style.borderColor=elites[type-12]?.color||''})
}
// Bake static plates per joint. Keep hands, feathers, streamers and jaw articulated.
function driftingLights(root,k,uniforms){
 let geo=new T.BufferGeometry(),data=[]
 for(let i=0;i<115;i++)data.push(i,(i*53%115)/115,(i*37%113)/113)
 geo.setAttribute('position',new T.Float32BufferAttribute(data,3))
 let shader=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
 vertexShader:`uniform float clock,power,species; varying float intensity,kind;
 void main(){
 float i=position.x,f=position.y,t=clock*(1.+.3*power);
 float h=fract(position.z+t*(species<.5?.22:.096)+sin(i*5.)*.04);
 float theta=i*2.4+t*(.31+f*.27),r=39.+f*55.;
 vec3 p=vec3(sin(theta)*r,h*184.,cos(theta)*r);
 if(species>.5&&species<1.5){p.x*=1.62;p.y=141.+sin(h*6.283+i)*48.;p.z-=22.;}
 if(species>1.5){p.y=172.-h*171.;p.x*=1.45;p.z-=25.;}
 vec4 eye=modelViewMatrix*vec4(p,1.);
 gl_Position=projectionMatrix*eye;
 intensity=sin(h*3.14159)*(.63+.37*sin(i+clock*3.2));
 kind=species;
 gl_PointSize=clamp((4.+12.*f*f+power*8.)*490./max(1.,-eye.z),2.,38.);
 }`,
 fragmentShader:`uniform vec3 aura;varying float intensity,kind;
 void main(){
 vec2 q=gl_PointCoord-.5;float r=length(q);
 float rays=pow(max(0.,1.-abs(q.x*q.y)*120.),4.)*max(0.,1.-r*2.);
 float core=1.-smoothstep(.015,.123,length(q*vec2(kind<.5?1.59:1.,1.)));
 vec3 tint=kind<.5?vec3(1.,.42,.055):kind<1.5?vec3(.66,.51,1.):vec3(.49,.87,1.);
 gl_FragColor=vec4(tint+core*.34,intensity*(core+exp(-9.*r)*.62+rays*(kind<.5?.15:.85)));
 }`})
 let points=new T.Points(geo,shader);root.add(points);points.frustumCulled=false;points.raycast=()=>{}
}

function animeFinish(k,root,body,head,jaw,appendages,fans,skin,coat,metal,dark,shine,ice,line,ball,blade,weapon,white){
 const scarlet=basic(0xe63331),gold=basic(0xffbe4b),pearl=basic(0xfff2cf),shade=basic(0x202442),fire=basic(0xff6522),azure=basic(0x59f6ff)
 let flow=[],blinks=[]
 function strand(parent,path,material,rough=.008){return sculpt(parent,material,path,rough,12)}
 function kite(parent,material,pts){
 let geo=new T.BufferGeometry().setFromPoints(pts.map(p=>V(...p)))
 let indices=[];for(let j=1;j<pts.length-1;j++)indices.push(0,j,j+1)
 geo.setIndex(indices);geo.computeVertexNormals()
 return mesh(geo,material,parent)
 }
 function scarf(g,s,x,y,z,len,width,m,phase){
 let node=joint(g,x,y,z),chain=[]
 for(let i=0;i<7;i++){
 let w=width*(1-i/8),h=len/7
 let next=joint(node,0,0,i?-h:0)
 let far=i===6?.1:w*.9
 strand(next,[[0,0,1,w,1],[0,1,-h*.5,w*.94,.9],[0,0,-h,far,.6]],m)
 strand(next,[[w*.64,1,0,.45],[w*.62,1.9,-h*.5,.43],[far*.6,.8,-h,.28]],gold)
 chain.push(next);node=next
 }
 flow.push({s,chain,phase})
 }
 function gaze(s,x,y,z,w,tilt){
 let g=joint(head,s*x,y,z);g.rotation.z=tilt*s;g.rotation.y=s*.27
 let blink=joint(g)
 blinks.push(blink)
 ball(blink,dark,0,0,0,w,3.25,1.85)
 ball(blink,shine,0,.03,1,w*.8,1.92,1.5)
 ball(blink,k===2?shade:white,0,0,2.32,1.14,1.96,.54)
 ball(blink,white,-.71,.81,2.85,.63,.66,.4)
 strand(g,[[s*-w,.5,0,.06],[0,2.5,1,1],[s*w,2,.3,.9],[s*(w+4),4,0,.08]],dark)
 }
 if(k===0){
 // Mask, crown, articulated tassets and a split war banner.
 head.scale.set(1.14,1.13,1.12)
 for(let s of [-1,1]){
 gaze(s,7,2,14.3,6.5,.32)
 strand(head,[[s*1,4,16,2],[s*9,8,16,3.1],[s*19,14,10,1.9],[s*31,24,0,.05]],gold)
 strand(head,[[s*5,-6,16,2.7],[s*12,-7,16,2],[s*15,1,18,.1]],pearl)
 strand(head,[[s*1,1,16,1.2],[s*6,-6,16,1.5],[s*6,-15,18,.1]],scarlet)
 for(let j=0;j<6;j++){
 let y=7-j*4
 strand(head,[[s*12,y+4,6,4],[s*18,y,3,3.5],[s*(29-j),y-4,-9-j*2,.06]],j%2?coat:shade)
 }
 for(let j=0;j<5;j++){
 let x=s*(3+j*4)
 strand(head,[[x,11,-1,5],[x*1.25,27-j*2,-11,6],[x*1.8,36-j*3,-29,5],[x*2,47-j*6,-49,.04]],j%2?fire:scarlet)
 }
 for(let j=0;j<4;j++){
 let x=s*(7+j*6),y=-12-j
 kite(body,j%2?shade:coat,[[x-6,y,20],[x+6,y,20],[x*1.62+5,-44,25],[x*1.52,-51,26],[x*1.62-6,-44,25]])
 strand(body,[[x,y,21,.85],[x*1.32,-33,24,.8],[x*1.52,-49,27,.1]],gold)
 }
 for(let i=0;i<3;i++){
 let y=22-i*7
 strand(body,[[s*5,y,24,1.7],[s*22,y+4,19,2.8],[s*35,y+13,9,.16]],gold)
 strand(body,[[s*2,y,-18,1.4],[s*21,y+7,-16,2.1],[s*32,y+15,-12,.1]],fire)
 }
 scarf(body,s,s*23,33,-12,131,10,scarlet,s*1.7)
 }
 for(let {arm,leg,s} of appendages){
 leg.scale.set(1.07,1.16,1.08)
 for(let j=0;j<4;j++){
 let y=14-j*6
 strand(arm,[[s*-9,y,11,5,5],[s*13,y+2,14,7,6],[s*25,y+4,10,4],[s*(44-j*5),y+11-j*2,-8,.14]],j%2?shade:coat)
 strand(arm,[[s*-6,y-3,15,.85],[s*15,y-3,20,1.5],[s*29,y+1,11,1],[s*(44-j*5),y+11-j*2,-8,.1]],gold)
 }
 strand(arm,[[0,14,0,8],[s*25,29,-7,6],[s*42,54,-19,.03]],dark)
 strand(arm,[[0,16,6,1],[s*25,31,-2,1.7],[s*42,54,-19,.06]],fire)
 }
 for(let s of [-1,1]){
 strand(body,[[s*12,-26,0,7],[s*18,-41,3,8],[s*20,-64,14,4],[s*19,-74,16,.7]],shade)
 strand(body,[[s*10,-15,-11,3],[s*19,-28,-18,6],[s*25,-57,-22,2],[s*19,-76,-31,.06]],scarlet)
 }
 for(let i=0;i<7;i++)ball(body,gold,(i-3)*6,-11,16-Math.abs(i-3),1.45,1.45,1.45)
 for(let s of [-1,1]){
 strand(weapon,[[s*4,-6,19,1.5],[s*5,-6,44,1.3],[s*3,1,88,1],[0,16,117,.08]],pearl)
 strand(weapon,[[0,0,14,3],[s*7,16,14,3],[s*10,23,24,.1]],gold)
 }
 blade(weapon,fire,[0,1,-23],[0,1,-40],5,4)
 blade(head,fire,[0,-2,18],[0,32,13],3,3)
 }
 if(k===1){
 // Mantle fins and layered luminous gill slits.
 for(let s of [-1,1]){
 gaze(s,13,1,12,7,.19)
 strand(head,[[s*4,1,12,3],[s*13,11,12,4],[s*23,15,3,2],[s*47,27,-21,.01]],gold)
 strand(head,[[s*2,-1,12,2],[s*16,-5,13,2.5],[s*37,-1,7,.1]],azure)
 strand(head,[[s*10,2,8,5],[s*24,0,21,4],[s*28,4,49,2],[s*13,18,73,.12]],coat)
 strand(head,[[s*14,4,12,1.1],[s*25,3,23,1.4],[s*28,6,49,.8],[s*13,18,73,.05]],shine)
 for(let j=0;j<6;j++){
 let z=15-j*7
 strand(body,[[s*6,18,z,1.1],[s*18,16,z-5,2],[s*35,8,z-8,.2]],j%2?gold:azure)
 }
 scarf(body,s,s*14,4,-43,175,5,coat,s)
 }
 for(let {s,j,wing} of fans){
 let l=138-j*28
 for(let n=0;n<10;n++){
 let u=n/11,x=l*u,y=Math.sin(u*3.84)*12,z=-18*u
 let end=[s*(x+40),y-4,-77+u*14-j*6]
 strand(wing,[[s*x,y+7,z,6,3],[s*(x+12),y+5,z-29,9,4],[s*(x+23),y-3,z-48,6,2],end.concat(.04)],n%2?skin:coat)
 strand(wing,[[s*(x+4),y+12,z,1.05],[s*(x+15),y+7,z-29,.91],[s*(x+23),y,z-48,.68],end.concat(.08)],n%4===0?gold:shine)
 if(n%2===0)ball(wing,white,s*(x+12),y+12,z-17,1.1,1,1.3)
 }
 strand(wing,[[0,11,16,1.7],[s*l*.38,23,16,2],[s*l*.75,14,-5,1.6],[s*l*1.12,24,-62,.07]],azure)
 }
 for(let j=0;j<7;j++)blade(body,j%2?gold:ice,[0,13,22-j*10],[0,52-j*3,-11-j*10],5,8)
 }
 if(k===2){
 // Swept fur locks, lacquer markings, and a braided collar.
 for(let s of [-1,1]){
 gaze(s,11,4,15.7,6,.27)
 strand(head,[[s*3,6,19,.12],[s*10,11,16,1.5],[s*18,14,9,.12]],scarlet)
 strand(head,[[s*9,0,19,.1],[s*14,-2,14,1.36],[s*22,2,7,.1]],scarlet)
 strand(head,[[s*7,12,2,6],[s*16,26,-1,7],[s*23,43,-8,.05]],skin)
 strand(head,[[s*12,16,6,3],[s*18,28,3,3.4],[s*23,40,-6,.04]],shade)
 for(let j=0;j<5;j++){
 let y=8-j*4
 strand(head,[[s*13,y,9,4],[s*24,y+2,6,5],[s*(39-j*2),y+9-j*2,-10,.08]],j===2?coat:skin)
 }
 for(let j=0;j<8;j++){
 let z=30-j*4
 strand(body,[[s*7,13,z,6],[s*19,16,z-5,9],[s*28,22,z-14,6],[s*(36-j),32-j,-22-j*4,.12]],j%3===0?coat:skin)
 }
 strand(body,[[0,-11,53,2.6],[s*19,-5,45,2.6],[s*26,11,35,2.8],[s*14,30,17,2.7],[0,32,12,2.5]],scarlet)
 scarf(body,s,s*20,12,32,93,4.5,scarlet,s*2)
 for(let j=0;j<3;j++)strand(head,[[s*8,-5,22,.19],[s*18,-5+j*2,25,.15],[s*33,-7+j*3,22,.05]],white)
 }
 ball(body,gold,0,-15,53,5.8,6,5);ball(body,dark,0,-18,57,1.3,1.4,1)
 strand(head,[[0,6,20,.12],[0,12,18,2.5],[0,18,14,.1]],scarlet)
 for(let {tail,tip,j} of fans){
 for(let s of [-1,1]){
 for(let n=0;n<3;n++){
 let x=6+n*2,y=n*12
 strand(tip,[[s*x,y,-4-y*.38,5],[s*(x+6),y+15,-14-y*.36,6],[s*(x+8),y+26,-16-y*.38,4],[s*(x+12),y+40,-24-y*.32,.02]],n===1?coat:skin)
 }
 strand(tip,[[s*9,21,-5,1.2],[s*8,44,-13,1.7],[s*2,69,-30,.02]],azure)
 }
 let curl=13*Math.sin(2.45*j+.9)
 strand(tip,[[0,43,-24,9],[0,62,-32,10],[curl,75,-38,6],[curl*.7,89+5*Math.cos(j*3),-55,.02]],ice)
 strand(tip,[[0,38,-15,1.5],[0,62,-22,2],[curl,75,-32,.7],[curl*.7,89+5*Math.cos(j*3),-55,.02]],white)
 for(let s of [-1,1])strand(tip,[[s*8,30,-18,5],[s*11,49,-19,6],[s*13,59,-30,3],[s*19+curl,73,-38,.01]],s<0?coat:skin)
 }
 }
 let palette=[
 [0x232137,0x672932,0xef7927,0x0c1121,0xff6721,0xff4516,0xffffd8],
 [0x21194f,0x5740ab,0xf3b451,0x111431,0xb98bff,0x879dff,0xfff9ec],
 [0xe6f2ff,0x539adf,0x244d94,0x101838,0x32ebff,0x46dafa,0xffffff]
 ][k].concat([0xe62e35,0xffbc49,0xffefd5,0x282741,0xff5b1c,0x69faff])
 let mats=[skin,coat,metal,dark,shine,ice,white,scarlet,gold,pearl,shade,fire,azure]
 return bakeInk(root,k,mats,palette,flow,blinks)
}
function bakeInk(root,k,mats,palette,flow,blinks,regularColor){
 let cel=inkMaterial(k)
 const buckets=new Map()
 root.traverse(o=>{
 if(!o.isMesh)return
 let id=mats.indexOf(o.material)
 if(id<0)return
 if(!buckets.has(o.parent))buckets.set(o.parent,[])
 buckets.get(o.parent).push([o,id])
 })
 for(let [parent,list] of buckets){
 let xyz=[],norm=[],rgb=[],ids=[],indices=[]
 for(let [o,id] of list){
 o.updateMatrix()
 let geo=o.geometry,attr=geo.attributes.position,nn=geo.attributes.normal,base=xyz.length/3,normalMatrix=new T.Matrix3().getNormalMatrix(o.matrix)
 let col=new T.Color(palette[id]).convertLinearToSRGB()
 for(let j=0;j<attr.count;j++){
 let p=V().fromBufferAttribute(attr,j).applyMatrix4(o.matrix),n=V().fromBufferAttribute(nn,j).applyMatrix3(normalMatrix)
 xyz.push(p.x,p.y,p.z);norm.push(n.x,n.y,n.z);rgb.push(col.r,col.g,col.b);ids.push(id)
 }
 for(let i=0;i<(geo.index?.count??attr.count);i++)indices.push(base+(geo.index?geo.index.getX(i):i))
 parent.remove(o)
 }
 let geo=new T.BufferGeometry()
 for(let [name,values,num] of [['position',xyz,3],['normal',norm,3],['baseColor',rgb,3],['inkType',ids,1]])geo.setAttribute(name,new T.Float32BufferAttribute(values,num))
 geo.setIndex(indices)
 let painted=mesh(geo,cel.paint,parent);painted.castShadow=true
 let outline=mesh(geo,cel.ink,parent);outline.raycast=()=>{};outline.renderOrder=1
 }
 if(regularColor){
 cel.uniforms.aura.value.set(regularColor).convertLinearToSRGB()
 cel.uniforms.species.value=3
 }else driftingLights(root,k,cel.uniforms)
 return {flow,blinks,cel}
}
function inkMaterial(k){
 let uniforms={clock:{value:0},power:{value:0},aura:{value:new T.Color([0xff5422,0x9e6bff,0x25dfff][k]).convertLinearToSRGB()},species:{value:k}}
 let paint=new T.ShaderMaterial({uniforms,side:T.DoubleSide,
 vertexShader:`attribute vec3 baseColor;attribute float inkType;varying vec3 c,n,p,v;varying float id;
 void main(){c=baseColor;id=inkType;p=position;n=normalMatrix*normal;vec4 view=modelViewMatrix*vec4(position,1.);v=-view.xyz;gl_Position=projectionMatrix*view;}`,
 fragmentShader:`uniform float clock,power,species;uniform vec3 aura;
 varying vec3 c,n,p,v;varying float id;
 void main(){
 vec3 N=normalize(n)*(gl_FrontFacing?1.:-1.),V=normalize(v);
 float lit=dot(N,normalize(vec3(-.49,.79,.42)));
 float edge=1.-max(0.,dot(N,V));
 float metal=1.-step(.3,min(abs(id-2.),abs(id-8.)));
 float glow=1.-step(.3,min(min(abs(id-4.),abs(id-6.)),min(abs(id-11.),abs(id-12.))));
 float ice=1.-step(.3,abs(id-5.));
 vec3 shade=species<.5?vec3(.42,.25,.49):species<1.5?vec3(.47,.34,.72):vec3(.43,.57,.82);
 vec3 col=c*mix(shade,vec3(.79,.78,.91),smoothstep(-.13,-.07,lit));
 col=mix(col,c,smoothstep(.39,.44,lit));
 col+=vec3(1.,.95,.85)*smoothstep(.81,.84,lit)*(.075+.19*metal);
 float spec=dot(N,normalize(vec3(-.48,.81,.5)+V));
 col+=smoothstep(.84,.87,spec)*(.055+.21*metal+.17*ice);
 col+=smoothstep(.958,.966,spec)*(.12+.48*metal+.4*ice);
 if(species<.5&&id<1.5){
 float cut=abs(sin(p.y*.57+sin(p.x*.49)*2.+sin(p.z*.86)+.34*sin(p.x*2.)));
 col+=vec3(1.,.25,.022)*(1.-smoothstep(.014,.06,cut))*(.45+.35*sin(p.x*.16+clock));
 }
 if(species>.5&&species<1.5&&id<1.5){
 vec3 g=p*.56;float light=fract(sin(dot(floor(g),vec3(53.13,77.81,4.72)))*14375.965);
 float star=step(.89,light)*(1.-smoothstep(.07,.31,length(fract(g)-.5)));
 col+=vec3(.69,.9,1.)*star*(.68+.32*sin(clock*3.+light*79.));
 col+=vec3(.16,.021,.24)*(.5+.5*sin(p.x*.13+p.z*.16+clock));
 }
 if(species>1.5&&id<1.5){
 col=mix(col,col*vec3(.49,.72,.94),smoothstep(.18,.7,edge)*.52);
 col+=vec3(.02,.07,.1)*smoothstep(.58,.91,edge);
 }
 if(species>1.5&&species<2.5&&ice>.5)col=mix(col,vec3(.13,.37,.92),smoothstep(52.,85.,p.y)*.75);
 if(species>.5&&species<1.5&&id<1.5){
 float arc=sin(p.x*.046+p.z*.061-clock*.92);
 col+=vec3(.065,.2,.32)*smoothstep(.73,1.,arc);
 }
 col=mix(col,c*(1.14+.12*sin(clock*3.+p.y*.17))+vec3(.11,.08,.06),glow);
 col+=aura*(.36+.45*power)*smoothstep(.69,.76,edge);
 col+=vec3(.99,.94,1.)*smoothstep(.83,.89,edge)*smoothstep(-.2,.35,N.y);
 col+=aura*power*(.085+.35*glow);
 gl_FragColor=vec4(col,1.);
 }`})
 let ink=new T.ShaderMaterial({side:T.BackSide,
 vertexShader:`attribute float inkType;
 void main(){vec4 p=modelViewMatrix*vec4(position,1.);
 vec3 d=normalize(normalMatrix*normal);
 float width=clamp(-p.z*.00112,.15,.82)*(inkType>3.5?.39:1.);
 p.xyz+=d*width;p.z-=width*.67;gl_Position=projectionMatrix*p;}`,
 fragmentShader:`void main(){gl_FragColor=vec4(.032,.035,.094,1.);}`})
 return {paint,ink,uniforms}
}
function animateInk(a,t,u,move){
 let {flow,blinks,cel}=a.art
 cel.uniforms.clock.value=t;cel.uniforms.power.value=move<0?0:Math.sin(u*Math.PI)*(move===6?1:.5)
 let close=Math.pow(Math.max(0,Math.cos(t*1.51+1.2)),230)
 for(let b of blinks)b.scale.y=1-.94*close
 for(let {chain,s,phase} of flow)chain.forEach((o,i)=>{
 let tick=t*3.6-i*.74+phase
 o.rotation.set((i?0:.14)+.18*Math.sin(tick),s*(i===0?-.86:.136*Math.cos(tick*.74)),.23*Math.sin(tick*.91))
 })
}

function mythModel(type){
 const k=type-15,root=joint(scene),body=joint(root),head=joint(body),jaw=joint(head,0,-6,5)
 const parts=[],blinks=[],flow=[],mats=Array.from({length:13},()=>basic(0xffffff))
 const [skin,coat,gold,black,light,gem,white,red,trim,ivory,deep,flare,aqua]=mats
 const palette=[
 [0x173470,0x176cc6,0xffbd32,0x081630,0x65faff,0x52bfff,0xffffee,0xec384a,0xffed86,0xf9ebbc,0x13234a,0xffbe1f,0x4feaff],
 [0x063738,0x11ad86,0xffc975,0x220d31,0xff86bf,0xf63787,0xfff9cd,0xae1145,0xffdd99,0xffeff6,0x562050,0xfa4679,0x5fffc4],
 [0x263434,0x49736a,0xd1954b,0x0f1722,0xfed250,0x22a289,0xfff6cb,0xa1432a,0xf6c466,0xebe3c9,0x202536,0xff6610,0x56ffe0]
 ][k]
 const tint=new T.Color(elites[type-12].color).getHex()
 function oval(g,m,x,y,z,w,h,d,rx=0,rz=0){let o=mesh(sphere,m,g);o.position.set(x,y,z);o.rotation.set(rx,0,rz);o.scale.set(w,h,d);return o}
 function arc(g,m,...p){return sculpt(g,m,p,.008,10)}
 function tube(g,m,x,y,z,w,r,h,n=8){let o=mesh(new T.CylinderGeometry(w,r,h,n),m,g);o.position.set(x,y,z);return o}
 function spike(g,m,a,b,w,d=w){let dir=V(...b).sub(V(...a)),o=mesh(gemGeo,m,g);o.position.copy(V(...a)).lerp(V(...b),.5);o.scale.set(w,dir.length()/2,d);o.quaternion.setFromUnitVectors(upAxis,dir.normalize());return o}
 function eye(s,x,y,z,w){
 let o=joint(head,x*s,y,z);o.rotation.set(0,s*.32,s*.34);blinks.push(o)
 oval(o,black,0,0,0,w,4,3);oval(o,light,0,0,1.8,w*.8,2.5,2);oval(o,white,0,0,3.5,1.26,2.26,1)
 arc(o,gold,[-s*w,1,0,.3],[0,4,1.5,1.4],[s*(w+5),5,-1,.09])
 }
 if(k===0){
 head.position.set(0,8,17)
 oval(body,coat,0,0,-4,21,21,25);oval(head,skin,0,0,0,23,19,25)
 arc(head,coat,[0,1,4,18,13],[0,-2,20,14,8],[0,-5,37,12,6])
 oval(head,deep,0,-4,36,12,5,6);oval(jaw,red,0,-4,17,12,5,16)
 for(let s of [-1,1]){
 eye(s,14,6,18,8)
 arc(head,white,[s*5,8,17,1],[s*17,13,15,3],[s*29,20,0,.1])
 oval(head,black,6*s,-2,40,3,2,2)
 arc(head,gold,[s*12,11,0,6],[s*27,27,-10,4],[s*33,39,-25,3],[s*32,58,-36,.1])
 for(let i=0;i<3;i++)arc(head,trim,[s*(20+i*5),20+i*8,-7-i*7,3],[s*(30+i*5),26+i*8,-5-i*7,2],[s*(36+i*4),39+i*8,-11-i*7,.08])
 for(let j=0;j<6;j++){
 arc(head,j%2?white:gem,[s*9,10-j*3,1,7],[s*27,16-j*5,-6,6],[s*(33+j),28-j*7,-29,.08])
 spike(head,ivory,[s*10,-6,35-j*3],[s*10,-11-(j%3)*3,36-j*3],1.75)
 }
 let whiskers=joint(head,s*10,-3,34)
 arc(whiskers,trim,[0,0,0,1.4],[s*26,0,8,1],[s*51,13,5,.9],[s*79,3,-20,.1])
 parts.push({whiskers,s})
 }
 for(let j=-2;j<=2;j++)arc(jaw,white,[j*3,-6,25,3],[j*5,-19,22,2.5],[j*6,-36+Math.abs(j)*5,13,.05])
 for(let j=0;j<30;j++){
 let g=joint(root),r=19*(1-(j/34)**2)
 oval(g,skin,0,0,0,r,r,r+9);oval(g,ivory,0,-r*.61,0,r*.78,r*.46,r+4)
 for(let s of [-1,1]){
 arc(g,j%3?coat:gold,[0,r*.72,7,r*.26],[s*r*.69,r*.69,1,r*.24],[s*r*1.21,0,-11,.1])
 spike(g,gem,[s*r*.65,r*.22,3],[s*r*1.29,r*.55,-18],r*.31)
 }
 arc(g,j%2?white:light,[0,r*.68,5,r*.32],[0,r*1.3,-4,r*.31],[0,r*1.56,-19,.1])
 if(j===4||j===17)for(let s of [-1,1]){
 arc(g,coat,[s*8,0,0,8],[s*26,-13,-10,7],[s*32,-26,9,5])
 for(let n=-1;n<=1;n++)spike(g,gold,[s*31+n*3,-23,7],[s*32+n*9,-31,23],3.6)
 }
 if(j===29)for(let i=-2;i<=2;i++)arc(g,i%2?gold:light,[0,0,0,5],[i*8,5,-22,5],[i*14,10,-47,.1])
 parts.push({g,j})
 }
 for(let j=0;j<5;j++){
 let orb=joint(root);oval(orb,light,0,0,0,6,6,6)
 mesh(new T.TorusGeometry(9,.82,6,32),gold,orb);parts.push({orb,j})
 }
 }
 if(k===1){
 head.position.set(0,29,9)
 arc(body,skin,[0,-37,-24,12],[0,-9,0,8],[0,12,5,18],[0,28,6,8])
 oval(head,coat,0,0,0,15,15,15)
 for(let s of [-1,1]){
 eye(s,9,2,11,7)
 arc(head,gold,[s*3,10,5,2],[s*14,34,2,1.4],[s*34,44,-8,.1])
 spike(jaw,ivory,[s*10,2,5],[s*3,-9,10],3)
 for(let j=0;j<4;j++){
 arc(head,j%2?gem:ivory,[s*6,4,4,4],[s*(14+j*2),12+j*2,1,4],[s*(29-j*3),16+j*6,-12,.2])
 arc(body,j%2?red:gem,[s*5,-12,0,5],[s*(16+j*4),-24,-j*7,8],[s*(33+j*3),-51,-26-j*7,.2])
 }
 let arm=joint(body,s*16,13,3),hook=joint(arm,s*26,-25,11)
 arc(arm,coat,[0,0,0,8],[s*26,-13,3,6],[s*26,-25,11,8])
 arc(hook,skin,[0,0,0,7],[s*20,26,11,7],[s*16,58,27,6],[s*-16,85,44,.1])
 arc(hook,ivory,[0,0,0,4],[s*12,26,13,8],[s*10,56,28,5],[s*-16,85,44,.1])
 arc(hook,light,[0,1,3,1.6],[s*5,28,15,2],[s*6,54,31,2],[s*-16,85,44,.1])
 parts.push({arm,hook,s})
 for(let j=0;j<2;j++){
 let leg=joint(body,11*s,-18,-8-j*12)
 arc(leg,skin,[0,0,0,6],[s*21,4,15-j*28,5],[s*30,-25,7-j*28,3],[s*41,-58,21-j*39,.15])
 spike(leg,gold,[s*15,-1,9-j*24],[s*30,16,16-j*36],5)
 parts.push({leg,s,j})
 }
 for(let j=0;j<3;j++){
 let wing=joint(body,8*s,10,-7)
 let L=117-j*15,W=32-j*4
 for(let [m,h,w,l] of [[deep,0,W,L],[gem,2,W-3,L-5],[light,4,W*.72,L*.83],[ivory,6,W*.44,L*.64]]){
 arc(wing,m,[0,0,h,1,1],[s*l*.42,13,h,2,w*.6],[s*l*.75,21,h,2,w],[s*l,34,h,.08])
 }
 for(let n=0;n<5;n++){
 let y=22+(n-2)*W*.3
 arc(wing,trim,[s*12,4,8,.4],[s*L*.45,11+(n-2)*3,9,.54],[s*L*.79,y,7,.3])
 }
 oval(wing,deep,s*L*.73,21,7,11,13,2);oval(wing,trim,s*L*.73,21,9,8,10,1);oval(wing,aqua,s*L*.73,21,10,4,7,1)
 parts.push({wing,j,s})
 }
 }
 spike(body,trim,[0,-4,15],[0,26,19],8,4);spike(body,aqua,[0,2,20],[0,21,22],5,3)
 }
 if(k===2){
 head.position.set(0,2,59)
 oval(body,skin,0,0,0,68,42,72);oval(head,coat,0,0,0,24,19,28)
 oval(jaw,deep,0,-6,13,18,8,19)
 for(let s of [-1,1]){
 eye(s,16,4,20,9)
 arc(head,gold,[s*4,9,25,2],[s*14,12,18,3],[s*27,13,0,.1])
 for(let j=0;j<4;j++)arc(head,ivory,[s*10,-8,14-j*4,4],[s*19,-14,11-j*4,3],[s*25,-22,0-j*4,.1])
 for(let j=0;j<3;j++)spike(head,j===1?trim:gold,[s*15,6-j*6,14],[s*34,16-j*10,-13],6)
 spike(jaw,ivory,[13*s,-7,21],[20*s,10,28],5)
 for(let j=0;j<2;j++){
 let leg=joint(body,s*45,-8,j?-38:39)
 for(let i=0;i<4;i++)tube(leg,i===2?gold:skin,0,-i*10,0,18+i,21+i,14)
 for(let n=-1;n<=1;n++)spike(leg,ivory,[n*10,-31,9],[n*14,-40,35],7)
 parts.push({leg,s,j})
 }
 }
 for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){
 let x=i*30+(Math.abs(j)%2)*15,z=j*27,r=Math.hypot(x,z)
 if(r>66)continue
 let g=joint(body,x,45-r*r*.007,z);g.rotation.set(z*.011,0,-x*.011)
 tube(g,gold,0,0,0,19,21,6,6);tube(g,coat,0,6,0,16,19,7,6);tube(g,deep,0,11,0,11,15,5,6)
 tube(g,aqua,0,14,0,6,10,2,6);tube(g,coat,0,15,0,4.5,5.5,2,6)
 }
 for(let j=0;j<6;j++){
 let s=j%2?1:-1,i=Math.floor(j/2),gun=joint(body,s*(19+i*17),57-i*7,-8-i*13)
 tube(gun,gold,0,-7,0,10,13,16)
 let barrel=joint(gun)
 for(let [z,r,l,m] of [[5,10,28,skin],[20,9,7,gold],[40,6,36,deep],[59,8,13,coat],[66,8,3,trim],[68,6,2,black],[69,3,2,flare]]){
 tube(barrel,m,0,0,z,r,r,l,10).rotation.x=Math.PI/2
 }
 parts.push({barrel,s,j})
 }
 for(let i=0;i<3;i++){
 let y=61+i*15
 box(0,y,-45,35-i*6,14,19,red,body)
 box(0,y+2,-45,36-i*6,4,20,light,body)
 tube(body,deep,0,y+10,-45,8,33-i*4,11,4).rotation.y=.785
 tube(body,gold,0,y+5,-45,33-i*4,34-i*4,2,4).rotation.y=.785
 for(let sx of [-1,1])for(let sz of [-1,1]){let w=22-i*3;arc(body,trim,[sx*(w-9),y+5,-45+sz*(w-9),1.1],[sx*w,y+6,-45+sz*w,1.4],[sx*(w+5),y+12,-45+sz*(w+5),.12])}
 }
 spike(body,trim,[0,98,-45],[0,138,-45],5)
 }
 root.visible=false
 let art=bakeInk(root,k===0?2:k===1?1:0,mats,palette,flow,blinks)
 art.cel.uniforms.aura.value.set(tint).convertLinearToSRGB()
 return {art,root,body,head,jaw,parts,tint,base:[147,77,49][k]}
}
function mythPose(a,t,walk,m,u){
 let k=a.type-15,hit=Math.exp(-((u-.58)**2)*46),wind=Math.sin(Math.PI*Math.min(1,u*2)),power=m===6?Math.sin(Math.PI*u):0
 animateInk(a,t,u,m)
 let bob=Math.sin(t*2.7),step=Math.sin(walk)
 a.body.position.y=a.base+bob*(k===0?10:2)+power*(k===2?4:36)+(m===5?76*Math.sin(Math.PI*Math.min(1,u/.65)):0)-hit*(m===3?24:7)
 a.body.rotation.set(hit*.23-.18*wind,m===1?6.283*T.MathUtils.smoothstep(u,.14,.84):.06*step,step*.044)
 a.head.rotation.set(.11*bob+hit*.34-.24*power,.2*Math.sin(t*1.6),0)
 a.jaw.rotation.x=.13+.61*hit+.34*power
 function coil(j){
 let yaw=j*.237+.19*Math.sin(t*1.4-j*.23),w=81+10*Math.sin(t+j*.13)
 return V(Math.sin(yaw)*w-22*Math.sin(t*1.4),a.body.position.y-j*3.85+24*Math.sin(j*.36+t)*Math.min(1,j*.18),-16+w*(Math.cos(yaw)-1))
 }
 for(let {g,j,s,leg,wing,arm,hook,whiskers,orb,barrel} of a.parts){
 if(g){g.position.copy(coil(j));g.quaternion.setFromRotationMatrix(new T.Matrix4().lookAt(coil(j-.25),coil(j+.25),upAxis))}
 if(whiskers)whiskers.rotation.z=s*.24*Math.sin(t*3)
 if(orb){let angle=1.25664*j+t*1.6;orb.position.set(Math.cos(angle)*103,95+Math.sin(angle)*58,Math.sin(angle)*100-60);orb.rotation.y=t*2+j}
 if(wing)wing.rotation.set(.1,s*(.29+.31*Math.sin(t*4.4-j*.37)+power*.4),s*(.76-j*.84+Math.sin(t*2+j)*.08))
 if(arm){arm.rotation.set(-wind-.78*hit,0,s*(.48+.49*wind));hook.rotation.set(hit*2.28-.61*wind,-s*(.23+hit*1.4),s*(-.39+wind*.54-hit*.44))}
 if(leg)leg.rotation.x=step*.31*s*(j?1:-1)
 if(barrel){
 let recoil=Math.exp(-((u-.36-j*.075)**2)*480)
 barrel.rotation.set(-.19-.13*Math.sin(t*1.8+j*.3)-power*.48,s*(.06+.04*j)*(.6+power),0)
 barrel.position.z=-13*recoil
 }
 }
}
const squall={strength:0,hold:0,flash:0,time:0,center:V(),clouds:[],light:new T.PointLight(0x91dfff,0,760)}
scene.add(squall.light)
const cloudNoise=new T.DataTexture(Uint8Array.from({length:256*256},()=>Math.floor(Math.random()*256)),256,256,T.RedFormat)
cloudNoise.magFilter=cloudNoise.minFilter=T.LinearFilter;cloudNoise.wrapS=cloudNoise.wrapT=T.RepeatWrapping;cloudNoise.needsUpdate=true
const stormSky=mesh(new T.SphereGeometry(3300,42,26),new T.ShaderMaterial({
 uniforms:{noiseTex:{value:cloudNoise},wind:{value:0},density:{value:0},lightning:{value:0}},
 transparent:true,depthWrite:false,side:T.BackSide,
 vertexShader:`varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 dir;uniform sampler2D noiseTex;uniform float wind,density,lightning;
 float skyField(vec2 p){
 float h=0.,a=.54;
 for(int i=0;i<6;i++){
 h+=a*texture2D(noiseTex,p/256.).r;
 p=mat2(1.57,1.21,-1.21,1.57)*p+vec2(7.3,wind*.16);
 a*=.5;}
 return h;}
 void main(){
 vec3 d=normalize(dir);vec2 p=d.xz/(.24+max(-.14,d.y))*3.6;
 p+=vec2(wind*.29,wind*.07)+normalize(p+.001)*(1.-density)*7.;
 float n=skyField(p),billow=skyField(p+vec2(n*2.,n*3.));
 float height=smoothstep(-.18,.19,d.y);
 vec3 col=mix(vec3(.26,.32,.42),vec3(.015,.025,.065),height);
 col+=vec3(.23,.24,.32)*(1.-smoothstep(.16,.75,billow));
 col+=lightning*vec3(.47,.67,1.)*smoothstep(.16,.64,n);
 col=mix(vec3(.35,.42,.53),col,smoothstep(-.1,.085,d.y));gl_FragColor=vec4(col,smoothstep(.0,.47,density+n*.41-.32)*smoothstep(-.22,.01,d.y));
 }`
}))
stormSky.visible=false;stormSky.renderOrder=-8;stormSky.frustumCulled=false
function stormCall(center,ult){
 let s=squall
 if(!s.clouds.length)for(let j=0;j<42;j++){
 let o=new T.Sprite(new T.SpriteMaterial({map:smokeMap,transparent:true,depthWrite:false,fog:false,rotation:j*2.4}))
 o.visible=false;scene.add(o);o.renderOrder=-5;s.clouds.push(o)
 }
 if(s.strength<.1)play(310,46,2.6,.22,'noise')
 s.center.copy(center);s.hold=Math.max(s.hold,ult?4.65:2.75)
}
function weatherStep(dt){
 let s=squall;s.hold-=dt;s.time+=dt;s.flash*=Math.exp(-dt*10)
 s.strength=T.MathUtils.clamp(s.strength+(s.hold>0?dt*1.16:-dt*.58),0,1)
 let active=s.strength>0
 stormSky.visible=active;stormSky.position.copy(cam.position)
 let uniforms=stormSky.material.uniforms
 uniforms.wind.value=s.time;uniforms.density.value=s.strength;uniforms.lightning.value=s.flash
 s.light.intensity=1280000*s.flash
 for(let j=0;j<s.clouds.length;j++){
 let o=s.clouds[j];o.visible=active;if(!active)continue
 let a=j*2.4+s.time*(.105+.02*(j%3)),d=94+j%11*37+510*(1-s.strength)
 let x=s.center.x+Math.sin(a)*d,z=s.center.z+Math.cos(a)*d
 o.position.set(x,351+Math.sin(j*8)*36+d*.04,z)
 let w=333+104*Math.cos(j)
 o.scale.set(w,w*.49,1)
 o.material.color.set(j%3===0?0x303452:0x171d36).lerp(new T.Color(0xafddff),s.flash*Math.max(0,1-o.position.distanceTo(s.light.position)/550))
 o.material.opacity=s.strength*.89*T.MathUtils.smoothstep(o.position.distanceTo(cam.position),145,320)
 }
}
function renderWeather(){
 let s=squall
 if(!s.strength)return renderWorld()
 let power=sun.intensity,ambient=scene.children.find(o=>o.isHemisphereLight),light=ambient.intensity,fog=scene.fog.color.clone()
 sun.intensity*=1-.74*s.strength+.95*s.flash;ambient.intensity*=1-.6*s.strength+.7*s.flash
 scene.fog.color.lerp(new T.Color(0x252d50),s.strength*.83)
 renderWorld()
 sun.intensity=power;ambient.intensity=light;scene.fog.color.copy(fog)
}
function lightning(start,end,color,w){
 // Tapered ribbons with forked streamers, batched into a core and corona.
 let core=[],halo=[],view=cam.position.clone().sub(end).normalize()
 function path(a,b,width,depth){
 let segments=depth?Math.max(4,Math.ceil(a.distanceTo(b)/9)):Math.max(10,Math.ceil(a.distanceTo(b)/12))
 let prev=a,axis=b.clone().sub(a).normalize().cross(view).normalize()
 for(let j=1;j<=segments;j++){
 let f=j/segments,q=a.clone().lerp(b,f)
 if(j<segments)q.addScaledVector(axis,(Math.sin(f*19)*8+rnd()*20-10)*(depth?.47:1)).add(V(rnd()*9-4.5,rnd()*5-2.5,rnd()*8-4))
 let r=width*(1-f*(depth?.98:.48))
 for(let list of [core,halo]){
 let h=r*(list===core?.47:2.28)
 for(let [p,v] of [[prev,1],[prev,-1],[q,1],[q,1],[prev,-1],[q,-1]])list.push(p.x+axis.x*h*v,p.y+axis.y*h*v,p.z+axis.z*h*v)
 }
 if(!depth&&j%4===2&&j<segments-2){
 let branch=q.clone().addScaledVector(axis,(rnd()<.5?-1:1)*(35+rnd()*72));branch.y-=27+rnd()*54
 path(q,branch,r*.38,1)
 }
 prev=q
 }}
 path(start,end,w,0)
 for(let list of [core,halo]){
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(list,3))
 let o=effect(geo,list===core?0xeeffff:color,V(),1,list===core?.32:.21)
 o.userData.trail=true;o.material.fog=false;o.material.blending=T.AdditiveBlending
 if(list===halo)o.material.color.multiplyScalar(.41)
 }
 squall.light.position.copy(end).add(V(0,105,0));squall.flash=Math.max(squall.flash,w>7?.97:.39)
 flareAt(end,2,64+w*5,.37)
 if(w>=5){play(110,24,1.25,.28,'triangle');play(2700,54,1.21,.27,'noise')}
}
function bladePass(a,u,m){
 let ult=m===6,t=ult?(u*3)%1:u
 if(t<.13||t>.9){a.edges=null;return}
 let swing=T.MathUtils.smoothstep(t,.19,.81),prev=a.edges||[],edges=[]
 for(let {hook,s} of a.parts.filter(o=>o.hook)){
 let start=hook.getWorldPosition(V()),yaw=a.root.rotation.y+s*(1.29-2.25*swing)+(m===1?swing*6.283:0)
 let goal=V(Math.sin(yaw)*83,(ult?6:2)-start.y,Math.cos(yaw)*83).normalize()
 let local=V(-16*s,85,44).normalize()
 hook.quaternion.copy(hook.parent.getWorldQuaternion(new T.Quaternion()).invert()).multiply(new T.Quaternion().setFromUnitVectors(local,goal))
 let curve=[[0,1,3],[5*s,28,15],[6*s,54,31],[-16*s,85,44]].map(v=>hook.localToWorld(V(...v)))
 let before=prev[edges.length]||curve;edges.push(curve)
 let ribbon=[]
 for(let j=1;j<4;j++){
 let from=before[j-1],to=before[j],next=curve[j],base=curve[j-1]
 ribbon.push(from,to,base,base,to,next)
 let steps=Math.max(1,Math.ceil(to.distanceTo(next)/5))
 for(let i=1;i<=steps;i++){
 let A=from.clone().lerp(base,i/steps),B=to.clone().lerp(next,i/steps)
 let dx=B.x-A.x,dz=B.z-A.z,len=dx*dx+dz*dz||1
 for(let b of buildings){
 if(b.casting||Math.abs(b.x-A.x)>78||Math.abs(b.z-A.z)>78)continue
 let h=T.MathUtils.clamp(((b.x-A.x)*dx+(b.z-A.z)*dz)/len,0,1),y=A.y+h*(B.y-A.y)
 if(y< -4||y>b.h+3||Math.abs(b.x-A.x-h*dx)>b.w*.5+2||Math.abs(b.z-A.z-h*dz)>b.d*.5+2)continue
 sever(b,y,V(-s*Math.cos(yaw),0,s*Math.sin(yaw)))
 }
 }}
 let geo=new T.BufferGeometry().setFromPoints(ribbon)
 let trail=effect(geo,s<0?0xff2476:0xffa7de,V(),1,.24);trail.userData.trail=true;trail.material.blending=T.AdditiveBlending
 if(t>.22&&t<.82)rayFX(before[3],curve[3],1.58,0xfff0f8,.24)
 }
 a.edges=edges
}
function sever(b,y,push){
 let dy=b.h/Math.max(3,Math.ceil(b.h/9)),cut=T.MathUtils.clamp(Math.round(y/dy)*dy,dy,b.h-dy),p=V(b.x,cut,b.z)
 if(!claimBuilding(b,0,p,0,false,cut,push))return
 let seam=effect(cube,0xff3e99,p,1,.64);seam.scale.set(b.w+1.2,2.4,b.d+1.2)
 let edge=effect(cube,0xfff8fb,p,1,.42);edge.scale.set(b.w+1.6,.96,b.d+1.6)
 for(let i=0;i<6;i++){
 let petal=effect(gemGeo,i%2?0xff4590:0xffcde3,p,1,1.23,V(rnd()*55-27,rnd()*27,rnd()*55-27))
 petal.scale.set(1.6,4.6,.65);petal.rotation.set(i,i*2,1)
 }
 shake=Math.max(2,shake)
}
const detonations=[]
function siegeBlast(q,r,large){
 let final=r>=100,size=final?145:large?82:63
 if(detonations.length>=14)releaseBlast(detonations.shift())
 let ball=mesh(plasma.geometry,plasma.material.clone()),aura=new T.Sprite(halo.material.clone())
 scene.add(aura);ball.renderOrder=3;aura.renderOrder=4
 detonations.push({q:q.clone(),size,ball,aura,t:0,life:final?2.54:large?1.68:1.34})
 fracture(q,9,r*1.16);spray(q,0,final?180:79,final?155:111,1.3)
 effect(ring,0xffedb4,q,4,.72,V(),size*2.1)
 effect(ring,0xff8427,q,6,.97,V(),size*1.72)
 for(let j=0;j<13;j++){
 let theta=j*2.4,dir=V(Math.sin(theta),0,Math.cos(theta))
 let p=q.clone().addScaledVector(dir,size*.45)
 puff(p,size*.29,2.2+rnd()*1.21,false)
 fumes.at(-1).v.addScaledVector(dir,26)
 if(j%2===0){
 puff(q.clone().addScaledVector(dir,16),size*.4,3.4,false)
 fumes.at(-1).v.y=32+rnd()*21
 }
 }
 flash.position.copy(q).add(V(0,36,0));flash.intensity=final?1900000:424000
 shake=final?9:4;play(1750,53,final?2.9:1.36,.34,'noise');play(134,25,1.47,.32,'triangle')
}
function releaseBlast(b){dispose(b.ball);dispose(b.aura)}
function siegeStep(dt){
 for(let i=detonations.length-1;i>=0;i--){
 let b=detonations[i],u=(b.t+=dt)/b.life
 if(u>=1){releaseBlast(b);detonations.splice(i,1);continue}
 let r=b.size*(1-Math.exp(-u*10))
 b.ball.position.copy(b.q);b.ball.position.y+=r*(.31+u*.72)
 b.ball.scale.set(r,r*(1+u*.29),r);b.ball.material.uniforms.age.value=u*2.96
 b.aura.position.copy(b.ball.position);b.aura.scale.setScalar(r*3.9);b.aura.material.opacity=.54*(1-u)**2
 }
}

const fortressShots=[]
function fortressShell(owner,start,q,r,large){
 let o=mesh(sphere,basic(0xffb33a));o.position.copy(start);o.scale.setScalar(large?6:3.5)
 fortressShots.push({owner,start,q,o,r,t:0,life:large?.84:.48})
 flareAt(start,0,39,.26);puff(start,9,.51,true);play(130,32,.46,.19,'triangle')
}
function salvoStep(dt){
 for(let i=fortressShots.length-1;i>=0;i--){
 let b=fortressShots[i],u=Math.min(1,(b.t+=dt)/b.life)
 b.o.position.lerpVectors(b.start,b.q,u);b.o.position.y+=Math.sin(u*Math.PI)*b.life*149
 puff(b.o.position,4,.28,true)
 if(u===1){
 dispose(b.o);fortressShots.splice(i,1);siegeBlast(b.q,b.r,b.life>.6)
 }
 }
}
function mythAttack(a,m,u,point,f,center,start){
 let k=a.type-15,ult=m===6,color=a.tint
 if(!a.stage){
 a.stage=1;a.mark=center.clone();a.edges=null
 if(k===0)stormCall(center,ult)
 if(k===1)play(370,1950,.47,.19,'noise')
 play([930,570,92][k],[120,1390,32][k],ult?2:.58,.22,'triangle')
 if(ult){
 let fx=new T.Group();scene.add(fx)
 let seal=mesh(sigilGeo,new T.MeshBasicMaterial({map:seals[k],color,side:T.DoubleSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending}),fx)
 seal.rotation.x=-Math.PI/2;seal.position.copy(center)
 let rays=[]
 for(let j=0;j<12;j++){
 let o=mesh(k===1?gemGeo:coronaGeo,new T.MeshBasicMaterial({color:j%3?color:0xfff7da,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending}),fx)
 rays.push(o)
 }
 sequences.push({myth:true,a,k,p:a.mark,f,fx,seal,rays,t:0})
 roar()
 }
 }
 if(k===1&&m!==2)bladePass(a,u,m)
 const count=[[4,6,8,4,6,3,16],[2,7,8,6,7,4,17],[2,5,6,4,6,3,18]][k][m]
 let onset=[.36,.24,.23,.46,.19,.62,.26][m]
 while(a.stage<=count&&u>=onset+(a.stage-1)*((ult?.83:.88)-onset)/count){
 let j=a.stage++-1,v=j/(count-1),theta=j*6.283/count,reach=k===2?1.25:1
 let q=point((v-.5)*90,92),r=[41,49,36,54,41,61,58][m]
 if(m===1)q=point(101*Math.sin(theta),101*Math.cos(theta))
 if(m===2)q=point(24*Math.sin(j*3),76+v*235*reach)
 if(m===3)q=point(66*Math.sin(theta),112+64*Math.cos(theta))
 if(m===4)q=point(18*(j%2?1:-1),63)
 if(m===5)q=point(0,47+j*24)
 if(ult){
 let angle=j*2.4,distance=177*(1-v)
 q=a.mark.clone().add(V(Math.sin(angle)*distance,0,Math.cos(angle)*distance))
 q.y=elevation(q.x,q.z)+7
 if(j===count-1){r=110;if(k!==2){effect(ring,color,q,4,1,V(),260);play(150,23,1.23,.54,'triangle')}}
 }
 if(k===0){
 if(m===0||m===2){
 if(!j)a.chain=new Set()
 let b=nearby(q,62).filter(b=>!a.chain?.has(b))[0]
 if(b){a.chain??=new Set();a.chain.add(b);q.set(b.x,Math.min(71,b.h*.64),b.z)}
 }
 let origin=ult||m===3?q.clone().add(V(45,390,10)):m===1?a.parts.find(o=>o.g&&o.j===28).g.getWorldPosition(V()):m===2&&j?a.previousBolt:start
 lightning(origin||start,q,color,ult?8:3);a.previousBolt=q
 if(!ult&&m!==3&&(j===0||j===count-1))lightning(q.clone().add(V(28,405,-16)),q,color,7)
 if(ult&&j===count-1)for(let z=0;z<6;z++){
 let high=q.clone().add(V(189*Math.sin(z*1.047),410,189*Math.cos(z*1.047)))
 lightning(high,q,color,12)
 }
 if(ult&&j%3===0)lightning(start,q,0xf7e16d,2)
 if(j===count-1)a.chain=new Set()
 effect(ring,color,q,2,.38,V(),r*1.45);spray(q,2,19,77);fracture(q,9,r)
 }else if(k===1){
 if(ult||m===2){
 let hand=a.parts.filter(o=>o.hook)[j%2].hook,origin=hand.localToWorld(V(-16*(j%2?1:-1),85,44))
 let middle=q.clone().add(V(0,24,0))
 let mark=effect(slashGeo,j%2?0xff3889:0xffcdea,middle,r,.48)
 mark.rotation.set(.68+v*1.5,theta,j*.72)
 rayFX(origin,middle,2.3,0xff82bb,.24)
 for(let b of nearby(q,r))sever(b,b.h*(.29+.37*(j%3)/2),V(Math.cos(theta),0,Math.sin(theta)))
 if(ult&&j===count-1){
 for(let s of [-1,1])rayFX(q.clone().add(V(172*s,175,0)),q.clone().add(V(-172*s,0,0)),8,0xffb3dc,.59)
 flareAt(middle,1,208,.68)
 }
 }else if(j===0||j===count-1){play(2800,64,.41,.24,'noise');play(850,159,.36,.09,'triangle')}
 attackGround(q,r*.44)
 for(let l=0;l<11;l++){let petal=effect(gemGeo,l%2?0xff7ab3:0xffe4f7,q,1,1.03,V(rnd()*90-45,rnd()*75,rnd()*90-45));petal.scale.set(2,6,2);petal.rotation.set(l,theta,l*.8)}
 }else{
 let gun=a.parts.filter(o=>o.barrel)[j%6].barrel
 if(m===0||m===3||m===5){
 effect(ring,color,q,2,.55,V(),r*1.9);spray(q,0,31,77);fracture(q,9,r+8)
 }else fortressShell(a,gun.localToWorld(V(0,0,70)),q,r,ult)
 }
 if(j%3===0)play(k===0?4900:1800,85,.43,.22,'noise')
 shake=Math.max(shake,ult?3:1.6)
 }
}
function mythShow(n){
 let {k,t,rays,seal,p}=n,u=t/4.9,f=Math.sin(Math.PI*u)
 if(k===0){
 if(!n.prelude){n.prelude=true;play(78,32,4.5,.42,'triangle')}
 if(t<1.2&&t>(n.nextArc||0)){
 n.nextArc=t+.24;let high=p.clone().add(V(Math.sin(t*8)*205,345,Math.cos(t*6)*175))
 lightning(high,high.clone().add(V(-201,10,110)),0x7b90ff,3)
 }
 }
 if(k===1&&t<4.2){
 for(let j=0;j<5;j++){
 let a=t*4+j*1.257,d=153+Math.sin(t*3+j)*37
 let petal=effect(gemGeo,j%2?0xff76be:0xffdada,p.clone().add(V(Math.cos(a)*d,35+74*rnd(),Math.sin(a)*d)),1,.76,V(-Math.sin(a)*116,37,Math.cos(a)*116))
 petal.rotation.set(t,a,j);petal.scale.set(2,8,.73)
 }}
 if(k===2&&t<1.24){
 for(let {barrel} of n.a.parts.filter(o=>o.barrel)){
 let pos=barrel.localToWorld(V(0,0,70));effect(sphere,0xffb342,pos,t*5,.13)
 }}

 seal.scale.setScalar(67+156*T.MathUtils.smoothstep(u,0,.32));seal.rotation.z=t*.39;seal.material.opacity=f
 rays.forEach((o,i)=>{
 let a=i*Math.PI/6+t*.65
 if(k===0){
 o.position.copy(p);o.position.y+=319+i*4;o.rotation.set(1.57,.12*Math.sin(t+i),0)
 o.scale.setScalar((46+17*i)*f);o.material.opacity=.16*f
 }else if(k===1){
 o.position.copy(p).add(V(Math.sin(a),0,Math.cos(a)).multiplyScalar(89*f));o.position.y+=39+f*62
 o.rotation.set(0,a,0);o.rotateX(.44+1.47*f)
 o.scale.set(32*f,119*f,8*f);o.material.opacity=.31*f
 }else{
 o.position.copy(p).add(V(Math.sin(a)*141,5,Math.cos(a)*141))
 o.rotation.x=1.57;o.scale.setScalar(29*f);o.material.opacity=f
 }
 })
}

function eliteModel(type){
 if(type>=15)return mythModel(type)
 const k=type-12,root=joint(scene),body=joint(root),head=joint(body),jaw=joint(head,0,-6,6),appendages=[],fans=[],rings=[]
 const tint=new T.Color(elites[k].color).getHex()
 const surface=(color,metalness=.24,roughness=.53)=>new T.MeshStandardMaterial({color,metalness,roughness,side:T.DoubleSide,bumpMap:skinTexture,bumpScale:.75})
 const skin=surface([0x291b21,0x171739,0xd1ebfc][k]),coat=surface([0x4f3031,0x392877,0x78b7dc][k],.48),metal=surface([0xbf6a32,0xffcc80,0x4471af][k],.54,.25),dark=surface(0x0b1122),shine=basic(tint),white=basic(0xfff6dc)
 const ice=new T.MeshStandardMaterial({color:[0x341c25,0x7c45c5,0x8eebff][k],emissive:tint,emissiveIntensity:.18,metalness:.36,flatShading:true,roughness:.17})
 function ball(g,m,x,y,z,w,h,d,rx=0,rz=0){
 let o=mesh(m===ice?plateGeo:shellGeoWild,m,g);o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(rx,0,rz);o.castShadow=m.isMeshStandardMaterial;return o}
 function line(g,m,...path){return sculpt(g,m,path,.024,12)}
 function blade(g,m,a,b,w,h=w){
 let v=V(...a),d=V(...b).sub(v),o=mesh(new T.OctahedronGeometry(1),m,g)
 o.position.copy(v).addScaledVector(d,.5);o.scale.set(w,d.length()/2,h);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());o.castShadow=true;return o}
 function hoop(g,m,x,y,z,r,width){
 let o=mesh(new T.TorusGeometry(r,width,7,72),m,g);o.position.set(x,y,z);return o}
 function eyes(s,x,y,z){
 ball(head,dark,s*x,y,z,6,3,3,0,s*.33)
 ball(head,shine,s*x,y,z+2.1,5,1.32,1.7,0,s*.33)
 ball(head,white,s*x,y,z+3.45,1.15,1.17,.6)
 }
 let weapon
 if(k===0){
 head.position.set(0,40,6)
 line(body,skin,[0,-36,0,20,14],[0,-12,0,17,13],[0,20,0,36,21],[0,33,0,20,14])
 ball(head,dark,0,2,0,16,19,15);ball(head,coat,0,9,-2,18,14,16)
 ball(jaw,skin,0,0,3,12,9,9)
 for(let i=0;i<4;i++){
 let y=-22+i*9;ball(body,coat,0,y,1,22+i*2,8,16+i)
 blade(body,shine,[-14,y,15],[14,y,15],1.4,1)
 }
 for(let s of [-1,1]){

 line(head,metal,[s*10,10,3,7],[s*24,19,5,5],[s*31,34,0,3],[s*29,51,-6,.1])
 line(head,shine,[s*13,12,8,1],[s*24,21,9,1.3],[s*30,35,3,.14])
 blade(head,metal,[s*2,6,15],[s*22,16,11],4,3)
 blade(jaw,metal,[s*9,-6,8],[s*13,8,10],3,2)
 for(let i=0;i<4;i++){
 let y=30-i*7;blade(body,i%2?coat:metal,[s*42,y+8,-3],[s*3,y-10,22],10,9)
 blade(body,shine,[s*35,y+4,9],[s*2,y-11,23],1.2,1.3)
 blade(body,coat,[s*6,y-9,-16],[s*(29+i*6),y+24,-38],9,7)
 }
 let arm=joint(body,s*36,23,0),hand=joint(arm,s*7,-41,12)
 let leg=joint(body,s*15,-31,0)
 ball(arm,coat,0,0,0,20,19,19)
 for(let j=0;j<4;j++){
 blade(arm,j%2?metal:skin,[s*3,17-j*5,18],[s*(28-j*2),-4-j*6,9],6,6)
 blade(leg,j%2?metal:coat,[s*4,-32-j*4,12],[s*17,-38-j*4,9],4,5)
 blade(body,skin,[s*(8+j*5),-18,14],[s*(10+j*8),-45+j*3,22],7,4)
 }
 for(let j=-1;j<=1;j++)blade(leg,metal,[s*10+j*7,-50,17],[s*10+j*7,-56,35],4,3)
 for(let i=-1;i<=1;i++)blade(arm,i?skin:metal,[s*2,0,i*9],[s*(30-5*i),31-i*i*9,i*19],10,7)
 line(arm,skin,[0,0,0,13],[s*6,-25,-4,10],[s*7,-45,12,14])
 for(let i=0;i<3;i++)ball(arm,i===1?metal:coat,s*7,-27-i*6,i*4,15,6,15,-.48)
 ball(hand,dark,0,-8,5,12,12,12)
 for(let j=-2;j<=2;j++)blade(hand,metal,[j*4,-3,11],[j*4,-19,14],2.8,3)
 if(s===-1){
 weapon=joint(hand,0,-7,7);weapon.rotation.x=-.23
 line(weapon,dark,[0,0,-25,3],[0,0,11,3],[0,0,18,3])
 blade(weapon,metal,[0,-20,17],[0,20,17],5,5)
 line(weapon,metal,[0,0,15,4,9],[0,1,42,4,12],[0,5,92,2,7],[0,16,117,.12])
 line(weapon,shine,[0,-8,17,2],[0,-10,45,3],[0,-1,92,2],[0,16,117,.2])
 for(let j=0;j<6;j++)blade(weapon,skin,[0,6,26+j*11],[0,18,31+j*11],3,4)
 }

 line(leg,skin,[0,0,0,14],[s*6,-24,7,13],[s*10,-53,1,10])
 ball(leg,coat,s*6,-24,10,15,18,13);ball(leg,skin,s*10,-52,6,14,8,21)
 for(let j=0;j<4;j++)blade(leg,j===0?metal:coat,[s*6,-6*j,11],[s*14,-24-j*6,19],11,5)
 appendages.push({arm,leg,s})
 }
 for(let i=-1;i<=1;i++)blade(head,i?metal:shine,[i*4,4,14],[i*11,32,7],3,2)
 ball(body,dark,0,16,21,10,12,6);blade(body,shine,[0,4,27],[0,29,27],6,4)
 }
 if(k===1){
 head.position.set(0,0,44)
 line(body,skin,[0,-3,-67,.2],[0,0,-28,26,11],[0,0,9,43,19],[0,1,42,27,13],[0,0,61,.5])
 ball(head,coat,0,1,-4,27,13,17)
 for(let s of [-1,1]){

 line(head,metal,[s*19,1,-8,5],[s*29,6,12,4],[s*24,12,33,.1])
 for(let j=0;j<3;j++){
 let wing=joint(body,s*20,0,23-j*25),l=138-j*28
 line(wing,coat,[0,0,0,15,22],[s*l*.38,12,-3,12,26],[s*l*.77,6,-22,6,15],[s*l,17,-46,.2])
 for(let v=0;v<3;v++){
 let z=11-v*9
 line(wing,v===0?shine:metal,[0,16,z,1.15],[s*l*.32,24.6,z-3,1.3],[s*l*.62,17,z-10,.91],[s*l*.91,14,-33,.17])
 }
 line(wing,metal,[0,6,18,3],[s*l*.45,15,20,3.1],[s*l*.81,10,-11,1.8],[s*l,17,-46,.08])
 for(let i=0;i<9;i++){
 let x=i*l/11,y=Math.sin(i*.4)*10,z=-i*2
 blade(wing,i%3===0?ice:skin,[s*x,y+3,z+6],[s*(x+31),y-8,z-58+i*2],10,6)
 ball(wing,shine,s*(x+17),y+2,z-33,1.7,1.7,2)
 }
 fans.push({wing,j,s})
 }}
 for(let j=0;j<3;j++){
 let g=joint(body,0,12,-6),r=44+j*10
 hoop(g,j===1?shine:metal,0,0,0,r,j===1?.65:1.4)
 for(let i=0;i<12;i++){let a=i*Math.PI/6;ball(g,i%2?white:ice,r*Math.sin(a),r*Math.cos(a),0,2,2,2)}
 rings.push(g)
 }
 ball(body,ice,0,24,-4,16,17,16);ball(body,white,0,31,6,6,6,6)
 for(let j=-2;j<=2;j++){
 let g=joint(body,j*7,0,-44),chain=[]
 for(let i=0;i<8;i++){let o=joint(g,0,0,i?-17:0)
 line(o,i===7?shine:coat,[0,0,1,3.6-i*.38],[0,0,-18,3.2-i*.38])
 ball(o,shine,0,2,-7,1.1,1.2,3);g=o;chain.push(o)}
 appendages.push({chain,j})
 }}
 if(k===2){
 head.position.set(0,21,43)
 line(body,skin,[0,0,-51,13],[0,0,-30,24],[0,-4,1,18],[0,4,27,27],[0,19,42,14])
 ball(head,skin,0,1,0,19,19,19)
 line(head,skin,[0,0,5,16,11],[0,-4,18,12,8],[0,-5,32,6,4])
 for(let s of [-1,1]){
 blade(head,metal,[s*6,8,17],[s*16,21,7],2.5,2)
 line(head,metal,[s*9,1,17,1.6],[s*13,-2,12,1.1],[s*19,-3,8,.1])
 blade(head,ice,[s*7,16,2],[s*13,31,2],3,3)
 for(let n=0;n<4;n++)blade(body,n%2?skin:coat,[s*9,10,40],[s*(23-n*3),-12-n*5,47],8,6)
 }
 ball(head,dark,0,-4,31,6,4,4);ball(jaw,coat,0,-3,10,10,5,14)
 for(let s of [-1,1]){
 blade(head,coat,[s*8,0,0],[s*24,39,-6],12,9)
 blade(head,dark,[s*10,8,6],[s*23,34,0],6,5)

 for(let j=0;j<4;j++){
 blade(head,j%2?skin:coat,[s*7,6-j*4,9],[s*(36-j*3),11-j*8,-9],7,5)
 blade(body,j%2?ice:skin,[s*7,20,30-j*6],[s*32,47-j*3,4-j*9],11,7)
 }
 for(let i=0;i<2;i++){
 let leg=joint(body,15*s,0,i?-30:25)
 line(leg,skin,[0,3,0,13],[s*4,-21,i?10:-5,10],[s*5,-36,i?-5:3,6],[s*5,-50,3,6])
 ball(leg,coat,s*5,-48,7,9,6,13)
 for(let j=-1;j<=1;j++)blade(leg,ice,[s*5+j*4,-45,10],[s*5+j*4,-51,22],3,2)
 appendages.push({leg,s,i})
 }}
 for(let j=-4;j<=4;j++){
 let tail=joint(body,0,3,-32),tip=joint(tail,0,25,-51)
 line(tail,coat,[0,0,0,6],[0,6,-26,12],[0,25,-53,10])
 line(tip,skin,[0,-1,2,10],[0,26,-16,15],[0,50,-24,11],[0,76,-39,.1])
 for(let s of [-1,1]){
 line(tip,shine,[s*8,4,6,1],[s*11,29,-5,1.9],[s*5,54,-16,.2])
 blade(tip,ice,[s*4,27,-14],[s*13,68,-19],6,5)}
 fans.push({tail,tip,j})
 }
 blade(head,ice,[0,6,18],[0,28,8],5,4)
 }
 const art=animeFinish(k,root,body,head,jaw,appendages,fans,skin,coat,metal,dark,shine,ice,line,ball,blade,weapon,white)
 root.visible=false
 return {art,root,body,head,jaw,appendages,fans,rings,weapon,tint,base:[100,145,54][k]}
}
const gemGeo=new T.OctahedronGeometry(1),slashGeo=new T.TorusGeometry(1,.025,5,50,Math.PI*1.34)
function elitePose(a,t,walk,move,u){
 if(a.type===18)return sovereignPose(a,t,move,u)
 if(a.type>=15)return mythPose(a,t,walk,move,u)
 animateInk(a,t,u,move)
 let {body,head,appendages,fans,rings,weapon}=a,k=a.type-12
 let wave=Math.sin(t*2),step=Math.sin(walk),strike=Math.exp(-((u-.59)**2)*29),prep=Math.sin(Math.min(1,u*2)*Math.PI)
 let swing=move===0||move===1,burst=move===6,fly=move===5?Math.sin(Math.min(1,u/.63)*Math.PI):0
 body.position.y=a.base+wave*(k===1?9:1.7)+fly*101-(move===3?strike*29:0)
 body.rotation.set((move===4?.35:0)+strike*.26-prep*.16,move===1?Math.PI*2*T.MathUtils.smoothstep(u,.18,.86):swing?prep*.8-strike*.78:.055*wave,k===1?.14*Math.sin(t*1.3):step*.036)
 head.rotation.set(.08*wave-prep*.22+.14*strike,.14*Math.sin(t*1.4),0)
 a.jaw.rotation.x=.09+strike*.61
 for(let {arm,leg,s,i,chain,j} of appendages){
 if(leg)leg.rotation.x=step*s*(i?-.39:.39)-fly*.47
 if(arm)arm.rotation.set(.23-step*.14*s-(s<0?1.68:.7)*prep+(move===3?.9:.4)*strike,.16*s-(s<0&&swing?strike*.99:0),s*(.25+prep*.33+(burst?.68:0)))
 if(chain)chain.forEach((o,n)=>o.rotation.set(.1*Math.cos(t*2+j+n*.62),.14*Math.sin(t*1.6+j+n*.58)+(n===0?j*.24:0),0))
 }
 if(weapon){
 weapon.rotation.set(-.34-.47*prep+strike*(move===3?1:.3),move===-1?-.61:0,0)
 if(burst){
 let arc=T.MathUtils.smoothstep(u,.05,.42)-T.MathUtils.smoothstep(u,.59,.72)
 appendages[0].arm.rotation.set(-2.48*arc,0,-.37)
 weapon.rotation.x=.82*arc+1.13*T.MathUtils.smoothstep(u,.62,.73)
 }
 }
 for(let {wing,s,j,tail,tip} of fans){
 if(wing)wing.rotation.set(.19*Math.sin(t+j),s*j*.32,s*(.32*Math.sin(t*1.7-j*.92)+.28-j*.46+.61*prep-.4*strike))
 if(tail){
 tail.rotation.set(.29+.12*Math.sin(t*1.62+j*.69)-.044*Math.abs(j)+.44*prep,-j*.154+.18*Math.sin(t*1.6+j*.87),-j*(.26+prep*.065)+.092*Math.sin(t*1.74+j*.33))
 tip.rotation.set(.31*Math.cos(t*1.8+j*.55)-strike*.85,.26*Math.sin(t*1.8+j*.73),.14*Math.sin(t*1.62+j*.72))
 }
 }
 rings.forEach((r,i)=>r.rotation.set(.65+i*.87+Math.sin(t+i)*.29,t*(i%2?.45:-.43)+strike*2,i*2+t*.41))
}
function eliteMotion(a,dt,d){
 let t=a.t,k=a.type-12,p=a.root.position,seq=Math.floor(Math.max(0,t-1)/5.36)
 let m=d?abilityCodes.indexOf(d.action):t<1?-1:[0,2,6,4,1,5,3][seq%7]
 let clock=d?d.clock:t-1-seq*5.36,duration=[1.03,1.17,1.8,1.46,1.56,1.87,4.9][m],u=m<0?0:Math.min(1,clock/duration)
 if(!d){
 if(seq!==a.seq){
 a.seq=seq;a.lastEdge=null;a.stage=0
 let b=nearby(p,460).sort((x,y)=>y.h-x.h)[0]
 a.goal=b?V(b.x,0,b.z):V()
 }
 let delta=a.goal.clone().sub(p).setY(0),dist=delta.length()
 if(u<.38||u===1){
 let rot=Math.atan2(delta.x,delta.z)-a.root.rotation.y
 a.root.rotation.y+=Math.atan2(Math.sin(rot),Math.cos(rot))*Math.min(1,dt*6)
 if(roaming&&dist>130)p.addScaledVector(delta.normalize(),dt*66)
 }
 }
 let f=V(Math.sin(a.root.rotation.y),0,Math.cos(a.root.rotation.y)),side=V(f.z,0,-f.x)
 if(!d&&roaming&&m===4&&u>.18&&u<.79)p.addScaledVector(f,dt*(k===2?255:181))
 if(!d&&roaming&&m===5&&u<.61)p.addScaledVector(f,dt*108)
 if(!d&&roaming)p.clampScalar(-1000,1000)
 p.y=elevation(p.x,p.z)-(d?0:196*Math.max(0,1-t/.92)**2)
 if(k===6){a.pace=d?d.move:roaming?1:0;a.stride=d?d.walk:t*3}
 elitePose(a,t,d?d.walk:t*3,m,u)
 if(m<0||clock>duration+.08)return
 let point=(x,z)=>{let q=p.clone().addScaledVector(side,x).addScaledVector(f,z);q.y=elevation(q.x,q.z)+9;return q}
 let center=point(0,m===6?157:106),color=a.tint
 let start=a.head.getWorldPosition(V())
 if(k===6)return eclipseAttack(a,m,u,point,start)
 if(k>=3)return mythAttack(a,m,u,point,f,center,start)
 if(!a.stage){
 a.bound=false;a.stage=1
 play([79,390,680][k],m===6?1300:265,duration*.43,.14,'triangle')
 let mark=effect(ring,color,center,12,duration*.53,V(),m===6?87:39)
 if(m===6){roar();finale(a,k,center,f)}
 if(k===0&&(m===0||m===1))play(120,1440,.56,.35,'noise')
 }
 if(m===6)return
 if(k===0&&(m===0||m===1)){
 edgeSweep(a,u,m)
 if(u>.41&&a.stage===1){a.stage++;play(2100,61,.67,.45,'noise')}
 return
 }
 if(k===1&&a.stage===1&&u>.22&&!a.bound){a.bound=true;affectArea(a,center,m===3?128:95,1)}
 let count=[[3,7,7,2,5,2,10],[5,8,6,3,2,6,9],[3,9,7,6,6,3,12]][k][m]
 while(a.stage<=count&&u>=(m===4?.22:m===5?.63:.42)+(a.stage-1)*(m===5?.29:.48)/count){
 let n=a.stage++-1,v=n/Math.max(1,count-1),angle=6.283*n/count
 let q=point(0,100),r=42
 if(n===0){play(1600,47,.77,.37,'noise');play(151,30,.85,.37,'triangle')}
 if(m===0){
 q=point((v-.5)*(k===1?164:105),k===1?170:89+24*Math.sin(v*Math.PI));r=k===1?32:40
 if(k===1)rayFX(a.fans[n].wing.localToWorld(V(a.fans[n].s*48,7,0)),q,4,color,.28)
 else {let slash=effect(slashGeo,color,q.clone().add(V(0,24,0)),51,.37);slash.rotation.set(1.17,.51*n,n*.62)}
 }
 if(m===1){
 q=point(97*Math.sin(angle),97*Math.cos(angle));r=47
 if(k===2)rayFX(a.fans[n].tip.localToWorld(V(0,64,-25)),q,3,color,.28)
 else if(k===1)rayFX(q.clone().add(V(0,188,0)),q,6,color,.32)
 else effect(ring,color,p.clone().add(V(0,34,0)),54,.31,V(),72)
 }
 if(m===2){
 q=point(k===2?(v-.5)*166:Math.sin(n*3)*21,75+v*(k===2?98:235));r=38
 if(k===1)rayFX(q.clone().add(V(0,460,0)),q,10,color,.36)
 else if(k===2)rayFX(start,q,8,color,.28)
 else rayFX(point(0,50+v*235),q,9,color,.69)
 }
 if(m===3){
 q=k===2?point(74*Math.sin(angle),95+59*Math.cos(angle)):center;r=k===2?42:60+n*11
 if(k===0)rayFX(a.weapon.getWorldPosition(V()),q,13,color,.27)
 if(k===1){let o=effect(sphere,0x240739,q.clone().add(V(0,48,0)),58,.5,V(),-54);effect(ring,color,q,91,.54,V(),-83)}
 }
 if(m===4){
 q=point(0,56);r=46
 if(k===1){if(!d&&roaming&&!n)p.addScaledVector(f,132);effect(sphere,color,q,49,.42,V(),-42)}
 else rayFX(q.clone().addScaledVector(f,-71),q,6,color,.31)
 }
 if(m===5){
 q=k===1?point((v-.5)*185,98+36*Math.sin(n*4)):point(0,53);r=k===1?44:62+n*14
 if(k===1)rayFX(q.clone().add(V(66,245,-42)),q,11,0xffcf85,.29)
 else effect(ring,color,q,5,.54,V(),135)
 }
 if(k===2)for(let j=-1;j<=1;j++){
 let o=effect(gemGeo,j===0?0xe3ffff:color,q.clone().add(V(j*10,9,j*7)),1,1.16,V(0,18,0))
 o.scale.set(8,(m===6?84:42)-Math.abs(j)*17,9);o.rotation.z=j*.37
 }
 if(k===0)for(let j=0;j<5;j++)effect(cube,j%2?0xffaa33:0xff481f,q,2+j,.89,V(75*Math.sin(j*3),66+j*29,52*Math.cos(j)))
 if(k===2){affectArea(a,q,r+11,2);spray(q,2,16,44)}else if(k===1)affectArea(a,q,r,1);else fracture(q,9,r);shake=Math.max(shake,2)
 effect(ring,color,q,3,.42,V(),r);puff(q,r*.35,.78,k===0)
 }
}
// Color keys: hide, mantle, metal, eye light, secondary hue.
const regularKeys=[
 [0x252133,0x93354a,0xf3a553,0xff6434,0x581e39],
 [0x142b48,0x297c92,0xd7faff,0x3cffe1,0x4950a0],
 [0x452039,0xd54132,0xffb64a,0xffed79,0x871c32],
 [0x3f334a,0x754644,0xd5a348,0x65f6ff,0x342545],
 [0x102d36,0x248151,0xecdb71,0xbaff3b,0x104e51],
 [0x30235a,0xaa384f,0xffb642,0xfff37e,0xf56a2b],
 [0x163943,0x29836b,0xe9b637,0xcaff45,0x0c5366],
 [0x201643,0x69409c,0x5dd9ec,0x56ffeb,0xc34099],
 [0x241933,0x792063,0xee98ff,0xff3ccf,0x55209b],
 [0x282137,0x602e3a,0xfc8630,0xff4619,0xa62c27],
 [0x345589,0xa7e3fb,0xe7feff,0x4cffff,0x5e90e7],
 [0x171936,0x354369,0xf7b03c,0xff971c,0x992d46]
]
function illustrate(a,type){
 let {root,body,head}=a,[hide,coat,trim,fire,accent]=regularKeys[type]
 let palette=[hide,coat,trim,0x101126,fire,accent,0xfff9df,accent,trim,0xffebc1]
 let mats=palette.map(c=>basic(c)),[skin,plate,gold,black,light,crystal,white,second,,bone]=mats
 // Remap the underlying articulated meshes before merging by joint.
 root.traverse(o=>{
 if(!o.isMesh)return
 let m=o.material,c=m.color.getHex()
 let id=m.isMeshBasicMaterial?4:[0x0b0a0b,0x140e18,0x120f1a,0x36151b].includes(c)?3:
 [0xe7d4a5,0xf6dfb1,0xe5ca98].includes(c)?9:
 [0x99816a,0x73928a,0xd19151,0xc2ab84,0x76a466].includes(c)?2:
 [0x433937,0x324752,0xb95027,0x897464,0x224331,0xb57847,0xbf9b38,0x236477,0x743769,0x693427,0xd3f3ff,0x845036].includes(c)?1:c===0x447575?7:0
 o.material=mats[id]
 })
 let ornaments=[]
 function wave(parent,x,y,z,side,amplitude,phase){
 let g=joint(parent,x,y,z)
 ornaments.push({g,side,amplitude,phase});return g
 }
 function arc(g,m,...path){return sculpt(g,m,path,.009,9)}
 function oval(g,m,x,y,z,w,h,d,angle=0){
 let o=mesh(sphere,m,g);o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.z=angle
 }
 // Folded blade with a raised spine, contrasting bevels and a tapered point.
 function plume(g,m,x,y,z,X,Y,Z,w,roll=0){
 let axis=V(X,Y,Z),dir=axis.clone().normalize(),cross=V().crossVectors(dir,Math.abs(dir.z)>.92?V(0,1,0):V(0,0,1)).normalize().applyAxisAngle(dir,roll)
 let n=V().crossVectors(cross,dir).normalize()
 if(n.z<0)n.negate()
 let point=(u,l,h)=>V(x,y,z).addScaledVector(axis,u).addScaledVector(cross,w*l).addScaledVector(n,h*w)
 let base=point(0,0,0),tip=point(1,0,0),ridge=point(.4,0,.42),a=point(.34,-1,0),b=point(.48,.78,0)
 for(let [mat,pts] of [[m,[base,a,ridge,a,tip,ridge]],[m===plate?second:plate,[base,ridge,b,b,ridge,tip]]]){
 let geo=new T.BufferGeometry().setFromPoints(pts);geo.computeVertexNormals();mesh(geo,mat,g)
 }
 arc(g,m===gold?white:light,[...base.toArray(),.08],[...ridge.toArray(),w*.115],[...tip.toArray(),.04])
 }
 function crest(g,s,x,y,z,reach){
 arc(g,gold,[s*x,y,z,4.5],[s*(x+9),y+6,z-4,3.7],[s*(x+13),y+reach*.64,z-11,2.4],[s*(x+8),y+reach,z-7,.06])
 }
 for(let s of [-1,1]){
 let x=[14,9,16,14,9][type]||10,y=type===2?16:type===3?2:4,z=[14,14,12,18,16][type]||16
 // Brow, almond-shaped iris, slit pupil and glint.
 function face(g){
 arc(g,black,[s*(x-5),y+1,z,1],[s*x,y+3,z-1,2.2],[s*(x+6),y+7,z-7,.08])
 oval(g,light,s*x,y,z,3.6,1.52,1.2,s*.35)
 oval(g,black,s*x,y,z+1.13,.47,1.24,.3,s*.18)
 oval(g,white,s*(x-.92),y+.52,z+1.27,.54,.48,.25)
 }
 face(head)
 if(type===0){
 crest(head,s,9,9,-1,33)
 for(let i=0;i<5;i++)plume(body,i%2?plate:gold,s*(18+i*4),24-i*3,11,s*(10+i*5),29-i*3,-23,8)
 for(let i=0;i<4;i++)arc(body,i?second:gold,[s*2,17-i*5,26,1],[s*17,22-i*5,28,2],[s*31,24-i*5,18,.15])
 for(let j=0;j<4;j++)plume(head,plate,s*11,5-j*3,3,s*18,11-j*5,-16,4)
 }else if(type===1){
 let fan=wave(head,s*9,5,-3,s,.14,s)
 for(let i=0;i<5;i++)plume(fan,i===0?gold:plate,0,0,0,s*(7+i*4),28-8*i,-37,5)
 let wing=a.wings.find(o=>o.s===s).wing
 for(let i=0;i<6;i++)plume(wing,i%3?plate:gold,s*(14+i*10),14+i*5,1-i*4,s*(19+i*3),26-i*2,-22,5)
 arc(wing,light,[0,4,6,.2],[s*36,43,-5,1.45],[s*79,52,-27,1],[s*109,55,-46,.05])
 }else if(type===2){
 for(let j=0;j<6;j++)plume(body,j%3?plate:gold,s*(7+j*6),25-j,16,s*(12+j*3),30-j*2,-17,8)
 let hand=a.limbs.find(l=>l.s===s).hand
 for(let i=0;i<4;i++)arc(hand,i%2?gold:plate,[s*14,0,i*5,2],[s*7,13,i*5,3],[s*-9,11,i*5,.4])
 for(let j=0;j<5;j++)oval(hand,light,s*11,9,7+j*5,1.5,2,1.7)
 }else if(type===3){
 let mane=wave(head,s*16,7,-3,s,.095,1)
 for(let i=0;i<9;i++)plume(mane,i%3?plate:gold,0,10-i*3,0,s*(15+i*1.4),-11-i*3,-16,7)
 for(let i=0;i<3;i++)arc(head,gold,[s*18,19-i*8,10,2],[s*12,21-i*8,18,3],[0,13-i*8,25,.6])
 arc(head,light,[s*16,-12,19,.5],[s*26,-19,38,1.2],[s*33,-7,60,.12])
 }else if(type===4){
 for(let g of [head,...a.necks.map(n=>n.skull)]){
 if(g!==head)face(g)
 crest(g,s,6,7,1,g===head?31:23)
 for(let j=0;j<4;j++)plume(g,j===0?gold:plate,s*9,5-j*3,1,s*(11+j*2),12-j*6,-16,4)
 }
 for(let j=0;j<6;j++)plume(body,plate,s*15,17,19-j*8,s*19,24-j*2,-19,7)
 }else if(type===5){
 let wing=a.parts.find(w=>w.s===s)
 for(let j=0;j<10;j++)plume(j<6?wing.g:wing.tip,j%3?gold:second,s*(j<6?j*11:(j-6)*9),j<6?11:4,4,s*(28+j),10-j*2,-54,6,.85)
 let crestNode=wave(head,s*6,7,-2,s,.13,2)
 for(let j=0;j<6;j++)plume(crestNode,j%2?plate:gold,0,0,0,s*(5+j*4),35-j*6,-32,5)
 for(let i=0;i<4;i++)plume(body,i%2?gold:plate,s*5,-2,25,s*(14+i*2),-23+i*4,4,6)
 }else if(type===6){
 let hood=wave(body,s*11,-5,-8,s,.075,.4)
 for(let j=0;j<9;j++)plume(hood,j%4?plate:gold,0,-4*j,0,s*(30+12*Math.sin(j*.46)),25-6*j,-3,8)
 oval(hood,black,s*21,-10,4,10,17,2,s*.34)
 oval(hood,gold,s*21,-10,6,7,13,2,s*.34)
 oval(hood,light,s*21,-10,8,2,9,1,s*.34)
 for(let {g,i} of a.parts)if(i%2===0){
 let r=17*(1-(i/36)**2)
 arc(g,i%4?gold:second,[0,r,3,.5],[s*r*.8,r*.75,0,2],[s*r,0,-7,.2])
 }
 }else if(type===7){
 let fin=wave(body,s*22,16,-6,s,.19,1)
 for(let j=0;j<6;j++)plume(fin,j%2?crystal:plate,0,-j*5,0,s*(28+j*3),39-j*7,-15,8)
 for(let i=0;i<4;i++)arc(body,i%2?light:second,[s*3,47-i*7,15+i*2,1],[s*18,28-i*6,23,2],[s*28,16-i*6,14,.4])
 for(let {chain} of a.parts)chain.forEach((g,i)=>{
 let r=11-i*1.24
 oval(g,i%3?light:gold,s*r*.78,-r*.63,10,r*.28,r*.24,r*.38)
 if(i===6)plume(g,plate,0,0,4,s*7,2,22,4)
 })
 }else if(type===8){
 for(let j=0;j<4;j++)arc(body,j%2?light:gold,[0,47-j*3,-35+j*8,1],[s*24,40-j*3,-39+j*10,1.8],[s*36,19,-39+j*10,.2])
 for(let part of a.parts.filter(p=>p.s===s)){
 plume(part.g,plate,s*19,13,10-part.i*6,s*28,31,13-part.i*9,6)
 plume(part.g,gold,s*39,24,20-part.i*14,s*13,24,0,4)
 }
 plume(head,second,s*7,-1,8,s*15,-31,16,6)
 }else if(type===9){
 let arm=a.parts.find(p=>p.arm&&p.s===s).g
 for(let j=0;j<5;j++){
 plume(arm,j%2?plate:gold,s*9,-62+j*11,8,s*(19+j*3),24,-9,10)
 arc(arm,light,[s*10,-69+j*11,18,.4],[s*21,-66+j*11,11,1.7],[s*25,-61+j*11,0,.2])
 }
 crest(head,s,9,7,-5,24)
 for(let j=0;j<5;j++)plume(head,plate,s*10,5-j*3,0,s*17,-3-j*5,-2,5)
 }else if(type===10){
 for(let j=0;j<6;j++){
 let x=14+j*8,y=19+j*7
 plume(head,crystal,s*x,y,-j*2,s*(j*4-7),33-j,-6,4.3)
 plume(body,j%2?plate:crystal,s*9,9,28-j*10,s*19,21,-19,7)
 }
 let veil=wave(head,s*9,-3,1,s,.18,.2)
 for(let i=0;i<5;i++)plume(veil,i%2?plate:crystal,0,0,0,s*(18+i*3),-22-i*5,-11-i*6,6)
 }else{
 let claw=a.parts.find(p=>p.s===s&&p.claw).g
 for(let j=0;j<5;j++)plume(claw,j%2?plate:gold,s*28,7,14+j*8,s*19,12,14,6)
 for(let j=0;j<6;j++)arc(body,j%2?gold:plate,[0,18,21-j*9,2],[s*23,14,25-j*9,4],[s*30,1,18-j*9,.3])
 for(let g of a.parts.find(p=>p.chain).chain)plume(g,gold,s*4,4,-4,s*10,12,-7,4)
 }
 }
 if(type===0)for(let i=0;i<8;i++)plume(body,i%2?gold:plate,0,28-i*5,-13,0,37-i*2,-37,12,1.55)
 if(type===3)oval(head,light,0,13,24,4,6,2)
 if(type===7)for(let j=-2;j<=2;j++)plume(body,crystal,j*6,36,0,j*10,44-j*j*4,-14,8)
 if(type===10)plume(head,crystal,0,9,8,0,33,4,6)
 // Species-specific muzzle, collar and limb details.
 for(let s of [-1,1]){
 if(type===2){
 for(let i=0;i<3;i++)arc(head,i===1?gold:second,[s*3,5-i*4,13,1.2],[s*13,7-i*4,11,2],[s*25,12-i*4,4,.2])
 for(let i=0;i<4;i++)arc(body,gold,[s*2,29,20-i*10,1],[s*22,32,9-i*10,2],[s*44,21,-i*10,.1])
 }
 if(type===4){
 for(let g of [head,...a.necks.map(n=>n.skull)]){
 arc(g,gold,[0,5,21,.1],[s*7,8,16,1.6],[s*13,10,2,.6])
 oval(g,black,s*4,3,21,1.2,.82,1.1)
 for(let i=0;i<4;i++)arc(g,bone,[s*(6+i),-2,17-3*i,1.5],[s*(6+i),-6,18-3*i,.1])
 }
 for(let j=0;j<5;j++)arc(body,j%2?plate:gold,[0,17-5*j,35,2],[s*13,20-5*j,31,3],[s*25,22-5*j,21,.3])
 }
 if(type===5){
 let tip=a.parts.find(p=>p.s===s).tip
 for(let i=0;i<8;i++){
 let x=s*(4+i*5)
 arc(tip,i%3?second:gold,[x,3,3,2],[x+s*21,0,-25,6,2],[x+s*(52+i*2),-12,-59+i*3,.12])
 arc(tip,light,[x,4,4,.4],[x+s*21,2,-25,.85],[x+s*(52+i*2),-11,-59+i*3,.05])
 }
 for(let j=0;j<4;j++)arc(body,j%2?gold:plate,[0,-13,37,1],[s*14,-10,28-j*5,4],[s*23,-1,13-j*6,.1])
 arc(a.jaw,gold,[0,-5,11,6],[0,-7,21,4],[0,-9,29,.1])
 }
 if(type===6){
 arc(head,gold,[0,3,32,.1],[s*8,7,22,1.4],[s*14,8,6,2],[s*22,15,-15,.1])
 oval(head,black,s*4,3,31,.9,1.1,1)
 }
 if(type===7){
 for(let j=0;j<3;j++){
 let t=wave(a.jaw,s*(3+j*4),-5,12,s,.22,j*2)
 arc(t,j===1?second:plate,[0,1,0,4],[s*(2+j*3),-9,7,3],[s*(6+j*4),-18,6,2],[s*(4+j*6),-24+j*4,12,.1])
 oval(t,light,s*(2+j*3),-9,10,1.4,1.8,1)
 }
 for(let j=0;j<5;j++)oval(body,j%2?light:gold,s*(19+j),j*5,22-j,.92,1.6,2)
 }
 if(type===8||type===11){
 arc(a.jaw,type===8?plate:gold,[s*6,0,12,4],[s*9,-5,18,4],[s*8,-12,21,2],[s*3,-17,24,.1])
 for(let j=0;j<3;j++)arc(head,second,[s*12,6-j*4,8,1.5],[s*19,8-j*4,1,2],[s*25,10-j*5,-11,.1])
 }
 if(type===9){
 let fist=a.parts.find(p=>p.arm&&p.s===s).g
 oval(fist,skin,0,0,0,23,21,22)
 for(let i=0;i<4;i++){
 let y=-47-i*5
 arc(fist,i===1?gold:plate,[s*25,y,0,3],[s*12,y,13,4],[-s*6,y,6,1])
 oval(fist,plate,s*9+i*8-12,-77,24,4,8,5)
 }
 arc(head,black,[s*12,0,12,3],[s*6,-1,17,4],[0,0,17,4])
 oval(head,second,s*3,0,20,1.3,1,1)
 }
 if(type===10){
 arc(head,plate,[0,0,8,9],[0,-4,17,7],[0,-6,23,5])
 oval(head,black,0,-5,26,5,3,3)
 arc(head,plate,[s*10,6,1,3],[s*20,11,-2,5],[s*29,16,-8,.1])
 arc(head,second,[s*13,7,4,1],[s*21,11,2,2],[s*28,15,-6,.1])
 for(let j=0;j<7;j++)arc(body,j%2?plate:crystal,[s*7,24-j*3,32,5],[s*11,15-j*3,43-j,6],[s*(4+j*2),2-j*4,49-j,.1])
 for(let leg of a.parts.filter(p=>p.s===s)){
 for(let j=0;j<3;j++)oval(leg.g,j===1?light:plate,s*8,-49-j*3,1,7,1.8,7)
 oval(leg.g,skin,s*9,-64,11,7,5,9)
 }
 }
 }
 let art=bakeInk(root,2,mats,palette,[],[],fire)
 a.illustration={art,ornaments}
 return a
}
function regularMotion(a,t,force){
 const {art,ornaments}=a.illustration
 art.cel.uniforms.clock.value=t
 art.cel.uniforms.power.value=force
 for(let {g,side,amplitude,phase} of ornaments){
 g.rotation.z=side*amplitude*(Math.sin(t*2.9+phase)+force*2)
 g.rotation.x=Math.cos(t*2+phase)*.08
 }
}
function sovereignModel(){
 const root=joint(scene),body=joint(root,0,83,0),neck=joint(body,0,13,46),head=joint(neck,0,47,78),jaw=joint(head,0,-7,6)
 const tint=0xff8532,wings=[],arms=[],eyes=[],legs=[],tail=[]
 const hide=0x262532,ridge=0x453639,belly=0x875445,horn=0xe0bf89,coal=0x201c21,red=0x732922
 const iris=basic(0xffb82c),ember=basic(0xff5918),pupil=basic(0x170e08)
 const flesh=new T.MeshStandardMaterial({vertexColors:true,bumpMap:skinTexture,bumpScale:1.1,emissive:0x0c0808,roughness:.51,side:T.DoubleSide})
 // Preserve the warm translucency of the membrane under night lighting.
 flesh.onBeforeCompile=shader=>{
 shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 totalEmissiveRadiance+=diffuseColor.rgb*vec3(.24,.19,.21);
 float edgeLight=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
 totalEmissiveRadiance+=edgeLight*(vec3(.022,.038,.063)+diffuseColor.rgb*.19);`)
 }
 const pigment=new Map()
 function dye(c){if(c.isMaterial)return c;if(!pigment.has(c))pigment.set(c,mat(c));return pigment.get(c)}
 function muscle(g,c,x,y,z,w,h,d,r=0){
 let o=mesh(sphere,dye(c),g);o.scale.set(w,h,d);o.position.set(x,y,z);o.rotation.z=r;return o
 }
 function tendon(g,c,...rows){return sculpt(g,dye(c),rows,.074,10)}
 function spike(g,x,y,z,dx,dy,dz,w){
 tendon(g,ridge,[x,y,z,w],[x+dx*.48,y+dy*.6,z+dz*.37,w*.59],[x+dx*.72,y+dy*.82,z+dz*.64,w*.3])
 tendon(g,horn,[x+dx*.59,y+dy*.72,z+dz*.5,w*.45],[x+dx*.83,y+dy*.9,z+dz*.76,w*.2],[x+dx,y+dy,z+dz,.08])
 }
 // A long rib cage narrows behind the sternum before widening into the hips.
 tendon(body,hide,[0,-10,-104,17,17],[0,-6,-76,32,29],[0,-7,-40,28,29],[0,-3,0,40,42],[0,6,35,44,45],[0,12,58,28,34],[0,18,66,20,20])
 tendon(neck,hide,[0,-9,-17,34],[0,7,11,29],[0,31,29,21],[0,49,49,17],[0,48,81,16])
 for(let j=0;j<13;j++){
 let z=49-j*12,h=37+14*Math.cos(j*.28),b=30+8*Math.cos(j*.32)
 muscle(body,belly,0,-30+4*Math.sin(j*.53),z,b*.74,10,9)
 spike(body,0,h-11,z,0,26+11*Math.sin(j*.58),-27,8-j*.26)
 for(let s of [-1,1]){
 let x=s*b
 tendon(body,ridge,[x*.47,h-5,z,3],[x*.88,h*.46,z-4,6],[x,1,z-7,5],[x*.81,-17,z-10,2])
 tendon(body,ember,[x*.71,h*.75,z+3,.4],[x*.97,10,z-2,1.4],[x*.95,-5,z-4,.23])
 spike(body,x*.75,h*.51,z,s*12,12,-21,4)
 }}
 for(let j=0;j<10;j++){
 let u=j/9
 muscle(neck,belly,0,-13+45*u,23+51*u,21-10*u,8,8)
 spike(neck,0,29+36*u,3+58*u,0,18+9*u,-24,6-u*2)
 for(let s of [-1,1]){
 let x=s*(25-u*11)
 tendon(neck,ridge,[x*.4,27+33*u,5+57*u,1],[x,9+42*u,12+58*u,4],[x*.55,-11+44*u,23+50*u,1])
 }
 }
 muscle(head,hide,0,3,0,24,21,23)
 tendon(head,ridge,[0,4,5,19,13],[0,3,21,16,10],[0,1,37,13,8],[0,0,43,9,6])
 muscle(jaw,hide,0,-5,15,15,7,23)
 muscle(jaw,red,0,0,15,14,3,22)
 muscle(jaw,0xbb6252,0,1,16,7,2.7,17)
 for(let s of [-1,1]){
 muscle(head,coal,s*7,6,38,3,2,5,s*.4)
 muscle(head,ridge,s*16,-3,2,10,13,15)
 let eye=joint(head,s*16,6,16);eyes.push(eye);eye.rotation.y=s*.47;eye.rotation.z=s*.43
 muscle(eye,coal,0,0,0,8,5,4)
 muscle(eye,iris,0,0,2,5.8,1.95,3)
 muscle(eye,pupil,0,0,5,.7,1.95,.5)
 tendon(head,ridge,[s*5,5,24,2],[s*17,12,16,6],[s*23,14,0,5],[s*32,22,-12,.1])
 for(let j=0;j<9;j++){
 let x=s*(15-j*.61),z=10+j*3.9
 tendon(head,horn,[x,-4,z,1.95],[x,-8,z,1.4],[x-s,-11-(j%3===0?4:0),z-1,.08])
 tendon(jaw,horn,[x,-3,z-6,1.5],[x,2,z-6,1],[x-s,4,z-7,.08])
 }
 spike(head,s*14,15,-3,s*25,39,-65,10)
 for(let i=0;i<7;i++){
 let z=9+i*4
 muscle(head,i%2?hide:ridge,s*(11-i*.9),11-i*.75,z,3.5,2.8,3.6,s*.58)
 }
 for(let i=0;i<3;i++)spike(jaw,s*(9-i*3),-9,12+i*6,s*4,-14+i*3,-9,3)
 for(let j=0;j<5;j++)spike(head,s*20,10-j*6,-4,s*(21-j),18-j*6,-34+j*3,6)
 for(let j=0;j<4;j++)spike(neck,s*11,8*j,-10+3*j,s*15,11,-25,5)
 // Shoulder muscles connect the wing spar to a scalloped, veined flight membrane.
 let w=joint(body,s*28,29,23);wings.push({w,s})
 let wrist=[s*140,147,-28]
 tendon(w,hide,[0,0,0,22],[s*54,29,-46,18],[s*83,54,-55,13],[s*115,114,-42,10],[...wrist,8],[s*152,166,-23,3])
 tendon(w,ridge,[s*50,28,-39,11],[s*86,61,-42,10],[s*120,110,-32,7],[...wrist,4])
 spike(w,s*141,147,-26,s*16,33,13,6)
 let tips=[[299,178,-92],[356,91,-142],[331,18,-175],[267,-36,-192],[186,-67,-207],[92,-80,-166],[0,-47,-97]]
 function rib(j,t){
 let [x,y,z]=tips[j]
 return V(s*(140+(x-140)*t+Math.sin(t*Math.PI)*j*4),147+(y-147)*t+Math.sin(t*Math.PI)*(22-j*4),-28+(z+28)*t)
 }
 for(let j=0;j<tips.length;j++){
 let path=[0,.34,.73,1].map(t=>[...rib(j,t).toArray(),8*(1-t)+.65])
 tendon(w,hide,...path)
 if(!j)continue
 let v=[],uv=[],ix=[],dyes=[]
 for(let k=0;k<=24;k++)for(let l=0;l<=12;l++){
 let f=l/12,t=k/24,fold=Math.sin(f*Math.PI)
 let h=t*(1-.21*fold*t*t)
 let p=rib(j-1,h).lerp(rib(j,h),f);p.z-=fold*t*23+Math.sin(f*22)*t*1.4
 let shade=.08+.9*fold**.65*Math.sin(t*2.96)**.63*(.9+.1*Math.cos(f*37+t*5))
 dyes.push(shade,shade**1.7,shade*.81)
 v.push(...p.toArray());uv.push(f,t)
 let n=k*13+l;if(k&&l)ix.push(n-14,n-13,n,n-14,n,n-1)
 }
 let geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(ix);geo.computeVertexNormals()
 geo.setAttribute("shade",new T.Float32BufferAttribute(dyes,3))
 mesh(geo,dye(0xc34227),w)
 for(let k=1;k<=3;k++){
 let p=rib(j,k*.16),q=rib(j,k*.16+.25).lerp(rib(j-1,k*.16+.25),.25)
 tendon(w,red,[...p.toArray(),1.3],[...q.toArray(),.1])
 }
 }
 // Forefeet below the shoulder, weight over the toes, rear hocks angled back.
 let arm=joint(body,s*32,6,43),elbow=joint(arm,s*14,-38,-17);arms.push({arm,elbow,s})
 tendon(arm,hide,[-s*7,12,-6,21],[s*3,-2,0,22],[s*10,-23,-9,16],[s*14,-38,-17,11])
 tendon(arm,ridge,[s*7,25,-7,4],[s*17,4,2,10],[s*18,-19,-6,5],[s*17,-36,-18,2])
 for(let j=0;j<4;j++)spike(arm,s*14,13-j*8,1,s*15,9,-26,5)
 tendon(elbow,hide,[0,3,0,12],[s*3,-13,5,13],[s*4,-34,23,8],[s*4,-43,29,10])
 for(let j=0;j<3;j++)spike(elbow,s*8,-j*8,j*5,s*7,6,-20,4)
 let hip=joint(body,s*24,-6,-70),hock=joint(hip,s*14,-44,-16);legs.push({hip,hock,s})
 tendon(hip,hide,[-s*5,7,-8,23],[s*10,-10,6,25],[s*18,-27,20,17],[s*15,-37,2,14],[s*14,-45,-16,10])
 tendon(hip,ridge,[s*15,11,-11,5],[s*26,-9,4,12],[s*22,-26,21,7])
 tendon(hock,hide,[0,3,-3,11],[s*3,-11,0,8],[s*4,-25,12,10])
 spike(hock,0,-2,-5,0,5,-20,5)
 for(let [limb,y,z] of [[elbow,-44,31],[hock,-26,14]]){
 muscle(limb,hide,s*4,y,z,15,7,14)
 for(let j=-1.5;j<=1.5;j++){
 let x=s*4+j*7,f=z+14-Math.abs(j)*3
 tendon(limb,ridge,[s*4+j*5,y+3,z,5],[x,y+2,f,5],[x+j*2,y-2,f+7,3])
 tendon(limb,horn,[x,y+2,f,3.9],[x+j*2,y+1,f+8,2.7],[x+j*4,y-6,f+15,.12])
 }
 }
 }
 let parent=body
 for(let j=0;j<15;j++){
 let knot=joint(parent,0,j?-3:-10,j?-19:-94),r=20-j*1.28;tail.push(knot)
 tendon(knot,hide,[0,0,2,r],[0,-3,-20,Math.max(.1,r-1.25)])
 spike(knot,0,r*.7,-7,0,r,-14,r*.34)
 if(j<12)for(let s of [-1,1])spike(knot,s*r*.76,0,-4,s*r*.6,r*.36,-13,r*.21)
 parent=knot
 }
 // Batch skin and bone by joint while keeping the moving parts independent.
 let groups=new Map()
 root.traverse(o=>{
 if(!o.material?.isMeshStandardMaterial)return
 if(!groups.has(o.parent))groups.set(o.parent,[])
 groups.get(o.parent).push(o)
 })
 for(let [g,parts] of groups){
 let v=[],rgb=[],uv=[],ix=[],norm=[]
 for(let o of parts){
 let geo=o.geometry,attr=geo.attributes,base=v.length/3,c=o.material.color
 o.updateMatrix()
 let normal=new T.Matrix3().getNormalMatrix(o.matrix)
 for(let i=0;i<attr.position.count;i++){
 let p=V().fromBufferAttribute(attr.position,i).applyMatrix4(o.matrix)
 let n=V().fromBufferAttribute(attr.normal,i).applyNormalMatrix(normal)
 let grain=.9+.1*Math.sin(p.x*1.6+p.z*2.4+p.y*.7)
 v.push(...p.toArray());norm.push(...n.toArray());let shade=attr.shade;rgb.push(c.r*grain*(shade?.getX(i)??1),c.g*grain*(shade?.getY(i)??1),c.b*grain*(shade?.getZ(i)??1))
 uv.push(attr.uv.getX(i),attr.uv.getY(i))
 }
 for(let i of geo.index.array)ix.push(base+i)
 o.removeFromParent()
 }
 let geo=new T.BufferGeometry()
 for(let [key,data,width] of [['position',v,3],['normal',norm,3],['color',rgb,3],['uv',uv,2]])geo.setAttribute(key,new T.Float32BufferAttribute(data,width))
 geo.setIndex(ix);mesh(geo,flesh,g).castShadow=true
 }

 let sun=mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
 transparent:true,depthWrite:false,uniforms:{time:{value:0}},
 vertexShader:`varying vec2 p;void main(){p=position.xy;vec4 c=modelViewMatrix*vec4(0.,0.,0.,1.);c.xy+=p*length(modelMatrix[0].xyz);gl_Position=projectionMatrix*c;}`,
 fragmentShader:`varying vec2 p;uniform float time;
 void main(){
 float r=length(p),a=atan(p.y,p.x),t=time;
 float arc=sin(11.*a+3.*t+2.*sin(6.*a-t))+sin(47.*a-t*6.+r*21.)*.4;
 float q=r-.46,flame=exp(-abs(q)*(11.+4.*arc));
 float rays=pow(abs(sin(21.*a+2.*sin(8.*a+t))),16.)*max(0.,1.-r);
 vec3 col=vec3(.04,.009,.09)+vec3(1.,.19,.036)*flame+vec3(1.,.9,.46)*exp(-abs(q)*76.)+vec3(.95,.21,.06)*rays*step(.46,r);
 gl_FragColor=vec4(col,(1.-smoothstep(.82,1.,r))*clamp(1.-smoothstep(.45,.51,r)+flame*2.+rays,0.,1.));
 }`
 }),root)
 sun.raycast=()=>{};sun.visible=false;root.visible=false
 return {root,body,head,jaw,neck,wings,arms,legs,eyes,tail,ember,sun,tint,winged:true}
}
function sovereignPose(a,t,move,u){
 let pulse=move<0?0:Math.sin(Math.PI*u),ult=move===6,cut=move===0?pulse*Math.cos(u*5):0
 let breath=Math.sin(t*2.1),beat=Math.sin(t*2.65),lift=move===5?115*Math.sin(Math.min(1,u/.64)*Math.PI):pulse*(ult?64:8)
 a.body.scale.set(1+breath*.024,1+breath*.013,1+breath*.032)
 a.body.position.y=83+1.25*breath+lift
 a.body.rotation.set(move===4?.19*pulse:.012*Math.sin(t)-pulse*(ult?.53:.05),cut*1.3+(move===1?Math.PI*2*u:0),cut*.2)
 a.neck.rotation.set(.059*breath-.23*pulse,.117*Math.sin(t*.83),.035*Math.cos(t))
 a.head.rotation.set(.18+.07*Math.sin(t*2-.6)+pulse*(ult?-.41:.24),.11*Math.sin(t*1.3),.04*Math.sin(t*1.8))
 a.jaw.rotation.x=.13+.07*breath+pulse*(ult||move===2?.79:.42)
 a.ember.color.setRGB(1,.08+.57*pulse,.014)
 for(let eye of a.eyes)eye.scale.y=1-.95*Math.pow(Math.max(0,Math.cos(t*1.42)),180)
 let stride=a.stride||0
 const pace=a.pace||0
 a.tail.forEach((o,j)=>o.rotation.set(.008+.012*Math.sin(t*1.12-j*.52),.041*Math.sin(t*1.44-j*.42)+.085,0))
 for(let {hip,hock,s} of a.legs){
 let gait=s*Math.sin(stride)*pace
 hip.rotation.x=gait*.34-pulse*.19
 hock.rotation.x=Math.max(0,gait)*.42
 }
 for(let {w,s} of a.wings){
 w.rotation.z=s*(.07+.085*beat+.16*pulse)
 w.rotation.y=s*(.04+.084*Math.sin(t*2.65-.81)-pulse*.16)
 w.rotation.x=.077*Math.cos(t*2.65)
 }
 for(let {arm,elbow,s} of a.arms){
 let gait=-s*Math.sin(stride)*pace
 arm.rotation.set(gait*.35-pulse*(move===0&&s<0?.28:1.12),s*pulse*.27+cut,s*(.035+pulse*(ult?.64:move===1?1.35:.24)))
 elbow.rotation.x=-Math.max(0,gait)*.48-pulse*(move===3?.85:.21)
 }
 a.sun.visible=ult&&u<.91
 if(a.sun.visible){
 a.sun.position.set(0,305-223*T.MathUtils.smoothstep(u,.68,.9),186)
 a.sun.scale.setScalar(210*T.MathUtils.smoothstep(u,0,.31)*(1-.9*T.MathUtils.smoothstep(u,.84,.91)))
 a.sun.material.uniforms.time.value=t
 }
}
function eclipseAttack(a,m,u,point,start){
 const count=[8,14,10,10,8,12,26][m],ult=m===6,focus=point(0,186)
 if(!a.stage){
 a.stage=1
 play(48,ult?650:225,ult?1.65:.34,.32,'triangle')
 if(ult||m===3){
 for(let j=0;j<4;j++)effect(ring,j%2?a.tint:0xff3764,focus.clone().add(V(0,18+j*43,0)),260,ult?1.6:.67,V(),-248)
 }else flareAt(start,0,81,.36)
 }
 while(a.stage<=count&&u>=.25+.62*(a.stage-1)/(count-1)){
 let i=a.stage++-1,r=i/(count-1),b=r*Math.PI*(ult?5:2),radius=m===3?180*(1-r):ult?318*(1-r):158
 let [x,z]=[[(r-.5)*340,189-300*(r-.5)**2],[Math.cos(b)*radius,Math.sin(b)*radius],[0,46+i*51],[Math.sin(b)*radius,186+Math.cos(b)*radius],[i%2?58:-58,81],[Math.cos(b)*133,65+Math.sin(b)*133],[Math.cos(b)*radius,186+Math.sin(b)*radius]][m]
 let q=point(x,z),color=i%2?a.tint:0xff325f,final=ult&&i===count-1
 let size=final?275:ult?96:[67,62,78,75,71,79][m]
 let origin=ult?a.sun.getWorldPosition(V()):m===3?q.clone().add(V(0,312,0)):m===2?a.head.localToWorld(V(0,-9,43)):a.arms[i%2].elbow.localToWorld(V(0,-44,44))
 if(m===0||m===1||m===4){
 if(i===0||i===4){
 let arc=effect(slashGeo,color,point(0,m===0?81:0).add(V(0,61,0)),86,.48,V(0,-42,0),128)
 arc.rotation.set(1.39,a.root.rotation.y,i*.75,'YXZ')
 }
 if(i)rayFX(a.lastEdge,q,11,0xffda75,.24)
 a.lastEdge=q
 }
 if(m===5){
 let shard=effect(gemGeo,0xffbf50,q,1,.48,V(0,128,0))
 shard.scale.set(16,94,16);shard.rotation.z=Math.cos(b)*.42
 }else{
 let outer=rayFX(origin,q,m===2?26:ult?18:8,color,.29)
 outer.material.blending=T.AdditiveBlending
 rayFX(origin,q,m===2?10:4,0xfff7cf,.2)
 }
 if(ult||m===2||i%3===0)flareAt(q,0,final?660:128,.47)
 effect(sphere,color,q,4,.33,V(0,29,0),size*.43)
 effect(ring,color,q,5,.58,V(),size*1.55)
 spray(q,0,final?140:9,final?265:92,2)
 if(final){
 for(let j=0;j<12;j++){
 let end=point(352*Math.sin(j*.524),186+352*Math.cos(j*.524))
 rayFX(focus,end,9,0xffda66,.66)
 puff(end,46,2.2,true)
 }
 for(let j=0;j<3;j++)effect(ring,0xffde88,focus,12,1+j*.24,V(0,26*j,0),488-j*47)
 play(89,18,1.9,.62,'triangle');play(1250,42,1.7,.46,'noise')
 }
 fracture(q,9,size);shake=final?14:ult?6:3
 if(i%4===0)play(215,27,.43,.29,'noise')
 }
}


function createSpecies(type){if(type===18)return sovereignModel();return type>=12?eliteModel(type):illustrate(type<2?monster(type===1):type<5?wildBeast(type):exotic(type),type)}
const book=$('#catalog'),menu=$('#breed'),entries=[...menu.options].slice(1).map(o=>o.text.split(' · ')),demos=new Map()
const normalGroup=document.createElement('optgroup'),rareGroup=document.createElement('optgroup')
normalGroup.label='Standard';rareGroup.label='Premium'
for(let option of [...menu.options])normalGroup.append(option)
normalGroup.firstChild.text='Standard · Cycle monsters'
rareGroup.append(new Option('Premium · Cycle monsters','elite'))
elites.forEach((data,i)=>{entries.push([data.title,data.name]);rareGroup.append(new Option('★ '+data.name+' · '+data.title,i+12))})
menu.append(normalGroup,rareGroup)
const stageScene=new T.Scene(),showCam=new T.PerspectiveCamera(37,1,.5,1600)
let zoomArt=1,preview=null,picked=12,spin=-.54,turning=null,rareIndex=0
stageScene.add(new T.HemisphereLight(0xffffff,0x899ed6,1.44))
for(let [x,y,z,c,i] of [[-2,4,4,0xffebd5,2.6],[3,2,-4,0x7caaff,4.6],[-3,-1,-2,0xff956b,1.9]]){
 let o=new T.DirectionalLight(c,i);o.position.set(x,y,z);stageScene.add(o)}
function showEntry(type){
 zoomArt=1;picked=type;spin=type===18?-.63:type===15?-.49:type===17?-.71:type===14?-.33:type===13?-.35:-.44
 let rare=type>=12,data=elites[type-12],tint=data?.color||'#'+regularKeys[type][3].toString(16).padStart(6,'0')
 book.style.setProperty('--accent',tint);book.dataset.tier=rare?'rare':'regular'
 $('#standard').classList.toggle('chosen',!rare);$('#elite').classList.toggle('chosen',rare)
 $('#entries').replaceChildren()
 entries.forEach(([label,name],id)=>{
 if((id>=12)!==rare)return
 let b=document.createElement('button');b.className=id===type?'chosen':''
 b.innerHTML='<span>'+name+'</span><em>'+label+'</em>';b.onclick=()=>showEntry(id);$('#entries').append(b)
 })
 $('#entries .chosen')?.scrollIntoView({block:'nearest',inline:'nearest'})
 $('#titleBeast').textContent=entries[type][1]
 $('#subBeast').textContent=entries[type][0]+'　 /　HP '+healthList[type]
 $('#descBeast').textContent=data?.desc||'Press H to use '+signatureNames[type]+' while piloting.'
 let names=data?.moves||[...commonMoves.slice(0,6),signatureNames[type]]
 $('#skillList').innerHTML=names.map((s,i)=>'<div><kbd>'+letters[i]+'</kbd>'+s+'</div>').join('')
 $('#applyEntry').textContent=drive?'Switch monster':'Ready to summon'
 for(let a of demos.values())a.root.visible=false
 if(!demos.has(type)){
 let state=seed,model=createSpecies(type);seed=state
 stageScene.add(model.root)
 let a={...model,type,t:.94,life:0,cycle:-1,old:new Map(),step:Infinity,hits:{hand:0,tail:0},cues:new Set(),origin:V(),aim:V(0,0,200)}
 if(!rare)animateMonster(a,0,null)
 else elitePose(a,0,0,-1,0)
 a.root.position.set(0,0,0);a.root.rotation.set(0,0,0);demos.set(type,a)
 }
 demos.get(type).root.visible=true
}
function drawPreview(t){
 if(!preview)preview=new T.WebGLRenderer({canvas:$('#portrait'),alpha:true,antialias:true})
 let w=$('#portrait').clientWidth,h=$('#portrait').clientHeight
 if(!w||!h)return
 if(preview.domElement.width!==w*2||preview.domElement.height!==h*2)preview.setSize(w*2,h*2,false)
 let a=demos.get(picked)
 if(turning===null&&zoomArt===1)spin+=.00058
 if(picked>=12)elitePose(a,t*.001,.14*Math.sin(t*.0013),-1,0)
 else{
 let time=t*.001
 regularMotion(a,time,.13+.11*Math.sin(time*2))
 a.body.scale.y=1+.022*Math.sin(time*2.2)
 a.head.rotation.y=.13*Math.sin(time*1.42)
 a.jaw.rotation.x=.08+.07*Math.cos(time*2.8)
 if(picked===5)for(let p of a.parts){p.g.rotation.z=p.s*.33*Math.sin(time*2.1);p.tip.rotation.z=p.s*.42*Math.sin(time*2.1-.7)}
 if(picked===1)for(let w of a.wings)w.wing.rotation.z=w.s*.22*Math.sin(time*2.2)
 if(picked===6)for(let {g,i} of a.parts){
 let r=Math.min(1,i/10)
 g.position.x=12*Math.sin(1.88)+r*26*Math.sin(time*1.4-i*.37)
 if(i>10)g.position.z=-36-(i-10)*6
 }
 if(picked===7)for(let p of a.parts)p.chain.forEach((o,i)=>{o.rotation.y=.16*Math.sin(time*2+p.j+i*.6)})
 }
 a.root.rotation.y=spin
 let center=[96,68,64,68,96,146,65,66,54,72,74,53,96,151,85,104,99,76,119][picked]
 let radius=[133,175,127,142,140,174,102,158,117,114,133,132,135,149,132,148,142,134,293][picked]
 showCam.aspect=w/h;showCam.zoom=zoomArt;showCam.updateProjectionMatrix()
 if(picked>=12)center+=Math.min(1,(zoomArt-1)*1.1)*[42,0,-8,45,8,-20,35][picked-12]
 showCam.position.set(0,center+radius*(picked===18?.52:picked===5?1.68:picked===13?2.37:picked===14?.61:picked===17?1.28:picked===15?.98:.36),radius*3.18/Math.min(1,showCam.aspect))
 if(picked===18){
 let focus=zoomArt>1?Math.min(1,(zoomArt-1)*1.35):0
 let mid=T.MathUtils.lerp(-133,142,focus)*Math.sin(spin)
 showCam.position.x=mid
 showCam.lookAt(mid,center,0)
 }else showCam.lookAt(0,center,0)
 preview.render(stageScene,showCam)
}
$('#portrait').onwheel=e=>{e.preventDefault();zoomArt=T.MathUtils.clamp(zoomArt*Math.exp(-e.deltaY*.0012),.76,2.85)}
$('#portrait').ondblclick=()=>zoomArt=1
$('#portrait').onpointerdown=e=>{turning=e.clientX;e.target.setPointerCapture(e.pointerId)}
$('#portrait').onpointermove=e=>{if(turning!==null){spin+=(e.clientX-turning)*.013;turning=e.clientX}}
$('#portrait').onlostpointercapture=()=>turning=null
$('#catalogButton').onclick=()=>{
 clearInput();book.showModal();showEntry(menu.value==='auto'||menu.value==='elite'?12:+menu.value)
}
$('#elite').onclick=()=>showEntry(12)
$('#standard').onclick=()=>showEntry(0)
$('#closeBook').onclick=()=>book.close()
book.onclose=()=>{clearInput();turning=null}
$('#applyEntry').onclick=()=>{
 book.close();menu.value=String(picked)
 if(drive)menu.onchange();else{disembark();select(9,true)}
}

// Player vehicles are independent of the automatic defense roster.
let vehicle=null
const helm=document.createElement('select'),consoleBar=document.createElement('div')
helm.id='helm';helm.setAttribute('aria-label','Pilot a vehicle')
for(let [value,label] of Object.entries({'':'Pilot a vehicle',carrier:'Carrier',battleship:'Battleship',sub:'Submarine',bomber:'Heavy bomber',b2:'B-2 Spirit',strike:'Strike aircraft',flak:'AA gun',tank:'Tanks',howitzer:'Howitzers',rocket:'Multiple rocket launcher',heli:'Attack helicopter',jet:'Jets',drone:'Combat drone',ship:'Ships'}))helm.add(new Option(label,value))
$('#orbit').before(helm)
consoleBar.id='cockpit'
consoleBar.innerHTML='<div><strong></strong><span></span></div><button id="aux"></button><button id="salvo"></button><button id="disembark">Esc · Exit</button>'
$('main').append(consoleBar)
const aux=$('#aux'),salvoButton=$('#salvo')
const downView=document.createElement('button')
aux.before(downView)
downView.onclick=()=>{
 downView.blur()
 if(vehicle?.key!=='b2')return
 vehicle.down=!vehicle.down
 document.body.classList.toggle('downView',vehicle.down)
 helmLabels()
}
function disembark(){
 helm.value=''
 if(!vehicle)return
 let v=vehicle
 v.target.dead=true
 for(let r of v.fire)r.g.visible=false
 v.unit.removeFromParent();v.fighter?.removeFromParent()
 if(v.trace)v.trace.material.dispose()
 if(v.foam)v.foam.material.dispose()
 cam.fov=v.fov;cam.updateProjectionMatrix()
 vehicle=null;jet.visible=true;clearInput();next=0
 document.body.classList.remove('atHelm')
 document.body.classList.remove('downView')
}
const b2Modes=[
 {id:'nuclear',label:'Drop tactical nuke',volley:[1,0,9]},
 {id:'buster',label:'Bunker buster',volley:[1,0,4]},
 {id:'carpet',label:'Carpet bombing',volley:[12,.095,5.5]}
]
function helmLabels(){
 let v=vehicle,k=v.key
 aux.hidden=!['b2','carrier','sub','ship','heli','jet'].includes(k)
 downView.hidden=k!=='b2'
 downView.textContent=v.down?'V · Rear view':'V · Look down'
 aux.textContent='Space · '+(['ship','heli','jet'].includes(k)?(v.altFire?'Switch to missiles':k==='ship'?'Switch to gun':'Switch to cannon'):k==='sub'?(v.dive?'Surface':'Dive'):v.flying?'Return to carrier':'Launch fighter')
 v.label=v.altFire?(k==='ship'?'Naval gun':'Cannon burst'):v.flying?'Launch missile':({tank:'Fire main gun',howitzer:'Artillery fire',rocket:'Rocket barrage',jet:'Launch missile',heli:'Launch missile',drone:'Guided missile',ship:'Launch missile',carrier:'Launch fighter',sub:'Launch missile',battleship:'Fire broadside',flak:'Fire AA guns',strike:'Fire rockets',bomber:'Drop bombs'})[k]
 if(k==='b2'){
 v.label=b2Modes[v.mode].label
 aux.textContent='Space · Switch weapon '+(v.mode+1)+'/3'
 }
 salvoButton.textContent=v.label
 consoleBar.querySelector('strong').textContent=v.flying?'Carrier fighter':helm.selectedOptions[0].text
}
// Draw both bow waves and the turbulent propeller wash on one waterline plane.
const wakePlane=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2)
function shipWake(parent,kind){
 const length=kind==='carrier'||kind==='battleship'?116:89
 const width=kind==='sub'?6:kind==='ship'?7:11
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,
 uniforms:{clock:{value:0},power:{value:0},beam:{value:width/length}},
 vertexShader:`varying vec2 st;
 void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 st;uniform float beam,power,clock;
 float hash(vec2 p){return fract(sin(dot(p,vec2(43.7,71.3)))*2346.31);}
 float noise(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
 }
 void main(){
 float x=st.x-.5,z=(1.-st.y)*2.;
 float n=noise(vec2(x*37.,z*24.-clock*3.))*.55+noise(vec2(x*132.,z*103.-clock*9.))*.45;
 float crest=abs(abs(x)-beam*smoothstep(.0,.27,z)-z*.112-.045*(n-.5));
 float foam=1.-smoothstep(.002,.015+z*.042,crest);
 float trail=smoothstep(.86,1.09,z)*(1.-smoothstep(.01,.055+.16*(z-.8),abs(x)));
 float alpha=(foam+trail)*power*smoothstep(.03,.22,z)*(1.-smoothstep(.66,1.99,z));
 gl_FragColor=vec4(mix(vec3(.28,.73,.81),vec3(.96,1.,1.),n),alpha*smoothstep(.2,.86,n));
 }`})
 const o=mesh(wakePlane,m,parent)
 o.scale.set(length,1,2*length);o.position.z=-length*.5;o.visible=false
 return o
}
function updateWake(o,dt,speed,y){
 const u=o.material.uniforms
 u.clock.value+=dt
 u.power.value=T.MathUtils.damp(u.power.value,y<-.5?0:Math.min(1,Math.abs(speed)/34),3,dt)
 o.visible=y>-.5&&u.power.value>.035
 o.position.y=1.24-y;o.rotation.z=-o.parent.rotation.z
 o.position.z=(speed<0?1:-1)*o.scale.x*.5
 o.rotation.y=speed<0?Math.PI:0
}
function board(k){
 if(k)$("#catalogButton").hidden=true
 if(mode>=12)select(0)
 disembark()
 if(!k||erased||nova)return
 leaveBeast();clearInput()
 if(rotateMode)$('#orbit').click()
 helm.value=k
 let unit=equipment(k),sea=['carrier','battleship','sub','ship'].includes(k),air=['strike','bomber','b2','heli','jet','drone'].includes(k)
 scene.add(unit)
 let v=vehicle={key:k,unit,sea,air,fov:cam.fov,angle:Math.PI,orbit:0,tilt:.48,zoom:1,speed:0,cd:0,fire:[],elapsed:0,depth:0}
 if(sea){
 v.foam=shipWake(unit,k)
 let p=fleetPoint(0,0),best=-Infinity
 for(let slot=0;slot<3;slot++)for(let t=0;t<60;t+=4){
 let q=fleetPoint(slot,t),score=waterDistance(cityId,q.x,q.z)-q.distanceTo(pos)*.032
 if(score>best){best=score;p=q}
 }
 unit.position.copy(p)
 let bestRun=-Infinity
 for(let i=0;i<32;i++){
 let a=i*Math.PI/16,run=0
 for(let j=-50;j<=190;j+=10){let w=waterDistance(cityId,p.x+j*Math.sin(a),p.z+j*Math.cos(a));if(w<3)break;run+=Math.min(45,w)}
 if(run>bestRun){v.angle=a;bestRun=run}
 }
 }else if(air)unit.position.set(pos.x,k==='bomber'||k==='b2'?350:245,Math.min(900,pos.z+335))
 else{
 let lanes=new Map()
 for(let l of traffic){
 let id=[l.vertical,l.line,l.start].join('/')
 if(lanes.has(id))continue
 let along=T.MathUtils.clamp(l.vertical?pos.z:pos.x,l.start,l.start+l.len)
 let p=l.vertical?V(l.line,0,along):V(along,0,l.line)
 if(waterDistance(cityId,p.x,p.z)<0)lanes.set(id,{p,vertical:l.vertical,d:p.distanceToSquared(pos)})
 }
 let roads=[...lanes.values()].sort((a,b)=>a.d-b.d)
 let lane=roads.slice(0,120).find(({p,vertical})=>!buildings.some(b=>!b.mass&&
 Math.abs(b.x-p.x)<b.w*.5+(vertical?6:20)&&Math.abs(b.z-p.z)<b.d*.5+(vertical?20:6)))||roads[0]
 unit.position.copy(lane?.p||pos)
 if(lane&&!lane.vertical)v.angle=Math.PI/2
 }
 if(!air&&!sea||k==='sub'){
 v.trace=new T.Mesh(unit.geometry,new T.MeshBasicMaterial({color:0x64ffea,depthTest:false,depthWrite:false,transparent:true,opacity:.22}))
 v.trace.renderOrder=900
 unit.add(v.trace)
 if(!sea)v.tilt=.95
 }
 v.maxHp=v.hp=sea?155:air?90:120
 v.target={player:true,g:unit,dead:false}
 v.velocity=V();v.threat=1.7;v.flash=0
 v.orbit=v.angle
 unit.rotation.y=v.angle
 if(k==='heli'||k==='drone'){
 let rotor=v.rotor=joint(unit,0,k==='heli'?6.1:.38,k==='heli'?0:-9.23)
 for(let j=0;j<(k==='heli'?2:3);j++){
 let blade=box(0,0,0,k==='heli'?35:5.6,.22,k==='heli'?1:.25,steelWar,rotor)
 if(k==='heli')blade.rotation.y=j*Math.PI/2
 else blade.rotation.z=j*Math.PI/3
 }
 v.zoom=.66
 }
 if(k==='b2'){v.mode=0;v.tilt=1.15;v.zoom=.93;v.bank=0;v.climb=0;v.down=false}
 if(sea)v.zoom=k==='ship'||k==='sub'?.6:.78
 if(k==='jet'||k==='strike')v.zoom=.63
 if(k==='carrier'||k==='battleship')v.tilt=.59
 if(k==='carrier'){
 v.fighter=equipment('jet');unit.add(v.fighter);v.fighter.position.set(-9,11,-36)
 }
 jet.visible=false;cam.fov=51;cam.updateProjectionMatrix()
 document.body.classList.add('atHelm');helmLabels()
}
function auxiliary(){
 let v=vehicle
 if(!v)return
 if(v.key==='b2'){
 v.mode=(v.mode+1)%b2Modes.length
 play(450,740,.12,.09)
 }
 if(['heli','jet','ship'].includes(v.key))v.altFire=!v.altFire
 if(v.key==='sub'){v.dive=!v.dive;play(500,148,.62,.14)}
 if(v.key==='carrier'){
 v.flying=!v.flying;v.speed=v.cd=0;v.takeoff=0
 v.target.dead=true;v.target={player:true,g:v.flying?v.fighter:v.unit,dead:false};v.velocity.set(0,0,0)
 if(v.flying){
 scene.attach(v.fighter);v.shipAngle=v.angle
 play(130,1300,1.3,.35,'noise')
 }else{
 v.angle=v.shipAngle;v.unit.add(v.fighter);v.fighter.position.set(-9,11,-36);v.fighter.rotation.set(0,0,0)
 }
 }
 clearInput();helmLabels()
}
helm.onchange=()=>{helm.blur();board(helm.value)}
aux.onclick=()=>{aux.blur();auxiliary()}
$('#disembark').onclick=disembark
salvoButton.onclick=()=>{salvoButton.blur();pointer.set(0,0);vehicleShoot()}
function vehicleShoot(){
 let v=vehicle
 if(!v||v.cd>0)return
 if(v.key==='carrier'&&!v.flying){auxiliary();return}
 let k=v.flying?'jet':v.key,obj=v.flying?v.fighter:v.unit
 let end=k==='b2'?obj.position.clone():target()||obj.position.clone().addScaledVector(obj.getWorldDirection(V()),330).setY(0)
 if(v.altFire)k=k==='ship'?'navalGun':'cannon'
 let loadout=k==='b2'?b2Modes[v.mode]:null
 let [count,delay,cool]=loadout?loadout.volley:({tank:[1,0,1.04],howitzer:[1,0,1.78],rocket:[10,.09,3.2],heli:[4,.16,1.7],ship:[2,.24,2.1],drone:[1,0,.87],navalGun:[2,.21,1.06],cannon:[7,.065,.48],battleship:[3,.14,1.85],sub:[1,0,1.6],jet:[2,.13,.91],strike:[4,.11,1.26],flak:[5,.075,.47],bomber:[6,.14,2.65]})[k]
 let missile=['jet','sub','strike','heli','ship','drone','rocket'].includes(k),bomb=k==='bomber'||k==='b2',gun=k==='flak'||k==='cannon'
 v.cd=cool
 for(let i=0;i<count;i++){
 let q=end.clone(),s=i%2?1:-1
 let muzzle={b2:V(0,-3,0),tank:V(0,5.2,18),howitzer:V(0,13,15),rocket:V((i%5-2)*1.62,10,2),heli:V(9*s,-1,3),ship:V(s*4,14,-10),drone:V(4*s,-1,3),navalGun:V(0,9,37),cannon:V(s*2,-1,9)}[k]
 if(k==='b2'){
 if(loadout.id==='carpet')muzzle.x=(i%3-1)*4
 }else if(bomb){
 let d=obj.getWorldDirection(V()).setY(0).normalize(),delta=end.clone().sub(obj.position).setY(0)
 q.copy(obj.position).addScaledVector(d,T.MathUtils.clamp(delta.dot(d),40,255)+i*26)
 q.y=Math.max(0,elevation(q.x,q.z))
 }else if(k==='rocket'){q.x+=(i%5-2)*26;q.z+=i<5?-18:18;q.y=Math.max(0,end.y-i)}
 else if(i){q.x+=s*(gun?2:10);q.z+=i*(gun?1:6)}
 let g=acquireRound(missile,bomb)
 g.visible=true;g.position.copy(obj.position);g.scale.setScalar(.001)
 v.fire.push({g,obj,k,i,q,loadout,missile,bomb,gun,age:-delay*i,victim:bomb?null:end.victim,offset:muzzle||(k==='sub'?V(0,5,17):k==='battleship'?V((i-1)*3,14,54):gun?V(s*3,10,10):V(s*3,-3,1))})
 }
}
function busterImpact(p){
 const base=V(p.x,elevation(p.x,p.z),p.z)
 const surface=base.clone().setY(Math.max(0,base.y))
 impact(base,1)
 dig(base,0,46)
 effect(ring,0xffdf91,surface,3,.86,V(),92)
 effect(sphere,0xffad48,surface,6,.52,V(0,45,0),32)
 for(let j=0;j<16;j++){
 const a=j*Math.PI/8
 toss(surface,V(Math.cos(a)*34,72+24*Math.sin(3*a),Math.sin(a)*34),3)
 }
 play(104,27,1.65,.52,'triangle')
}
function vehicleRounds(v,dt){
 v.fire=v.fire.filter(r=>{
 r.age+=dt
 if(r.age<0)return true
 if(r.buried){
 if(r.age<r.duration+.36)return true
 busterImpact(r.q)
 return false
 }
 if(!r.start){
 r.start=r.obj.localToWorld(r.offset)
 if(r.loadout){
 // Sample each release independently, then keep the horizontal coordinates fixed.
 if(r.loadout.id!=='carpet')r.start.set(r.obj.position.x,r.start.y,r.obj.position.z)
 r.q.copy(r.start)
 r.q.y=Math.max(0,elevation(r.start.x,r.start.z))
 }
 r.g.position.copy(r.start);r.g.scale.setScalar(r.gun?.57:r.bomb?1.4:1.2)
 r.duration=r.bomb?1.2:T.MathUtils.clamp(r.start.distanceTo(r.q)/(r.gun?740:470),r.k==='sub'?1:.28,3)
 play(r.gun?560:r.missile?1200:160,42,r.gun?.12:.5,r.loadout?.id==='carpet'?.07:.18,'noise')
 if(!r.bomb&&r.start.y>0)effect(sphere,0xffcc75,r.start,3,.16,V(),6)
 }
 let t=Math.min(1,r.age/r.duration)
 if(r.missile&&r.k!=='rocket'&&pack.includes(r.victim))r.victim.body.getWorldPosition(r.q)
 let p=r.start.clone().lerp(r.q,r.k==='sub'?t*t:t)
 if(r.bomb)p.y=T.MathUtils.lerp(r.start.y,r.q.y,t*t)
 else p.y+=4*t*(1-t)*(r.k==='howitzer'?165:r.k==='tank'?5:r.k==='rocket'?95:r.k==='ship'?113:r.k==='sub'?148:r.k==='battleship'?86:r.gun?2:13)
 r.g.lookAt(p);r.g.position.copy(p)
 if(r.k==='sub'&&!r.surfaced&&p.y>0){r.surfaced=true;effect(ring,0xa3ebff,p,3,.65,V(),18);puff(p,8,.45,false)}
 if(r.missile&&p.y>0)puff(p,2,.46,false)
 if(t<1)return true
 r.g.visible=false
 if(r.loadout?.id==='nuclear'){detonate(r.q,.58);return false}
 if(r.loadout?.id==='buster'){
 r.buried=true
 effect(ring,0xffcc70,r.q,2,.33,V(),25)
 puff(r.q,9,.44,false)
 fracture(r.q,0,18)
 play(850,62,.35,.3,'noise')
 return true
 }
 impact(r.q,r.gun?2:r.k==='rocket'?4:r.missile||r.k==='howitzer'?1:0,r.victim)
 return false
 })
}
function vehicleFrame(dt){
 let v=vehicle,obj=v.flying?v.fighter:v.unit,p=obj.position,air=v.air||v.flying
 let turn=axis('A','D'),thrust=axis('W','S')
 v.velocity.copy(p)
 v.elapsed+=dt;v.cd=Math.max(0,v.cd-dt)
 const spirit=v.key==='b2'
 if(spirit){
 v.bank=T.MathUtils.damp(v.bank,turn*.52,4,dt)
 v.angle+=dt*v.bank*(1.15+.38*v.speed/130)
 v.climb=T.MathUtils.damp(v.climb,axis('Z','X')*75,4,dt)
 p.y=T.MathUtils.clamp(p.y+v.climb*dt,240,500)
 }else v.angle+=turn*dt*(v.sea&&!air?.78:1.46)
 if(air&&v.key!=='b2'&&Math.max(Math.abs(p.x),Math.abs(p.z))>900){
 let toCenter=Math.atan2(-p.x,-p.z)-v.angle
 v.angle+=T.MathUtils.clamp(Math.atan2(Math.sin(toCenter),Math.cos(toCenter)),-dt*2.9,dt*2.9)
 }
 if(v.rotor){
 if(v.key==='heli')v.rotor.rotation.y+=dt*33
 else v.rotor.rotation.z+=dt*46
 }
 let top=air?({heli:92,drone:118,b2:130,bomber:139,jet:215}[v.key]||183):v.sea?53:v.key==='howitzer'?45:68
 if(spirit){
 v.speed=T.MathUtils.damp(v.speed,top*Math.max(0,thrust),thrust<0?6:thrust?1.6:3.5,dt)
 if(v.speed<.1)v.speed=0
 }else v.speed=T.MathUtils.damp(v.speed,top*(air&&v.key!=='heli'?.67+.33*thrust:thrust),3,dt)
 let d=V(Math.sin(v.angle),0,Math.cos(v.angle)),q=p.clone().addScaledVector(d,v.speed*dt)
 if(air){
 if(spirit){
 q.x=T.MathUtils.clamp(q.x,-1035,1035);q.z=T.MathUtils.clamp(q.z,-1035,1035)
 }else if(Math.max(Math.abs(q.x),Math.abs(q.z))>1050){
 v.angle=Math.atan2(-p.x,-p.z);q.copy(p)
 }
 p.copy(q)
 if(v.key==='heli'||v.key==='drone')p.y=T.MathUtils.clamp(p.y+axis('Z','X')*dt*105,55,410)
 if(v.flying){v.takeoff+=dt;p.y=11+238*T.MathUtils.smoothstep(v.takeoff,.42,2.65)}
 obj.rotation.set(v.flying&&v.takeoff<2.6?-.19:0,v.angle,turn*.35,'YXZ')
 if(spirit)obj.rotation.set(-v.climb*.002,v.angle,v.bank,'YXZ')
 }else{
 let valid=v.sea?waterDistance(cityId,q.x,q.z)>2:waterDistance(cityId,q.x,q.z)<0
 if(valid&&Math.max(Math.abs(q.x),Math.abs(q.z))<1040)p.copy(q)
 else v.speed=0
 v.depth=T.MathUtils.damp(v.depth,v.dive?24:0,1.6,dt)
 p.y=v.sea?.54-v.depth+Math.sin(v.elapsed*2)*.35:elevation(p.x,p.z)+1
 obj.rotation.set(0,v.angle,v.sea?.018*Math.sin(v.elapsed*1.6):0,'YXZ')
 if(v.trace)v.trace.visible=v.sea?v.depth>4:buildings.some(b=>!b.mass&&Math.abs(b.x-p.x)<b.w*.5+12&&Math.abs(b.z-p.z)<b.d*.5+12)
 if(v.sea)updateWake(v.foam,dt,v.speed,p.y)
 }
 v.velocity.sub(p).multiplyScalar(-1/Math.max(.001,dt))
 let range=(air?158:v.sea?239:72)*v.zoom,a=v.orbit
 let focus=p.clone().setY(Math.max(0,p.y)).addScaledVector(V(Math.sin(a),0,Math.cos(a)),range*(v.sea&&!air?.14:.19))
 if(v.flying&&v.foam)updateWake(v.foam,dt,0,v.unit.position.y)
 cam.position.copy(focus).addScaledVector(V(Math.sin(a),0,Math.cos(a)),-range*Math.cos(v.tilt))
 cam.position.y+=range*Math.sin(v.tilt)
 if(spirit&&v.down){
 cam.position.copy(p);cam.position.y-=7
 cam.rotation.set(-Math.PI/2,a+Math.PI,0,'YXZ')
 }else cam.lookAt(focus)
 cam.updateMatrixWorld()
 for(let skybox of [sky,hanSky,nySky])skybox?.position.copy(cam.position)
 if(cityId===1)harbor.material.uniforms.time.value=performance.now()*.001
 if(held)vehicleShoot()
 vehicleRounds(v,dt)
 v.flash=Math.max(0,v.flash-dt)
 let danger=counterShots.some(r=>r.u===v.target)
 let state=' · HP '+v.hp+'/'+v.maxHp+(v.key==='sub'?' · '+Math.round(v.depth)+' m':'')+(danger?' · Incoming attack':v.flash?' · Hit':'')
 consoleBar.style.borderColor=v.flash?'#ff423a':danger?'#ffb949':'#67dacc77'
 consoleBar.querySelector('span').style.color=v.flash?'#ff827e':danger?'#ffda82':'white'
 consoleBar.querySelector('span').textContent=spirit?state+' · '+Math.round(p.y)+' m · W Accelerate / S Brake · A/D Steer · Z/X Altitude · Click to drop':state+(v.rotor?' · Z/X Altitude':'')+'　W/S Move · A/D Steer · Right drag to look · Left click to fire'
 salvoButton.disabled=v.cd>0
 salvoButton.textContent=v.cd>0?v.label+' '+v.cd.toFixed(1)+'s':v.label
}

const cancelSummon=$('#cancelSummon'),strikes=[],readyAt=[0,0,0,0,0]
const supportButtons=Array.from($('nav').children).slice(12)
cancelSummon.onclick=e=>{
 clearInput()
 let last=beast
 if(drive)leaveBeast()
 for(let a of pack.slice())if(e.shiftKey||last===a)retire(a)
 if(!pack.length&&!defenseLost&&war)clearWar()
 if(mode===9)select(0)
 cancelSummon.blur()
}
function deploySupport(q=target()){
 let id=mode-11
 if(id<1||id>4||!q||readyAt[id]>0||nova||erased)return
 readyAt[id]=[0,2,5,6,4][id]
 let color=[0,0x54eeff,0xce80ff,0xff9042,0x72ffb9][id]
 let p=q.clone(),count=[0,1,1,13,6][id]
 play(145,760,.49,.22,'triangle')
 if(id===2){
 for(let j=0;j<5;j++)effect(ring,color,p.clone().add(V(0,j*32,0)),155,1.12,V(0,-j*27,0),-149)
 for(let j=0;j<18;j++){
 let v=V(Math.cos(j)*150,j*7,Math.sin(j)*150)
 effect(gemGeo,color,p.clone().add(v),5,1,v.multiplyScalar(-1),-4)
 }
 }
 for(let i=0;i<count;i++){
 let x=id===3?Math.sqrt(i)*39:0,hit=p.clone().add(V(Math.cos(i*2.4)*x,0,Math.sin(i*2.4)*x))
 if(x)hit.y=elevation(hit.x,hit.z)+8
 let delay=[0,.09,1,.36+i*.097,i*.14][id]
 if(id===3)effect(gemGeo,color,hit.clone().add(V(-delay*131,delay*313,0)),7,delay,V(131,-313,0),6)
 strikes.push({id,hit,color,delay,i,victim:q.victim})
 }
}
function stepSupport(dt){
 roamButton.hidden=!!drive||!!vehicle||(!pack.length&&mode!==9)
 cancelSummon.hidden=!pack.length&&(mode!==9||!!vehicle)
 for(let k=1;k<=4;k++)if(readyAt[k]>0){
 readyAt[k]=Math.max(0,readyAt[k]-dt)
 let o=supportButtons[k-1],label=Math.ceil(readyAt[k])+'s'
 if(!readyAt[k])delete o.dataset.wait
 else if(o.dataset.wait!==label)o.dataset.wait=label
 }
 if(nova||erased){strikes.length=0;return}
 for(let j=strikes.length-1;j>=0;j--){
 let s=strikes[j]
 if((s.delay-=dt)>0)continue
 strikes.splice(j,1)
 let {id,hit:p,color,i,victim}=s,r=[0,44,150,47,36+i*29][id]
 if(id===1||id===3){
 let top=p.clone().add(id===1?V(0,490,0):V(-70,167,0))
 rayFX(top,p,9,color,.32);rayFX(top,p,3,0xffffff,.25)
 }
 effect(ring,color,p,4,.52,V(),r*1.2)
 effect(sphere,color,p,3,.32,V(0,9,0),id===4?17:r*.57)
 if(id===1)for(let h=0;h<p.y;h+=55)fracture(V(p.x,h,p.z),9,39)
 fracture(p,9,r)
 for(let a of pack.slice()){
 let dist=Math.min(a.body.getWorldPosition(V()).distanceTo(p),a.root.position.distanceTo(p))
 if(dist<r+30||(!i&&a===victim))injure(a,p,[0,540,780,105,87][id])
 }
 shake=Math.max(shake,id===2?7:2);play(115,23,.45,.28,'noise')
 }
}

$('#reset').onclick=()=>dailyRun.active?dailyRun.start():reset();city.onchange=()=>{city.blur();reset()};reset()
function pressed(letter){let code='Key'+letter;return keys[code]||Number([...padKeys.values()].includes(code))}
const axis=(a,b)=>pressed(a)-pressed(b)
let prev=performance.now()
function frame(t){
 if(document.documentElement.classList.contains("reading")){prev=t;requestAnimationFrame(frame);return}
 if(contact.open||commentsPanel.open){prev=t;requestAnimationFrame(frame);return}
 if(document.getElementById('recap').open){prev=t;requestAnimationFrame(frame);return}
 if(book.open){prev=t;drawPreview(t);requestAnimationFrame(frame);return}
 if(magma)magma.material.uniforms.clock.value=t*.001
 if(portTours[cityId]){
 if(portViews.disabled!==!!(drive||vehicle||nova))portViews.disabled=!!(drive||vehicle||nova)
 if(!erased)district?.group.userData.cruise?.(t*.001)
 }
 if(cityId===11&&daeguViews.disabled!==!!(drive||vehicle||nova))daeguViews.disabled=!!(drive||vehicle||nova)
 if(cityId===11&&!erased)district.group.userData.fountain(t*.001)
 tide.material.uniforms.clock.value=t*.001
 $("#activeCount").textContent=pack.length||blasts.length?"Monsters "+pack.length+" / 8　Nuclear blasts "+blasts.length+" / 10":""
 let dt=Math.min(.08,(t-prev)/1000);prev=t
 stepSupport(dt);dailyRun.step(dt)
 if(vehicle){vehicleFrame(dt);shake*=Math.exp(-8*dt)}else if(drive){pilot(dt);shake*=Math.exp(-8*dt)}else{
 let steer=axis('Q','E'),side=axis('D','A')
 yaw+=dt*steer*1.25
 let back=V(Math.sin(yaw),0,Math.cos(yaw))
 const travel=axis('S','W')
 if(!nova&&(travel||side)){
 pos.addScaledVector(back,travel*dt*155)
 pos.addScaledVector(V(back.z,0,-back.x),side*dt*155)
 pos.clampScalar(-1035,1035)
 }
 cam.position.copy(pos).addScaledVector(back,alt*2.24*Math.cos(pitch));cam.position.y=18+alt*2.24*Math.sin(pitch)+shake*(rnd()-.5)
 cam.rotation.set(-pitch,yaw,0,'YXZ');sky.position.copy(cam.position)
 shake*=Math.exp(-8*dt)
 // The cursor aims the weapon independently of the default aircraft.
 jet.position.set(0,-6.1,-29);jet.rotation.set(.32,0,(steer-side)*.23);jet.scale.setScalar(Math.min(1,cam.aspect*.85))
 if(cityId===0){cam.position.y+=37*alt/310;hanSky.position.copy(cam.position);jet.scale.multiplyScalar(.36);jet.position.y=-3.17
 if(+portViews.value){cam.position.y+=portLift;jet.position.x=-Math.min(10.6,cam.aspect*6.25);jet.position.y=-4.6;jet.scale.multiplyScalar(.73)}
 }
 if(cityId===1){
 cam.position.y+=57*alt/376+portLift;nySky.position.copy(cam.position);harbor.material.uniforms.time.value=t*.001
 jet.scale.multiplyScalar(.35);jet.position.y=-3.44
 if(+portViews.value){jet.position.x=-Math.min(10.6,cam.aspect*6.25);jet.position.y=-4.6;jet.scale.multiplyScalar(.73)}
 }
 }
 if(district){
 if(cityId===27)animateAnsan(dt)
 if(!drive&&!vehicle){
 if(portTours[cityId])cam.position.y+=portLift
 if(cityId===11)cam.position.y+=daeguLift
 cam.position.y+=([0,0,32,53,82][cityId]??68)*alt/300
 jet.scale.multiplyScalar(.46);jet.position.y=-3.95
 if(cityId>=18||[2,3,4,5,6,7,8,9,10].includes(cityId)&&+portViews.value){jet.position.x=-Math.min(10.6,cam.aspect*6.25);jet.position.y=-4.6;jet.scale.multiplyScalar(.76)}
 }
 district.horizon.position.copy(cam.position)
 }
 cam.position.y=Math.max(cam.position.y,elevation(cam.position.x,cam.position.z)+28)
 if(nova)novaCamera();else combatLens()
 cam.updateMatrixWorld()
 if(!vehicle&&!drive&&held&&t>=next)fire(t)
 shots=shots.filter(a=>{
 a.u+=dt*(a.m===1?3:a.m===6?1.15:1.9)
 a.o.visible=a.u>=0;if(a.u<0)return true
 if(a.m===1&&a.victim?.root.visible)a.end.copy(a.victim.body.getWorldPosition(V()))
 if(a.u>=1){impact(a.end,a.m,a.m===1?a.victim:null);dispose(a.o);return false}
 if(a.o.userData.sharedModel)a.o.lookAt(a.end)
 a.o.position.lerpVectors(a.start,a.end,a.u)
 if(a.m===0||a.m===6)a.o.position.y+=Math.sin(a.u*Math.PI)*32
 puff(a.o.position,a.m===4?4:1.8,.32,true);return true})
 moveCars(dt);attacks(dt);rampage(dt);threatenPilot(dt);salvoStep(dt);showStep(dt);advanceStructures(dt);shardStep(dt);warStep(dt);gravity(dt);physics(dt);updateGlass(dt);atmosphere(dt);mushroom(dt)
 effects=effects.filter(a=>{
 a.age+=dt;if(a.age>=a.d){dispose(a.o);return false}
 let u=a.age/a.d;a.o.material.opacity=1-u
 a.o.position.addScaledVector(a.v,dt)
 if(a.grow)a.o.scale.setScalar(a.size+a.grow*u)
 if(a.o.geometry===cube&&a.v.lengthSq()){a.v.y-=dt*180;a.o.rotation.x+=dt*6}
 return true})
 if(nova)novaStep(dt)
 weatherStep(dt);siegeStep(dt);renderWeather();requestAnimationFrame(frame)
}
window.pauseCity=()=>{
 clearInput()
 if(audio?.state==='running')audio.suspend()
}
window.resumeCity=(id,view=1)=>{
 clearInput()
 if(id!==null){
 city.value=String(id);reset()
 const views=id===11?daeguViews:portViews
 if(view){views.value=String(view);views.onchange()}
 }
 if(audio&&on)audio.resume().catch(()=>{})
 prev=performance.now()
}
frame(performance.now())


if(location.hash==='#comments')openComments()
