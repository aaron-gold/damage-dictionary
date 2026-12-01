import React, { useState, useMemo, Fragment } from 'react'
import { SEV, SEV_CFG, imgUrl } from '../constants'
const x = React.createElement

function Overview({data,fleet,onSetSevFilter}){
  const[showCats,setShowCats]=useState(true);
  const[expandedCats,setExpandedCats]=useState({});
  const sevList=['SEV 1','SEV 2','SEV 3'];

  // ── Computed stats ──────────────────────────────────────────────
  const stats=useMemo(()=>{
    const parts={all:new Set(),truck:new Set(),trailer:new Set(),both:new Set()};
    let dotOOS=0,dotViol=0,dotState=0,dotComm=0;
    const catDot={};
    for(const r of data){
      parts.all.add(r.carPart);
      if(r.vehicle==='Truck')parts.truck.add(r.carPart);
      else if(r.vehicle==='Trailer')parts.trailer.add(r.carPart);
      else parts.both.add(r.carPart);
      const tier=(r.dot?.regTier||'');
      if(tier.includes('1'))dotOOS++;
      else if(tier.includes('2'))dotViol++;
      else if(tier.includes('3'))dotState++;
      else dotComm++;
      if(tier.includes('1')||tier.includes('2')){
        const cat=r.category||'Other';
        catDot[cat]=(catDot[cat]||0)+1;
      }
    }
    const topDotCats=Object.entries(catDot).sort(([,a],[,b])=>b-a).slice(0,6);
    return{
      totalParts:parts.all.size,truckParts:parts.truck.size,
      trailerParts:parts.trailer.size,bothParts:parts.both.size,
      dotOOS,dotViol,dotState,dotComm,topDotCats,
      totalDot:dotOOS+dotViol,totalLines:data.length,
      withPhotos:data.filter(r=>r.images.damaged.length>0).length,
    };
  },[data]);

  const sevData=useMemo(()=>sevList.map(sev=>{
    const rows=data.filter(r=>r.sev===sev);
    const catMap={};
    for(const r of rows){
      if(!catMap[r.category])catMap[r.category]={parts:new Set(),lines:0};
      catMap[r.category].parts.add(r.carPart);
      catMap[r.category].lines++;
    }
    const cats=Object.entries(catMap).map(([cat,{parts,lines}])=>({cat,parts:parts.size,lines})).sort((a,b)=>b.lines-a.lines);
    return{sev,rows,cats,cfg:SEV_CFG[sev]};
  }),[data]);

  // ── Helper: stat tile ───────────────────────────────────────────
  function Tile({n,label,sub,cls,icon,onClick}){
    return x('div',{className:'col',onClick,style:onClick?{cursor:'pointer'}:{}},
      x('div',{className:'card shadow-sm h-100 '+(onClick?'border-'+cls:'')},
        x('div',{className:'card-body py-2 px-3'},
          x('div',{className:'d-flex align-items-center gap-2 mb-1'},
            x('i',{className:`mdi ${icon} text-${cls} fs-5`}),
            x('span',{className:`fs-4 fw-bold text-${cls}`},n)
          ),
          x('div',{className:'small fw-semibold'},label),
          sub&&x('div',{className:'small text-muted'},sub)
        )
      )
    );
  }

  return x('div',{className:'dashboard-container py-3'},

    // ── Stats panels ────────────────────────────────────────────
    x('div',{className:'mb-4'},
      x('div',{className:'d-flex align-items-center justify-content-between mb-2'},
        x('div',{className:'text-uppercase fw-bold small text-muted',style:{letterSpacing:'.8px'}},'Fleet Coverage')
      ),
      x('div',{className:'row row-cols-2 row-cols-md-4 g-3 mb-3'},
        x(Tile,{n:stats.totalParts,label:'Car Parts',sub:'across truck & trailer',cls:'primary',icon:'mdi-car-wrench'}),
        x(Tile,{n:stats.truckParts+stats.bothParts,label:'Truck Parts',sub:stats.bothParts+' shared with trailer',cls:'info',icon:'mdi-truck-fast-outline'}),
        x(Tile,{n:stats.trailerParts+stats.bothParts,label:'Trailer Parts',sub:stats.bothParts+' shared with truck',cls:'secondary',icon:'mdi-truck-trailer'}),
        x(Tile,{n:stats.withPhotos,label:'With Examples',sub:'of '+stats.totalLines+' damage types',cls:'success',icon:'mdi-image-multiple-outline'})
      ),
      x('div',{className:'d-flex align-items-center justify-content-between mb-2'},
        x('div',{className:'text-uppercase fw-bold small text-muted',style:{letterSpacing:'.8px'}},'DOT Compliance Coverage'),
        x('span',{className:'small text-muted'},stats.totalDot+' federally regulated damage types')
      ),
      x('div',{className:'row row-cols-2 row-cols-md-4 g-3 mb-3'},
        x(Tile,{n:stats.dotOOS,label:'DOT Out-of-Service',sub:'Tier 1 — ground the vehicle',cls:'danger',icon:'mdi-alert-octagon',onClick:()=>onSetSevFilter('SEV 1')}),
        x(Tile,{n:stats.dotViol,label:'DOT Violations',sub:'Tier 2 — fix before dispatch',cls:'warning',icon:'mdi-alert',onClick:()=>onSetSevFilter('SEV 2')}),
        x(Tile,{n:stats.dotState,label:'State DOT',sub:'Tier 3 — varies by state',cls:'info',icon:'mdi-map-marker-outline'}),
        x(Tile,{n:stats.dotComm,label:'Commercial',sub:'Tier 4 — operational standards',cls:'secondary',icon:'mdi-clipboard-check-outline'})
      ),
      // DOT by safety category
      stats.topDotCats.length>0&&x('div',null,
        x('div',{className:'d-flex align-items-center gap-2 mb-2 mt-1'},
          x('div',{className:'small text-muted text-uppercase fw-bold',style:{letterSpacing:'.8px'}},'DOT issues by safety category')
        ),
        x('div',{className:'d-flex flex-wrap gap-2'},
          stats.topDotCats.map(([cat,n])=>
            x('div',{key:cat,className:'badge bg-danger-subtle text-danger border border-danger-subtle px-3 py-2 fs-6'},
              x('span',{className:'fw-bold me-2'},n),cat
            )
          )
        )
      )
    ),

    x('hr',{className:'my-3'}),

    // ── SEV headers ─────────────────────────────────────────────
    x('div',{className:'d-flex align-items-center justify-content-between mb-3'},
      x('div',{className:'text-uppercase fw-bold small text-muted',style:{letterSpacing:'.8px'}},'Severity breakdown'),
      x('button',{className:'btn btn-link btn-sm text-muted text-decoration-none p-0',onClick:()=>setShowCats(s=>!s)},(showCats?'Hide':'Show')+' category detail')
    ),
    x('div',{className:'row g-3 mb-2'},
      sevData.map(({sev,rows,cfg})=>
        x('div',{key:sev,className:'col-12 col-lg-4'},
          x('div',{className:'card shadow-sm mb-0',style:{borderLeft:`4px solid var(--bs-${cfg.cls})`}},
            x('div',{className:'card-body py-3'},
              x('div',{className:'d-flex align-items-center justify-content-between mb-1'},
                x('div',{className:'d-flex align-items-center gap-2'},
                  x('span',{className:`text-${cfg.cls} fw-bold`},sev),
                  x('span',{className:'fw-semibold'},cfg.action)
                ),
                x('span',{className:'small text-muted'},rows.length+' damage lines')
              ),
              x('div',{className:'fw-semibold small mb-1'},cfg.desc),
              x('div',{className:'small text-muted'},cfg.advice)
            )
          )
        )
      )
    ),
    x('div',{className:'d-flex align-items-center gap-2 my-2 px-1'},
      x('span',{className:'small text-danger fw-semibold flex-shrink-0'},'Act now'),
      x('div',{className:'flex-fill',style:{height:4,background:'linear-gradient(to right,var(--bs-danger),var(--bs-warning),var(--bs-secondary))',borderRadius:2}}),
      x('i',{className:'mdi mdi-arrow-right text-secondary flex-shrink-0'}),
      x('span',{className:'small text-secondary fw-semibold flex-shrink-0'},'Can wait')
    ),
    x('div',{className:'row g-3'},
      sevData.map(({sev,rows,cats,cfg})=>{
        const shown=showCats?cats.slice(0,5):[];
        const extra=showCats?Math.max(0,cats.length-5):0;
        const colMax=Math.max(...cats.map(c=>c.lines),1);
        return x('div',{key:sev,className:'col-12 col-lg-4'},
          x('div',{className:'card shadow-sm mb-0 h-100'},
            x('div',{className:'card-body'},
              x('div',{className:'small mb-3'},
                x('span',{className:`text-${cfg.cls} fw-semibold`},'Typical: '),cfg.typical
              ),
              showCats&&x(Fragment,null,
                shown.map((c,ci)=>{
                  const isOpen=expandedCats[sev+c.cat];
                  const catRows=data.filter(r=>r.sev===sev&&r.category===c.cat);
                  return x('div',{key:c.cat},
                    x('div',{className:'d-flex align-items-center gap-2 py-1 small',style:{cursor:'pointer'},
                      onClick:()=>setExpandedCats(e=>({...e,[sev+c.cat]:!e[sev+c.cat]}))},
                      x('i',{className:`mdi ${isOpen?'mdi-chevron-down':'mdi-chevron-right'} text-muted`,style:{fontSize:12}}),
                      x('span',{className:'fw-semibold flex-fill text-truncate',style:{maxWidth:130}},c.cat),
                      x('div',{style:{width:70,height:4,background:'var(--bs-gray-200)',borderRadius:2,flexShrink:0}},
                        x('div',{style:{width:Math.round(c.lines/colMax*100)+'%',height:'100%',background:`var(--bs-${cfg.cls})`,borderRadius:2}})
                      ),
                      x('span',{className:'text-muted flex-shrink-0',style:{fontSize:11,width:44,textAlign:'right'}},c.lines)
                    ),
                    isOpen&&x('div',{className:'ps-3 pb-1 small'},
                      catRows.slice(0,6).map((r,ri)=>
                        x('div',{key:ri,className:'d-flex align-items-center gap-2 py-1 border-bottom',style:{cursor:'pointer'},onClick:()=>onSetSevFilter(sev)},
                          x('span',{className:'text-truncate flex-fill'},r.detection),
                          r.images.damaged.length>0&&x('i',{className:'mdi mdi-image-outline text-primary flex-shrink-0'})
                        )
                      ),
                      catRows.length>6&&x('div',{className:'text-primary small mt-1',style:{cursor:'pointer'},onClick:()=>onSetSevFilter(sev)},`+ ${catRows.length-6} more`)
                    )
                  );
                }),
                extra>0&&x('div',{className:'small mt-1 text-primary',style:{cursor:'pointer'},onClick:()=>onSetSevFilter(sev)},`+ ${extra} more categories`)
              ),
              x('button',{className:`btn btn-outline-${cfg.cls} btn-sm w-100 mt-3`,onClick:()=>onSetSevFilter(sev)},`Show ${rows.length} damage lines`)
            )
          )
        );
      })
    )
  );
}

export default Overview
