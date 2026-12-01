import React, { useState, useMemo } from 'react'
import { SEV, imgUrl } from '../constants'
import SevBadge from './SevBadge'
import DotBadge, { ImpactBadge, impactOf, DOT_TIERS, tierNum } from './DotBadge'
import { loadAdjust, applyAdjust, defaultAdjust, BRIGHT, CONTRAST } from '../photoAdjust'
const x = React.createElement
const { Fragment } = React

// ══ CAROUSEL ════════════════════════════════════════════════════════════════
function Carousel({images,type,label,onImageClick}){
  const slots=images.length>0?images:[null,null,null];
  const display=slots.length<3?[...slots,...Array(3-slots.length).fill(null)]:slots;
  const isBad=type==='damaged';
  return x(Fragment,null,
    x('div',{className:`badge bg-${isBad?'danger':'success'}-subtle text-${isBad?'danger':'success'}-emphasis border border-${isBad?'danger':'success'}-subtle mb-2`},label),
    x('div',{className:'d-flex gap-2 overflow-auto pb-1',style:{scrollSnapType:'x mandatory'}},
      display.map((img,i)=>x('div',{key:i,className:`flex-shrink-0 card shadow-sm border-${isBad?'danger':'success'}`,style:{width:260,scrollSnapAlign:'start',cursor:img?'pointer':'default'},onClick:()=>img&&onImageClick&&onImageClick(i)},
        x('div',{className:'damage-card-img'},img?.path?x('img',{className:'dd-photo',src:imgUrl(img.path),alt:'',style:{width:'100%',height:'100%',objectFit:'contain'}}):x('div',{className:'d-flex align-items-center justify-content-center w-100 h-100 text-muted small'},'No image')),
        img&&x('div',{className:'card-body py-2 px-3'},x('div',{className:'small fw-semibold text-truncate'},img.det||(type==='healthy'?'Healthy':'Damaged')),x('div',{className:'small text-muted text-truncate'},img.camera||''))
      ))
    )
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
function myProposal(row){
  try{
    const all=JSON.parse(localStorage.getItem('dd_feedback')||'[]');
    return all.filter(f=>f.kind==='sev'&&f.carPart===row.carPart&&f.detection===row.detection).pop()||null;
  }catch(e){return null;}
}
function DetailCard({row,fleet,isDefault,onProposeSev}){
  if(!row)return null;
  const dot=row.dot||{};
  const sevCfg=SEV[row.sev];
  const tier=DOT_TIERS[tierNum(dot.regTier)];
  const a=(dot.yardAction||'').toUpperCase();
  const cls=a.includes('HOLD')?'danger':a.includes('PRIORITIZE')?'warning':a.includes('FLAG')?'success':'secondary';
  const line=(label,val,icon)=>val&&val!=='N/A'?x('div',{className:'small mb-2'},x('i',{className:'mdi '+icon+' me-1 text-muted'}),x('span',{className:'fw-semibold'},label+': '),val):null;
  const prop=myProposal(row);
  return x('div',{className:'pdv-detail p-3 border-bottom'},
    x('div',{className:'fw-bold mb-2'},row.detection),
    x('div',{className:'row g-2 mb-3'},
      x('div',{className:'col-6'},x('div',{className:'axis-box'},
        x('div',{className:'axis-title'},'Severity · how urgent'),
        x(SevBadge,{sev:row.sev,fleet}),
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
    x('div',{className:'d-flex align-items-center gap-2 flex-wrap pt-2 border-top'},
      onProposeSev&&x('button',{className:'btn btn-sm btn-outline-primary',onClick:()=>onProposeSev(row)},x('i',{className:'mdi mdi-scale-balance me-1'}),'Propose a different severity'),
      prop&&x('span',{className:'small text-muted'},x('i',{className:'mdi mdi-check-circle text-success me-1'}),'You proposed '+prop.proposedSev+' for this')
    )
  );
}

// ══ PART DETAIL VIEW ════════════════════════════════════════════════════════
function PDV({rows,partName,fleet,onClose,onOpenLightbox,onProposeSev,initialDet=null}){
  const[selDet,setSelDet]=useState(initialDet);
  const healthyImgs=useMemo(()=>{const seen=new Set(),imgs=[];for(const r of rows)for(const h of r.images.healthy){if(!seen.has(h.path)){seen.add(h.path);imgs.push({...h,det:'Healthy'});}} return imgs;},[rows]);
  const damagedImgs=useMemo(()=>{const imgs=[];for(const r of rows)for(const d of r.images.damaged)imgs.push({...d,det:r.detection});return imgs;},[rows]);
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
    x(DetailCard,{row:focusRow,fleet,isDefault:!selDet,onProposeSev}),
    x('div',{className:'d-flex gap-3 p-3 bg-body-tertiary border-bottom'},
      [
        [rows.length,'Damage types','text-body-emphasis'],
        [rows.filter(r=>r.images.damaged.length).length,'With examples','text-primary'],
        [rows.filter(r=>r.sev==='SEV 1').length,'SEV 1','text-danger'],
        [damagedImgs.length,'Photos','text-secondary'],
      ].map(([n,l,c],i)=>x('div',{key:i},x('div',{className:`fs-4 fw-bold ${c}`},n),x('div',{className:'small text-muted'},l)))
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
            const thumb=row.images.damaged[0]||row.images.healthy[0],isSel=selDet===row.detection;
            return x('div',{key:i,className:`d-flex align-items-center gap-2 p-2 rounded mb-1${isSel?' border border-primary bg-primary-subtle':' border'}`,style:{cursor:'pointer'},onClick:()=>{setSelDet(isSel?null:row.detection);document.querySelector('.pdv-panel')?.scrollTo({top:0,behavior:'smooth'});}},
              x('div',{style:{width:52,height:36,borderRadius:4,overflow:'hidden',background:'var(--bs-gray-200)',flexShrink:0,display:'flex',alignItems:'center',justifyContent:'center'}},thumb&&x('img',{className:'dd-photo',src:imgUrl(thumb.path),alt:'',style:{width:'100%',height:'100%',objectFit:'contain'}})),
              x('div',{className:'flex-fill small'},x('div',{className:'fw-semibold'},row.detection),x('div',{className:'text-muted'},row.images.damaged.length>0?row.images.damaged.length+' example'+(row.images.damaged.length!==1?'s':''):'No example yet')),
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
