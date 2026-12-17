// Silhouettes traced on the five master paintings, in thousandths of image width and height.
// Distant swimmers disappear behind the middle shelf; only the low outer rocks hide near fish.
type Outline = readonly (readonly [number, number])[];
type Shore = {mid: readonly Outline[]; near: readonly Outline[]};
const shores: Record<string, Shore> = {
  base: {
    mid:[[[0,470],[80,473],[101,548],[131,561],[216,572],[241,609],[248,649],[323,653],[373,661],[398,701],[438,706],[456,763],[494,778],[512,828],[0,926]],
      [[1000,412],[924,441],[906,459],[851,471],[842,490],[893,520],[888,555],[855,583],[813,593],[794,631],[738,644],[710,676],[1000,729]]],
    near:[[[0,675],[50,650],[79,663],[72,726],[122,748],[134,788],[185,804],[195,851],[0,965]]],
  },
  'water-sunlit': {
    mid:[[[0,426],[74,448],[124,490],[209,519],[246,581],[298,610],[344,629],[374,667],[435,699],[489,719],[506,761],[0,962]]],
    near:[[[1000,722],[968,738],[945,720],[929,735],[902,750],[871,747],[805,794],[782,887],[748,907],[1000,993]],
      [[0,746],[68,770],[103,794],[133,829],[166,840],[169,934],[111,959],[0,986]]],
  },
  'water-moon': {
    mid:[[[0,458],[66,452],[90,432],[153,456],[225,504],[284,535],[309,565],[335,617],[388,641],[407,676],[309,701],[0,869]]],
    near:[[[1000,648],[944,669],[917,691],[864,683],[833,733],[814,776],[787,784],[765,834],[730,855],[704,921],[1000,999]],
      [[0,743],[68,731],[102,749],[124,792],[151,801],[171,849],[125,895],[0,984]]],
  },
  'water-ice': {
    mid:[[[1000,192],[952,243],[908,294],[878,323],[804,360],[769,407],[722,497],[655,548],[627,602],[549,647],[519,681],[440,723],[406,765],[504,759],[1000,664]]],
    near:[[[1000,707],[951,729],[910,718],[881,735],[840,756],[814,785],[736,799],[715,860],[650,893],[622,965],[1000,999]]],
  },
  'water-harbour': {
    mid:[[[0,445],[55,465],[85,547],[157,558],[159,599],[183,627],[170,675],[117,693],[0,848]]],
    near:[[[1000,595],[957,627],[928,651],[884,651],[866,718],[831,752],[792,778],[727,794],[672,789],[648,839],[591,869],[565,938],[1000,998]],
      [[0,721],[50,697],[71,704],[82,769],[105,785],[134,841],[161,877],[0,968]]],
  },
};

export function waterCrop(sw:number,sh:number,w:number,h:number) {
  const scale=Math.max(w/sw,h/sh),width=w/scale,height=h/scale;
  return {left:(sw-width)*.5,top:(sh-height)*.84,width,height,scale};
}

export function drawWaterLayer(ctx:CanvasRenderingContext2D,image:HTMLImageElement,id:string,layer:'far'|'mid'|'near',w:number,h:number) {
  const sw=image.naturalWidth,sh=image.naturalHeight;
  const crop=waterCrop(sw,sh,w,h);
  ctx.save();
  if(layer!=='far'){
    const silhouettes=(shores[id]??shores.base)![layer];
    ctx.beginPath();
    for(const outline of silhouettes){
      for(const [i,[x,y]] of outline.entries()){
        const px=Math.round((sw*x/1000-crop.left)*crop.scale);
        const py=Math.round((sh*y/1000-crop.top)*crop.scale);
        if(!i) ctx.moveTo(px,py); else ctx.lineTo(px,py);
      }
      ctx.closePath();
    }
    ctx.clip();
  }
  ctx.drawImage(image,crop.left,crop.top,crop.width,crop.height,0,0,w,h);
  ctx.restore();
}

// Intersect a vertical ray through the visible crop with the front rock silhouette.
// Editors keep the foot just above this edge for ornaments placed behind the rock.
export function frontEdge(theme:string,aspect:number,x:number) {
  const crop=waterCrop(1664,936,aspect,1);
  const column=(x*crop.width+crop.left)*1000/1664;
  let limit=1;
  for(const outline of (shores[theme]??shores.base).near) {
    for(let i=0;i<outline.length;i++){
      const [a,ya]=outline[i],[b,yb]=outline[(i+1)%outline.length];
      if(a===b||column<Math.min(a,b)||column>Math.max(a,b))continue;
      const line=ya+(yb-ya)*(column-a)/(b-a);
      limit=Math.min(limit,(line*.936-crop.top)/crop.height);
    }
  }
  return limit;
}
