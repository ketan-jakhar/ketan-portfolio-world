import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { buildWorldMap } from "@/game/systems/mapData";
import { INTERIORS } from "@/data/interiors";
import { TILE_SIZE, type ZoneId } from "@/data/portfolio";
import { eventBus } from "@/game/events";

type Shape = "box" | "round" | "sphere" | "cylinder" | "cone";
type Part = { shape: Shape; color: number; x: number; y: number; z: number; a: number; b: number; c: number };
type Snapshot = {
  player: { x: number; y: number; facing: string };
  people: { x: number; y: number; key: string }[];
  cars?: { x: number; y: number; key: string; dir: number }[];
  zone?: ZoneId; floor?: number;
};
export type RenderScene = { getRenderActors(): Snapshot };
const palette = { grass: 0x78a65a, sidewalk: 0xb6b5a8, plaza: 0xd5c3a4, plaza_mosaic: 0xb9ae99,
  road_h: 0x424c58, road_v: 0x424c58, intersection: 0x424c58, crosswalk_h: 0x525c66,
  crosswalk_v: 0x525c66, water: 0x408fa7, bridge: 0x9d8062, rail: 0x686b70 };
const dark = 0x253342, wood = 0x986640, metal = 0x526678, glass = 0x65a7bb;
const hex = (s: string) => Number.parseInt(s.replace("#", ""), 16) || 0x38bdf8;
class Parts {
  parts: Part[] = [];
  shadows: { x: number; z: number; w: number; d: number }[] = [];
  add(shape: Shape, color: number, x: number, y: number, z: number, a: number, b: number, c: number) {
    this.parts.push({ shape, color, x, y, z, a, b, c });
  }
  box(color: number, x: number, y: number, z: number, a: number, b: number, c: number) {
    this.add("box", color, x, y, z, a, b, c);
  }
  shadow(x: number, z: number, w: number, d: number) { this.shadows.push({ x, z, w, d }); }
  tree(x: number, z: number, s = 1) {
    this.shadow(x, z, 2.1*s, 1.8*s);
    this.add("cylinder", wood, x, .48*s, z, .19*s, .96*s, .19*s);
    this.add("sphere", 0x477d43, x, 1.42*s, z, 1.05*s, 1.35*s, 1.05*s);
    this.add("sphere", 0x62994c, x-.23*s, 1.9*s, z, .8*s, .85*s, .8*s);
  }
  car(x: number, z: number, paint: number) {
    this.shadow(x, z, 2.1, 1.1);
    this.add("round", paint, x, .34, z, 1.65, .43, .78);
    this.add("round", paint, x-.12, .66, z, .83, .36, .68);
    this.box(glass, x-.12, .71, z+.005, .74, .21, .69);
    for (const dx of [-.54,.54]) for (const dz of [-.38,.38])
      this.add("sphere", dark, x+dx, .23, z+dz, .28, .28, .18);
    this.box(0xffe3a1, x+.83, .39, z, .04, .13, .52);
  }
  furniture(k: string, x: number, z: number, accent: number) {
    this.shadow(x, z, /table|counter|reception|cubicle|sofa|bench/.test(k) ? 2.4 : 1.25, .94);
    if (/plant|tree|bush|flower/.test(k)) { this.tree(x,z,.48); return; }
    if (/elevator|stairs/.test(k)) {
      this.box(metal,x,.83,z-.16,1.05,1.66,.26); this.box(0x9caab1,x,.76,z,.81,1.45,.06);
      this.box(dark,x,.76,z+.04,.025,1.45,.025); this.box(accent,x,1.56,z+.04,.4,.09,.05); return;
    }
    if (/screen|arcade|server|cinema|board|poster|ps_station/.test(k)) {
      this.box(dark,x,.58,z,.85,1.16,.49); this.box(accent,x,.86,z+.25,.66,.43,.025);
      this.box(metal,x,.49,z+.28,.76,.11,.36); return;
    }
    if (/shelf|cabinet/.test(k)) {
      this.box(wood,x,.72,z,.94,1.44,.42);
      for (let i=0;i<3;i++) for (let j=0;j<4;j++)
        this.box([accent,0xd5ae69,0x759aa1,0xb86e58][j],x-.28+j*.18,.32+i*.4,z+.24,.12,.25,.07);
      return;
    }
    if (/lamp/.test(k)) {
      this.add("cylinder",metal,x,.65,z,.09,1.3,.09);
      this.add("cone",0xf4cf85,x,1.32,z,.46,.36,.46); return;
    }
    if (/sofa|bench/.test(k)) {
      this.box(0x527f82,x,.3,z,2.1,.34,.61); this.box(0x426d72,x,.57,z-.22,2.1,.46,.16); return;
    }
    const w = /table|counter|reception|cubicle|bar/.test(k) ? 2.1 : 1;
    this.box(wood,x,.57,z,w,.13,.69);
    for (const dx of [-w*.36,w*.36]) this.box(metal,x+dx,.27,z,.12,.54,.47);
    if (/desk|cubicle/.test(k)) {
      this.box(dark,x,.88,z-.12,.55,.4,.1); this.box(accent,x,.88,z-.06,.46,.3,.015);
    }
  }
}

