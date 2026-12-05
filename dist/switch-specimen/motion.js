/* Figure 1–9 state relationships; illustrative positions and normalized time. */
export const stages=['Locked normal','Unlock','Throw','Re-lock','Prove reverse'];
const clamp=(x)=>Math.min(1,Math.max(0,x));
const smooth=(v)=>{const a=clamp(v);return a*a*(3-2*a);};
export function evaluate(t, reverse=false, mismatch=false){
 t=clamp(t);
 const initial=reverse?1:0, target=1-initial;
 const stroke=smooth((t-.22)/.49), pos=initial+(target-initial)*stroke;
 const off=(t>.12&&t<.93), cam=smooth((t-.02)/.20)*(1-smooth((t-.72)/.20));
 const detector=initial+(target-initial)*(mismatch?Math.min(stroke,.62):stroke);
 const locks=t<=.12||t>=.92;
 const aligned=Math.abs(pos-detector)<.025;
 const proved=t<=.12?(initial?'R':'N'):!off&&locks&&aligned?(target?'R':'N'):'—';
 return {pos,detector,cam,locks,aligned,proved,phase:t<=.12?0:t<.22?1:t<.72?2:t<.93?3:4};
}
