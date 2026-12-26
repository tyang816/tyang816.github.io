// Cartoon rendering of the deposited C-alpha traces. No network requests are made.
function drawSegment(id,source){
 const V=THREE.Vector3,len=source.length;
 const idx=i=>Math.min(len-1,Math.max(0,i)),cat=i=>source[idx(i)][3],pos=source.map(a=>new V(...a.slice(0,3))),p=i=>pos[idx(i)].clone();
 const clamp=(x,lo=0,hi=1)=>Math.max(lo,Math.min(hi,x)),smooth=x=>clamp(x)*clamp(x)*(3-2*clamp(x));
 let nor=[],spine=[],scale=[],shade=[],tints=[];
 let helixStart=0,section=0;
 for(let i=0;i<len;i++){
  let type=cat(i);
  const k=type===1?.13:type===2?.25:.165;
  let point=p(i).multiplyScalar(1-2*k).addScaledVector(p(i-1),k).addScaledVector(p(i+1),k);
  let dir=p(i+1).sub(p(i-1)).normalize(),axis;
  if(type===1){
   let j=i;
   if(cat(j-1)!==1)j+=1;
   if(cat(j+1)!==1)j-=1;
   axis=p(j+2).sub(p(j-2)).multiplyScalar(.72).addScaledVector(p(j+1).sub(p(j-1)),.18).normalize();
   if(!i || type!==cat(i-1)){helixStart=i;section++}
  } else{
   axis=p(i+1).add(p(i-1)).addScaledVector(p(i),-2).cross(dir).normalize()
  }
  if(i&&axis.dot(nor[i-1])<0)axis.negate();
  nor.push(axis);spine.push(point);
  let w=.335,d=.335;
  // The two AlphaFold models are displayed as backbone tubes at pixel resolution.
  if(id==='G0RTU7'||id==='A0A1J6KZY6'){w=.84;d=.84}
  if(type===1){w=1.54;d=.245}
  if(type===2){w=1.38;d=.225;if(cat(i+2)!==2)w=2.14;if(cat(i+1)!==2)w=.37}
  scale.push(new V(w,d,0))
  let tint=(type===1?[.04,.48,.16,.94,.13,.62,.84,.21,.42,.1][section%10]:type===2?.46:.27);
  if(type===2)tint=.50+.45*Math.sin(i*.178);
  if(id==='G0RTU7'||id==='A0A1J6KZY6')tint=.50+.33*Math.sin(i*.064)+.14*Math.sin(i*.178)
  tints.push(tint);
 }
 const N=id==='4HE7'?10:6, M=id==='4HE7'?16:12, coords=[],rgb=[],faces=[], normals=[];
 const at=(a,i)=>a[idx(i)].clone();
 for(let s=0;s<2;s++)nor=nor.map((x,i)=>at(nor,i).multiplyScalar(.65).addScaledVector(at(nor,i-1),.175).addScaledVector(at(nor,i+1),.175).normalize())
 const spline=new THREE.CatmullRomCurve3(spine,false,'catmullrom',.52),upcurve=new THREE.CatmullRomCurve3(nor,false,'catmullrom',.45);
 const palettes={'1XHX':[0x082edd,0x3678fe,0x58caff],'6W62':[0x2b25c1,0x6267ee,0x9ecbff],'4HE7':[0x006183,0x089896,0x47dcbb],'1U04':[0x3828a5,0x9555ca,0xff82ad]};
 const colors=(palettes[id]||[palettes["1XHX"],palettes["6W62"],palettes["4HE7"],palettes["1U04"]][Object.keys(STRUCTURES).indexOf(id)%4]).map(c=>new THREE.Color(c));
 const end=(len-1)*N;
 let lastUp;
 for(let l=0;l<=end;l++){
  const u=l/end,i=Math.floor(l/N),r=l/N-i;
  let center=spline.getPoint(u),tangent=spline.getTangent(u).normalize();
  let up=upcurve.getPoint(u),side=tangent.clone().cross(up).normalize();up=side.clone().cross(tangent).normalize()
  if(lastUp&&lastUp.dot(up)<0){up.negate();side.negate()}
  lastUp=up
  const size=at(scale,i).lerp(at(scale,i+1),smooth(r)),weight=smooth((size.x-.34)/.85), width=size.x,depth=size.y;
  let occlusion=0;
  for(let k=0;k<len;k++){
   if(Math.abs(k-i)<2)continue
   let d2=spine[k].distanceToSquared(center);
   if(d2<152)occlusion+=Math.exp(-d2/39)
  }
  let tint=tints[i]*(1-smooth(r))+tints[idx(i+1)]*smooth(r)
  let baseColor=colors[0].clone().lerp(colors[1],clamp(tint*2)).lerp(colors[2],clamp(tint*2-1))
  for(let a=0;a<M;a++){
   const v=a*2*Math.PI/M,xx=Math.cos(v),yy=Math.sin(v),flat=(x,e)=>Math.sign(x)*Math.pow(Math.abs(x),e);
   let k=1-.41*weight,cap=smooth(Math.min(l+0.1,end-l+0.1)/1.35);
   const xx1=flat(xx,k),yy1=flat(yy,k);
   let cp=center.clone().addScaledVector(up,width*xx1*cap).addScaledVector(side,depth*yy1*cap)
   coords.push(...cp.toArray())
   const f=Math.exp(-.062*occlusion);
   rgb.push(baseColor.r*f,baseColor.g*f,baseColor.b*f)
   if(l>0){
    let ii=(l-1)*M+a,jj=(l-1)*M+(a+1)%M
    faces.push(ii,jj,ii+M,jj,jj+M,ii+M)
   }
  }
 }
 let geom=new THREE.BufferGeometry()
 geom.setAttribute('position',new THREE.Float32BufferAttribute(coords,3))
 geom.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3))
 geom.setIndex(faces);geom.computeVertexNormals()
 return geom
}
function ribbonMesh(id,scene){
 const pieces=STRUCTURES[id].map(src=>drawSegment(id,src));
 const geom=new THREE.BufferGeometry();let indices=[],offset=0
 for(const g of pieces){for(let i of g.index.array)indices.push(i+offset);offset+=g.attributes.position.count}
 for(const attr of ['position','color','normal']){
   const buf=new Float32Array(offset*3);let i=0;for(const g of pieces){buf.set(g.attributes[attr].array,i);i+=g.attributes[attr].array.length}
   geom.setAttribute(attr,new THREE.BufferAttribute(buf,3))
 }
 geom.setIndex(indices);geom.computeBoundingBox();const mid=geom.boundingBox.getCenter(new THREE.Vector3());geom.translate(-mid.x,-mid.y,-mid.z)
 const material=new THREE.ShaderMaterial({side:THREE.DoubleSide,vertexColors:true,uniforms:{sweep9:{value:2}},
 vertexShader:`varying float position9;varying vec3 n; varying vec3 color1; varying vec3 vp;
 void main(){n=normalMatrix*normal;color1=color;vec4 p=modelViewMatrix*vec4(position,1.0);vp=p.xyz;gl_Position=projectionMatrix*p;position9=gl_Position.x+.17*gl_Position.y;}`,
 fragmentShader:`uniform float sweep9;varying float position9;varying vec3 n; varying vec3 color1;varying vec3 vp;
 void main(){
  vec3 N=normalize(n); if(!gl_FrontFacing)N=-N;
  vec3 L=normalize(vec3(-.4,.72,.78)),H=normalize(L+vec3(0,0,1.));
  float bright=dot(N,L)*.5+.5;
  float h=clamp(dot(N,H),0.,1.);
  float rim=pow(1.-max(dot(N,vec3(0.,0.,1.)),0.),3.);
  float back=max(dot(N,normalize(vec3(.55,.6,-.6))),0.);
  float front=smoothstep(-25.,22.,vp.z+124.);
  vec3 col=color1*(.26+bright*bright*1.2+back*.56)*(.41+.81*front);
  col+=vec3(.23,.39,.71)*rim*.56*(.5+bright);
  col+=vec3(.88,.965,1.)*(.045*pow(h,5.)+.19*pow(h,25.)+.34*pow(h,70.));
  col+=vec3(.06,.15,.3)*pow(back,3.);
  vec2 tile=floor(gl_FragCoord.xy*.42);
  float hash=fract(52.982*fract(dot(tile,vec2(.06711056,.00583715))));
  float distance9=sweep9-position9*.68-(hash-.5)*.89;
  float nd=mod(floor(gl_FragCoord.x)+floor(gl_FragCoord.y),2.);
  col=floor(col*7.+.6*nd+.18)/7.;
  col=max(col,vec3(.019,.022,.108));
  if(N.z<.24)col=vec3(.017,.015,.125);
  if(h>.92&&N.z>.4)col=mix(col,vec3(.55,.99,1.),.62);
  
  if(distance9<0.0)discard;
  float scan=exp(-distance9*8.);
  col=mix(col,vec3(.85,1.,1.),scan)+vec3(.02,.28,.46)*exp(-distance9*7.);
  gl_FragColor=vec4(col,1.);
  #include <colorspace_fragment>
 }`})
 const obj=new THREE.Mesh(geom,material)
 scene.add(obj)
 return obj
}
function createViewer(canvas,container,onChange){
 const webgl=canvas.getContext('webgl2',{antialias:false,alpha:true,preserveDrawingBuffer:true})||canvas.getContext('webgl',{antialias:false,alpha:true,preserveDrawingBuffer:true})
 if(!webgl)return null;
 const renderer=new THREE.WebGLRenderer({canvas,context:webgl,antialias:false,alpha:true,preserveDrawingBuffer:true})
 const scene=new THREE.Scene(),camera=new THREE.OrthographicCamera(-36,36,27,-27,.1,250);
 camera.position.z=124;
 const pool=new Map()
 let obj, yaw=0,pitch=0,roll=0,z=1,fit=1, dragging=null,last=0,visible=true, running=false, frame=0
 const render=()=>{if(!obj)return;obj.rotation.set(pitch,yaw,roll,'YXZ');
   const r=new THREE.Matrix4().makeRotationFromEuler(obj.rotation).elements
   const c=obj.geometry.attributes.position.array
   let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity
   for(let k=0;k<c.length;k+=12){
     const x=r[0]*c[k]+r[4]*c[k+1]+r[8]*c[k+2],y=r[1]*c[k]+r[5]*c[k+1]+r[9]*c[k+2]
     x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)
   }
   obj.position.set(-(x0+x1)/2,-(y0+y1)/2,0)
   camera.zoom=z*Math.min((camera.right-camera.left)*.86/(x1-x0),(camera.top-camera.bottom)*.82/(y1-y0))
   camera.updateProjectionMatrix();renderer.render(scene,camera)}
 function resize(){
   if(!obj)return;
   const w=container.clientWidth,h=container.clientHeight;if(!w||!h)return;
   const ratio=w/h;let half=fit/2*Math.max(1,1.08/ratio);
   camera.top=half;camera.bottom=-half;camera.left=-half*ratio;camera.right=half*ratio
   renderer.setPixelRatio(Math.max(.34,Math.min(.78,170/w)));renderer.setSize(w,h,false);render()
 }
 function set(id,a,b,c,f){
   if(obj)obj.visible=false;
   if(!pool.has(id))pool.set(id,ribbonMesh(id,scene))
   obj=pool.get(id);obj.visible=true;obj.material.uniforms.sweep9.value=2;
   yaw=a;pitch=b;roll=c;fit=f;z=1;resize();
 }
 function change(da,db){yaw+=da;pitch+=db;render()}
 function rotate(ev){if(!dragging||ev.pointerId!==dragging.id)return;change((ev.clientX-dragging.x)*.009,(ev.clientY-dragging.y)*.009);dragging.x=ev.clientX;dragging.y=ev.clientY;}
 function play(value){cancelAnimationFrame(frame);running=value;onChange(value);if(running){last=performance.now();frame=requestAnimationFrame(step)}}
 function step(t){
   if(!running)return;
   if(!document.hidden && visible && t-last>30){yaw+=.000112*Math.min(t-last,65);last=t;render()}
   frame=requestAnimationFrame(step)
 }
 canvas.addEventListener('pointerdown',ev=>{if(ev.button!==0)return;play(false);dragging={id:ev.pointerId,x:ev.clientX,y:ev.clientY};canvas.setPointerCapture(ev.pointerId);canvas.classList.add('grabbed')})
 canvas.addEventListener('pointermove',rotate)
 canvas.addEventListener('lostpointercapture',()=>{dragging=null;canvas.classList.remove('grabbed')})
 canvas.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){play(false);change(e.key==='ArrowLeft'?-.2:e.key==='ArrowRight'?.2:0,e.key==='ArrowUp'?-.2:e.key==='ArrowDown'?.2:0);e.preventDefault()}})
 new ResizeObserver(resize).observe(container)
 new IntersectionObserver(entries=>visible=entries[0].isIntersecting).observe(container)
 function sample(){
  if(!obj)return []
  const p=obj.geometry.attributes.position,vec=new THREE.Vector3(),points=[]
  for(let i=5;i<p.count;i+=Math.max(1,Math.floor(p.count/560))){
   vec.fromBufferAttribute(p,i).applyMatrix4(obj.matrixWorld).project(camera)
   points.push([(vec.x+1)*.5,(1-vec.y)*.5])
  }
  return points
 }
 return {set,change,play,render,resize,sample,show(s,da,p){if(!obj)return;obj.material.uniforms.sweep9.value=s;yaw+=da;roll+=p;render()},zoom(k){z=Math.max(.7,Math.min(1.6,z+k));render()},get playing(){return running}}
}
