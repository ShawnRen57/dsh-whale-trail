/** Pixel ornament pass shared by the trial, tank, thumbnail and photo. No external assets. */
export function paintFrame(c:CanvasRenderingContext2D,w:number,h:number,id:string){
  const amber=id==='frame-amber', jade=id==='frame-laurel';
  const [ink,shade,metal,trim,glint,gem,light,tint]=amber?
    ['#462737','#713f37','#b76a39','#ffc36b','#fff4c6','#b84028','#fe9144','#56dcce']:
    jade?['#102c40','#175568','#388887','#96d4bf','#fffad7','#549c74','#baf9b1','#ffce78']:
    ['#191630','#39305e','#5e50a1','#b7a6ff','#faffff','#bc5fb4','#ffb8e2','#71e4fc'];
  const mid=Math.floor(w/2);
  const box=(x:number,y:number,a:number,b:number,k:string)=>{
    c.fillStyle=k;c.fillRect(Math.round(x),Math.round(y),a,b);
  };
  const dot=(x:number,y:number,k:string)=>box(x,y,1,1,k);
  function line(x:number,y:number,u:number,v:number,k:string){
    const n=Math.max(Math.abs(u-x),Math.abs(v-y),1);
    for(let i=0;i<=n;i++)dot(x+(u-x)*i/n,y+(v-y)*i/n,k);
  }
  function disk(x:number,y:number,r:number,k:string){
    for(let j=-r;j<=r;j++){
      const t=Math.round(Math.sqrt(r*r-j*j));
      box(x-t,y+j,t*2+1,1,k);
    }
  }
  function jewel(x:number,y:number,r:number,a=gem,b=light){
    disk(x,y,r,ink);disk(x,y,r-1,metal);disk(x,y,r-2,a);
    disk(x,y-1,r-3,b);dot(x-1,y-2,glint);dot(x+1,y+r-1,glint);
  }
  function star(x:number,y:number,r:number,color:string){
    line(x-r,y,x+r,y,color);line(x,y-r,x,y+r,color);
    if(r>2)box(x-1,y-1,3,3,color);
    dot(x,y,glint);
  }
  function pattern(x:number,y:number,rows:string[]){
    const inks:Record<string,string>={'#':ink,'+':trim,'-':shade,'~':metal,o:gem,O:light,'*':glint,'=':tint};
    rows.forEach((row,j)=>{for(let i=0;i<row.length;i++)if(inks[row[i]])dot(x+i,y+j,inks[row[i]]);});
  }
  function shell(x:number,y:number){
    pattern(x,y,[
      '    #####    ',
      '  ##+*+*+##  ',
      ' #*+O+o+O+*# ',
      '#*o*O+o+O*o*#',
      '#OO+O+o+O+OO#',
      '#oO*O+o+O*Oo#',
      ' #oO*+o+*Oo# ',
      '  #oO*o*Oo#  ',
      '   #OO+OO#   ',
      '    #+++ #   ',
      '   #*+o+*#   ',
      '    #####    ',
    ]);
  }
  function leaf(x:number,y:number,direction:number,length:number,up=false){
    const yEnd=y+(up?-1:1)*length;
    const xEnd=x+direction*(length-2);
    for(let j=-2;j<=2;j++){
      line(x,y,xEnd+j,yEnd,[shade,gem,trim,light,shade][j+2]);
    }
    line(x,y,xEnd,yEnd-1,light);
    line(x,y,xEnd-direction*2,yEnd,gem);
    dot(xEnd,yEnd,glint);
  }
  function cloud(x:number,y:number){
    box(x-12,y+2,26,2,metal);
    disk(x-6,y,3,trim);disk(x,y-2,5,trim);disk(x+6,y,3,trim);
    line(x-9,y+1,x+9,y+1,trim);
    box(x-13,y+3,14,1,glint);box(x-9,y+5,8,1,trim);
    box(x+3,y+2,12,1,glint);
    line(x-3,y-5,x-1,y-6,glint);dot(x+1,y-6,glint);
  }
  function moon(x:number,y:number){
    for(let j=-6;j<=6;j++)for(let i=-6;i<=6;i++){
      const r=i*i+j*j;
      if(r<=37&&(i-3)**2+(j+2)**2>=27)dot(x+i,y+j,r>=29?tint:glint);
    }
    star(x+5,y-4,2,glint);
  }
  function compass(x:number,y:number,r:number){
    for(let j=0;j<8;j++){
      const angle=Math.PI*j/4;
      const d=j%2?r*.75:r;
      for(const off of [-1,0,1])line(x-Math.sin(angle)*off,y+Math.cos(angle)*off,x+d*Math.cos(angle),y+d*Math.sin(angle),[metal,glint,trim][off+1]);
    }
    jewel(x,y,4,shade,tint);
  }
  // Frame rails stay thin even on very wide windows. Mirroring the corners leaves
  // all four tangencies aligned to the pixel grid, with different motifs at each end.
  for(let edge=0;edge<2;edge++){
    c.save();
    if(edge){c.translate(0,h);c.scale(1,-1);}
    box(0,0,w,4,ink);box(0,1,w,1,metal);box(0,3,w,1,trim);
    for(let x=mid%19;x<w;x+=19)box(x,2,3,1,trim);
    for(let side=0;side<2;side++){
      c.save();
      if(side){c.translate(w,0);c.scale(-1,1);}
      box(0,0,5,Math.ceil(h/2),ink);box(1,0,1,Math.ceil(h/2),metal);
      box(3,0,1,Math.ceil(h/2),trim);
      const L=amber?20:jade?24:27;
      for(let i=0;i<L;i++){
        box(i,0,1,L-i,shade);
        box(i,L-i,1,4,ink);dot(i,L-i+1,trim);
        if(i%3===0)dot(i,L-i-2,metal);
      }
      for(let i=0;i<4;i++){
        line(4+i,32,4+i,50-i*5, i%2?ink:metal);
        line(30,4+i,61-i*6,4+i,i%2?ink:metal);
      }
      if(amber){
        for(let i=0;i<5;i++){
          line(15+i*6,8,18+i*6,5,trim);line(18+i*6,5,21+i*6,8,metal);
          dot(18+i*6,5,glint);
        }
        line(3,24,3,55,metal);jewel(4,52,4);jewel(54,4,4);
        for(const [x,y] of [[6,6],[7,24],[27,6]]){
          disk(x,y,3,ink);disk(x,y,2,trim);line(x-1,y+1,x+1,y-1,shade);dot(x-1,y-1,glint);
        }
        if(edge===side){
          c.save();c.translate(15,15);c.scale(1,edge?-1:1);shell(-6,-6);c.restore();
        }else{
          pattern(8,8,[
            '      #       ','     #*#      ','     #O#      ','     #O#      ',
            '#####OOO######','#*OO+O*O+OO*# ',' #oOO+++OOo#  ','  ##oO+Oo##   ',
            '   #O+O+O#    ','   #Oo#oO#    ','  #*o# #o*#   ','  #o#   #o#   ',
            '  ##     ##   '
          ]);
        }
        for(const [x,y] of [[10,34],[22,21],[32,14]]){disk(x,y,2,gem);disk(x,y,1,tint);dot(x-1,y-1,glint);}
      }else if(jade){
        jewel(6,6,5,gem,tint);
        // Laurel branches and two suspended crescent charms.
        for(let i=0;i<6;i++){
          const x=10+i*6,y=Math.round(18-Math.sin(i*.31)*11);
          line(x,y,x+6,Math.round(18-Math.sin((i+1)*.31)*11),tint);
          leaf(x,y,1,7-i%2);if(i<3)leaf(x,y,-1,6,true);
          if(i%2===0)dot(x+1,y,glint);
        }
        for(let i=0;i<4;i++){leaf(5,18+i*7,1,6);dot(5,24+i*7,tint);}
        if(edge){
          c.save();c.translate(23,10);c.scale(1,-1);cloud(0,0);c.restore();
          star(50,10,2,tint);
        }else{
          const a=side?24:18;
          for(let y=5;y<a;y+=2)dot(54,y,tint);
          moon(54,a+3);star(44,a+8,2,trim);star(70,8,2,glint);
          line(31,9,31,19,trim);star(31,20,2,tint);
        }
      }else{
        // Stepped vaulted arch, fluted crystal column and separate constellation.
        for(let i=0;i<=28;i++){
          const v=32-Math.round(Math.sqrt(28**2-(28-i)**2));
          box(4+i,v,1,3,ink);dot(4+i,v+1,trim);dot(v+1,4+i,trim);
        }
        compass(11,11,10);
        box(1,31,9,22,shade);box(3,32,2,20,metal);box(7,32,1,20,trim);
        for(const y of [29,31,51,53]){box(0,y,12,2,ink);box(1,y,10,1,trim);}
        jewel(5,42,4,gem,tint);
        const chain=[[20,19],[29,13],[37,20],[42,11],[57,14],[66,8]];
        chain.forEach(([x,y],i)=>{if(i)line(chain[i-1][0],chain[i-1][1],x,y,metal);});
        chain.forEach(([x,y],i)=>star(x,y,1+((side+i)%3),i%2?tint:light));
        if(!edge){
          line(37,20,37,27,trim);
          for(let i=0;i<7;i++){
            const a=Math.min(i,6-i);
            box(37-a,27+i,2*a+1,1,i<3?light:gem);dot(37-a,27+i,glint);
          }
          star(37,35,1,tint);
        }
      }
      c.restore();
    }
    if(amber){
      for(let i=-2;i<=2;i++)jewel(mid+14*i,3,i===0?6:4,gem,i%2?light:tint);
    }else if(jade){
      if(edge){
        c.save();c.translate(mid,4);c.scale(1,-1);
        cloud(-14,0);cloud(14,0);
        pattern(-8,-17,[
          '        *        ','       **        ','      *+* *      ','     *++* **     ',
          '    *+++* *+*    ','   *++++* *++*   ','  *+++++* *+++*  ',' *++++++* *++++* ',
          '********* ****** ','        *        ','#==============# ',' #+++******+++#  ',
          '  #----------#   ','   ##########    '
        ]);
        c.restore();
      }else for(let i=-1;i<=1;i++)star(mid+i*12,4,i===0?4:2,tint);
    }else{
      for(let i=-3;i<=3;i++)if(i)star(mid+i*12,6,4-Math.abs(i),i%2?light:tint);
      if(edge)compass(mid,6,9);
      else{
        for(let i=0;i<30;i++){
          const a=Math.PI*i/29;
          dot(mid+Math.cos(a)*18,4+Math.sin(a)*12,trim);
        }
        pattern(mid-10,5,[
          ' ***             *** ','  ==**         **==  ','  ====*       *====  ',
          '   ====*     *====   ','    ~~==** **==~~    ','      ~~==*==~~      ',
          '        ~===~        ','         ~=~         ','          =          '
        ]);
        star(mid,16,2,glint);
      }
    }
    c.restore();
  }
}
