import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import type * as Phaser from "phaser";
type Item = Phaser.GameObjects.GameObject & {
  x:number; y:number; displayWidth:number; displayHeight:number; originX:number; originY:number;
  rotation:number; alpha:number; texture?:Phaser.Textures.Texture; text?:string; canvas?:HTMLCanvasElement;
};
export class ArcadeRenderer {
  private renderer = new THREE.WebGLRenderer({antialias:true,powerPreference:"low-power"});
  private scene = new THREE.Scene();
  private camera = new THREE.OrthographicCamera(-400,400,300,-300,1,2000);
  private box = new RoundedBoxGeometry(1,1,1,2,.14);
  private sphere = new THREE.SphereGeometry(.5,16,12);
  private cone = new THREE.ConeGeometry(.5,1,12);
  private materials = new Map<number,THREE.MeshStandardMaterial>();
  private objects = new Map<Item,THREE.Group>();
  private texts = new Map<Item,{value:string; texture:THREE.CanvasTexture; sprite:THREE.Sprite}>();
  private root = new THREE.Group();
  private last=0;
  constructor(host:HTMLElement,kind:"shooter"|"flapper"|"platformer") {
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.35));
    this.renderer.setSize(800,600,false);
    this.renderer.domElement.style.cssText="position:absolute;inset:0;width:100%;height:100%;pointer-events:none";
    host.appendChild(this.renderer.domElement); this.camera.position.z=900;
    this.scene.background=new THREE.Color(kind==="platformer"?0x402c50:kind==="flapper"?0x244b68:0x111a38);
    const sun=new THREE.DirectionalLight(0xffe4bd,2.3); sun.position.set(-300,450,600);
    this.scene.add(this.root,sun,new THREE.HemisphereLight(0xc9e6ff,0x8b6378,1.8));
    let seed=73; const rand=()=>{seed=seed*16807%2147483647;return(seed-1)/2147483646;};
    const background:THREE.Mesh[]=[];
    if(kind==="shooter") {
      for(let i=0;i<180;i++) {
        const m=this.mesh(this.sphere,i%3?0x89b9ee:0xffdf9a);
        m.position.set(rand()*800-400,rand()*600-300,-180-rand()*250);m.scale.setScalar(1+rand()*4);background.push(m);
      }
      const planet=this.mesh(this.sphere,0x6257a5);planet.position.set(270,170,-330);planet.scale.setScalar(155);this.scene.add(planet);
    } else {
      for(let x=-440;x<440;x+=45) {
        const h=60+rand()*180,m=this.mesh(this.box,kind==="platformer"?0x634052:0x315c76);
        m.position.set(x,-300+h/2,-240-rand()*50);m.scale.set(40,h,32);background.push(m);
        for(let y=-280;y< -300+h-12;y+=23) {
          const w=this.mesh(this.box,kind==="platformer"?0xe19a64:0x70abc0);
          w.position.set(x,y,-208);w.scale.set(16,6,2);background.push(w);
        }
      }
    }
    const batches=new Map<string,THREE.Mesh[]>();
    background.forEach(m=>{const k=m.geometry.uuid+(m.material as THREE.Material).uuid;const b=batches.get(k)||[];b.push(m);batches.set(k,b);});
    batches.forEach(b=>{
      const inst=new THREE.InstancedMesh(b[0].geometry,b[0].material,b.length);
      b.forEach((m,i)=>{m.updateMatrix();inst.setMatrixAt(i,m.matrix);});this.scene.add(inst);
    });
  }
  private mesh(geo:THREE.BufferGeometry,col:number) {
    let mat=this.materials.get(col);
    if(!mat){mat=new THREE.MeshStandardMaterial({color:col,roughness:.56,metalness:.12});this.materials.set(col,mat);}
    return new THREE.Mesh(geo,mat);
  }
  private model(key:string) {
    const g=new THREE.Group();
    const add=(geo:THREE.BufferGeometry,col:number,x:number,y:number,z:number,a:number,b:number,c:number)=>{
      const m=this.mesh(geo,col);m.position.set(x,y,z);m.scale.set(a,b,c);g.add(m);return m;
    };
    if(key==="arc_ship") {
      add(this.cone,0x6cc9ee,0,0,0,.64,1,.55);
      add(this.box,0x274b87,0,-.18,0,1,.31,.35);
      add(this.sphere,0x72ecff,0,.04,.18,.3,.42,.22);
    } else if(key==="arc_ufo"||key==="arc_baddie") {
      add(this.sphere,key==="arc_ufo"?0x9e82ea:0xd56d91,0,-.1,0,1,.48,.65);
      add(this.sphere,0x7ce0e5,0,.18,.05,.56,.59,.46);
    } else if(key==="arc_dude") {
      add(this.box,0x4e9aca,0,-.04,0,.53,.47,.35);
      add(this.sphere,0xd99e72,0,.28,0,.47,.42,.4);add(this.sphere,0x463337,0,.43,0,.48,.2,.42);
      for(const x of [-.16,.16]) add(this.box,0x293450,x,-.36,0,.19,.3,.28);
    } else if(key==="arc_star") {
      const shape=new THREE.Shape();
      for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5,r=i%2?.22:.5;
        if(!i)shape.moveTo(Math.cos(a)*r,Math.sin(a)*r);else shape.lineTo(Math.cos(a)*r,Math.sin(a)*r);}
      shape.closePath();
      const geo=new THREE.ExtrudeGeometry(shape,{depth:.16,bevelEnabled:true,bevelSize:.035,bevelThickness:.035,bevelSegments:2});
      const m=this.mesh(geo,0xffc64f);m.userData.owned=true;g.add(m);
    } else if(key==="arc_dot") add(this.sphere,0x7ee8fa,0,0,0,.8,.95,.8);
    else if(key.startsWith("arc_heart")) {
      const col=key.endsWith("full")?0xf25c7c:0x586177;
      add(this.sphere,col,-.19,.1,0,.53,.54,.38);add(this.sphere,col,.19,.1,0,.53,.54,.38);
      add(this.cone,col,0,-.14,0,.7,.63,.35).rotation.z=Math.PI;
    } else {
      add(this.box,0xc47c50,0,0,0,1,1,.48);add(this.box,0xe6ad70,0,.35,.24,.98,.2,.12);
    }
    return g;
  }
  private removeModel(g:THREE.Group) {
    this.root.remove(g);g.traverse(o=>{if(o.userData.owned&&o instanceof THREE.Mesh)o.geometry.dispose();});
  }
  render(scene:Phaser.Scene,time:number) {
    if(time-this.last<24)return;this.last=time;
    const seen=new Set<Item>();
    for(const child of scene.children.list) {
      const i=child as Item;
      if(!i.active||!("visible" in i)||!i.visible||i.alpha===0)continue;
      if(typeof i.text==="string"&&i.canvas) {
        seen.add(i);let entry=this.texts.get(i);
        if(!entry||entry.value!==i.text) {
          if(entry){this.root.remove(entry.sprite);entry.texture.dispose();(entry.sprite.material as THREE.Material).dispose();}
          const texture=new THREE.CanvasTexture(i.canvas);texture.colorSpace=THREE.SRGBColorSpace;
          const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:texture,depthTest:false}));
          entry={value:i.text,texture,sprite};this.texts.set(i,entry);this.root.add(sprite);
        }
        entry.sprite.position.set(i.x-400+i.displayWidth*(.5-i.originX),300-i.y-i.displayHeight*(.5-i.originY),100);
        entry.sprite.scale.set(i.displayWidth,i.displayHeight,1);continue;
      }
      const key=i.texture?.key;
      if(!key||!/^arc_(ship|ufo|baddie|dude|star|dot|block|heart_full|heart_empty)$/.test(key))continue;
      seen.add(i);let g=this.objects.get(i);
      if(g&&g.userData.key!==key){this.removeModel(g);this.objects.delete(i);g=undefined;}
      if(!g){g=this.model(key);g.userData.key=key;this.objects.set(i,g);this.root.add(g);}
      g.position.set(i.x-400+i.displayWidth*(.5-i.originX),300-i.y-i.displayHeight*(.5-i.originY),key.includes("heart")?100:0);
      g.scale.set(i.displayWidth,i.displayHeight,Math.min(i.displayWidth,i.displayHeight));
      g.rotation.set(-.12,.23,-i.rotation);
    }
    this.objects.forEach((g,i)=>{if(!seen.has(i)){this.removeModel(g);this.objects.delete(i);}});
    this.texts.forEach((e,i)=>{if(!seen.has(i)){this.root.remove(e.sprite);e.texture.dispose();(e.sprite.material as THREE.Material).dispose();this.texts.delete(i);}});
    this.renderer.render(this.scene,this.camera);
  }
  dispose() {
    this.objects.forEach(g=>this.removeModel(g));
    this.texts.forEach(e=>{e.texture.dispose();(e.sprite.material as THREE.Material).dispose();});
    this.scene.traverse(o=>{if(o instanceof THREE.InstancedMesh)o.dispose();});
    this.materials.forEach(m=>m.dispose());[this.box,this.sphere,this.cone].forEach(g=>g.dispose());
    this.renderer.domElement.remove();this.renderer.dispose();
  }
}
