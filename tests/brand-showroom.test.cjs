const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
class Element {
 constructor(){this.attrs={};this.children=[];this.handlers={};this.dataset={};this.object3D={position:{x:0,y:0,z:0,set(x,y,z){Object.assign(this,{x,y,z})}},rotation:{y:0,set(){}}};this.components={};}
 setAttribute(k,v){this.attrs[k]=v;}
 append(...e){this.children.push(...e);}
 addEventListener(k,f){this.handlers[k]=f;}
 removeEventListener(k){delete this.handlers[k];}
 remove(){}
 focus(){}
 showModal(){this.open=true;}
 close(){this.open=false;this.handlers.close?.();}
 getObject3D(kind){if(kind==='mesh')return null;return {getWorldDirection(v){v.x=0;v.z=-1;}};}
}
async function load(brand='faithfully-faded', modelLoads=true){
 const els={};const get=id=>els[id]||=(new Element()); const scene=new Element();scene.hasLoaded=true;
 const controls=['forward','back','left','right','reset-view'].map(get);
 controls[0].dataset.walk='1';controls[1].dataset.walk='-1';controls[2].dataset.turn='1';controls[3].dataset.turn='-1';controls[4].id='reset-view';
 const components={};const window={location:{assign(url){window.destination=url;}}};const document={body:{dataset:{brand}},documentElement:{style:{setProperty(){}}},getElementById:get,querySelector:()=>scene,querySelectorAll:()=>controls,createElement:()=>{
   const element=new Element();
   element.setAttribute=(key,value)=>{
     element.attrs[key]=value;
     if(key==='gltf-model'){
       assert.ok(fs.existsSync(value));
       element.handlers[modelLoads?'model-loaded':'model-error']();
     }
   };
   return element;
 }};
 const data=JSON.parse(fs.readFileSync('assets/showrooms/products.json'));
 const context={window,document,AFRAME:{registerComponent:(n,c)=>components[n]=c},THREE:{Vector3:class {}},fetch:async()=>({ok:true,json:async()=>data}),setTimeout:()=>0,clearTimeout(){},addEventListener(){},removeEventListener(){},console};window.AFRAME=context.AFRAME;
 vm.runInNewContext(fs.readFileSync('js/brand-showroom.js','utf8'),context);
 await new Promise(setImmediate);return{window,els,controls,components};
}
test('all five retail rooms load four accurate displays and keyboard-accessible store links',async()=>{
 for(const brand of ['faithfully-faded','hoe','concrete-rose','bijadi','wanderlust']){const{window,els}=await load(brand);assert.equal(window.BrandShowroom.ready,true);assert.equal(els['collection-list'].children.length,4);for(const card of els['collection-list'].children){const img=card.children[0];assert.ok(fs.existsSync(img.src));const link=card.children[2];assert.ok(link.href.startsWith({'hoe':'https://www.hoeonline.us/product/','concrete-rose':'https://www.concrete-rose.world/product/','faithfully-faded':'https://www.faithfully-faded.com/shop/','bijadi':'https://www.bijadi.net/shop.html','wanderlust':'https://wanderlustfashionstore.com/collections/'}[brand]));}}
});
test('entry doorway and aisle remain open, walls and all display plinths block movement',async()=>{
 const{window}=await load();const{canWalk,obstacles}=window.BrandShowroom;
 for(let z=7.5;z>=0;z-=.05)assert.ok(canWalk(0,z),'central route '+z);
 assert.equal(canWalk(2,6),false);assert.equal(canWalk(5.1,0),false);assert.equal(canWalk(0,-6),false);assert.equal(canWalk(0,8.5),false);
 for(const o of obstacles)assert.equal(canWalk(o.x,o.z),false);
});
test('touch movement walks through doorway, cannot cross back wall, pauses in dialog, resets',async()=>{
 const{controls,els}=await load();const p=els['showroom-rig'].object3D.position;
 for(let i=0;i<8;i++)controls[0].handlers.click();assert.ok(p.z<6&&p.z>0);
 els['browse-collection'].handlers.click();let z=p.z;controls[0].handlers.click();assert.equal(p.z,z);
 els.collection.close();for(let i=0;i<50;i++)controls[0].handlers.click();assert.ok(p.z>-.85 && p.z<0);controls[4].handlers.click();assert.equal(p.z,7.5);
});
test('Mall threshold crossings route correctly without redirecting return spawns or teleports',()=>{
 let component;let dest;const ctx={window:{AFRAME:true,location:{assign:x=>dest=x}},AFRAME:{registerComponent:(n,c)=>component=c},document:{getElementById:()=>new Element()},MallState:{mode:'virtual'}};
 vm.runInNewContext(fs.readFileSync('js/brand-showroom-entrances.js','utf8'),ctx);
 for(const side of [-1,1]){dest=null;const instance={el:{object3D:{position:{x:side*3.8,z:-22}}},...component};instance.tick();assert.equal(dest,null);instance.el.object3D.position.x=side*4.8;instance.tick();instance.el.object3D.position.x=side*5.1;instance.tick();assert.equal(dest,side<0?'faithfully-faded-showroom.html':'hoe-showroom.html');}
});

