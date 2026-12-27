// Indexed gallery pieces. Optional downloads never delay starting the game.
window.Reliquary={
 async load(install){
  const res=await fetch('engraving/collection.bin')
  if(!res.ok)throw Error('collection '+res.status)
  const data=await res.arrayBuffer(),decode=new TextDecoder()
  for(let offset=0;offset<data.byteLength;){
   const id=decode.decode(new Uint8Array(data,offset,12)).replace(/\0/g,'')
   const [vertices,count]=new Uint32Array(data,offset+12,2)
   offset+=20
   const raw=new Float32Array(data,offset,9*vertices)
   offset+=raw.byteLength
   const pos=new Float32Array(vertices*3),norm=new Float32Array(pos.length),pigment=new Uint8Array(pos.length)
   for(let j=0;j<vertices;j++)for(let k=0;k<3;k++){
    pos[j*3+k]=raw[j*9+k];norm[j*3+k]=raw[j*9+k+3]
    pigment[j*3+k]=Math.round(255*raw[j*9+k+6])
   }
   const idx=new Uint16Array(data,offset,count)
   offset+=idx.byteLength+2*(count%2)
   install(id,[{pos,norm,pigment,idx,color:[1,1,1,1],surface:30}])
  }
  this.ready=true
 },
 tailor(parts){
  // Rig-local coordinates. Each tuft and scale follows the original animated joint.
  let seed=127
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  function piece(bone,color,surface=31){
   const pos=[],norm=[]
   parts.push({pos,norm,bone,color:[...color,1],surface})
   return (a,b,c,n)=>{pos.push(...a,...b,...c);norm.push(...n,...n,...n)}
  }
  const {sin,cos,PI}=Math
  for(const [bone,y,r,h,depth,count] of [['head',1.795,.373,.353,.36,1650],['body',1.41,.462,.346,.465,1320]]){
   const tuft=piece(bone,bone==='head'?[.68,.56,.45]:[.34,.277,.228])
   const cap=bone==='head'?piece(bone,[.68,.56,.45]):null
   if(cap)parts[parts.length-1].cap=true
   for(let i=0;i<count;i++){
    const a=rand()*6.283,v=rand()*1.93-.96,u=Math.sqrt(1-v*v),x=u*sin(a),z=u*cos(a)
    if(bone==='head'&&z>.25&&v<.52)continue
    const l=.044+rand()*.082,w=.012+rand()*.02
    const p=(s,d,t)=>[x*(r+d)+s*cos(a),y+v*(h+d)+t,z*(depth+d)-s*sin(a)]
    const n=[x,v,z]
    ;(cap&&v>.54?cap:tuft)(p(-w,-.017,0),p(w,-.017,0),p(w*.6,l,-l*.79),n)
   }
  }
  for(const side of [-1,1]){
   const wing=side<0?'wL':'wR',velvet=piece(wing,[.124,.097,.083],32),trim=piece(wing,[.54,.416,.25],33)
   // Curved trailing vanes with scalloped edge, silk veins and paired eyespots.
   function point(u,v,d=0){
    const spread=.074+.49*Math.pow(sin(PI*v),.64)+.11*v
    return [side*(.29+.17*v+spread*u),1.49-v*(1.17+.105*cos(u*18)), -.265-.474*v+.28*u*u-.14*sin(v*PI)-d]
   }
   const n=[side*.54,.2,-.82]
   for(let j=0;j<22;j++)for(let i=0;i<30;i++){
    const u=i/30,v=j/22,a=point(u,v),b=point(u+1/30,v),c=point(u+1/30,v+1/22),d=point(u,v+1/22)
    const f=j===20||i===29?trim:velvet
    f(a,b,c,n);f(a,c,d,n)
    if(i%6===2){
     const x=point(u,v,.008),y=point(u+.012,v,.008),z=point(u,v+1/22,.008)
     trim(x,y,z,n);trim(y,point(u+.012,v+1/22,.008),z,n)
    }
   }
   for(const [x,y,r] of [[.62,.49,.146],[.38,.73,.079]]){
    const q=(t,k)=>point(x+r*k*cos(t),y+.52*r*k*sin(t),.016)
    // Double crescent within each eyespot, following the animated wing joint.
    for(let i=0;i<16;i++){
     const a=i*PI/11,b=a+PI/11
     trim(q(a,.48),q(a,.27),q(b,.48),n)
     trim(q(b,.48),q(a,.27),q(b,.27),n)
    }
    for(let i=0;i<24;i++){
     const a=i*PI/12,b=a+PI/12
     trim(q(a,1),q(a,.72),q(b,1),n);trim(q(b,1),q(a,.72),q(b,.72),n)
    }
   }
  }
  for(const p of parts)if(Array.isArray(p.pos)){p.pos=new Float32Array(p.pos);p.norm=new Float32Array(p.norm)}
  return parts
 }
}
