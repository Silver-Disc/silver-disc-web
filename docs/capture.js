export async function captureScreen(content,w,h,capture=globalThis.html2canvas){
 if(typeof capture!=='function')throw new Error('html2canvas is not loaded');
 const imgs=[...content.querySelectorAll('img')];
 await Promise.all(imgs.map(img=>img.decode().catch(()=>{})));
 const scale=Math.min(globalThis.devicePixelRatio||1,1.5,1000/w,1000/h);
 const replacements=imgs.map(img=>{
   if(!img.naturalWidth||!img.naturalHeight)return null;
   const s=getComputedStyle(img),iw=img.naturalWidth,ih=img.naturalHeight;
   const bw=img.clientWidth-parseFloat(s.paddingLeft||0)-parseFloat(s.paddingRight||0),bh=img.clientHeight-parseFloat(s.paddingTop||0)-parseFloat(s.paddingBottom||0);
   if(bw<=0||bh<=0)return null;
   if(!['cover','contain'].includes(s.objectFit))return null;
   try{
     const cv=document.createElement('canvas');cv.width=Math.max(1,Math.round(bw*scale));cv.height=Math.max(1,Math.round(bh*scale));
     const ctx=cv.getContext('2d');const ratio=s.objectFit==='cover'?Math.max(bw/iw,bh/ih):Math.min(bw/iw,bh/ih);
     const pos=s.objectPosition.split(/\s+/);
     const off=(v,free)=>v?.endsWith('%')?free*parseFloat(v)/100:v==='left'||v==='top'?0:v==='right'||v==='bottom'?free:v?.endsWith('px')?parseFloat(v):free*.5;
     ctx.scale(cv.width/bw,cv.height/bh);ctx.drawImage(img,off(pos[0],bw-iw*ratio),off(pos[1],bh-ih*ratio),iw*ratio,ih*ratio);
     return cv.toDataURL('image/png');
   }catch{return null;}
 });
 return capture(content,{width:w,height:h,scale,backgroundColor:'#fff',logging:false,useCORS:true,onclone:async(doc,cloned)=>{
   if(!cloned)return;
   const cloneImgs=[...cloned.querySelectorAll('img')];
   await Promise.all(cloneImgs.map(async(img,i)=>{
     if(!replacements[i])return;
     img.removeAttribute('srcset');img.removeAttribute('sizes');img.removeAttribute('crossorigin');img.style.objectFit='fill';img.style.objectPosition='center';img.src=replacements[i];await img.decode().catch(()=>{});
   }));
 }});
}
