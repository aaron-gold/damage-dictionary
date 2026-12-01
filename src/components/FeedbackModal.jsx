import React, { useState } from 'react'
import { SEV, imgUrl } from '../constants'
import SevBadge from './SevBadge'
const x = React.createElement
const { Fragment } = React

function FeedbackModal({data,onClose,onLineAdded}){
  const KINDS=['Proposed new line','Missing example','Wrong severity','Wrong detection name','Data correction','Other'];
  const[kind,setKind]=useState('Proposed new line');
  const[addedBy,setAddedBy]=useState(()=>{try{return localStorage.getItem('dd_user_name')||'';}catch(e){return '';}});
  const[carPart,setCarPart]=useState('');
  const[detection,setDetection]=useState('');
  const[sev,setSev]=useState('SEV 1');
  const[category,setCategory]=useState('');
  const[vehicle,setVehicle]=useState('Both');
  const[comment,setComment]=useState('');
  const[submitted,setSubmitted]=useState(false);
  const parts=[...new Set(data.map(r=>r.carPart))].sort();
  const categories=[...new Set(data.map(r=>r.category))].filter(Boolean).sort();
  const isNewLine=kind==='Proposed new line';

  function submit(){
    if(addedBy)localStorage.setItem('dd_user_name',addedBy);
    const entry={
      carPart:carPart||'(pending)',detection:detection||'(pending)',
      sev,category,vehicle,area:'',orientation:'',
      images:{damaged:[],healthy:[]},scanLink:'',
      _kind:kind,_addedBy:addedBy,_ts:new Date().toISOString(),_comment:comment,dot:null
    };
    if(isNewLine){
      const existing=JSON.parse(localStorage.getItem('dd_local_entries')||'[]');
      localStorage.setItem('dd_local_entries',JSON.stringify([...existing,entry]));
      onLineAdded&&onLineAdded(entry);
    }
    const fb=JSON.parse(localStorage.getItem('dd_feedback')||'[]');
    localStorage.setItem('dd_feedback',JSON.stringify([...fb,{...entry,kind,addedBy,comment}]));
    setSubmitted(true);
  }

  if(submitted)return x('div',{className:'p-4 text-center'},
    x('i',{className:'mdi mdi-check-circle fs-1 text-success d-block mb-2'}),
    x('div',{className:'fw-semibold mb-1'},isNewLine?'Line added to this session':'Feedback saved'),
    x('div',{className:'small text-muted mb-3'},isNewLine?'Now visible in Browse, Damage Lines, Coverage tabs.':'Stored in this browser. ',
      x('a',{href:'#',onClick:e=>{e.preventDefault();const all=JSON.parse(localStorage.getItem('dd_feedback')||'[]');const blob=new Blob([JSON.stringify(all,null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='mvt-feedback.json';a.click();}},'Export')
    ),
    x('button',{className:'btn btn-primary btn-sm',onClick:onClose},'Close')
  );

  return x('div',null,
    x('div',{className:'d-flex align-items-center justify-content-between p-3 border-bottom'},
      x('h5',{className:'m-0 d-flex align-items-center gap-2'},x('i',{className:'mdi mdi-plus-circle-outline text-primary'}),'Add / Flag'),
      x('button',{className:'btn-close',onClick:onClose})
    ),
    x('div',{className:'p-3'},
      x('div',{className:'mb-3'},
        x('label',{className:'form-label small fw-semibold text-muted'},'YOUR NAME'),
        x('input',{type:'text',className:'form-control form-control-sm',placeholder:'Eric, Yelhan, Aaron…',value:addedBy,onChange:e=>setAddedBy(e.target.value)})
      ),
      x('div',{className:'mb-3'},
        x('label',{className:'form-label small fw-semibold text-muted'},'TYPE'),
        x('div',{className:'d-flex flex-wrap gap-1'},KINDS.map(k=>x('button',{key:k,className:'btn btn-sm '+(kind===k?'btn-primary':'btn-outline-secondary'),onClick:()=>setKind(k)},k)))
      ),
      x('div',{className:'mb-3'},
        x('label',{className:'form-label small fw-semibold text-muted'},isNewLine?'CAR PART *':'CAR PART'),
        x('input',{type:'text',className:'form-control form-control-sm',list:'part-list2',placeholder:'Type or select…',value:carPart,onChange:e=>setCarPart(e.target.value)}),
        x('datalist',{id:'part-list2'},parts.map(p=>x('option',{key:p,value:p})))
      ),
      x('div',{className:'mb-3'},
        x('label',{className:'form-label small fw-semibold text-muted'},isNewLine?'DAMAGE TYPE *':'DETECTION NAME'),
        x('input',{type:'text',className:'form-control form-control-sm',placeholder:'e.g. Cracked, Missing, Loose…',value:detection,onChange:e=>setDetection(e.target.value)})
      ),
      isNewLine&&x(Fragment,null,
        x('div',{className:'mb-3'},
          x('label',{className:'form-label small fw-semibold text-muted'},'SEVERITY'),
          x('div',{className:'d-flex gap-2'},['SEV 1','SEV 2','SEV 3'].map(s=>{const c=s==='SEV 1'?'danger':s==='SEV 2'?'warning':'success';return x('button',{key:s,className:'btn btn-sm '+(sev===s?'btn-'+c:'btn-outline-'+c),onClick:()=>setSev(s)},s);}))
        ),
        x('div',{className:'mb-3'},
          x('label',{className:'form-label small fw-semibold text-muted'},'CATEGORY'),
          x('select',{className:'form-select form-select-sm',value:category,onChange:e=>setCategory(e.target.value)},x('option',{value:''},'Select…'),categories.map(c=>x('option',{key:c,value:c},c)))
        ),
        x('div',{className:'mb-3'},
          x('label',{className:'form-label small fw-semibold text-muted'},'VEHICLE'),
          x('div',{className:'d-flex gap-2'},['Truck','Trailer','Both'].map(v=>x('button',{key:v,className:'btn btn-sm '+(vehicle===v?'btn-primary':'btn-outline-secondary'),onClick:()=>setVehicle(v)},v)))
        )
      ),
      x('div',{className:'mb-3'},
        x('label',{className:'form-label small fw-semibold text-muted'},'COMMENT'),
        x('textarea',{className:'form-control form-control-sm',rows:2,placeholder:'What did you notice?',value:comment,onChange:e=>setComment(e.target.value)})
      ),
      x('div',{className:'d-flex gap-2 justify-content-between align-items-center'},
        x('div',{className:'small text-muted d-flex align-items-center gap-1'},x('i',{className:'mdi mdi-lock-outline'}),isNewLine?'Session only':'Browser only'),
        x('div',{className:'d-flex gap-2'},
          x('button',{className:'btn btn-light btn-sm',onClick:onClose},'Cancel'),
          x('button',{className:'btn btn-'+(isNewLine?'primary':'success')+' btn-sm',onClick:submit,disabled:isNewLine&&(!carPart.trim()||!detection.trim())},x('i',{className:'mdi mdi-'+(isNewLine?'plus-circle':'send')+' me-1'}),isNewLine?'Add line':'Submit')
        )
      )
    )
  );
}


// ══ COVERAGE TABLE ════════════════════════════════
function Coverage({data}){
  const[filter,setFilter]=useState('all');
  const rows=useMemo(()=>{
    return data.filter(r=>{
      if(filter==='missing')return r.images.damaged.length===0;
      if(filter==='covered')return r.images.damaged.length>0;
      if(filter==='no-scan')return !r.scanLink;
      return true;
    }).sort((a,b)=>{
      const ha=a.images.damaged.length>0?1:0,hb=b.images.damaged.length>0?1:0;
      return ha-hb||a.carPart.localeCompare(b.carPart);
    });
  },[data,filter]);
  const stats={total:data.length,covered:data.filter(r=>r.images.damaged.length>0).length,links:data.filter(r=>r.scanLink).length};
  return x('div',{className:'dashboard-container'},
    x('div',{className:'d-flex align-items-center gap-3 mt-2 mb-3'},
      x('div',{className:'d-flex gap-2 flex-wrap'},
        [
          {id:'all',l:'All',n:stats.total},
          {id:'missing',l:'Missing photos',n:stats.total-stats.covered},
          {id:'covered',l:'Has photos',n:stats.covered},
          {id:'no-scan',l:'No scan link',n:stats.total-stats.links},
        ].map(f=>x('button',{key:f.id,className:`btn btn-sm ${filter===f.id?'btn-primary':'btn-outline-secondary'}`,onClick:()=>setFilter(f.id)},f.l,' ',x('span',{className:'badge bg-white text-primary ms-1'},f.n)))
      ),
      x('div',{className:'ms-auto small text-muted'},'Coverage: ',x('span',{className:'fw-semibold text-success'},Math.round(stats.covered/stats.total*100)+'%'),' · Scan links: ',x('span',{className:'fw-semibold text-primary'},Math.round(stats.links/stats.total*100)+'%'))
    ),
    x('div',{className:'card shadow-sm'},
      x('div',{className:'card-body p-0'},
        x('div',{className:'table-responsive'},
          x('table',{className:'table table-sm align-middle mb-0'},
            x('thead',null,x('tr',null,
              x('th',null,'Car part'),
              x('th',null,'Damage type'),
              x('th',null,'SEV'),
              x('th',{className:'text-center'},'Photos'),
              x('th',{className:'text-center'},'Scan link'),
              x('th',null,'Category'),
            )),
            x('tbody',null,rows.map((r,i)=>{
              const hasImg=r.images.damaged.length>0,hasLink=!!r.scanLink;
              return x('tr',{key:i,className:!hasImg?'table-warning':''},
                x('td',null,x('span',{className:'fw-semibold small'},r.carPart)),
                x('td',null,x('span',{className:'small'},r.detection)),
                x('td',null,x(SevBadge,{sev:r.sev})),
                x('td',{className:'text-center'},hasImg?x('span',{className:'badge bg-success-subtle text-success border border-success-subtle'},r.images.damaged.length+' ✓'):x('span',{className:'text-muted small'},'—')),
                x('td',{className:'text-center'},hasLink?x('a',{href:r.scanLink,target:'_blank',className:'btn btn-sm btn-outline-primary py-0 px-1',style:{fontSize:11}},x('i',{className:'mdi mdi-open-in-new me-1'}),'View'):x('span',{className:'text-muted small'},'—')),
                x('td',{className:'small text-muted'},r.category)
              );
            }))
          )
        )
      )
    )
  );
}


// ══ ERROR BOUNDARY ════════════════════════════════════
class TabErrorBoundary extends React.Component{
  constructor(p){super(p);this.state={err:null};}
  static getDerivedStateFromError(e){return{err:e};}
  render(){
    if(this.state.err)return React.createElement('div',{className:'d-flex flex-column align-items-center justify-content-center gap-3 p-5 text-center'},
      React.createElement('i',{className:'mdi mdi-alert-circle-outline fs-1 text-warning'}),
      React.createElement('div',{className:'fw-semibold'},'Something went wrong loading this view'),
      React.createElement('div',{className:'small text-muted'},this.state.err.message),
      React.createElement('button',{className:'btn btn-sm btn-outline-secondary',
        onClick:()=>this.setState({err:null})
      },'Try again')
    );
    return this.props.children;
  }
}



export default FeedbackModal
