import type {ShopItem} from './shop-catalog.ts';

/** Frames surround the whole scene. They do not take a reef or backdrop slot. */
export const frameItems:readonly ShopItem[]=[
  {id:'frame-amber',name:'琥珀潮窗',enName:'Amber Tide',price:24000,
    description:'铜舷窗镶嵌琥珀和贝壳，海星留在波纹的尽头。',enDescription:'Amber, shells and starfish set into a brass porthole.',
    category:'regular',slot:'frame'},
  {id:'frame-laurel',name:'月桂云港',enName:'Laurel Harbour',price:88000,
    description:'青瓷月桂舒展，弯月垂下，云间停着一艘小船。',enDescription:'Celadon laurels, a hanging crescent and a sailboat among the clouds.',
    category:'regular',slot:'frame'},
  {id:'frame-celestial',name:'星海回廊',enName:'Celestial Passage',price:188000,
    description:'星轨环绕鲸尾，紫晶灯照亮两侧的星座与拱廊。',enDescription:'Crystal lanterns, arched columns and a whale fluke encircled by stars.',
    category:'regular',slot:'frame'},
];
export const frameOf=(items:readonly string[])=>frameItems.find(i=>items.includes(i.id));
