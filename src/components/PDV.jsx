import React, { useState, useMemo, useEffect } from 'react'
import { SEV, imgUrl } from '../constants'
import SevBadge from './SevBadge'
import DotBadge, { ImpactBadge, impactOf, DOT_TIERS, tierNum } from './DotBadge'
import SevEdit from './SevEdit'
import GtSlots from './GtSlots'
import { useEdit } from '../edit'
import { loadAdjust, applyAdjust, defaultAdjust, BRIGHT, CONTRAST } from '../photoAdjust'
const x = React.createElement
const { Fragment } = React

// ══ CAROUSEL ════════════════════════════════════════════════════════════════
// downscale a picked file so it fits comfortably in browser storage
function shrink(file, max = 1000) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    const url = URL.createObjectURL(file)
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height))
      const c = document.createElement('canvas')
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k)
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
      URL.revokeObjectURL(url)
      resolve(c.toDataURL('image/jpeg', 0.82))
    }
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Not an image')) }
    img.src = url
  })
}

function Placeholder({isBad}){
  return (
    <div className="d-flex flex-column align-items-center justify-content-center w-100 h-100 text-muted text-center p-2" style={{border:'2px dashed var(--bs-border-color)'}}>
      <i className="mdi mdi-image-plus-outline fs-3" />
      <div className="small fw-semibold">Ground truth image</div>
      <div style={{fontSize:11}}>placeholder · {isBad?'damaged part':'healthy part'}</div>
    </div>
  );
}

