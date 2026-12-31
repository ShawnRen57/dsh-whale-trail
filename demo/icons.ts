// Original 16×16 toolbar sprites. Keep an exact two-pixel grid at phone size.
const palette:Record<string,string>={k:'#071832',s:'#4675b2',b:'#7de4f2',w:'#fff7dc',g:'#ffc449',a:'#f88342',r:'#dd5264',v:'#9d80fd',p:'#ffacbc',m:'#48cb98'};
const icons:Record<string,string[]>={
  feed:[
   '        g  g','     a   w     g','  a     g  g','         a','      kkkk',' k   kaawakk','kak kggawaggkk','kawkawwaawgagak','kggkawwaawaakak','kawkawwaawaaaak','kak kaawawarrk',' k   kkrarkkk','       kkk'],
  light:[
   '       g','   g   g   g','    a     a','      kkk','  a kkgwgkk a','   kgwwggggk','   kgwggggak','gg kgwggggak gg','   kgggggaak','   kaggggaak','  a kkaaakk a','      kkk','    a     a','   g   g   g','       g'],
  scene:[
   '',' kkkkkkkkkkkkk','kwwwwwwwwwwwwwk','kwssbbbbbgggbwk','kwbbbwbbbgwgbwk','kwbbwkwbbbbbbwk','kwbwwwwbbbwbbwk','kwbswsswbmmmbwk','kwsbsbssmmmmmwk','kwssssmmgggmmwk','kwbmbbwwbbwwbwk','kwssbbbbbbssswk','kwwwwwwwwwwwwwk',' kkkkkkkkkkkkk'],
  growth:[
   '        kk','       kwwk  kk','   kk  kpgk kwpk','  kwpk kpak kprk','kkkprk kpak kprk','kwpprk kprkkppk',' krpprkkprrppk','  krrpprprrkk','    kkppprk  kk',' kk   kprk  kwpk','kwpkk kprkkkprk',' krppkkprrppkk','  kkrrpaprrk','    kkprrkk','  kkksbbsskkk',' kkkkkkkkkkkkk'],
  dress:[
   '    kk   kk','   kpkkwkkpk','  kppwrgrwppk',' kpwwkwrwkwwpk',' kwwkkpppkkwwk','  kk kwpwk kk','     kgggk','    kvvwvvk','    kvwwpvk','   kvpwwppvk','  kvvpwwwpvvk','  kvpwpppwpvk',' kvvpppppppvvk',' kwwwwwgwwwwwk','  kkwwwkwwwkk','    kkk kkk'],
  year:[
   '   kkkkkkkkkk','  kvppppppppkk',' kwggggggggggk',' kvkkkkkkkkkgk',' kvksssgssskgk',' kvkssgggsskgk',' kvksggwggskgk',' kvkssgggsskgk',' kvksssgssskgk',' kvkssssssskgk',' kvkgggggggkgk',' kvkkkkkkkkkgk',' kwwwwwwrwwwkk','  kkkkkkrkkk','        r']
};
for(const [id,rows] of Object.entries(icons)){
 const c=document.createElement('canvas'); c.width=c.height=16;
 const brush=c.getContext('2d')!;
 rows.forEach((line,y)=>[...line].forEach((key,x)=>{
   if(palette[key]){brush.fillStyle=palette[key];brush.fillRect(x,y,1,1);}
 }));
 document.querySelector('#'+id+' i')!.append(c);
}
