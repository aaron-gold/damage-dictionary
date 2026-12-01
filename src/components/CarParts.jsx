import React, { useState, useMemo } from 'react'
import { imgUrl } from '../constants'
import SevBadge from './SevBadge'
import PDV from './PDV'
import Lightbox from './Lightbox'
const x = React.createElement
const { Fragment } = React

function CarParts({data,fleet,onSelectPart}){
  const[open,setOpen]=useState({});
  const groups=useMemo(()=>{const g={};for(const r of data)(g[r.carPart]=g[r.carPart]||[]).push(r);return Object.entries(g).sort(([a],[b])=>a.localeCompare(b));},[data]);
  function toggle(p){setOpen(o=>({...o,[p]:!o[p]}));}
  return x('div',{className:'dashboard-container'},
    x('div',{className:'accordion mt-2',id:'parts-acc'},
      groups.map(([part,rows])=>{
        const isOpen=open[part],wEx=rows.filter(r=>r.images.damaged.length>0).length,worst=rows.some(r=>r.sev==='SEV 1')?'SEV 1':rows.some(r=>r.sev==='SEV 2')?'SEV 2':'SEV 3';
        return x('div',{key:part,className:'accordion-item',style:{marginBottom:4}},
          x('div',{className:'accordion-header'},
            x('button',{className:`accordion-button${isOpen?'':' collapsed'} py-2`,onClick:()=>toggle(part)},
              x('div',{className:'d-flex align-items-center gap-2 flex-fill me-2'},
                x('span',{className:'fw-semibold'},part),
                x(SevBadge,{sev:worst,fleet}),
                wEx===rows.length?x('span',{className:'badge bg-success-subtle text-success border border-success-subtle small'},'All covered'):wEx>0?x('span',{className:'badge bg-warning-subtle text-warning-emphasis small'},`${wEx}/${rows.length} covered`):x('span',{className:'badge bg-secondary-subtle text-secondary small'},'No examples'),
                x('span',{className:'text-muted small ms-auto'},rows.length+' type'+(rows.length!==1?'s':'')),
                x('button',{className:'btn btn-sm btn-outline-primary py-0 ms-2',onClick:e=>{e.stopPropagation();onSelectPart(part);}},x('i',{className:'mdi mdi-eye me-1'}),'View')
              )
            )
          ),
          isOpen&&x('div',{className:'accordion-collapse'},
            x('div',{className:'accordion-body py-2'},
              rows.map((r,i)=>x('div',{key:i,className:'d-flex align-items-center gap-2 py-1 small',style:{cursor:'pointer',borderBottom:i<rows.length-1?'1px solid var(--bs-border-color)':''},onClick:()=>onSelectPart(part,r.detection)},
                x(SevBadge,{sev:r.sev,fleet}),
                x('span',{className:'flex-fill'},r.detection),
                r.images.damaged.length>0&&x('span',{className:'text-primary'},x('i',{className:'mdi mdi-image-outline me-1'}),r.images.damaged.length)
              ))
            )
          )
        );
      })
    )
  );
}



export default CarParts
