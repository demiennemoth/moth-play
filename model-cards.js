// One WebGL surface for all visible cards. Inactive thumbnails retain their last frame.
window.ModelCards = (() => {
  const size = 288, meshes = new Map(), visible = new Set()
  let gl, surface, program, view, motifLocation, finishLocation, tint, load, frame = 0, last = 0
  function init() {
    surface = document.createElement('canvas')
    surface.width = surface.height = size
    gl = surface.getContext('webgl2', {alpha:true, antialias:true})
    if (!gl) return
    program = gl.createProgram()
    function compile(type, source) {
      const shader = gl.createShader(type)
      gl.shaderSource(shader, '#version 300 es\n'+source)
      gl.compileShader(shader)
      if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader))
      gl.attachShader(program,shader)
      gl.deleteShader(shader)
    }
    compile(gl.VERTEX_SHADER,`
      layout(location=0) in vec3 position;
      layout(location=1) in vec3 normal;
      uniform vec4 view;
      out vec3 n;out vec2 uv;out vec3 local;out vec3 axis;
      vec3 rotate(vec3 p){
        vec2 xz=mat2(view.x,-view.y,view.y,view.x)*p.xz;
        vec2 yz=mat2(view.z,view.w,-view.w,view.z)*vec2(p.y,xz.y);
        return vec3(xz.x,yz);
      }
      void main(){
        vec3 p=rotate(position);
        gl_Position=vec4(p.xy,-p.z*.5,1.);
        local=position;axis=normal;n=rotate(normal);uv=vec2(position.x+.63*position.z,position.y+.35*position.z)*1.5;
      }`)
    compile(gl.FRAGMENT_SHADER,`
      precision highp float;
      in vec3 n;in vec2 uv;in vec3 local;in vec3 axis;uniform float finish;uniform sampler2D plate;uniform float motif;
      uniform vec3 tint;
      out vec4 color;
      void main(){
        vec3 N=normalize(n);
        float key=max(0.,dot(N,normalize(vec3(-.5,.85,.7))));
        float edge=pow(max(0.,1.-abs(N.z)),3.);
        float grey=dot(tint,vec3(.27,.62,.11));
        vec3 base=mix(grey*vec3(.95,.91,1.08),tint,.73);
        vec2 cell=vec2(mod(motif,4.),floor(motif*.25));
        vec3 w=pow(abs(axis),vec3(6.));
        w/=max(.0001,w.x+w.y+w.z);
        vec3 p=local*1.1;
        float lod=clamp(log2(256.*max(length(dFdx(p)),length(dFdy(p)))),0.,3.);
        vec3 thread=w.x*textureLod(plate,(cell+.018+.964*fract(p.zy))*.25,lod).rgb+
                    w.y*textureLod(plate,(cell+.018+.964*fract(p.xz))*.25,lod).rgb+
                    w.z*textureLod(plate,(cell+.018+.964*fract(p.xy))*.25,lod).rgb;
        vec3 a=abs(axis);
        vec2 face=a.y>max(a.x,a.z)?local.xz:a.x>a.z?local.zy:local.xy;
        vec2 q=face*vec2(4.,8.);
        q.x+=.5*mod(floor(q.y),2.);
        vec2 joint=abs(fract(q)-.5);
        float cracks=smoothstep(.39,.5,max(joint.x,joint.y));
        if(finish==51.)base=(base+.045)*(1.-.61*cracks);
        if(finish==1.||finish==53.)base*=.72+.38*pow(abs(sin(face.x*88.+3.*thread.r)),.33);
        base*=.46+1.08*thread;
        vec3 light=base*(.35+1.07*key)*smoothstep(-1.68,-.08,local.y)+vec3(.13,.14,.18)*edge;
        light+=vec3(.09,.08,.07)*pow(max(0.,dot(N,normalize(vec3(-.32,.42,1.)))),28.);
        if(finish==3.||finish==52.)light+=vec3(.46,.35,.21)*pow(max(0.,dot(N,normalize(vec3(.23,.41,1.)))),12.);
        if(finish==9.)light=vec3(1.34,.51,.099)*(.75+.43*thread.r);
        color=vec4(sqrt(clamp(light,0.,1.)),1.);
      }`)
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program))
    gl.useProgram(program)
    view = gl.getUniformLocation(program,'view')
    finishLocation=gl.getUniformLocation(program,'finish')
    motifLocation=gl.getUniformLocation(program,'motif')
    tint = gl.getUniformLocation(program,'tint')
    gl.enable(gl.DEPTH_TEST)
    gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([114,114,114,255]))
    const image=new Image(),owner=gl
    image.onload=()=>{
      if(gl!==owner||gl.isContextLost())return
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image)
      gl.generateMipmap(gl.TEXTURE_2D)
      visible.forEach(paint)
    }
    image.src='engraving/livery.webp'
    surface.addEventListener('webglcontextlost',e=>e.preventDefault())
    surface.addEventListener('webglcontextrestored',()=>{
      meshes.clear()
      surface = gl = null
      visible.forEach(prepare)
    })
  }
  function upload(parts) {
    const min=[Infinity,Infinity,Infinity], max=min.map(v=>-v)
    for (const p of parts) p.pos.forEach((v,i)=>{
      const j=i%3
      min[j]=Math.min(min[j],v)
      max[j]=Math.max(max[j],v)
    })
    const center=min.map((v,i)=>(v+max[i])/2)
    let radius=0
    for(const {pos} of parts) for(let j=0;j<pos.length;j+=3)
      radius=Math.max(radius,Math.hypot(pos[j]-center[0],pos[j+1]-center[1],pos[j+2]-center[2]))
    return parts.map(({pos,norm,idx,color,surface})=>{
      const vao=gl.createVertexArray(),buffers=[]
      gl.bindVertexArray(vao)
      function buffer(target,data){
        const buffer=gl.createBuffer();buffers.push(buffer)
        gl.bindBuffer(target,buffer)
        gl.bufferData(target,data,gl.STATIC_DRAW)
      }
      const vertices=pos.map((v,i)=>(v-center[i%3])*.95/radius)
      ;[vertices,norm].forEach((data,j)=>{
        buffer(gl.ARRAY_BUFFER,data)
        gl.enableVertexAttribArray(j)
        gl.vertexAttribPointer(j,3,gl.FLOAT,false,0,0)
      })
      if(idx)buffer(gl.ELEMENT_ARRAY_BUFFER,idx)
      return {vao,buffers,color,finish:surface||0,motif:surface>=40&&surface<=55?surface-40:surface===3?12:surface===36||surface===2?14:13,count:idx?idx.length:pos.length/3,type:idx?[0,gl.UNSIGNED_BYTE,gl.UNSIGNED_SHORT,0,gl.UNSIGNED_INT][idx.BYTES_PER_ELEMENT]:0}
    })
  }
  function paint(c) {
    const mesh=meshes.get(c.dataset.model)
    if(!mesh||gl.isContextLost())return
    const a=c.rotation
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
    gl.uniform4f(view,Math.cos(a),Math.sin(a),.92,.392)
    for(const p of mesh){
      gl.bindVertexArray(p.vao)
      gl.uniform1f(finishLocation,p.finish)
      gl.uniform1f(motifLocation,p.motif)
      gl.uniform3f(tint,...p.color.slice(0,3))
      if(p.type)gl.drawElements(gl.TRIANGLES,p.count,p.type,0)
      else gl.drawArrays(gl.TRIANGLES,0,p.count)
    }
    const ctx=c.getContext('2d')
    ctx.clearRect(0,0,size,size)
    ctx.drawImage(surface,0,0,c.width,c.height)
    c.classList.add('rendered')
  }
  function animate(t){
    frame=0
    if(t-last>=50){
      last=t
      for(const c of visible)if(c.spin){c.rotation+=.055;paint(c)}
    }
    if([...visible].some(c=>c.spin))frame=requestAnimationFrame(animate)
  }
  // Dispose only the preview context's buffers. World meshes are independent.
  function trim(){
    if(!gl||meshes.size<=32)return
    const pinned=new Set(Array.from(visible,c=>c.dataset.model))
    for(const [id,parts] of meshes){
      if(pinned.has(id))continue
      for(const p of parts){
        gl.deleteVertexArray(p.vao)
        for(const buffer of p.buffers)gl.deleteBuffer(buffer)
      }
      meshes.delete(id)
      if(meshes.size<=32)break
    }
  }
  async function prepare(c){
    const id=c.dataset.model
    if(!surface)init()
    if(!gl)return
    if(!meshes.has(id)){
      const parts=id.startsWith('E')?EstateModels.mesh(id):await load(id)
      if(!parts?.length||!visible.has(c))return
      if(!meshes.has(id))meshes.set(id,upload(parts))
    }
    const parts=meshes.get(id)
    meshes.delete(id);meshes.set(id,parts)
    trim()
    paint(c)
  }
  let observer
  function mount(root,source){
    if(source)load=source
    if(!window.IntersectionObserver)return
    if(!observer)observer=new IntersectionObserver(entries=>{
      for(const {target:c,isIntersecting} of entries){
        if(isIntersecting&&c.isConnected){visible.add(c);prepare(c)}
        else{visible.delete(c);c.spin=false;if(!c.isConnected)observer.unobserve(c)}
      }
    })
    for(const c of visible)if(!c.isConnected){visible.delete(c);observer.unobserve(c)}
    for(const c of root.querySelectorAll('canvas[data-model]')){
      if(c.rotation!=null)continue
      c.rotation=-.38
      observer.observe(c)
      c.onpointerenter=e=>{
        if(e.pointerType==='mouse'&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
          c.spin=true
          if(!frame)frame=requestAnimationFrame(animate)
        }
      }
      c.onpointerleave=()=>{c.spin=false}
      c.onpointerdown=e=>{
        c.spin=false
        c.start=e.clientX
        c.base=c.rotation
        c.dragged=false
        c.setPointerCapture(e.pointerId)
      }
      c.onpointermove=e=>{
        if(!c.hasPointerCapture(e.pointerId))return
        const dx=e.clientX-c.start
        if(Math.abs(dx)>4)c.dragged=true
        if(c.dragged){c.rotation=c.base+dx*.034;paint(c)}
      }
      c.onclick=e=>{if(c.dragged){e.stopPropagation();c.dragged=false}}
    }
  }
  return {mount}
})()
