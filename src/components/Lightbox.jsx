import React, { useState, useEffect, useRef } from 'react'
import { imgUrl } from '../constants'
import { loadAdjust, applyAdjust, defaultAdjust, BRIGHT, CONTRAST } from '../photoAdjust'
const x = React.createElement
const { Fragment } = React

// ══ LIGHTBOX ════════════════════════════════════════════════════════════════
function Lightbox({images,startIdx,label,onClose}){
  const[idx,setIdx]=useState(startIdx||0);
  const imgRef=useRef(null),panRef=useRef({x:0,y:0}),zoomRef=useRef(1),dragRef=useRef(null),rafRef=useRef(null);
  const[adj,setAdj]=useState(loadAdjust);
  function setA(patch){setAdj(a=>{const n={...a,...patch};applyAdjust(n);return n;});}
  const[showBB,setShowBB]=useState(true);
  const cur=images[idx]||images[0];
  function applyT(){if(!imgRef.current)return;const{x:px,y:py}=panRef.current;imgRef.current.style.transform=`translate3d(${px}px,${py}px,0) scale(${zoomRef.current})`;}
  function resetT(){panRef.current={x:0,y:0};zoomRef.current=1;requestAnimationFrame(applyT);}
  useEffect(()=>{resetT();},[idx]);
  useEffect(()=>{
    const ok=e=>{if(e.key==='Escape')onClose();if(e.key==='ArrowLeft')setIdx(i=>Math.max(0,i-1));if(e.key==='ArrowRight')setIdx(i=>Math.min(images.length-1,i+1));};
    window.addEventListener('keydown',ok);return()=>window.removeEventListener('keydown',ok);
  },[]);
  function onWheel(e){e.preventDefault();const r=e.currentTarget.getBoundingClientRect(),cx=e.clientX-r.left-r.width/2,cy=e.clientY-r.top-r.height/2,pz=zoomRef.current,nz=Math.max(1,Math.min(5,pz+(e.deltaY<0?.15:-.15))),sc=nz/pz;panRef.current={x:panRef.current.x*sc+cx*(1-sc),y:panRef.current.y*sc+cy*(1-sc)};zoomRef.current=nz;if(rafRef.current)cancelAnimationFrame(rafRef.current);rafRef.current=requestAnimationFrame(applyT);}
  function onPD(e){if(zoomRef.current<=1)return;dragRef.current={sx:e.clientX,sy:e.clientY,px:panRef.current.x,py:panRef.current.y};e.currentTarget.setPointerCapture(e.pointerId);}
  function onPM(e){if(!dragRef.current)return;const dx=e.clientX-dragRef.current.sx,dy=e.clientY-dragRef.current.sy,mx=(zoomRef.current-1)*500;panRef.current={x:Math.max(-mx,Math.min(mx,dragRef.current.px+dx)),y:Math.max(-mx,Math.min(mx,dragRef.current.py+dy))};if(rafRef.current)cancelAnimationFrame(rafRef.current);rafRef.current=requestAnimationFrame(applyT);}
  return x('div',{className:'lb-overlay'},
    x('div',{className:'d-flex align-items-center px-3 py-2 gap-2 flex-shrink-0 border-bottom',style:{background:'rgba(20,25,40,1)'}},
      x('div',{className:'text-white flex-fill small'},x('div',{className:'fw-semibold'},label||(cur?.det||cur?.path||'Image')),x('div',{className:'text-secondary small'},`${idx+1} / ${images.length}`)),
      x('button',{className:'btn btn-sm btn-outline-secondary text-white',onClick:()=>{zoomRef.current=Math.max(1,zoomRef.current-.25);requestAnimationFrame(applyT);}},'-'),
      x('button',{className:'btn btn-sm btn-outline-secondary text-white',onClick:resetT},'Reset'),
      x('button',{className:'btn btn-sm btn-outline-secondary text-white',onClick:()=>{zoomRef.current=Math.min(5,zoomRef.current+.25);requestAnimationFrame(applyT);}},'+'),
      x('div',{className:'d-flex align-items-center gap-2'},
        x('i',{className:'mdi mdi-brightness-6 text-secondary',title:'Brightness'}),
        x('input',{type:'range',min:BRIGHT.min,max:BRIGHT.max,step:BRIGHT.step,value:adj.bright,className:'form-range',style:{width:110},title:'Brightness '+adj.bright.toFixed(2)+'×',onChange:e=>setA({bright:+e.target.value})}),
        x('i',{className:'mdi mdi-contrast-box text-secondary',title:'Contrast'}),
        x('input',{type:'range',min:CONTRAST.min,max:CONTRAST.max,step:CONTRAST.step,value:adj.contrast,className:'form-range',style:{width:110},title:'Contrast '+adj.contrast.toFixed(2)+'×',onChange:e=>setA({contrast:+e.target.value})}),
        x('button',{className:'btn btn-sm btn-outline-secondary text-white',title:'Reset brightness and contrast',onClick:()=>{const d=defaultAdjust();setAdj(d);applyAdjust(d);}},x('i',{className:'mdi mdi-restore'}))
      ),
      cur?.bbox&&x('button',{className:'btn btn-sm '+(showBB?'btn-warning':'btn-outline-secondary text-white'),onClick:()=>setShowBB(s=>!s)},x('i',{className:'mdi mdi-selection-drag me-1'}),'BB'),
      x('button',{className:'btn btn-sm btn-outline-secondary text-white ms-2',onClick:onClose},x('i',{className:'mdi mdi-close'}))
    ),
    x('div',{className:'lb-vp',onWheel},
      x('div',{className:'lb-xform',ref:imgRef,onPointerDown:onPD,onPointerMove:onPM,onPointerUp:()=>{dragRef.current=null;},style:{position:'relative'}},
        cur?.path?x('img',{className:'dd-photo',src:imgUrl(cur.path),alt:'',style:{display:'block',maxWidth:'100%',maxHeight:'calc(100vh - 150px)',objectFit:'contain'}}):x('div',{className:'text-muted p-5'},'No image'),
        cur?.bbox&&x('div',{className:'lb-bbox'+(showBB?' on':''),style:{left:(cur.bbox.left*100)+'%',top:(cur.bbox.top*100)+'%',width:(cur.bbox.width*100)+'%',height:(cur.bbox.height*100)+'%'}})
      ),
      images.length>1&&x('button',{className:'btn btn-dark rounded-circle position-absolute start-0 ms-3 top-50 translate-middle-y',onClick:()=>setIdx(i=>Math.max(0,i-1)),disabled:idx===0},x('i',{className:'mdi mdi-chevron-left'})),
      images.length>1&&x('button',{className:'btn btn-dark rounded-circle position-absolute end-0 me-3 top-50 translate-middle-y',onClick:()=>setIdx(i=>Math.min(images.length-1,i+1)),disabled:idx===images.length-1},x('i',{className:'mdi mdi-chevron-right'}))
    ),
    images.length>1&&x('div',{className:'d-flex gap-2 p-2 overflow-auto flex-shrink-0 border-top',style:{background:'rgba(20,25,40,.9)'}},
      images.map((img,i)=>x('div',{key:i,onClick:()=>setIdx(i),style:{width:52,height:36,cursor:'pointer',flexShrink:0,border:`2px solid ${i===idx?'white':'rgba(255,255,255,.2)'}`,borderRadius:4,overflow:'hidden',opacity:i===idx?1:.5,background:'#222'}},img.path&&x('img',{src:imgUrl(img.path),style:{width:'100%',height:'100%',objectFit:'contain'}}))),
      x('span',{className:'ms-auto small text-secondary align-self-center'},`${idx+1}/${images.length}`)
    )
  );
}



export default Lightbox
