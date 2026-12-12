import {values,format} from './lab-data.js';

export const esc=value=>String(value).replace(/[<>&"']/g,ch=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[ch]));
const label=(x,y,s,anchor='middle')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'">'+esc(s)+'</text>';

// Draw the actual selectable samples. Mark a discrete count as individual dots
// so the joining line cannot imply fractional vehicles or completed trips.
export function plot(e,input){
  const xs=values(e),ys=xs.map(x=>e.calc(x));
  const low=Math.min(...ys),high=Math.max(...ys);
  const X=x=>87+392*(x-e.min)/(e.max-e.min);
  const Y=y=>178-137*(y-low)/(high-low||1);
  const path=xs.map((x,i)=>[X(x),Y(ys[i])].join(',')).join(' ');
  const points=xs.map((x,i)=>'<circle cx="'+X(x)+'" cy="'+Y(ys[i])+'" r="'+(xs.length>45?2:3)+'"/>').join('');
  const dots=['fare-queue','lift-batch','platform-balance','count-balance','duty-blocks','field-sampling','release-dossier','incident-load','backup-gap'].includes(e.id);
  const value=e.calc(input),x=X(input),y=Y(value);
  const alt=e.control+' '+input+' '+e.unit+'. '+e.output+' '+format(value)+' '+e.outUnit+'. Sampled range '+format(low)+' to '+format(high)+' '+e.outUnit+'.';
  return `<svg viewBox="0 0 510 228" role="img" aria-label="${esc(alt)}">
    ${label(87,20,e.output+' ('+e.outUnit+')','start')}
    ${[high,(low+high)/2,low].map(n=>'<path d="M87 '+Y(n)+'h392" stroke="#ccd9e9"/>'+label(78,Y(n)+5,format(n),'end')).join('')}
    ${high>0&&low<0?'<path d="M87 '+Y(0)+'h392" stroke="#566b83" stroke-dasharray="5 6"/>':''}
    ${dots?'':'<polyline points="'+path+'" fill="none" stroke="currentColor" stroke-width="2.7"/>'}
    <g fill="currentColor">${points}</g>
    <path d="M87 ${y}H${x}V178" stroke="#a04712" stroke-dasharray="4 3" stroke-width="2" fill="none"/>
    <rect x="${X(e.start)-6}" y="${Y(e.calc(e.start))-6}" width="12" height="12" fill="white" stroke="currentColor" stroke-width="3"/>
    <circle cx="${x}" cy="${y}" r="6" fill="#b54800" stroke="white" stroke-width="2"/>
    ${label(87,200,e.min)}${label(479,200,e.max)}${label(282,219,e.control+' ('+e.unit+')')}
  </svg>`;
}
