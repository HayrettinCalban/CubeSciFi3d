export const missions=['','Star Hopper','Lunar Saucer','Pixel Visitor','Orbital Relay','Ion Cell','Ring World','Scout Drone','Prism Cluster','Deep Space Dish','Rift Gate','Lunar Rover','Nebula Jelly','Fusion Core','Abyss Explorer','Gravity Well','Cyber Manta','Astro Cruiser','Sky Citadel','Titan Walker','Hypernova','Neon Bloom','Flux Clock','Echo Lynx','Vortex Fan','Pulse Prism','Wave Headset','Helix','Plasma Crab','Warp Spindle','Volt Queen','Phase Star','Energy Cell','Luma Moth','Ion Stack','Neon Mask','Solar Flare','Holo Pyramid','Twin Hydra','Neon Reactor','Eclipse Eye']
export const lastLevel=missions.length-1
export const isBoss=n=>n%10===0
export function buildShape(level){
 const map=new Map(),sides=[-1,1]
 const put=(x,y,z,color)=>map.set([x,y,z].join(),{cell:[x,y,z],color})
 function box(x,y,z,a,b,c,k){
  for(let i=x;i<=a;i++)for(let j=y;j<=b;j++)for(let h=z;h<=c;h++)put(i,j,h,k)
 }
 function ball(x,y,z,w,h,d,k){
  for(let i=-Math.floor(w);i<=w;i++)for(let j=-Math.floor(h);j<=h;j++)for(let l=-Math.floor(d);l<=d;l++)
   if((i/w)**2+(j/h)**2+(l/d)**2<=1)put(i+x,j+y,l+z,k)
 }
 function disk(y,r,k,inner=0){
  for(let x=-Math.floor(r);x<=r;x++)for(let z=-Math.floor(r);z<=r;z++)
   if(Math.hypot(x,z)<=r&&Math.hypot(x,z)>=inner)put(x,y,z,k)
 }
 function hoop(r,width,d,k){
  for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++)
   if(Math.hypot(x,y)<=r+.45&&Math.hypot(x,y)>=r-width)box(x,y,-d,x,y,d,k)
 }
 function orbit(r,y,k,n=8){
  for(let i=0;i<n;i++)ball(Math.round(Math.cos(i*6.283/n)*r),y,Math.round(Math.sin(i*6.283/n)*r),1,1,1,k)
 }
 let yaw=.38,pitch=.21,roll=0
 switch(level){
 case 1:
  for(let i=0;i<14;i++)disk(i,[2,3,3,3,3,3,3,3,3,3,2.5,2,1,0][i],i>8||i===1?9:8)
  ball(0,6,3,2,2,1,0);ball(0,6,4,1,1,.6,3)
  for(const s of sides)for(let i=0;i<5;i++)box(s*(i+2),-1,-1,s*(i+2),4-i,1,9)
  disk(-1,1.6,2);disk(-2,1,2);put(0,-3,0,2)
  roll=-.24;break
 case 2:
  ball(0,0,0,9.3,2.4,9.3,12);disk(0,9.7,0);orbit(9,0,4,12)
  ball(0,2,0,5,4.5,5,3);disk(2,5.6,8);disk(-2,5,10);disk(-3,3,3)
  pitch=.36;roll=.19;break
 case 3:
  ;['..#.....#..','...#...#...','..#######..','.#########.','###..#..###','###########','#.#######.#','#.#.....#.#','...##.##...'].forEach((line,j)=>[...line].forEach((v,i)=>{
   if(v==='#')box(2*i-10,8-2*j,-2,2*i-9,9-2*j,2,j>6?3:13)
  }))
  for(const s of sides)box(s*4,0,-1,s*4+1,1,1,1)
  yaw=.31;break
 case 4:
  box(-3,-3,-3,3,3,3,8);disk(4,3,2);disk(5,2,2);put(0,6,0,3)
  ball(0,0,3,2,2,1,10);ball(0,0,4,1,1,1,3)
  for(const s of sides){
   box(Math.min(4*s,7*s),-1,-1,Math.max(4*s,7*s),1,1,14)
   for(let i=6;i<=14;i++)for(let j=-5;j<=5;j++)box(s*i,j,-1,s*i,j,0,i%4===2||j%5===0?0:12)
  }
  pitch=.34;roll=-.25;break
 case 5:
  for(let y=-9;y<=9;y++)disk(y,Math.abs(y)>7?4.8:4.1,Math.abs(y)>6?10:13)
  for(const y of [-8,-6,6,8])disk(y,5, y%4===0?2:3)
  for(const x of sides)for(const z of sides)box(x*3,-7,z*3,x*3,7,z*3,8)
  disk(10,3,14);disk(11,2,4)
  ;['...##','..##.','.##..','#####','..##.','.##..','##...'].forEach((r,i)=>[...r].forEach((v,j)=>{if(v==='#')put(j-2,3-i,5,4)}))
  roll=.18;break
 case 6:
  for(let y=-7;y<=7;y++)disk(y,Math.sqrt(53-y*y),[2,2,4,7,2,9,2,4,7,7,2,9,2,4,2][y+7])
  disk(0,13,12,9);disk(0,12,1,10);disk(0,14,3,13.6)
  pitch=.32;roll=.35;break
 case 7:
  ball(0,0,0,6,5,5,8);ball(0,0,4,4.5,3.6,2,10);ball(0,0,6,2.5,2.5,1,0);ball(0,0,7,1.3,1.3,.6,3)
  for(const s of sides){
   box(6*s,-1,-1,6*s,1,1,2)
   ball(8*s,0,0,2,3,3,2);box(8*s,2,0,8*s,7,0,10)
   ball(8*s,7,0,1,1,1,3)
   box(s*3,-7,0,s*3,-4,0,10);ball(3*s,-7,0,1.6,1,2,0)
  }break
 case 8:
  for(const [x,z,h,c] of [[0,0,19,12],[-5,0,13,1],[5,0,11,0],[-2,4,9,3],[3,-4,14,3]]){
   for(let i=0;i<h;i++){
    const w=Math.min(3,h-i,1+i)
    for(let a=-w;a<=w;a++)for(let b=-w;b<=w;b++)if(Math.abs(a)+Math.abs(b)<=w)
     put(x+a+Math.sign(x)*Math.floor(i/5),i,z+b,i===h-1?8:c)
   }
  }
  disk(-1,7,10);disk(-2,6,12);disk(-3,5,10);break
 case 9:
  for(let y=-8;y<=1;y++)disk(y,y<-6?5:2,y%2?0:14)
  for(let i=0;i<=4;i++)disk(i,Math.sqrt(8+16*i),i===4?3:8,Math.max(0,Math.sqrt(8+16*i)-2.7))
  box(0,0,0,0,8,0,10);ball(0,8,0,1.6,1.6,1.6,2)
  pitch=.75;roll=-.42;break
 case 10:
  hoop(10,2,1,0);hoop(8,1,0,3);hoop(6,0.55,0,12)
  for(let i=0;i<8;i++){
   const x=Math.round(9*Math.sin(i*Math.PI/4)),y=Math.round(9*Math.cos(i*Math.PI/4))
   box(x-1,y-1,-2,x+1,y+1,2,10);put(x,y,3,4)
  }
  ball(0,0,0,3,3,3,1);yaw=.49;break
 case 11:
  box(-4,1,-6,4,4,6,2);box(-3,5,-4,3,7,3,8);box(-3,5,4,3,6,4,0)
  for(const s of sides){
   for(const z of [-5,0,5]){
    ball(5*s,1,z,2.4,2.6,2.4,10);ball(7*s,1,z,.65,1.5,1.5,14)
   }
   ball(s*3,3,7,1,1,1,3)
  }
  box(0,8,0,0,11,0,10);box(-2,11,-1,2,12,1,2);box(-1,11,2,1,12,2,3);yaw=.86;pitch=.36;break
 case 12:
  ball(0,0,0,8,6,8,12);disk(-1,8.6,1);disk(-3,7.3,3)
  for(let i=0;i<9;i++)for(let j=0;j<8+i%4;j++){
   const x=Math.round(Math.sin(i*.698)*5+Math.sin(j*.7)),z=Math.round(Math.cos(i*.698)*5)
   box(x,-4-j,z,x+1,-4-j,z+1,j===7+i%4?4:i%2?0:3)
  }
  for(const s of sides)box(s*3,0,7,3*s,2,8,10)
  break
 case 13:
  ball(0,0,0,5,5,5,2);disk(0,6,4);hoop(9,1,1,3);disk(0,10,12,8)
  for(const s of sides){
   box(-2,9*s,-2,2,9*s,2,8)
   for(let y=-8;y<=8;y++)box(-1,y,Math.round(s*Math.sqrt(81-y*y)),1,y,Math.round(s*Math.sqrt(81-y*y)),0)
  }
  pitch=.43;roll=.43;break
 case 14:
  ball(0,0,0,5.25,5.35,10,4)
  ball(0,0,7,4.6,4.6,4.6,10)
  ball(0,0,9,3.8,3.8,3.2,3)
  box(-2,4,-4,2,6,0,2);box(0,6,-2,1,9,-1,10)
  box(0,9,-1,1,10,1,4);box(0,9,2,1,10,2,3)
  for(const s of sides){
   for(const z of [-4,1]){
    ball(5*s,0,z,1.1,2,2,10)
    ball(6*s,0,z,.7,1.3,1.3,3)
   }
   for(let i=3;i<9;i++)box(s*i,-2,-6,s*i,-1,4-i,0)
   ball(6*s,-2,-6,2,2,3,0)
   ball(6*s,-2,-9,1,1,1,3)
  }
  box(-1,1,-9,1,5,-7,0);ball(0,0,-10,2,2,1,10)
  yaw=.94;pitch=.31;roll=-.13;break
 case 15:
  ball(0,0,0,6.4,6.4,6.4,10);hoop(7,1,0,4)
  for(let i=0;i<4;i++)for(let t=0;t<135;t++){
   const a=i*Math.PI/2+t*.025,r=7+t*.043
   ball(Math.round(r*Math.cos(a)),Math.round(r*Math.sin(a)),Math.round(2*Math.sin(a*2)),1.6,1.5,1.8,[2,9,12,1][Math.floor(t/34)])
  }
  yaw=.18;pitch=.43;break
 case 16:
  ball(0,0,0,4,3,7,0);ball(0,1,3,2,2,4,3)
  for(const s of sides)for(let i=3;i<=13;i++){
   const z=6-Math.floor(i*.65),y=Math.floor(i*i/45)
   box(i*s,y-1,z-10+Math.floor(i*.59),i*s,y,z,i%4===0?3:12)
   put(i*s,y,z+1,1)
  }
  for(let i=0;i<=10;i++)ball(0,Math.round(2*Math.sin(i/3)),-6-i,1,1,1,i>8?1:0)
  pitch=.8;roll=-.26;break
 case 17:
  for(let z=-9;z<=12;z++){
   const w=3-Math.floor(Math.max(0,z)/4)
   box(-w,-1,z,w,1,z,z>8?9:8)
   if(z<4)for(const s of sides)for(let i=3;i<11-Math.floor((z+9)*.65);i++)
    box(i*s,-1,z,i*s,0,z,i>7?9:0)
  }
  ball(0,2,2,2,2,5,3)
  for(const s of sides){
   box(5*s,1,-9,5*s,5,-6,9)
   box(s*3-1,-1,-11,s*3+1,1,-9,10);ball(s*3,0,-12,1.6,1.6,2,2)
  }
  roll=.4;pitch=.73;yaw=.6;break
 case 18:
  for(let y=0;y<5;y++)disk(y,4+y, y===3?3:10)
  for(const [x,z,h] of [[0,0,22],[-5,0,13],[5,0,16],[0,5,10],[0,-5,17]]){
   for(let i=5;i<h;i++){
    const w=i>=h-2?1:2
    box(x-w,i,z-w,x+w,i,z+w,i%4===0?0:i%4===1?3:14)
   }
   box(x,h,z,x,h+2,z,1)
  }
  yaw=.52;break
 case 19:
  box(-5,8,-3,5,14,3,9);box(-4,12,4,4,15,5,10);box(-3,13,6,3,13,6,4)
  box(-2,8,4,2,10,4,14)
  for(const s of sides){
   box(3*s-1,2,-1,3*s+1,8,2,10);box(3*s-2,0,-2,3*s+2,2,4,9)
   box(3*s-1,1,5,3*s+1,1,5,3)
   ball(s*7,12,0,3,3,3,2);box(s*8-1,6,-1,s*8+1,11,1,14)
   ball(s*8,6,1,2,2,2,10);box(4*s,15,0,4*s,18,0,3)
  }break
 case 20:
  for(let i=-10;i<=10;i++)for(let j=-10;j<=10;j++)for(let k=-10;k<=10;k++){
   const [a,b,c]=[i,j,k].map(Math.abs).sort((a,b)=>b-a)
   if(a+b+c<=10||a<=6&&b<=6&&c<=6&&a+b+c<=14)
    put(i,j,k,a>7?4:b<2?3:c===0?1:a+b+c>12?12:0)
  }
  hoop(13,1,0,2);disk(0,13,3,12)
  for(const s of sides)ball(0,s*13,0,2,2,2,4)
  roll=.38;pitch=.36;break
 case 21: // luminous flower
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4
   for(let j=3;j<=9;j++)ball(Math.round(j*Math.cos(a)),Math.round(j*Math.sin(a)),Math.round((j-6)**2/4),2,2,2,i%2?1:12)
  }
  ball(0,0,1,4,4,3,4);ball(0,0,4,2,2,1,3);roll=.19;break
 case 22:
  for(let y=-10;y<=10;y++){
   const r=2+Math.floor((Math.abs(y)/10)**1.5*6)
   disk(y,r,Math.abs(y)>8?12:Math.abs(y)===8?1:y===0?4:3)
  }
  for(const x of sides)for(const z of sides)box(5*x,-9,5*z,5*x,9,5*z,4)
  roll=-.16;break
 case 23:
  box(-7,-5,-4,7,5,4,12);box(-6,-3,5,6,4,5,0)
  for(const s of sides){
   ball(s*4,1,6,2,2,1,3);ball(s*4,1,7,1,1,1,1)
   for(let i=0;i<5;i++)box(s*(3+i)-1,5+i,-2,s*(3+i)+1,6+i,2,i>2?1:12)
   ball(s*8,-2,0,2,3,3,3)
  }
  box(-2,-3,6,2,-3,6,1);break
 case 24:
  for(let i=0;i<3;i++){
   const a=i*2*Math.PI/3
   for(let j=2;j<13;j++)ball(Math.round(j*Math.cos(a+j*.092)),Math.round(j*Math.sin(a+j*.092)),0,3,3,2,j>10?3:i===1?1:12)
  }
  ball(0,0,0,5,5,5,0);ball(0,0,4,3,3,2,4);break
 case 25:
  for(let y=-11;y<=11;y++){
   const r=9-Math.floor(Math.abs(y)*.7)
   for(let x=-r;x<=r;x++)for(let z=-r;z<=r;z++)if(Math.abs(x)+Math.abs(z)<=r)
    put(x,y,z,Math.abs(y)<2?4:Math.abs(x)===Math.abs(z)?3:y>0?1:12)
  }
  hoop(12,1,0,3);roll=.28;break
 case 26:
  for(const s of sides){
   ball(7*s,0,0,5,7,4,12);ball(7*s,0,3,4,6,2,1);ball(7*s,0,5,2,4,1,3)
   box(7*s-1,0,-3,7*s+1,8,-1,0)
  }
  for(let a=0;a<=32;a++)ball(Math.round(8*Math.cos(a*Math.PI/32)),Math.round(10*Math.sin(a*Math.PI/32))+2,-2,1,1,2,4)
  roll=-.2;break
 case 27:
  for(let y=-13;y<=13;y++){
   const x=Math.round(6*Math.cos(.31*y)),z=Math.round(6*Math.sin(.31*y))
   for(const s of sides)ball(s*x,y,s*z,2,2,2,s>0?1:3)
   if(y%3===0)for(let k=-6;k<=6;k++)ball(Math.round(x*k/6),y,Math.round(z*k/6),1,1,1,k>0?12:4)
  }
  roll=.35;break
 case 28:
  ball(0,0,0,8,7,6,0);ball(0,0,5,6,5,3,12)
  for(const s of sides){
   for(let i=0;i<7;i++)ball(s*(7+i),i-1,0,2,3,2,i%2?3:1)
   ball(s*4,1,7,2,2,2,4)
   for(let i=0;i<5;i++)ball(s*(4+i),-5-i,2,2,2,2,12)
  }
  box(-2,-3,7,2,-2,8,3);break
 case 29:
  for(let y=-12;y<=12;y++){
   const r=4+Math.round(4*Math.cos(y*.31))
   disk(y,Math.max(2,r),Math.abs(y)>9?1:y%3===0?3:12)
   if(y%5===0)orbit(10,y,4,6)
  }
  for(const s of sides)box(s*10,-10,0,s*10,10,0,0)
  roll=-.35;break
 case 30: // Queen
  ball(0,0,0,10,9,7,12)
  box(-8,-2,4,8,3,7,0)
  for(const s of sides){
   for(let i=0;i<6;i++)box(s*(i+2)-1,i-1,8,s*(i+2)+1,i,8,1)
   for(let i=0;i<7;i++)ball(s*(8+i),i+3,0,2,3,3,i>4?4:3)
   ball(s*6,-6,1,3,5,4,3)
  }
  for(let i=-1;i<=1;i++)for(let y=6;y<=13-2*Math.abs(i);y++)ball(5*i,y,0,y<10?2:1,1,2,4)
  ball(0,6,6,2,3,2,1);box(-3,-6,6,3,-4,7,4);yaw=.24;break
 case 31:
  for(let i=0;i<6;i++)for(let j=0;j<11;j++){
   const a=i*Math.PI/3
   ball(Math.round(j*Math.cos(a)),Math.round(j*Math.sin(a)),Math.round(Math.sin(j*.55)*3),2,2,2,j>8?4:i%2?0:3)
  }
  ball(0,0,1,6,6,5,12);ball(0,0,5,4,4,3,1);break
 case 32:
  for(let y=-10;y<=10;y++){
   disk(y,y>6?6:y>4?4:y<-8?8:7,y>6?1:y<-8?0:y%4===0?3:12)
   if(y%4===0)orbit(8,y,4,8)
  }
  box(-4,-6,6,4,4,7,0);box(-1,-4,8,1,2,8,3);box(-3,-2,8,3,0,8,3);roll=.22;break
 case 33:
  for(const s of sides){
   ball(s*7,4,0,6,7,3,1);ball(s*7,4,2,4,5,2,12);ball(s*8,5,4,2,3,1,3)
   ball(s*6,-6,0,5,5,3,12);ball(s*6,-6,2,3,3,2,4)
   for(let j=0;j<7;j++)ball(s*(2+Math.floor(j/2)),7+j,1,1,1,1,3)
  }
  ball(0,0,1,3,9,3,0);roll=.13;break
 case 34:
  for(let j=0;j<4;j++){
   const y=j*6-9
   disk(y,9,3,5);disk(y+1,8,j%2?1:12,5)
   orbit(10,y,4,10)
  }
  for(let i=-11;i<=11;i++)disk(i,3,0)
  roll=.47;pitch=.42;break
 case 35:
  for(let i=-10;i<=10;i++){
   const w=Math.round(Math.sqrt(100-i*i))
   box(-w,i,-4,w,i,4,i>2?1:i<-2?12:0)
  }
  for(const s of sides){
   ball(5*s,2,5,4,4,2,3);ball(5*s,2,7,2,2,1,0)
   ball(10*s,-3,0,2,5,4,4)
   box(4*s-1,-11,-1,4*s+1,-7,3,3)
  }
  box(-3,-5,5,3,-4,5,4);break
 case 36:
  for(let i=0;i<8;i++)for(let j=0;j<14;j++){
   const a=i*Math.PI/4
   ball(Math.round(j*Math.cos(a)),Math.round(j*Math.sin(a)),Math.round((j-7)**2/7),2,2,2,j>10?1:i%2?3:12)
  }
  hoop(11,1,1,0);ball(0,0,2,6,6,6,4);roll=.25;break
 case 37:
  for(let y=-12;y<=12;y++){
   const w=12-Math.floor((y+12)/2)
   for(let x=-w;x<=w;x++)for(let z=-w;z<=w;z++)if(Math.abs(x)===w||Math.abs(z)===w||y===-12)
    put(x,y,z,y>6?4:Math.abs(x)===Math.abs(z)?1:y%4===0?3:z>0?12:0)
  }
  ball(0,-2,10,3,3,2,4);pitch=.37;break
 case 38:
  for(const s of sides){
   for(let i=0;i<12;i++)ball(s*(3+i),Math.round(5*Math.sin(i*.45)),0,3,4,4,i%4===0?3:12)
   ball(12*s,4,1,4,5,4,1);ball(12*s,4,5,2,2,1,4)
  }
  ball(0,0,0,6,8,6,0);ball(0,1,6,4,4,2,3);roll=-.23;break
 case 39:
  for(let y=-12;y<=12;y++){
   disk(y,Math.abs(y)>8?5:7,y%5===0?4:12,3)
   if(y%6===0)disk(y,10,3,7)
  }
  for(const x of sides)for(const z of sides)box(x*8-1,-10,z*8-1,x*8+1,10,z*8+1,x===z?1:0)
  pitch=.35;roll=.28;break
 case 40:
  ball(0,0,0,11,11,9,12)
  for(let j=0;j<8;j++){
   const a=j*Math.PI/4
   for(let i=8;i<=15;i++)ball(Math.round(i*Math.cos(a)),Math.round(i*Math.sin(a)),0,2,2,3,i>12?4:j%2?1:3)
  }
  hoop(13,1,1,0)
  ball(0,0,7,9,8,4,0);ball(0,0,10,7,6,3,1);ball(0,0,12,5,5,2,4)
  ball(0,0,14,2,5,1,12);ball(-1,2,15,1,1,1,3);yaw=.28;pitch=.14;break
 default:throw Error('Unknown mission')
 }
 const depths=Array.from({length:level<=6?1:level<=20?2:level<=30?3:4},(_,i)=>i+1)
 const blocks=[...map.values()].filter(({cell:[x,y,z]})=>sides.some(s=>depths.some(depth=>!map.has([x+depth*s,y,z].join())||!map.has([x,y+depth*s,z].join())||!map.has([x,y,z+depth*s].join()))))
 const min=[],max=[]
 for(let i=0;i<3;i++){
  const axis=blocks.map(b=>b.cell[i])
  min.push(Math.min(...axis));max.push(Math.max(...axis))
 }
 const radius=Math.max(...blocks.map(b=>Math.hypot(...b.cell.map((v,i)=>Math.abs(v-(min[i]+max[i])/2)+.5))))
 return {blocks,min,max,pitch,yaw,roll,unit:Math.min(23,181/radius)}
}
export function batches(level,blocks){
 const cols=level>20||[10,12,15,18,19].includes(level)?4:level===13?2:3
 const queues=Array.from({length:cols},()=>[])
 const counts=new Map()
 for(const b of blocks)counts.set(b.color,(counts.get(b.color)||0)+1)
 const list=[...counts].sort((a,b)=>b[1]-a[1])
 const groups=list.map(([color,n])=>{
  const parts=Math.ceil(n/(level>20?80-(level-20)*1.5:Math.min(78,41+level*2)))
  return Array.from({length:parts},(_,i)=>[color,Math.floor(n/parts)+Number(i<n%parts)])
 })
 let j=0
 while(groups.some(g=>g.length))for(const g of groups)if(g.length)queues[j++%cols].push(g.shift())
 return queues
}
