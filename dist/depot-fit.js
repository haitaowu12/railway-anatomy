// Fixed teaching coordinates for the two-car pit study. The roof and pit
// extents are intentionally independent of the common vehicle stop.
export function fitGeometry(variant, fraction){
  const u=Math.max(0,Math.min(1,(fraction-.1)/.74));
  const x=-7+8.3*u*u*(3-2*u),long=variant==='long';
  const centres=[x-2.86,x+2.86],axles=centres.flatMap(cx=>[-3.73,-2.47,2.47,3.73].map(d=>cx+d*.51));
  const near=-6.4,innerFar=long?7.75:4.85;
  return {x,centres,axles,near,innerFar,west:-8.2,far:long?8.5:5.45,stopped:u>=.9999,
    inside:axles.map(a=>a>=near&&a<=innerFar)};
}