test('first-row thresholds route Concrete Rose and BiJaDi without catching unrelated crossings',()=>{
 let component;let dest;const ctx={window:{AFRAME:true,location:{assign:x=>dest=x}},AFRAME:{registerComponent:(n,c)=>component=c},document:{getElementById:()=>new Element()},MallState:{mode:'virtual'}};
 vm.runInNewContext(fs.readFileSync('js/brand-showroom-entrances.js','utf8'),ctx);
 for(const [side,z,wanted] of [[-1,-8,'concrete-rose-showroom.html'],[1,-8,'bijadi-showroom.html'],[-1,-14,undefined]]){dest=undefined;const instance={el:{object3D:{position:{x:side*3.8,z}}},...component};instance.tick();assert.equal(dest,undefined);instance.el.object3D.position.x=side*4.8;instance.tick();instance.el.object3D.position.x=side*5.1;instance.tick();assert.equal(dest,wanted);}
});

test('all seven stores use verified current destinations and artist products avoid retired Shopify URLs',()=>{
 const window={};vm.runInNewContext(fs.readFileSync('js/product-catalog.js','utf8'),{window,document:{addEventListener(){}},console});
 const wanted={'concrete-rose':'https://www.concrete-rose.world/#shop',bijadi:'https://www.bijadi.net/shop.html','faithfully-faded':'https://www.faithfully-faded.com/#shop',hoe:'https://www.hoeonline.us/shop',wanderlust:'https://wanderlustfashionstore.com/collections','cafe-sativa':'https://www.cafe-sativa.com','verse-alkemist':'https://www.versealkemist.net/shop'};
 for(const [id,url] of Object.entries(wanted))assert.equal(window.ProductCatalog.stores[id].url,url,id);
 for(const p of window.ProductCatalog.stores['verse-alkemist'].products){assert.ok(p.url.startsWith('https://www.versealkemist.net/product/'));if(p.img)assert.ok(fs.existsSync(p.img));}
 assert.ok(!fs.readFileSync('js/product-catalog.js','utf8').includes('/cdn/shop/files/'));
});

test('Wanderlust doorway routes only the left-hand travel store and avoids return loops',()=>{
 let component;let dest;const ctx={window:{AFRAME:true,location:{assign:x=>dest=x}},AFRAME:{registerComponent:(n,c)=>component=c},document:{getElementById:()=>new Element()},MallState:{mode:'virtual'}};
 vm.runInNewContext(fs.readFileSync('js/brand-showroom-entrances.js','utf8'),ctx);
 for(const [side,z,wanted] of [[-1,-38,'wanderlust-showroom.html'],[1,-38,undefined],[-1,-32,undefined]]){dest=undefined;const instance={el:{object3D:{position:{x:side*3.8,z}}},...component};instance.tick();assert.equal(dest,undefined);instance.el.object3D.position.x=side*4.8;instance.tick();instance.el.object3D.position.x=side*5.1;instance.tick();assert.equal(dest,wanted);}
});
test('Wanderlust cards identify collections; BiJaDi cards link to its real shop without invented product routes',async()=>{
 const wl=await load('wanderlust');for(const card of wl.els['collection-list'].children)assert.equal(card.children[2].textContent,'Explore collection');
 const bj=await load('bijadi');for(const card of bj.els['collection-list'].children){assert.equal(card.children[2].textContent,'Shop BiJaDi collection');assert.equal(card.children[2].href,'https://www.bijadi.net/shop.html');}
});

test('geometry load errors fall back to the original walkable room',async()=>{
 const {window,controls,els}=await load('hoe',false);
 assert.equal(window.BrandShowroom.ready,true);
 for(let i=0;i<8;i++)controls[0].handlers.click();
 assert.ok(els['showroom-rig'].object3D.position.z<6);
});

test('walking out the entrance returns to the matching Mall foyer', async () => {
 for (const brand of ['faithfully-faded', 'hoe', 'concrete-rose', 'bijadi', 'wanderlust']) {
   const { window, controls } = await load(brand);
   for (let i = 0; i < 5; i++) controls[0].handlers.click();
   for (let i = 0; i < 8; i++) controls[1].handlers.click();
   assert.equal(window.destination, 'index.html#' + brand + '-foyer');
 }
});
