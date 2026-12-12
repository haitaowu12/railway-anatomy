import {layoutTopology} from './topology-layout.js';
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const statusClasses=item=>['available','unavailable','unknown'].includes(item?.status)?`is-${item.status}`:'';
const statusText=item=>item?.statusLabel||({available:'Available in this example',unavailable:'Unavailable in this example',unknown:'Not established in this example'}[item?.status]||'');
const statusSymbol=item=>({available:'✓',unavailable:'×',unknown:'?'}[item?.status]||'');
// A broken path keeps its context and number but has no delivery arrow.
// The compact and expanded endpoint lists carry the same distinction.
const edgeSymbol=e=>e.status==='unavailable'
  ? '<span aria-label="connection unavailable">×</span>'
  : `<span aria-label="${e.direction==='both'?'exchanges with':'to'}">${e.direction==='both'?'↔':'→'}</span>`;
const edgeMarkers=e=>e.status==='unavailable'?''
  : 'marker-end="url(#topology-arrow)"'+(e.direction==='both'?' marker-start="url(#topology-arrow)"':'');
function wrap(text,width=22){const lines=[''];for(const word of String(text).split(' ')){if((lines.at(-1)+' '+word).trim().length>width)lines.push(word);else lines[lines.length-1]=(lines.at(-1)+' '+word).trim();}return lines;}

export function topologyPresentation(topology){
  return ({
    electrical:{badge:'Electrical connections',heading:'Supply & return connections',summary:'Electrical paths & endpoints'},
    dependencies:{badge:'Dependency diagram',heading:'Locations & dependencies',summary:'Dependencies & endpoints'},
    journey:{badge:'Journey diagram',heading:'Journey connections',summary:'Journey connections & endpoints'}
  })[topology?.kind]||{badge:'System diagram',heading:'Locations & connections',summary:'Connections & endpoints'};
}

// Locations provide containment; numbered paths expose the represented relationships.
// The complete connection list below is also the narrow-screen/keyboard view.
export function topologyMarkup(topology,selected){
  if(!topology)return '';
  const presentation=topologyPresentation(topology);
  const {zones,positions,width,height,lines}=layoutTopology(topology);
  const groups=zones.map(p=>`<rect class="topology-zone" x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" rx="8"/><text class="topology-location" x="${p.x+22}" y="${p.y+30}">${esc(p.label)}</text>`).join('');
  const paths=topology.edges.map((e,i)=>{
    const {pts,badge:{x:mx,y:my}}=lines[i];
    const path=pts.map(([x,y],j)=>(j?'L':'M')+' '+x+' '+y).join(' ');
    const isReturn=topology.edges.slice(0,i).some(other=>other.from===e.to&&other.to===e.from);
    return `<g data-topology-edge="${i}" class="${statusClasses(e)}"><title>${esc(e.label)}${statusText(e)?' — '+esc(statusText(e)):''}</title><path d="${path}" class="line-clearance"/><path class="topology-path ${isReturn?'return-path':''}" d="${path}" ${edgeMarkers(e)}/><circle class="path-number" cx="${mx}" cy="${my}" r="12"/><text class="path-number-text" x="${mx}" y="${my+4}">${i+1}</text>${e.status?`<text class="path-state-symbol" x="${mx+9}" y="${my-8}" aria-hidden="true">${statusSymbol(e)}</text>`:''}</g>`;
  }).join('');
  const nodes=topology.nodes.map(n=>{
    const p=positions.get(n.id);
    const label=wrap(n.label,25);
    const role=wrap(n.role||'',34);
    const state=wrap([statusSymbol(n),statusText(n)].filter(Boolean).join(' '),33);
    const roleY=p.y+28+label.length*21+4;
    return `<g class="topology-node ${selected===n.component?'selected':''} ${statusClasses(n)}" data-topology-component="${esc(n.component)}" data-topology-node="${esc(n.id)}" role="button" tabindex="0" aria-pressed="${selected===n.component}" aria-label="Inspect ${esc(n.label)}${statusText(n)?' — '+esc(statusText(n)):''}"><rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" rx="6"/>${label.map((line,i)=>`<text x="${p.x+14}" y="${p.y+28+i*21}">${esc(line)}</text>`).join('')}${role.map((line,i)=>`<text class="node-role" x="${p.x+14}" y="${roleY+i*16}">${esc(line)}</text>`).join('')}<text class="node-state" x="${p.x+14}" y="${p.y+p.h-15-(state.length-1)*16}">${state.map((line,i)=>i?`<tspan x="${p.x+14}" dy="16">${esc(line)}</tspan>`:esc(line)).join('')}</text></g>`;
  }).join('');
  const compact=`<div class="topology-compact" aria-label="Located system endpoints">${topology.nodes.map(n=>`<button class="topology-compact-node ${selected===n.component?'selected':''} ${statusClasses(n)}" data-topology-component="${esc(n.component)}" data-topology-node="${esc(n.id)}" aria-pressed="${selected===n.component}"><small>${esc(n.location)}</small><strong>${esc(n.label)}</strong><span class="compact-node-role">${esc(n.role)}</span><span class="node-state">${esc([statusSymbol(n),statusText(n)].filter(Boolean).join(' '))}</span></button>`).join('')}</div><ul class="compact-topology-paths">${topology.edges.map((e,i)=>`<li data-topology-edge="${i}" class="${statusClasses(e)}"><strong>${esc(topology.nodes.find(n=>n.id===e.from)?.label)} ${edgeSymbol(e)} ${esc(topology.nodes.find(n=>n.id===e.to)?.label)}</strong><span>${esc(e.label)}</span>${statusText(e)?`<span class="topology-status-text">${esc(statusSymbol(e)+' '+statusText(e))}</span>`:''}</li>`).join('')}</ul>`;
  const hasStates=topology.nodes.some(n=>n.status)||topology.edges.some(e=>e.status);
  const legend=hasStates?'<p class="topology-status-legend"><span class="is-available">✓ Available / represented</span><span class="is-unavailable">× Unavailable / interrupted</span><span class="is-unknown">? Not established / not assumed</span></p>':'';
  return `<header class="topology-heading"><p class="eyebrow">${esc(presentation.heading)}</p><h2>${esc(topology.title)}</h2><p>${esc(topology.description)}</p></header>${legend}${compact}<svg class="topology-diagram" viewBox="0 0 ${width} ${height}" role="group" aria-label="${esc(topology.title)}"><defs><marker id="topology-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z"/></marker></defs>${groups}${paths}${nodes}</svg><p id="connection-state" class="connection-state" hidden></p><details class="connection-detail"><summary>${esc(presentation.summary)}</summary><ol class="connection-list">${topology.edges.map((e,i)=>{const from=topology.nodes.find(n=>n.id===e.from),to=topology.nodes.find(n=>n.id===e.to);return `<li data-topology-edge="${i}" class="${statusClasses(e)}"><div><span class="connection-endpoint"><button data-connection-node="${esc(from?.id)}" data-component="${esc(from?.component)}">${esc(from?.label)}</button><small>${esc(from?.location)}${from?.role?` · ${esc(from.role)}`:''}</small></span>${edgeSymbol(e)}<span class="connection-endpoint"><button data-connection-node="${esc(to?.id)}" data-component="${esc(to?.component)}">${esc(to?.label)}</button><small>${esc(to?.location)}${to?.role?` · ${esc(to.role)}`:''}</small></span></div><p>${esc(e.label)}</p>${statusText(e)?`<p class="topology-status-text">${esc(statusSymbol(e)+' '+statusText(e))}</p>`:''}</li>`;}).join('')}</ol></details>`;
}
