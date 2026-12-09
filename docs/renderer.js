export function renderShatter({x,y,w,h,cached,host,onComplete=()=>{}}){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches||w<2||h<2){onComplete();return;}
  const canvas=document.createElement('canvas');canvas.className='shatter-overlay';canvas.setAttribute('aria-hidden','true');
  if(host!==document.body)Object.assign(canvas.style,{position:'absolute',zIndex:'5',borderRadius:'inherit'});
  const scale=Math.min(devicePixelRatio||1,1.5,1600/w,1200/h);
  canvas.width=Math.max(1,Math.round(w*scale));canvas.height=Math.max(1,Math.round(h*scale));
  const ctx=canvas.getContext('2d');if(!ctx){onComplete();return;}
  x=Math.max(1,Math.min(w-1,x));y=Math.max(1,Math.min(h-1,y));
  const count=(w<700?9:13)+Math.floor(Math.random()*6), offset=Math.random()*Math.PI*2;
  const angles=Array.from({length:count},(_,i)=>((offset+(i+Math.random()*.92)*Math.PI*2/count)%(Math.PI*2)));
  [[0,0],[w,0],[w,h],[0,h]].forEach(([a,b])=>angles.push((Math.atan2(b-y,a-x)+Math.PI*2)%(Math.PI*2)));
  angles.sort((a,b)=>a-b);
  const outer=angles.map(a=>{const dx=Math.cos(a),dy=Math.sin(a);const t=Math.min(dx>0?(w-x)/dx:dx<0?-x/dx:Infinity,dy>0?(h-y)/dy:dy<0?-y/dy:Infinity);return [x+dx*t,y+dy*t]});
  // Jagged puncture and tightly spaced concentric fractures, with larger outer pieces.
  const unit=Math.min(w,h),holeRadius=Math.max(9,Math.min(24,unit*.027));
  const ringAt=(radius,jitter)=>outer.map(([a,b])=>{
    const distance=Math.hypot(a-x,b-y), r=Math.min(distance*.92,radius*(1+(Math.random()-.5)*jitter));
    return [x+(a-x)*r/distance,y+(b-y)*r/distance];
  });
  const hole=ringAt(holeRadius,.55), inner=ringAt(holeRadius*1.85,.30), dense=ringAt(holeRadius*3.4,.38);
  const middle=outer.map(([a,b],i)=>{const d=Math.hypot(a-x,b-y),min=Math.hypot(dense[i][0]-x,dense[i][1]-y)/d;const t=min+(1-min)*(.22+Math.random()*.28);return [x+(a-x)*t,y+(b-y)*t]});
  const shards=[];
  function add(poly,zone){
    const cx=poly.reduce((s,p)=>s+p[0],0)/poly.length,cy=poly.reduce((s,p)=>s+p[1],0)/poly.length;
    const path=new Path2D();poly.forEach(([a,b],i)=>i?path.lineTo(a-cx,b-cy):path.moveTo(a-cx,b-cy));path.closePath();
    const core=zone===0,mid=zone===1,tumbles=Math.random()<(core?.94:mid?.72:.57),direction=Math.random()<.5?-1:1;
    const angle=Math.atan2(cy-y,cx-x);
    shards.push({zone,path,poly:poly.map(([a,b])=>[a-cx,b-cy]),cx,cy,
      vx:(cx-x)*(.32+Math.random()*.48)+(core?Math.cos(angle)*(65+Math.random()*90):0),
      lift:core?24+Math.random()*36:mid?18+Math.random()*28:12+Math.random()*23,
      spin:direction*(tumbles?(core?3+Math.random()*5:1.1+Math.random()*2.6):.12+Math.random()*.55),
      flip:direction*(tumbles?3.8+Math.random()*3.6:.55+Math.random()*.8),
      tilt:(Math.random()<.5?-1:1)*(tumbles?1.8+Math.random()*2.8:.4+Math.random()*.7),
      depth:core?140+Math.random()*210:tumbles?110+Math.random()*200:20+Math.random()*65,
      thickness:core?2+Math.random()*3:4+Math.random()*5,phase:Math.random()*6.28,
      delay:core?Math.random()*.012:mid?.025+Math.random()*.025:.045+Math.random()*.04});
  }
  function band(a,b,c,d,zone,chance){
    if(Math.random()<chance){if(Math.random()<.5){add([a,b,c],zone);add([a,c,d],zone);}else{add([a,b,d],zone);add([b,c,d],zone);}}
    else add([a,b,c,d],zone);
  }
  outer.forEach((p,i)=>{const j=(i+1)%outer.length;
    band(hole[i],inner[i],inner[j],hole[j],0,1);
    band(inner[i],dense[i],dense[j],inner[j],0,.88);
    band(dense[i],middle[i],middle[j],dense[j],1,.68);
    band(middle[i],p,outer[j],middle[j],2,.32);
  });
  const holePath=new Path2D();hole.forEach(([a,b],i)=>i?holePath.lineTo(a,b):holePath.moveTo(a,b));holePath.closePath();
  // Lightweight debris radiating from the puncture rather than extra textured meshes.
  const dust=Array.from({length:w<700?32:52},()=>{
    const a=Math.random()*Math.PI*2,r=holeRadius*(.6+Math.random()*1.6),v=65+Math.random()*230;
    return {x:x+Math.cos(a)*r,y:y+Math.sin(a)*r,vx:Math.cos(a)*v,vy:Math.sin(a)*v-65,size:.8+Math.random()*2.5,spin:Math.random()*10,phase:Math.random()*6.28};
  });
  // Immediate crack feedback, 287.5ms hold, then a small upward impulse and gravity.
  const HOLD=.2875,LIFT=.16,FALL=1.02,TOTAL=HOLD+LIFT+FALL+.085;
  const clamp=v=>Math.max(0,Math.min(1,v));
  let frame=0,started=performance.now();
  let ended=false;
  const cleanup=()=>{if(ended)return;ended=true;cancelAnimationFrame(frame);canvas.remove();removeEventListener('resize',cleanup);onComplete();};
  addEventListener('resize',cleanup,{once:true});host.append(canvas);
  function draw(now){
    const t=Math.max(0,(now-started)/1000);
    ctx.setTransform(scale,0,0,scale,0,0);ctx.clearRect(0,0,w,h);
    const jolt=6*Math.exp(-t*27);ctx.translate(Math.sin(t*125)*jolt,Math.cos(t*103)*jolt*.55);
    if(t<HOLD){
      if(cached)ctx.drawImage(cached,0,0,w,h);
      ctx.save();ctx.globalCompositeOperation='destination-out';ctx.fill(holePath);ctx.restore();
      // Draw the stationary cracked pane first; dark and bright edges create a crisp fracture.
      ctx.save();
      ctx.globalAlpha=.88+.12*clamp(t/.025);
      for(const s of shards){
        ctx.save();ctx.translate(s.cx,s.cy);
        ctx.strokeStyle='rgba(35,55,75,.78)';ctx.lineWidth=s.zone===0?1.6:2.2;ctx.stroke(s.path);
        ctx.strokeStyle='rgba(255,255,255,.99)';ctx.lineWidth=s.zone===0?.8:1.1;ctx.stroke(s.path);
        ctx.restore();
      }
      ctx.strokeStyle='rgba(38,65,86,.8)';ctx.lineWidth=3;ctx.stroke(holePath);
      ctx.strokeStyle='rgba(255,255,255,.98)';ctx.lineWidth=1.3;ctx.stroke(holePath);
      ctx.restore();
    }else for(const s of shards){
      const motion=Math.max(0,t-HOLD-s.delay);
      const rise=clamp(motion/LIFT), fall=clamp((motion-LIFT)/FALL);
      const liftEase=1-(1-rise)*(1-rise);
      const acceleration=Math.expm1(3*fall)/Math.expm1(3);
      const tx=s.vx*((s.zone===0?.55:.19)*liftEase+(s.zone===0?.45:.81)*fall);
      const ty=-s.lift*liftEase+h*1.48*acceleration;
      const rotationTime=.18*liftEase+fall*1.02;
      const fade=1-clamp((fall-(s.zone===0?.48:.82))/(s.zone===0?.38:.18));
      if(fade<=0)continue;
      // Rotate the plane in three dimensions, then project it toward a virtual camera.
      const ax=s.tilt*rotationTime,ay=s.flip*rotationTime,az=s.spin*rotationTime;
      const ca=Math.cos(ax),sa=Math.sin(ax),cb=Math.cos(ay),sb=Math.sin(ay),cc=Math.cos(az),sc=Math.sin(az);
      const depth=s.depth*Math.min(1,Math.min(w,h)/650)*(.3*liftEase+Math.sin(fall*Math.PI)*.7);
      const focal=Math.max(w,h)*1.30;
      const project=(px,py,z=0)=>{
        const x1=px*cb+z*sb,z1=-px*sb+z*cb;
        const y1=py*ca-z1*sa,z2=py*sa+z1*ca;
        const k=focal/Math.max(focal*.60,focal-depth-z2);
        return [s.cx+tx+(x1*cc-y1*sc)*k,s.cy+ty+(x1*sc+y1*cc)*k];
      };
      const front=s.poly.map(p=>project(...p)),back=s.poly.map(p=>project(p[0],p[1],-s.thickness));
      const outline=(points)=>{ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.closePath();};
      ctx.save();ctx.globalAlpha=fade;
      // Visible glass thickness and edge reflections.
      for(let j=0;j<front.length;j++){
        const k=(j+1)%front.length;
        outline([front[j],front[k],back[k],back[j]]);
        ctx.fillStyle=j%2?'rgba(225,244,255,.95)':'rgba(65,95,120,.77)';ctx.fill();
      }
      // Map the screenshot onto the projected polygon with triangular affine patches.
      // One texture per viewport, no new DOM or image capture during the animation.
      if(cached){
        for(let j=1;j<s.poly.length-1;j++){
          const p0=s.poly[0],p1=s.poly[j],p2=s.poly[j+1],q0=front[0],q1=front[j],q2=front[j+1];
          const ux=p1[0]-p0[0],uy=p1[1]-p0[1],vx=p2[0]-p0[0],vy=p2[1]-p0[1],det=ux*vy-uy*vx;
          if(Math.abs(det)<.001)continue;
          const U=q1[0]-q0[0],V=q1[1]-q0[1],W=q2[0]-q0[0],Z=q2[1]-q0[1];
          const m00=(U*vy-W*uy)/det,m01=(W*ux-U*vx)/det,m10=(V*vy-Z*uy)/det,m11=(Z*ux-V*vx)/det;
          ctx.save();outline([q0,q1,q2]);ctx.clip();
          ctx.transform(m00,m10,m01,m11,q0[0]-m00*p0[0]-m01*p0[1],q0[1]-m10*p0[0]-m11*p0[1]);
          ctx.drawImage(cached,-s.cx,-s.cy,w,h);ctx.restore();
        }
      }else{outline(front);ctx.fillStyle='rgba(180,210,230,.48)';ctx.fill();}
      outline(front);ctx.save();ctx.clip();
      const normal=Math.abs(ca*cb),shine=.10+.46*Math.pow(1-normal,1.3)+.17*Math.max(0,Math.sin(t*5+s.phase));
      const mid=project(0,0),span=Math.max(55,Math.min(w,h)*.24),angle=az+ay*.35;
      const dx=Math.cos(angle)*span,dy=Math.sin(angle)*span;
      const g=ctx.createLinearGradient(mid[0]-dx,mid[1]-dy,mid[0]+dx,mid[1]+dy);
      g.addColorStop(0,'rgba(180,220,255,0)');g.addColorStop(.38,'rgba(255,255,255,0)');
      g.addColorStop(.49,'rgba(255,255,255,'+shine+')');g.addColorStop(.55,'rgba(170,215,255,.12)');g.addColorStop(1,'rgba(170,215,255,0)');
      ctx.fillStyle=g;ctx.fillRect(-w,-h,w*3,h*3);ctx.restore();
      outline(front);ctx.strokeStyle='rgba(45,65,85,.30)';ctx.lineWidth=2;ctx.stroke();
      ctx.strokeStyle='rgba(255,255,255,.90)';ctx.lineWidth=.85+1.1*(1-normal);ctx.stroke();ctx.restore();
    }
    // Bright micro-fragments spread from the core and accelerate down.
    if(t<.68){
      for(const p of dust){
        const u=t, a=1-clamp((u-.12)/.56);
        ctx.save();ctx.globalAlpha=a;ctx.translate(p.x+p.vx*u,p.y+p.vy*u+520*u*u);ctx.rotate(p.phase+p.spin*u);
        ctx.beginPath();ctx.moveTo(-p.size,-p.size*.45);ctx.lineTo(p.size*1.4,0);ctx.lineTo(0,p.size);ctx.closePath();
        ctx.fillStyle='rgba(235,249,255,.95)';ctx.fill();ctx.strokeStyle='rgba(70,104,130,.65)';ctx.lineWidth=.6;ctx.stroke();ctx.restore();
      }
    }
    // Short, localized impact glint, not a full-screen flash.
    if(t<.18){
      const a=1-clamp(t/.18), radius=holeRadius+85*clamp(t/.18);
      const flash=ctx.createRadialGradient(x,y,0,x,y,radius);
      flash.addColorStop(0,'rgba(255,255,255,'+(.38*a)+')');
      flash.addColorStop(.25,'rgba(205,231,255,'+(.17*a)+')');flash.addColorStop(1,'rgba(205,231,255,0)');
      ctx.fillStyle=flash;ctx.fillRect(x-radius,y-radius,radius*2,radius*2);
    }
    if(t<TOTAL)frame=requestAnimationFrame(draw);else cleanup();
  }
  draw(started);
  return cleanup;
}