// "+ add" card at the end of a carousel (edit mode only)
function ImageAdd({rowId,kind,tone}){
  const edit=useEdit();
  const[url,setUrl]=useState('');
  const[showUrl,setShowUrl]=useState(false);
  const[err,setErr]=useState('');
  const pick=async e=>{
    const f=e.target.files?.[0];e.target.value='';
    if(!f)return;
    try{edit.addImage(rowId,kind,await shrink(f));setErr('');}catch(x){setErr('Could not read that image.');}
  };
  const addUrl=()=>{
    if(!/^https?:\/\//i.test(url.trim())){setErr('Enter a full link starting with https://');return;}
    edit.addImage(rowId,kind,url.trim());setUrl('');setShowUrl(false);setErr('');
  };
  return (
    <div className={`flex-shrink-0 card border-${tone}`} style={{width:260,borderStyle:'dashed'}} onClick={e=>e.stopPropagation()}>
      <div className="damage-card-img d-flex flex-column align-items-center justify-content-center gap-2 p-2" style={{background:'transparent'}}>
        <i className="mdi mdi-plus-circle-outline fs-3 text-primary" />
        <div className="small fw-semibold">Add {kind==='damaged'?'damaged':'healthy'} ground truth image</div>
        <div className="d-flex gap-1">
          <label className="btn btn-sm btn-primary mb-0"><i className="mdi mdi-upload me-1" />Upload<input type="file" accept="image/*" hidden onChange={pick} /></label>
          <button className="btn btn-sm btn-outline-secondary" onClick={()=>setShowUrl(s=>!s)}><i className="mdi mdi-link-variant me-1" />URL</button>
        </div>
        {showUrl&&(
          <div className="d-flex gap-1 w-100">
            <input className="form-control form-control-sm" placeholder="https://…" value={url} onChange={e=>setUrl(e.target.value)} onKeyDown={e=>e.key==='Enter'&&addUrl()} />
            <button className="btn btn-sm btn-primary" onClick={addUrl}>Add</button>
          </div>
        )}
        {err&&<div className="small text-danger">{err}</div>}
      </div>
    </div>
  );
}

function Carousel({images,type,label,onImageClick,rowId,detLabel,gt=false}){
  const edit=useEdit();
  const isBad=type==='damaged';
  const tone=isBad?'danger':'success';
  const pad=gt?2:3;
  const display=images.length>=pad?images:[...images,...Array(pad-images.length).fill(null)];
  return (
    <Fragment>
      <div className="d-flex align-items-center gap-2 mb-2 flex-wrap">
        <div className={`badge bg-${tone}-subtle text-${tone}-emphasis border border-${tone}-subtle`}>{label}</div>
        {gt&&edit?.editMode&&rowId&&<span className="small text-muted">Adding to: <b>{detLabel}</b> · applies to {edit.scopeLabel}</span>}
      </div>
      <div className="d-flex gap-2 overflow-auto pb-1" style={{scrollSnapType:'x mandatory'}}>
        {display.map((img,i)=>(
          <div key={i} className={`flex-shrink-0 card shadow-sm border-${tone}`} style={{width:260,scrollSnapAlign:'start',cursor:img?'pointer':'default'}} onClick={()=>img&&onImageClick&&onImageClick(i)}>
            <div className="damage-card-img position-relative">
              {img?.path
                ?<img className="dd-photo" src={imgUrl(img.path)} alt="" style={{width:'100%',height:'100%',objectFit:'contain'}} />
                :gt?<Placeholder isBad={isBad} />:<div className="d-flex align-items-center justify-content-center w-100 h-100 text-muted small">No image</div>}
              {img?._own&&edit?.editMode&&<button className="btn btn-sm btn-danger position-absolute top-0 end-0 m-1 py-0 px-1" title="Remove this image" onClick={e=>{e.stopPropagation();edit.removeImage(type,img.path);}}><i className="mdi mdi-close" /></button>}
            </div>
            {img&&<div className="card-body py-2 px-3"><div className="small fw-semibold text-truncate">{img.det||(type==='healthy'?'Healthy':'Damaged')}</div><div className="small text-muted text-truncate">{img.camera||''}</div></div>}
          </div>
        ))}
        {gt&&edit?.editMode&&rowId&&<ImageAdd rowId={rowId} kind={type} tone={tone} />}
      </div>
    </Fragment>
  );
}



// ══ PHOTO ADJUST (brightness / contrast, shared with the lightbox) ══════════
function PhotoAdjust(){
  const[a,setA]=useState(loadAdjust);
  const set=p=>setA(o=>{const n={...o,...p};applyAdjust(n);return n;});
  return x('div',{className:'d-flex align-items-center gap-2 small text-muted flex-wrap'},
    x('i',{className:'mdi mdi-brightness-6',title:'Brightness'}),
    x('input',{type:'range',className:'form-range',style:{width:110},min:BRIGHT.min,max:BRIGHT.max,step:BRIGHT.step,value:a.bright,title:'Brightness '+a.bright.toFixed(2)+'×',onChange:e=>set({bright:+e.target.value})}),
    x('i',{className:'mdi mdi-contrast-box',title:'Contrast'}),
    x('input',{type:'range',className:'form-range',style:{width:110},min:CONTRAST.min,max:CONTRAST.max,step:CONTRAST.step,value:a.contrast,title:'Contrast '+a.contrast.toFixed(2)+'×',onChange:e=>set({contrast:+e.target.value})}),
    x('button',{className:'btn btn-sm btn-link p-0',title:'Reset to original',onClick:()=>{const d=defaultAdjust();setA(d);applyAdjust(d);}},x('i',{className:'mdi mdi-restore'}))
  );
}

// ══ DETAIL CARD (top of the panel): the three questions, then why it matters ══
function DetailCard({row,fleet,isDefault}){
  const edit=useEdit();
  if(!row)return null;
  const dot=row.dot||{};
  const sevCfg=SEV[row.sev];
  const tier=DOT_TIERS[tierNum(dot.regTier)];
  const a=(dot.yardAction||'').toUpperCase();
  const cls=a.includes('HOLD')?'danger':a.includes('PRIORITIZE')?'warning':a.includes('FLAG')?'success':'secondary';
  const line=(label,val,icon)=>val&&val!=='N/A'?x('div',{className:'small mb-2'},x('i',{className:'mdi '+icon+' me-1 text-muted'}),x('span',{className:'fw-semibold'},label+': '),val):null;
  return x('div',{className:'pdv-detail p-3 border-bottom'},
    x('div',{className:'fw-bold mb-2'},row.detection),
    x('div',{className:'row g-2 mb-3'},
      x('div',{className:'col-6'},x('div',{className:'axis-box'},
        x('div',{className:'axis-title'},'Severity · how urgent'),
        x(SevEdit,{row,fleet,showNote:false}),
        sevCfg&&x('div',{className:'small text-muted mt-1'},sevCfg.desc)
      )),
      x('div',{className:'col-6'},x('div',{className:'axis-box'},
        x('div',{className:'axis-title'},'DOT status · the regulation'),
        x(DotBadge,{tier:dot.regTier,long:true}),
        tier&&x('div',{className:'small text-muted mt-1'},tier.help)
      ))
    ),
    dot.whyFindIt&&x('div',{className:'mb-3'},
      x('div',{className:'small fw-semibold text-primary mb-1',style:{letterSpacing:'.5px'}},'WHY FIND IT'),
      x('div',null,dot.whyFindIt)
    ),
    x('div',{className:'d-flex flex-wrap gap-2 align-items-center mb-2'},
      x('span',{className:'small fw-semibold'},'Impact:'),
      x(ImpactBadge,{row}),
      !impactOf(row)&&x('span',{className:'small text-muted'},'Safety / compliance')
    ),
    dot.yardAction&&x('div',{className:`small mb-2 d-flex gap-2 align-items-start text-${cls}-emphasis`},x('i',{className:'mdi mdi-warehouse'}),x('span',null,x('span',{className:'fw-semibold'},'Yard action: '),dot.yardAction)),
    line('CFR citation',dot.cfr,'mdi-gavel'),
    line('CSA points',dot.csaPoints,'mdi-chart-line'),
    line('OOS trigger',dot.oosTrigger!=='No CVSA OOS Criteria'?dot.oosTrigger:null,'mdi-close-octagon-outline'),
    line('Fleet impact',dot.fleetImpact,'mdi-cash'),
    isDefault&&x('div',{className:'small text-muted fst-italic mb-2'},'Showing the most severe damage type. Pick another in the list below.'),
    !edit?.editMode&&x('div',{className:'pt-2 border-top'},
      x('button',{className:'btn btn-sm btn-outline-primary',onClick:()=>edit&&edit.setEditMode(true)},x('i',{className:'mdi mdi-pencil-outline me-1'}),'Propose a different severity')
    )
  );
}

// ══ PART DETAIL VIEW ════════════════════════════════════════════════════════
function PDV({rows,partName,fleet,onClose,onOpenLightbox,initialDet=null}){
  const[selDet,setSelDet]=useState(initialDet);
  const editCtx=useEdit();
  const[gtOpen,setGtOpen]=useState(()=>{try{return localStorage.getItem('dd_gt_open')==='1';}catch(e){return false;}});
  const toggleGt=()=>setGtOpen(o=>{const n=!o;try{localStorage.setItem('dd_gt_open',n?'1':'0');}catch(e){}return n;});
  useEffect(()=>{if(editCtx?.editMode)setGtOpen(true);},[editCtx?.editMode]);
  const healthyImgs=useMemo(()=>{const seen=new Set(),imgs=[];for(const r of rows)for(const h of r.images.healthy.filter(i=>!i.gt)){if(!seen.has(h.path)){seen.add(h.path);imgs.push({...h,det:'Healthy'});}} return imgs;},[rows]);
  const damagedImgs=useMemo(()=>{const imgs=[];for(const r of rows)for(const d of r.images.damaged.filter(i=>!i.gt))imgs.push({...d,det:r.detection});return imgs;},[rows]);
  const gtHealthy=useMemo(()=>{const seen=new Set(),imgs=[];for(const r of rows)for(const h of r.images.healthy.filter(i=>i.gt)){if(!seen.has(h.path)){seen.add(h.path);imgs.push({...h,det:'Ground truth · healthy'});}}return imgs;},[rows]);
  const gtDamaged=useMemo(()=>{const imgs=[];for(const r of rows)for(const d of r.images.damaged.filter(i=>i.gt))imgs.push({...d,det:r.detection});return imgs;},[rows]);
  const SEVN={'SEV 1':1,'SEV 2':2,'SEV 3':3};
  const focusRow=useMemo(()=>rows.find(r=>r.detection===selDet)||[...rows].sort((a,b)=>(SEVN[a.sev]||9)-(SEVN[b.sev]||9))[0],[rows,selDet]);
  const filteredDamaged=selDet?damagedImgs.filter(i=>i.det===selDet):damagedImgs;
  const bySev=useMemo(()=>{const g={'SEV 1':[],'SEV 2':[],'SEV 3':[],'other':[]};for(const r of rows)(g[r.sev]||g['other']).push(r);return g;},[rows]);
  return x(Fragment,null,
    x('div',{className:'d-flex align-items-center px-3 py-2 bg-body border-bottom',style:{position:'sticky',top:0,zIndex:10}},
      x('button',{className:'btn btn-sm btn-outline-secondary me-2',onClick:onClose},x('i',{className:'mdi mdi-arrow-left'})),
      x('div',{className:'flex-fill'},
        x('div',{className:'fw-semibold'},partName),
        rows[0]&&x('div',{className:'small text-muted'},rows[0].vehicle,' · ',rows[0].category)
      )
    ),
    x(DetailCard,{row:focusRow,fleet,isDefault:!selDet}),
    x('div',{className:'d-flex gap-3 p-3 bg-body-tertiary border-bottom'},
      [
        [rows.length,'Damage types','text-body-emphasis'],
        [rows.filter(r=>r.images.damaged.length).length,'With examples','text-primary'],
        [rows.filter(r=>r.sev==='SEV 1').length,'SEV 1','text-danger'],
        [damagedImgs.length,'Photos','text-secondary'],
      ].map(([n,l,c],i)=>x('div',{key:i},x('div',{className:`fs-4 fw-bold ${c}`},n),x('div',{className:'small text-muted'},l)))
    ),
    x('div',{className:'p-3 border-bottom'},
      x('button',{type:'button',className:'btn btn-link p-0 w-100 d-flex align-items-center justify-content-between text-decoration-none text-reset','aria-expanded':gtOpen,onClick:toggleGt},
        x('span',{className:'small fw-semibold text-muted',style:{letterSpacing:'.5px'}},'GROUND TRUTH',x('span',{className:'ms-2 fw-normal'},`${gtHealthy.length+gtDamaged.length} image${gtHealthy.length+gtDamaged.length!==1?'s':''}`)),
        x('i',{className:'mdi text-muted mdi-chevron-'+(gtOpen?'up':'down')})
      ),
      gtOpen&&x('div',{className:'mt-2'},
        x('div',{className:'small text-muted mb-3'},'Photos of the real part, healthy and damaged. None added yet.'),
        x(Carousel,{gt:true,rowId:focusRow?.id,detLabel:focusRow?.detection,images:gtHealthy,type:'healthy',label:`Healthy · ${gtHealthy.length} ground truth`,onImageClick:i=>onOpenLightbox(gtHealthy,i,'Ground truth healthy — '+partName)}),
        x('div',{className:'mt-3'}),
        x(Carousel,{gt:true,rowId:focusRow?.id,detLabel:focusRow?.detection,images:gtDamaged,type:'damaged',label:`Damaged · ${gtDamaged.length} ground truth`,onImageClick:i=>onOpenLightbox(gtDamaged,i,'Ground truth damaged — '+partName)})
      )
    ),
    x('div',{className:'p-3 border-bottom'},
      x('div',{className:'d-flex align-items-center justify-content-between mb-2 flex-wrap gap-2'},
        x('div',{className:'small fw-semibold text-muted',style:{letterSpacing:'.5px'}},'HEALTHY REFERENCE'),
        x(PhotoAdjust)),
      x(Carousel,{images:healthyImgs,type:'healthy',label:`${healthyImgs.length} healthy views`,onImageClick:i=>onOpenLightbox(healthyImgs,i,'Healthy reference — '+partName)})
    ),
    x('div',{className:'p-3 border-bottom'},
      x('div',{className:'small fw-semibold text-muted mb-2',style:{letterSpacing:'.5px'}},'DAMAGE EXAMPLES'+(selDet?' · '+selDet:'')),
      x(Carousel,{images:filteredDamaged,type:'damaged',label:`${filteredDamaged.length} example${filteredDamaged.length!==1?'s':''}`,onImageClick:i=>onOpenLightbox(filteredDamaged,i,(selDet||partName))})
    ),
    x('div',{className:'p-3'},
      x('div',{className:'small fw-semibold text-muted mb-2',style:{letterSpacing:'.5px'}},'DAMAGE LINES'),
      ['SEV 1','SEV 2','SEV 3','other'].map(sk=>{
        const r=bySev[sk];if(!r?.length)return null;const cfg=SEV[sk];
        return x('div',{key:sk,className:'mb-3'},
          cfg&&x('div',{className:'d-flex align-items-center gap-2 mb-2'},x(SevBadge,{sev:sk,fleet}),x('span',{className:'small text-muted'},cfg.int)),
          r.map((row,i)=>{
            const thumb=row.images.damaged.find(i=>!i.gt)||row.images.healthy.find(i=>!i.gt),isSel=selDet===row.detection;
            return x('div',{key:i,className:`d-flex align-items-center gap-2 p-2 rounded mb-1${isSel?' border border-primary bg-primary-subtle':' border'}`,style:{cursor:'pointer'},onClick:()=>{setSelDet(isSel?null:row.detection);document.querySelector('.pdv-panel')?.scrollTo({top:0,behavior:'smooth'});}},
              x('div',{style:{width:52,height:36,borderRadius:4,overflow:'hidden',background:'var(--bs-gray-200)',flexShrink:0,display:'flex',alignItems:'center',justifyContent:'center'}},thumb&&x('img',{className:'dd-photo',src:imgUrl(thumb.path),alt:'',style:{width:'100%',height:'100%',objectFit:'contain'}})),
              x('div',{className:'flex-fill small'},x('div',{className:'fw-semibold'},row.detection),x('div',{className:'text-muted'},row.images.damaged.filter(i=>!i.gt).length>0?row.images.damaged.filter(i=>!i.gt).length+' example'+(row.images.damaged.filter(i=>!i.gt).length!==1?'s':''):'No example yet')),
              x(GtSlots,{size:'sm',healthy:row.images.healthy,damaged:row.images.damaged}),
              row.images.damaged.length>0&&x('button',{className:'btn btn-sm btn-outline-primary',onClick:e=>{e.stopPropagation();onOpenLightbox(row.images.damaged,0,row.detection+' · '+partName);}},x('i',{className:'mdi mdi-eye'}))
            );
          })
        );
      })
    )
  );
}



export default PDV

export { Carousel }
