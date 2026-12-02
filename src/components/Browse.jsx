import React, { useMemo } from 'react'
import { SEV, imgUrl } from '../constants'
import GtSlots from './GtSlots'
const x = React.createElement
const { Fragment } = React

function Browse({data,fleet,onSelectPart,onOpenLightbox}){
  // Group by carPart — one card per part, no per-detection duplicates
  const parts=useMemo(()=>{
    const m={};
    for(const row of data){
      if(!m[row.carPart])m[row.carPart]={rows:[],totalPhotos:0};
      m[row.carPart].rows.push(row);
      m[row.carPart].totalPhotos+=row.images.damaged.length;
    }
    const so={'SEV 1':0,'SEV 2':1,'SEV 3':2};
    return Object.entries(m).map(([part,{rows,totalPhotos}])=>{
      const worstSev=rows.reduce((w,r)=>(so[r.sev]??3)<(so[w]??3)?r.sev:w,'SEV 3');
      const heroImg=rows.flatMap(r=>r.images.damaged)[0]||rows.flatMap(r=>r.images.healthy)[0];
      const vehicle=rows.every(r=>r.vehicle===rows[0].vehicle)?rows[0].vehicle:'Both';
      return{part,rows,totalPhotos,worstSev,heroImg,vehicle};
    }).sort((a,b)=>(so[a.worstSev]??3)-(so[b.worstSev]??3)||b.totalPhotos-a.totalPhotos||a.part.localeCompare(b.part));
  },[data]);

  return x('div',{className:'dashboard-container'},
    x('div',{className:'d-flex align-items-center mb-2 mt-1'},
      x('span',{className:'small text-muted'},parts.length+' car parts · '+data.length+' damage types')
    ),
    x('div',{className:'row g-3'},
      parts.map(({part,rows,totalPhotos,worstSev,heroImg,vehicle},i)=>{
        const cfg=SEV[worstSev];
        const detCount=rows.length;
        return x('div',{key:i,className:'col-6 col-md-4 col-lg-3'},
          x('div',{className:'card h-100 shadow-sm',style:{cursor:'pointer'},onClick:()=>onSelectPart(part)},
            x('div',{className:'position-relative damage-card-img'},
              heroImg
                ?x('img',{className:'dd-photo',src:imgUrl(heroImg.path),alt:part,style:{width:'100%',height:'100%',objectFit:'contain'},onError:e=>{e.target.style.display='none';}})
                :x('div',{className:'d-flex align-items-center justify-content-center w-100 h-100 text-muted'},x('i',{className:'mdi mdi-image-off-outline fs-3'})),
              cfg&&x('span',{className:`position-absolute top-0 start-0 m-2 badge bg-${cfg.cls}-subtle text-${cfg.cls}-emphasis border border-${cfg.cls}-subtle`},fleet?cfg.cust:worstSev)
            ),
            x('div',{className:'card-body py-2 px-3 d-flex align-items-center gap-2'},
              x('div',{className:'flex-fill',style:{minWidth:0}},
                x('div',{className:'fw-semibold small text-truncate'},part),
                x('div',{className:'small text-muted'},detCount+' type'+(detCount!==1?'s':''))
              ),
              x(GtSlots,{size:'sm',healthy:rows.flatMap(r=>r.images.healthy),damaged:rows.flatMap(r=>r.images.damaged)})
            ),
            x('div',{className:'card-footer bg-transparent border-top d-flex align-items-center justify-content-between py-1 px-3'},
              x('span',{className:'badge bg-secondary-subtle text-secondary small'},vehicle),
              totalPhotos>0
                ?x('span',{className:'small text-primary'},x('i',{className:'mdi mdi-image-multiple-outline me-1'}),totalPhotos+' photo'+(totalPhotos!==1?'s':''))
                :x('span',{className:'small text-muted'},'No examples')
            )
          )
        );
      })
    )
  );
}


export default Browse
