import {DOMAINS,VIEWS} from '../model.js';
import {representationInventory} from '../representation-guidance.js';
import {domainForView} from '../navigation.js';

const directory=document.querySelector('#equipment-directory');
for(const area of DOMAINS){
  const items=representationInventory(VIEWS).filter(row=>
    row.kind==='equipment'&&domainForView(row.view,DOMAINS)?.id===area.id);
  if(!items.length)continue;
  const card=document.createElement('div');card.className='directory-area';
  const heading=document.createElement('h3');heading.textContent=area.label||area.name;
  const list=document.createElement('ul');
  for(const row of items){
    const view=VIEWS[row.view],option=view.variants?.find(v=>v.id===row.variant);
    const li=document.createElement('li'),a=document.createElement('a');
    a.textContent=option?`${row.title} · ${row.variantLabel}`:row.title;
    const platform=row.view==='platform-interface'?('platformEdge='+(['platform-doors','interspace'].includes(row.variant)?'full-height':'open')+'&platformSensor=lidar'):'';
    a.href='../index.html'+(platform?'?'+platform:'')+'#explore/'+[area.id,row.view,option?.component||view.component,row.variant].join('/');
    const basis=document.createElement('span');basis.className='model-basis';
    const mounting=row.view==='train-detection'&&['axle-counter','axle-counter-stopped'].includes(row.variant);
    const compartments=row.view==='power-switchgear'&&row.variant==='ac';
    const workplaceReference=(row.view==='occ-workplace'&&['room-reference','seat-reference'].includes(row.variant));
    const rackReference=row.view==='communications-network'&&['rack-front','rack-rear'].includes(row.variant);
    const railReference=row.view==='rail-fastening'&&row.variant==='60e1-most';
    basis.textContent=railReference?'Section referenced':rackReference?'Enclosure referenced':workplaceReference?'Workplace referenced':mounting?'Mounting checked':compartments?'Layout referenced':'Teaching model';
    if(mounting||compartments||workplaceReference||rackReference||railReference)basis.classList.add('has-reference');
    li.append(a,basis);list.append(li);
  }
  card.append(heading,list);directory.append(card);
}
