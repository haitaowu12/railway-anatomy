import * as T from '../../dist/vendor/three.module.js';
const V=(p)=>new T.Vector3(...p);
export function setOfPieces(){
 const parts=new Map;
 function add(g,mat,x=0,y=0,z=0){g.translate(x,y,z);if(!g.attributes.normal)g.computeVertexNormals();
   const q=parts.get(mat)||{p:[],n:[],i:[],mat},off=q.p.length/3;
   const p=g.getAttribute('position').array,n=g.getAttribute('normal').array, ix=g.getIndex()?.array;
   for(const v of p)q.p.push(+v.toFixed(7));for(const v of n)q.n.push(+v.toFixed(5));
   if(ix)for(const j of ix)q.i.push(j+off);else for(let j=0;j<p.length/3;j++)q.i.push(j+off);
   parts.set(mat,q);g.dispose();return api;
 }
 function cyl(r,h,x,y,z,mat,ax='y',seg=32,r2=r){const g=new T.CylinderGeometry(r,r2,h,seg);if(ax==='x')g.rotateZ(-Math.PI/2);if(ax==='z')g.rotateX(Math.PI/2);return add(g,mat,x,y,z)}
 function ring(outer,inner,h,x,y,z,mat,axis='y'){const shape=new T.Shape, hole=new T.Path;
   shape.absarc(0,0,outer,0,2*Math.PI,false);hole.absarc(0,0,inner,0,2*Math.PI,true);shape.holes.push(hole);
   const g=new T.ExtrudeGeometry(shape,{depth:h,curveSegments:16,bevelEnabled:false});g.translate(0,0,-h/2);
   if(axis==='y')g.rotateX(-Math.PI/2);if(axis==='x')g.rotateY(Math.PI/2);return add(g,mat,x,y,z)
 }
 function bevel(w,h,d,x,y,z,mat,r=Math.min(w,h,d)*.18){
   const s=new T.Shape, a=w/2-r,b=h/2-r;
   s.moveTo(-a,-b);s.lineTo(a,-b);s.lineTo(a,b);s.lineTo(-a,b);s.closePath();
   const g=new T.ExtrudeGeometry(s,{depth:d-2*r,steps:1,bevelEnabled:true,bevelThickness:r,bevelSize:r,bevelSegments:2});g.translate(0,0,-(d-2*r)/2);return add(g,mat,x,y,z);
 }
 function box(w,h,d,x,y,z,mat){return add(new T.BoxGeometry(w,h,d),mat,x,y,z)}
 function line(p,q,r,mat,n=16){p=V(p);q=V(q);let d=q.clone().sub(p);if(d.length()<1e-8)return api;
  const g=new T.CylinderGeometry(r,r,d.length(),n);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()));p.add(q).multiplyScalar(.5);return add(g,mat,p.x,p.y,p.z);
 }
 function cable(ps,r,mat){const c=new T.CatmullRomCurve3(ps.map(V));return add(new T.TubeGeometry(c,Math.max(20,ps.length*8),r,8,false),mat)}
 function screw(x,y,z,r=.011,ax='y',face='steel'){const v=ax==='x'?[1,0,0]:ax==='z'?[0,0,1]:[0,1,0];
  cyl(r*1.24,r*.22,x,y,z,'dark',ax,16);cyl(r,r*.45,x+v[0]*r*.3,y+v[1]*r*.3,z+v[2]*r*.3,face,6);return api;
 }
 function tube(w,h,d,x,y,z,t,mat='paint'){
   const s=new T.Shape, hole=new T.Path;function path(o,w,d){
    const a=w/2,b=d/2; o.moveTo(-a,-b);o.lineTo(a,-b);o.lineTo(a,b);o.lineTo(-a,b);o.closePath()
   }path(s,w,d);path(hole,w-2*t,d-2*t);s.holes.push(hole);
   const g=new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:false});g.rotateX(-Math.PI/2);
   return add(g,mat,x,y-h/2,z)
 }
 function torus(r,t,x,y,z,mat,ax='y'){const g=new T.TorusGeometry(r,t,8,32);if(ax==='y')g.rotateX(Math.PI/2);else if(ax==='x')g.rotateY(Math.PI/2);return add(g,mat,x,y,z)}
 const api={add,box,bevel,cyl,ring,line,cable,screw,tube,torus,out:()=>[...parts.values()]};return api
}
