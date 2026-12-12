// Small, original teaching diagrams. Each diagram is redrawn from the same
// observation as the numerical output, including at reduced motion.
const ink='#18365d',blue='#2650bb',teal='#00766f',orange='#ad4f08',muted='#7690ae',light='#d7e4f4';
const rect=(x,y,w,h,fill,r=6)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" rx="${r}"/>`;
const line=(x,y,X,Y,stroke=ink,width=3)=>`<path d="M${x} ${y}L${X} ${Y}" stroke="${stroke}" stroke-width="${width}" fill="none" stroke-linecap="round"/>`;
const circle=(x,y,r,fill)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const text=(x,y,string,size=17,fill=ink)=>`<text x="${x}" y="${y}" text-anchor="middle" font-weight="600" font-size="${size}" fill="${fill}">${string}</text>`;
const arrow=(a,b,y,c)=>line(a,y,b,y,c,5)+line(b,y,b-Math.sign(b-a)*10,y-8,c,4)+line(b,y,b-Math.sign(b-a)*10,y+8,c,4);
const screen=(x,y,s,c)=>rect(x-72,y,144,57,ink)+rect(x-65,y+7,130,41,'white',3)+line(x,y+58,x,y+64,ink,6)+line(x-20,y+66,x+20,y+66)+text(x,y+34,s,18,c);
const figures={
  freshness(n){
    const c=n>5?orange:teal;
    return rect(20,70,145,78,ink)+text(92,100,'One gateway',16,'white')+text(92,129,n+' s old',21,'white')+
      line(165,109,246,109,c)+line(246,54,246,164,c)+arrow(246,360,54,c)+arrow(246,360,164,c)+circle(246,109,6,c)+
      screen(446,26,'Closed',c)+screen(446,136,'Closed',c)+text(449,19,'Main',15)+text(449,129,'Backup',15)+text(230,202,'Shared report',17,c);
  },
  supply(n){
    const a=n===1?teal:orange,b=n===0?blue:orange;
    let art=text(84,39,'Incoming')+text(262,39,'Protected')+text(457,39,'Monitoring')+
      line(95,94,267,94,a)+rect(28,68,116,53,a)+text(86,101,n===1?'230 V':'0 V',21,'white')+
      rect(204,68,116,53,teal)+text(262,101,'230 V',21,'white')+line(262,122,262,154,teal)+rect(189,153,146,39,ink)+text(262,178,'One branch',16,'white');
    for(let i=0;i<5;i++)art+=line(325+i*14,94,331+i*14,94,b,3);
    return art+screen(456,64,n===0?'Current':'Timeout',b)+text(84,164,'Supply',16,a)+text(456,164,'Data',16,b);
  },
  access(n){
    const x=54+n*4.8,c=n>=30?orange:teal;
    return rect(54,88,144,39,'#bde6df',0)+rect(198,88,288,39,'#fbe0c1',0)+
      text(126,113,'Assistance',17,teal)+text(339,113,'Outside window',17,orange)+
      line(54,129,486,129,ink,2)+line(198,58,198,140,ink,2)+
      [0,30,60,90].map((m,i)=>line(54+m*4.8,129,54+m*4.8,139)+text(54+m*4.8,161,['17:00','17:30','18:00','18:30'][i],16)).join('')+
      line(x,48,x,79,c,4)+circle(x,79,7,c)+text(x,36,'Arrival',18,c)+text(269,202,'Allow time to reach the meeting point',16);
  },
  air(n){
    let art=text(270,29,'Requested exhaust →',18)+rect(38,59,464,98,'#d9e7f7')+line(38,59,502,59)+line(38,157,502,157)+
      circle(111,108,42,ink)+circle(111,108,37,'white');
    for(let a=0;a<360;a+=90)art+='<path d="M111 108 Q86 93 109 75 Q122 87 111 108" fill="#3267b6" transform="rotate('+a+' 111 108)"/>';
    art+=circle(111,108,7,ink)+text(110,190,'Motor runs',17);
    const c=n<0?orange:teal;
    for(let j=0;j<3;j++){
      const w=(24+Math.abs(n)*29)*Math.sign(n);
      art+=n?arrow(325-w,325+w,80+j*28,c):circle(325,80+j*28,4,muted);
    }
    return art+text(328,190,'Measured flow  '+(2*n)+' m³/s',19,n?c:ink);
  },
  allocation(n){
    const x=44+2.5*n,c=n>100?orange:teal;
    return text(269,26,'Example distance until reinspection',17)+rect(44,78,450,37,light)+
      rect(44,78,Math.min(100,n)*2.5,37,teal)+rect(294,78,Math.max(0,n-100)*2.5,37,orange,0)+
      line(294,72,294,128,ink)+text(294,149,'100 km',17)+text(44,149,'0',16)+text(493,149,'180',16)+
      circle(x,97,7,'white')+text(x,63,n+' km',16,c)+text(264,195,n>100?'Interval exceeded by '+(n-100)+' km':(100-n)+' km remain',19,c);
  },
  water(n){
    const h=n*.11;
    return text(94,30,'Applied')+text(264,30,'Collected')+text(442,30,'Reused')+
      rect(44,51,100,110,blue)+rect(214,51,100,22,'#f4ca97',0)+rect(214,73,100,88,blue,0)+
      rect(392,73,100,88,light,0)+rect(392,161-h,100,h,teal,0)+arrow(155,116,199,blue)+arrow(330,116,375,teal)+
      text(94,188,'1,000 L',19)+text(264,188,'800 L',19)+text(442,188,n+' L',19,teal)+text(264,66,'200 L gap',14,orange);
  }
};
export function figure(c,n){
  const r=c.result(n);
  return '<svg viewBox="0 0 540 218" role="img" aria-label="'+r.evidence.join(' → ')+'. '+r.value+'">'+figures[c.id](n)+'</svg>';
}
