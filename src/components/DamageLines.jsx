import React, { useState, useMemo } from 'react'
import { SEV, imgUrl } from '../constants'
import SevBadge from './SevBadge'
import DotBadge, { ImpactBadge, tierNum } from './DotBadge'
import SevEdit from './SevEdit'
import AddLine from './AddLine'
import GtSlots from './GtSlots'
import { useEdit } from '../edit'
const x = React.createElement
const { Fragment } = React

function DamageLines({data,fleet,onSelectPart}){
  const edit=useEdit();
  const[adding,setAdding]=useState(false);
  const partHealthy=useMemo(()=>{const m={};for(const r of data){const g=r.images.healthy.filter(i=>i.gt);if(g.length&&!m[r.carPart])m[r.carPart]=g;}return m;},[data]);
  const[sort,setSort]=useState({col:'sev',dir:1});
  const[expanded,setExpanded]=useState({});
  const sorted=useMemo(()=>[...data].sort((a,b)=>{
    const{col,dir}=sort,va=a[col]||'',vb=b[col]||'';
    if(col==='dot'){return((tierNum(a.dot?.regTier)||9)-(tierNum(b.dot?.regTier)||9))*dir;}
    if(col==='sev'){const si={'SEV 1':1,'SEV 2':2,'SEV 3':3,'':4};const k=r=>r._new?0:(si[r._origSev||r.sev]||4);return k(a)-k(b);}
    return va.localeCompare(vb)*dir;
  }),[data,sort]);

  function yardCls(action){
    const a=(action||'').toUpperCase();
    if(a.includes('HOLD'))return'danger';
    if(a.includes('PRIORITIZE'))return'warning';
    if(a.includes('FLAG'))return'success';
    return'secondary';
  }
  function yardLabel(action){
    const a=(action||'').toUpperCase();
    if(a.includes('HOLD'))return'HOLD AT GATE';
    if(a.includes('PRIORITIZE'))return'PRIORITIZE';
    if(a.includes('FLAG'))return'FLAG FOR PM';
    return'LOG & MONITOR';
  }
  function SortBtn({k,l}){
    const on=sort.col===k;
    return x('button',{className:'btn btn-sm '+(on?'btn-primary':'btn-outline-secondary'),
      onClick:()=>setSort(s=>s.col===k?{col:k,dir:-s.dir}:{col:k,dir:1})},
      l, on&&x('i',{className:`mdi mdi-sort-${sort.dir===1?'ascending':'descending'} ms-1`}));
  }

  return x('div',{className:'dashboard-container'},
    edit?.editMode&&x('div',{className:'mb-3 mt-1'},adding
      ?x(AddLine,{data,onDone:()=>setAdding(false)})
      :x('button',{className:'btn btn-sm btn-primary',onClick:()=>setAdding(true)},x('i',{className:'mdi mdi-plus me-1'}),'Add a damage line')),
    x('div',{className:'d-flex align-items-center gap-2 mb-3 mt-1 flex-wrap'},
      x('span',{className:'small text-muted me-1'},'Sort:'),
      x(SortBtn,{k:'sev',l:'Severity'}),
      x(SortBtn,{k:'dot',l:'DOT status'}),
      x(SortBtn,{k:'carPart',l:'Car Part'}),
      x(SortBtn,{k:'category',l:'Category'}),
      x(SortBtn,{k:'vehicle',l:'Vehicle'}),
      x('span',{className:'ms-auto small text-muted'},sorted.length+' lines')
    ),
    x('div',{className:'d-flex flex-column gap-2'},
      sorted.map((row,i)=>{
        const dot=row.dot||{};
        const thumb=row.images.damaged.find(i=>!i.gt)||row.images.healthy.find(i=>!i.gt);
        const isOpen=expanded[i];
        const cls=yardCls(dot.yardAction);
        const ycl=`bg-${cls}-subtle text-${cls}-emphasis border-${cls}`;
        return x('div',{key:i,className:'card shadow-sm',style:{borderLeft:`4px solid var(--bs-${cls})`}},
          x('div',{className:'card-body py-2 px-3'},
            // ── Row 1: thumb + name + badges ──
            x('div',{className:'d-flex align-items-start gap-3'},
              thumb&&x('div',{style:{width:52,height:36,borderRadius:4,overflow:'hidden',flexShrink:0,background:'var(--bs-gray-200)'},onClick:()=>onSelectPart(row.carPart,row.detection)},
                x('img',{className:'dd-photo',src:imgUrl(thumb.path),alt:'',style:{width:'100%',height:'100%',objectFit:'contain'},onError:e=>{e.target.style.display='none';}})),
              x(GtSlots,{healthy:[...row.images.healthy,...(partHealthy[row.carPart]||[])],damaged:row.images.damaged,onOpen:()=>onSelectPart(row.carPart,row.detection)}),
              x('div',{className:'flex-fill',style:{minWidth:0}},
                x('div',{className:'d-flex align-items-center gap-2 flex-wrap mb-1'},
                  x('span',{className:'fw-semibold small',style:{cursor:'pointer'},onClick:()=>onSelectPart(row.carPart,row.detection)},row.carPart),
                  x('span',{className:'text-muted small'},'·'),
                  x('span',{className:'small'},row.detection),
                  x(SevEdit,{row,fleet}),
                  x(DotBadge,{tier:dot.regTier}),
                  x(ImpactBadge,{row})
                ),
                // ── Why find it (always visible) ──
                dot.whyFindIt&&x('div',{className:'small text-muted text-truncate',style:{maxWidth:'100%'}},
                  x('i',{className:'mdi mdi-alert-circle-outline me-1 text-'+cls}),
                  dot.whyFindIt
                )
              ),
              // ── Expand toggle ──
              x('button',{className:'btn btn-link btn-sm text-muted p-0 flex-shrink-0 ms-1',
                onClick:()=>setExpanded(e=>({...e,[i]:!e[i]}))},
                x('i',{className:`mdi mdi-chevron-${isOpen?'up':'down'}`}))
            ),
            // ── Expanded DOT detail ──
            isOpen&&x('div',{className:'mt-2 pt-2 border-top'},
              x('div',{className:'row g-2'},
                dot.yardAction&&x('div',{className:'col-12'},
                  x('div',{className:`rounded px-2 py-1 small border ${ycl} d-flex align-items-center gap-2`},
                    x('i',{className:`mdi ${cls==='danger'?'mdi-alert-octagon':cls==='warning'?'mdi-alert':'mdi-flag-outline'} fw-bold`}),
                    x('span',{className:'fw-semibold'},yardLabel(dot.yardAction)),
                    x('span',{className:'text-muted'},dot.yardAction.replace(/HOLD AT GATE.*|PRIORITIZE.*|FLAG.*|LOG.*/i,'').trim())
                  )
                ),
                dot.oosTrigger&&dot.oosTrigger!=='N/A'&&dot.oosTrigger!=='No CVSA OOS Criteria'&&x('div',{className:'col-12'},
                  x('div',{className:'small'},x('span',{className:'fw-semibold text-danger'},'OOS Trigger: '),dot.oosTrigger)
                ),
                dot.fleetImpact&&x('div',{className:'col-12 col-md-6'},
                  x('div',{className:'small'},x('span',{className:'fw-semibold'},'💰 Fleet Impact: '),dot.fleetImpact)
                ),
                dot.cfr&&x('div',{className:'col-12 col-md-6'},
                  x('div',{className:'small'},x('span',{className:'fw-semibold'},'📋 Regulation: '),dot.cfr)
                ),
                dot.csaPoints&&x('div',{className:'col-12'},
                  x('div',{className:'small text-muted'},x('i',{className:'mdi mdi-chart-line me-1'}),'CSA: ',dot.csaPoints)
                )
              ),
              x('div',{className:'d-flex align-items-center justify-content-between mt-2'},
                x('span',{className:'small text-muted'},row.category,' · ',row.vehicle),
                row.images.damaged.length>0&&x('button',{className:'btn btn-sm btn-outline-primary py-0',onClick:()=>onSelectPart(row.carPart,row.detection)},
                  x('i',{className:'mdi mdi-image-multiple-outline me-1'}),row.images.damaged.length+' photo'+(row.images.damaged.length!==1?'s':''))
              )
            )
          )
        );
      })
    )
  );
}



export default DamageLines