export class PortfolioRenderer {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.OrthographicCamera(-1,1,1,-1,.1,150);
  private geometry: Record<Shape, THREE.BufferGeometry> = {
    box: new THREE.BoxGeometry(1,1,1), round: new RoundedBoxGeometry(1,1,1,2,.14),
    sphere: new THREE.SphereGeometry(.5,14,10), cylinder: new THREE.CylinderGeometry(.5,.5,1,20),
    cone: new THREE.ConeGeometry(.5,1,16),
  };
  private material = new THREE.MeshStandardMaterial({ roughness: .83, metalness: .06 });
  private statics = new THREE.Group();
  private actors = new THREE.Group();
  private cars = new THREE.Group();
  private batches = new Map<Shape, THREE.InstancedMesh>();
  private capacity = 0;
  private carModels: THREE.Group[] = [];
  private labels: THREE.Texture[] = [];
  private sun = new THREE.DirectionalLight(0xffe4bc,2.2);
  private ambient = new THREE.HemisphereLight(0xd5edff,0x777065,1.8);
  private shadowGeo = new THREE.PlaneGeometry(1,1);
  private shadowTex: THREE.CanvasTexture;
  private shadowMat: THREE.MeshBasicMaterial;
  private key = "";
  private width = 1; private height = 1; private last = 0;
  private observer: ResizeObserver;
  private ray = new THREE.Raycaster();
  private plane = new THREE.Plane(new THREE.Vector3(0,1,0),0);
  private hit = new THREE.Vector3();
  private pointer = new THREE.Vector2();
  private ready = false;
  constructor(private parent: HTMLElement) {
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "low-power" });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1.25 : 1.75));
    const canvas = this.renderer.domElement;
    canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;touch-action:none;z-index:1";
    canvas.setAttribute("aria-label","3D portfolio world"); parent.appendChild(canvas);
    canvas.addEventListener("pointerdown", this.onPointer);
    const shadow = document.createElement("canvas"); shadow.width = shadow.height = 64;
    const ctx = shadow.getContext("2d")!;
    const grad = ctx.createRadialGradient(32,32,6,32,32,32);
    grad.addColorStop(0,"rgba(20,28,37,.36)"); grad.addColorStop(.58,"rgba(20,28,37,.22)"); grad.addColorStop(1,"rgba(20,28,37,0)");
    ctx.fillStyle = grad; ctx.fillRect(0,0,64,64);
    this.shadowTex = new THREE.CanvasTexture(shadow);
    this.shadowMat = new THREE.MeshBasicMaterial({ map: this.shadowTex, transparent: true, depthWrite: false });
    this.scene.add(this.statics,this.actors,this.cars,this.sun,this.ambient);
    this.sun.position.set(8,18,9); this.scene.background = new THREE.Color(0xa8d7e7);
    this.observer = new ResizeObserver(this.resize); this.observer.observe(parent); this.resize();
  }
  private resize = () => {
    this.width = Math.max(1,this.parent.clientWidth); this.height = Math.max(1,this.parent.clientHeight);
    this.renderer.setSize(this.width,this.height,false);
  };
  private onPointer = (e: PointerEvent) => {
    if (!this.ready) return;
    const r = this.renderer.domElement.getBoundingClientRect();
    this.pointer.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);
    this.ray.setFromCamera(this.pointer,this.camera);
    if (this.ray.ray.intersectPlane(this.plane,this.hit))
      eventBus.emit("world:point",{ x: this.hit.x*TILE_SIZE, y: this.hit.z*TILE_SIZE });
  };
  private batch(p: Parts, group: THREE.Group) {
    const m = new THREE.Object3D();
    for (const shape of Object.keys(this.geometry) as Shape[]) {
      const items = p.parts.filter(x => x.shape === shape);
      if (!items.length) continue;
      const mesh = new THREE.InstancedMesh(this.geometry[shape],this.material,items.length);
      items.forEach((v,i) => {
        m.position.set(v.x,v.y,v.z); m.scale.set(v.a,v.b,v.c); m.updateMatrix();
        mesh.setMatrixAt(i,m.matrix); mesh.setColorAt(i,new THREE.Color(v.color));
      }); group.add(mesh);
    }
    if (p.shadows.length) {
      const mesh = new THREE.InstancedMesh(this.shadowGeo,this.shadowMat,p.shadows.length);
      p.shadows.forEach((s,i) => {
        m.position.set(s.x,.028,s.z); m.rotation.set(-Math.PI/2,0,0); m.scale.set(s.w,s.d,1);
        m.updateMatrix(); mesh.setMatrixAt(i,m.matrix);
      }); group.add(mesh);
    }
  }
  private label(text: string,x: number,y: number,z: number,accent: number) {
    const c = document.createElement("canvas"); c.width=512; c.height=96;
    const ctx = c.getContext("2d")!; ctx.fillStyle="#172535"; ctx.fillRect(0,0,512,96);
    ctx.fillStyle="#"+accent.toString(16).padStart(6,"0"); ctx.fillRect(0,0,8,96);
    ctx.fillStyle="#fff"; ctx.font="bold 32px system-ui"; ctx.textAlign="center"; ctx.textBaseline="middle";
    ctx.fillText(text,260,48,485);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace=THREE.SRGBColorSpace; this.labels.push(tex);
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({map:tex}));
    sprite.position.set(x,y,z); sprite.scale.set(Math.min(4.2,Math.max(1.4,text.length*.19)),.65,1);
    this.statics.add(sprite);
  }
  private world() {
    const map = buildWorldMap(), p = new Parts();
    map.tiles.forEach((row,z) => row.forEach((kind,x) => {
      p.box(palette[kind],x+.5,-.08,z+.5,1,.16,1);
      if (kind==="road_h" && x%2===0) p.box(0xe3bd64,x+.5,.006,z+.5,.46,.012,.055);
      if (kind==="road_v" && z%2===0) p.box(0xe3bd64,x+.5,.006,z+.5,.055,.012,.46);
      if (kind.startsWith("crosswalk")) for(let i=0;i<3;i++) p.box(0xd9d6c6,x+.2+i*.3,.008,z+.5,.13,.014,.85);
    }));
    for (const b of map.buildings) {
      const x=b.tileX+b.w/2,z=b.tileY+b.h/2, accent=hex(b.accent), h=Math.max(2.7,(b.floors||2)*1.35);
      p.shadow(x+.2,z+.25,b.w+2.2,b.h+2.2);
      p.box(0x9c9b90,x,.08,z,b.w+.24,.16,b.h+.24);
      p.box(0x607483,x,h/2+.16,z,b.w,h,b.h); p.box(accent,x,h+.17,z,b.w+.16,.2,b.h+.16);
      p.box(dark,x,h+.31,z,b.w-.32,.12,b.h-.32);
      p.box(metal,x-b.w*.24,h+.48,z,.9,.27,.8);
      for(let xx=b.tileX+.42;xx<b.tileX+b.w-.25;xx+=.73) for(let yy=.8;yy<h-.1;yy+=.92) {
        p.box(glass,xx,yy,b.tileY+b.h+.012,.51,.57,.035);
        p.box(0x89bcc7,xx-.17,yy+.06,b.tileY+b.h+.034,.055,.4,.018);
        p.box(glass,xx,yy,b.tileY-.012,.51,.57,.035);
      }
      for(let zz=b.tileY+.42;zz<b.tileY+b.h-.25;zz+=.73) for(let yy=.8;yy<h-.1;yy+=.92) {
        p.box(glass,b.tileX-.012,yy,zz,.035,.57,.51); p.box(glass,b.tileX+b.w+.012,yy,zz,.035,.57,.51);
      }
      p.box(accent,b.doorX+.5,.015,b.doorY+.5,.95,.03,.65); this.label(b.label,x,h+.9,z,accent);
    }
    for (const prop of map.props) {
      const x=prop.tileX+.5,z=prop.tileY+.5,k=prop.kind;
      if(k==="tree") p.tree(x,z);
      else if(k==="bush"||k==="flower"||k==="lilypad") p.add("sphere",k==="flower"?0xe9a274:0x62954d,x,.19,z,.6,.38,.6);
      else if(k.startsWith("parked")) p.car(x,z,k.includes("taxi")?0xe9ad3c:0x5e91a6);
      else if(k==="lamp"||k==="traffic") p.furniture("lamp",x,z,0xf3c785);
      else if(k.includes("fence")||k.includes("pillar")) p.box(metal,x,.28,z,.95,.55,.11);
      else p.furniture(k,x,z,0x5da5ad);
    }
    const f=map.fountain,x=f.centerTileX,z=f.centerTileY;
    p.add("cylinder",0xb5ac98,x,.16,z,5.4,.32,3.6); p.add("cylinder",0x55aabd,x,.33,z,4.9,.08,3.1);
    p.add("cylinder",0xb5ac98,x,.75,z,.47,.9,.47); p.add("cylinder",0x55aabd,x,1.19,z,1.7,.15,1.3);
    this.batch(p,this.statics);
  }
  private interior(zone: ZoneId,floor: number) {
    const bp=INTERIORS[zone],fl=floor===2&&bp.upperFloor?bp.upperFloor:bp,p=new Parts();
    for(let z=0;z<bp.rows;z++) for(let x=0;x<bp.cols;x++)
      p.box((x+z)%2?bp.floorHex:bp.floorAltHex,x+.5,-.08,z+.5,1,.16,1);
    p.box(bp.wallHex,bp.cols/2,1.35,.18,bp.cols,2.7,.36);
    p.box(bp.wallTopHex,bp.cols/2,2.73,.18,bp.cols+.1,.14,.44);
    for(const x of [.16,bp.cols-.16]) p.box(bp.wallHex,x,.42,bp.rows/2,.32,.84,bp.rows);
    for(let x=2;x<bp.cols-1;x+=3) {
      p.box(metal,x,1.65,.39,2.1,1.3,.09); p.box(glass,x,1.65,.45,1.9,1.08,.04);
      p.box(metal,x,1.65,.48,.04,1.12,.04);
    }
    for(const d of fl.decor) p.furniture(d.prop,d.tileX+.5,d.tileY+.5,hex(bp.accent));
    for(const s of fl.stations) {
      p.furniture(s.prop,s.tileX+.5,s.tileY+.5,hex(s.color));
      this.label(s.label+(s.dateLabel?" · "+s.dateLabel:""),s.tileX+.5,1.95,s.tileY+.5,hex(s.color));
    }
    p.box(0xd7ab69,bp.exitTile.x+.5,.012,bp.exitTile.y+.5,1,.024,.7); this.batch(p,this.statics);
  }
  private clear(group: THREE.Group) {
    group.traverse(o => {
      if(o instanceof THREE.InstancedMesh) o.dispose();
      if(o instanceof THREE.Sprite) o.material.dispose();
    }); group.clear();
  }
  private people(s: Snapshot,t: number) {
    const people=[{...s.player,key:"hero"},...s.people], shapes=Object.keys(this.geometry) as Shape[];
    if(people.length>this.capacity) {
      this.clear(this.actors); this.batches.clear(); this.capacity=Math.max(16,2**Math.ceil(Math.log2(people.length)));
      for(const shape of shapes) {
        const mesh=new THREE.InstancedMesh(this.geometry[shape],this.material,this.capacity*12);
        mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); mesh.frustumCulled=false;
        this.actors.add(mesh); this.batches.set(shape,mesh);
      }
    }
    const counts: Record<Shape,number>={box:0,round:0,sphere:0,cylinder:0,cone:0},m=new THREE.Object3D();
    people.forEach((p,i) => {
      const facing=i===0?s.player.facing:p.key, angle=facing.includes("up")?Math.PI:facing.includes("left")?-Math.PI/2:facing.includes("right")?Math.PI/2:0;
      const sin=Math.sin(angle),cos=Math.cos(angle),x=p.x/TILE_SIZE,z=p.y/TILE_SIZE;
      const add=(shape:Shape,col:number,dx:number,y:number,dz:number,a:number,b:number,c:number) => {
        const mesh=this.batches.get(shape)!,n=counts[shape]++;
        m.position.set(x+dx*cos+dz*sin,y+.02,z-dx*sin+dz*cos); m.rotation.set(0,angle,0); m.scale.set(a,b,c);
        m.updateMatrix(); mesh.setMatrixAt(n,m.matrix); mesh.setColorAt(n,new THREE.Color(col));
      };
      const shirt=i===0?0x267ab1:[0xb86b4c,0x527f82,0x8973a5,0x71884b][i%4], sway=Math.sin(t*.008+i)*.025;
      add("box",dark,-.13,.25,sway,.17,.44,.2); add("box",dark,.13,.25,-sway,.17,.44,.2);
      add("box",dark,-.13,.07,.06+sway,.19,.12,.31); add("box",dark,.13,.07,.06-sway,.19,.12,.31);
      add("round",shirt,0,.68,0,.47,.49,.28); add("sphere",0xc68d67,0,1.05,0,.39,.43,.39);
      add("sphere",0x302c31,0,1.22,-.015,.41,.22,.41); add("sphere",0xc68d67,0,1.05,.19,.09,.1,.1);
      add("round",shirt,-.3,.67,0,.14,.4,.2); add("round",shirt,.3,.67,0,.14,.4,.2);
      if(!i) add("box",0xe5ab53,0,.73,-.19,.31,.35,.15);
    });
    this.batches.forEach((mesh,shape) => {
      mesh.count=counts[shape]; mesh.instanceMatrix.needsUpdate=true; if(mesh.instanceColor) mesh.instanceColor.needsUpdate=true;
    });
  }
  render(s: Snapshot,t: number) {
    const key=s.zone?s.zone+":"+s.floor:"world";
    if(key!==this.key) {
      this.key=key; this.clear(this.statics); this.clear(this.cars); this.carModels=[];
      this.labels.forEach(x=>x.dispose()); this.labels=[];
      if(s.zone) this.interior(s.zone,s.floor||1); else this.world();
    }
    if(t-this.last<(this.width<768?24:15)) return; this.last=t;
    const night=document.documentElement.dataset.theme==="dark";
    this.sun.intensity=night?.65:2.2; this.ambient.intensity=night?1.05:1.8;
    (this.scene.background as THREE.Color).setHex(night?0x17253b:0xa8d7e7);
    let x=s.player.x/TILE_SIZE,z=s.player.y/TILE_SIZE,span=this.width<768?12:15;
    const aspect=this.width/this.height;
    if(s.zone) {
      const bp=INTERIORS[s.zone]; x=bp.cols/2; z=bp.rows/2;
      const r=Math.hypot(10,22),d=Math.hypot(10,19,22);
      const pw=bp.cols*22/r+bp.rows*10/r, ph=bp.cols*190/(r*d)+bp.rows*418/(r*d)+2.8;
      span=Math.max((pw+1.2)/aspect/.94,(ph+2)/.72);
    }
    this.camera.left=-span*aspect/2; this.camera.right=span*aspect/2;
    this.camera.top=span/2; this.camera.bottom=-span/2;
    this.camera.position.set(x+10,19,z+22); this.camera.lookAt(x,0,z);
    this.camera.updateProjectionMatrix(); this.camera.updateMatrixWorld(); this.people(s,t);
    const cars=s.cars||[];
    while(this.carModels.length<cars.length) {
      const g=new THREE.Group(),p=new Parts(); p.car(0,0,[0xe4ad42,0x4c9d9d,0x697caf,0xa75d4f][this.carModels.length%4]);
      this.batch(p,g); this.cars.add(g); this.carModels.push(g);
    }
    this.carModels.forEach((g,i) => {
      const c=cars[i]; g.visible=!!c;
      if(c) { g.position.set(c.x/TILE_SIZE,0,c.y/TILE_SIZE); g.rotation.y=c.dir<0?Math.PI:0; }
    });
    this.renderer.render(this.scene,this.camera); this.ready=true;
  }
  dispose() {
    this.observer.disconnect(); this.renderer.domElement.removeEventListener("pointerdown",this.onPointer);
    this.renderer.domElement.remove(); this.clear(this.statics); this.clear(this.actors); this.clear(this.cars);
    this.labels.forEach(x=>x.dispose()); Object.values(this.geometry).forEach(g=>g.dispose());
    this.shadowGeo.dispose(); this.shadowTex.dispose(); this.shadowMat.dispose(); this.material.dispose(); this.renderer.dispose();
  }
}
