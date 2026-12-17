// Shared die, curved lettering, paper disc and number plate.
const ink = '#102d49', paper = '#fff4dc', bronze = '#aa7b42';
const escape = text => String(text).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const svg = content => Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1024" height="1024" viewBox="0 0 512 512">'+content+'</svg>');
const paperDisc = svg(`<circle cx="256" cy="256" r="250" stroke="${ink}" stroke-width="4" fill="${paper}"/>`);
const artworkMask = svg('<circle cx="256" cy="248" r="171" fill="white"/>');

function compass(x,y) {
  return `<g transform="translate(${x},${y})"><path fill="${ink}" d="M0 -13 3.7 -3.7 13 0 3.7 3.7 0 13 -3.7 3.7 -13 0 -3.7 -3.7Z"/><path fill="${bronze}" d="M0 -8 1.8 -1.8 7 0 1.8 1.8 0 8 -1.8 1.8 -7 0 -1.8 -1.8Z"/></g>`;
}
// Place each printed letter on a tangent. Some SVG rasterizers silently omit
// textPath. The optical letter spacing is in ems, then mapped onto the arc.
const advances = {
  A:.51,B:.55,C:.55,D:.55,E:.42,F:.40,G:.55,H:.56,I:.29,J:.33,K:.54,L:.38,M:.72,
  N:.54,O:.55,P:.50,Q:.55,R:.54,S:.52,T:.46,U:.55,V:.52,W:.81,X:.48,Y:.47,Z:.40,' ':.28,'-':.29,
};
function curvedLetters(label,top) {
  const size=top?50:label.length>16?38:43, stretch=top?1.16:1.12;
  const radius=top?184:226, opticalRadius=top?204:210;
  const widths=Array.from(label,c=>(advances[c]??.55)*size*stretch+(top?2.7:1.9));
  let edge=-widths.reduce((a,b)=>a+b,0)/2;
  return Array.from(label,(ch,i)=>{
    const offset=(edge+widths[i]/2)/opticalRadius;
    edge+=widths[i];
    const angle=top?offset-Math.PI/2:Math.PI/2-offset;
    const x=256+radius*Math.cos(angle),y=256+radius*Math.sin(angle);
    const rotate=angle*180/Math.PI+(top?90:-90);
    return `<text transform="translate(${x} ${y}) rotate(${rotate}) scale(${stretch} 1)" font-size="${size}">${escape(ch)}</text>`;
  }).join('');
}
function face(label,value='2027') {
  const ringFont = 'Impact, Avenir Next Condensed, Arial Narrow, sans-serif';
  return svg(`  <g fill="none">
    <circle cx="256" cy="256" r="239" stroke="${ink}" stroke-width="8"/>
    <circle cx="256" cy="256" r="233" stroke="${bronze}" stroke-width="1.4"/>
    <circle cx="256" cy="248" r="171.5" stroke="${ink}" stroke-width="5"/>
    <circle cx="256" cy="248" r="176" stroke="${bronze}" stroke-width="1.3"/>
  </g>
  <g fill="${ink}" font-family="${ringFont}" text-anchor="middle">
    ${curvedLetters('DSH WHALE TRAIL',true)}
    ${curvedLetters(label,false)}
  </g>
  ${compass(54,339)}${compass(458,339)}
  <rect x="178" y="365" width="156" height="49" rx="18" stroke="${ink}" stroke-width="5" fill="${paper}"/>
  <path d="M191 380Q192 373 203 373M309 406Q322 406 322 400" fill="none" stroke="${bronze}" stroke-width="1.7"/>
  <text transform="translate(256 405) scale(1.18 1)" text-anchor="middle" fill="${ink}" font-size="46" font-family="${ringFont}" letter-spacing="1.4">${escape(value)}</text>`);
}
export {ink,bronze,paper,svg,escape,face,paperDisc,artworkMask};
