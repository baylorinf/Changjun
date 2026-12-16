import * as T from 'three';

// Full resolution, depth-aware ambient shadows and a light photographic grade.
export function filmRenderer(canvas) {
  const renderer=new T.WebGLRenderer({canvas,alpha:false,antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:false});
  renderer.setPixelRatio(1);
  const output=new T.WebGLRenderTarget(4,4,{
    minFilter:T.LinearFilter,magFilter:T.LinearFilter,
    type:T.UnsignedByteType,colorSpace:T.SRGBColorSpace,depthBuffer:true,
    depthTexture:new T.DepthTexture(4,4,T.UnsignedIntType),
    samples:4
  });
  const post=new T.Scene(),camera2=new T.OrthographicCamera(-1,1,1,-1,0,1);
  const u={col:{value:output.texture},dep:{value:output.depthTexture},size:{value:new T.Vector2()},
    lens:{value:new T.Vector2()},planes:{value:new T.Vector2()},gold:{value:0},night:{value:0},action:{value:0},
    exposure:{value:1.},ao:{value:1.},t:{value:0}};
  const material=new T.ShaderMaterial({
    uniforms:u,depthTest:false,depthWrite:false,
    vertexShader:`varying vec2 vUv;
      void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`
      varying vec2 vUv;
      uniform sampler2D col,dep;
      uniform vec2 size,lens,planes;
      uniform float gold,night,action,exposure,ao,t;
      float eye(vec2 p){
        float d=texture2D(dep,p).r;
        return planes.x*planes.y/(planes.y*(1.-d)+planes.x*d);
      }
      vec3 view(vec2 uv,float d){return d*vec3((uv*2.-1.)*lens,-1.);}
      float ign(vec2 xy){return fract(52.982*fract(dot(xy,vec2(.06711056,.00583715))));}
      float shadow(vec2 p,float d){
        vec3 v=view(p,d);
        vec3 n=normalize(cross(dFdx(v),dFdy(v)));
        if(d>108. || ao<.1)return 1.;
        float r=clamp(d*.061,.43,1.21);
        float px=clamp((r*size.y*.5)/(lens.y*d),4.,104.);
        float turn=6.283185*ign(floor(gl_FragCoord.xy*.51));
        vec2 dir=vec2(cos(turn),sin(turn));
        float occ=0.;
        for(int i=0;i<16;i++){
          dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;
          float stride=(float(i)+1.)/16.;
          vec2 uv=p+dir*(.93+px*stride*stride)/size;
          vec3 w=view(uv,eye(uv))-v;
          float l=length(w)+.001;
          float depth=dot(n,w)/l;
          occ+=max(0.,depth-.074)*clamp(1.-l*l/(r*r),0.,1.)*smoothstep(.001,.021,l);
        }
        return clamp(1.-occ*.162*ao,.52,1.);
      }
      void main(){
        vec2 p=vUv;
        vec2 cen=p-.5;
        float d=eye(p);
        vec3 c=texture2D(col,p).rgb;
        float occ=shadow(p,d);
        c*=mix(vec3(occ*occ,occ*.92+.08,occ*.68+.32),vec3(occ),.51);
        vec3 soft=vec3(0.);
        vec2 dir=vec2(1.,0.);
        for(int j=0;j<8;j++){
          dir=mat2(.707107,-.707107,.707107,.707107)*dir;
          soft+=texture2D(col,p+dir*(2.+float(j)*1.56)/size).rgb*.125;
        }
        c+=max(soft-vec3(.48),vec3(0.))*(.22+gold*.28+night*.34);
        c=mix(c,soft,clamp(action*.46*length(cen),0.,.48));
        float grey=dot(c,vec3(.23,.655,.115));
        c=mix(vec3(grey),c,1.142);
        c*=vec3(1.036,1.01,1.)*exposure;
        c+=vec3(.003,.008,.012)*(1.-smoothstep(.03,.45,grey));
        c=max(c,vec3(.002));
        c=pow(c,vec3(1.078,1.056,1.047));
        c*=1.-.39*smoothstep(.1,.72,dot(cen,cen));
        c+=vec3(.07,.028,.006)*gold*max(p.y-.24,0.)*(1.-night);
        c+=vec3(ign(gl_FragCoord.xy+fract(t*.01))-.5)*.003;
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`
  });
  const plane=new T.Mesh(new T.PlaneGeometry(2,2),material);plane.frustumCulled=false;post.add(plane);
  let setting=1,ww=1,hh=1;
  function resize(w,h,q=setting) {
    const samples=q===2?4:2;
    if(samples!==output.samples){output.dispose();output.samples=samples;}
    setting=q;ww=w;hh=h;
    renderer.setSize(w,h,false);output.setSize(w,h);
    u.size.value.set(w,h);
    renderer.shadowMap.enabled=q>0;
  }
  function paint(scene,camera,{time=0,weather=0,inside=false,motion=0}={}){
    if(setting===0){renderer.render(scene,camera);return}
    u.t.value=time;
    u.ao.value=inside?.9:1;
    u.exposure.value=inside?1.14:1.07;
    u.gold.value=Math.min(1,weather);
    u.night.value=Math.max(0,weather-1);
    u.action.value=motion;
    u.planes.value.set(camera.near,camera.far);
    const tan=Math.tan(camera.fov*Math.PI/360);
    u.lens.value.set(tan*camera.aspect,tan);
    renderer.setRenderTarget(output);
    renderer.render(scene,camera);
    renderer.setRenderTarget(null);
    renderer.render(post,camera2);
  }
  return {renderer,resize,paint};
}
