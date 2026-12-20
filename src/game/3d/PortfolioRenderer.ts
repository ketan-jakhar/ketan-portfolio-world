import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { buildWorldMap } from "@/game/systems/mapData";
import { INTERIORS } from "@/data/interiors";
import { designWalls, type PersonDesign } from "@/data/interiorDesign";
import { TILE_SIZE, type ZoneId } from "@/data/portfolio";
import { eventBus } from "@/game/events";

type Shape = "box" | "round" | "sphere" | "cylinder" | "cone" | "taper" | "capsule" | "cab";
type Part = { shape: Shape; color: number; x: number; y: number; z: number; a: number; b: number; c: number; rx?:number; ry?:number; rz?:number };
type Snapshot = {
  player: { x: number; y: number; facing: string };
  people: { x: number; y: number; key: string; id?:string; color?:string; design?:PersonDesign }[];
  cars?: { x: number; y: number; key: string; dir: number }[];
  zone?: ZoneId; floor?: number;
};
export type RenderScene = { getRenderActors(): Snapshot };
const palette = { grass: 0x78a65a, sidewalk: 0xb6b5a8, plaza: 0xd5c3a4, plaza_mosaic: 0xb9ae99,
  road_h: 0x424c58, road_v: 0x424c58, intersection: 0x424c58, crosswalk_h: 0x525c66,
  crosswalk_v: 0x525c66, water: 0x408fa7, bridge: 0x9d8062, rail: 0x686b70 };
const dark = 0x253342, wood = 0x986640, metal = 0x526678, glass = 0x65a7bb;
const hex = (s: string) => Number.parseInt(s.replace("#", ""), 16) || 0x38bdf8;
// Sloped windshield and rear glass share one reusable cabin mesh.
function makeCabGeometry() {
  const geometry=new THREE.BufferGeometry();
  const vertices=new Float32Array([
    -.5,-.5,-.5, .5,-.5,-.5, .5,-.5,.5, -.5,-.5,.5,
    -.34,.5,-.39, .23,.5,-.39, .23,.5,.39, -.34,.5,.39,
  ]);
  geometry.setAttribute("position",new THREE.BufferAttribute(vertices,3));
  geometry.setIndex([0,2,1,0,3,2,4,5,6,4,6,7,0,1,5,0,5,4,
    1,2,6,1,6,5,2,3,7,2,7,6,3,0,4,3,4,7].reverse());
  const flat=geometry.toNonIndexed(); flat.computeVertexNormals(); geometry.dispose(); return flat;
}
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
    this.shadow(x+.18*s,z+.12*s,2.7*s,2.25*s);
    this.add("taper",0x72533c,x,.62*s,z,.23*s,1.24*s,.23*s);
    this.add("cylinder",0x8a694b,x,.11*s,z,.38*s,.2*s,.38*s);
    // An irregular crown, with smaller leaf masses on the sunlit edges.
    const seed=Math.abs(Math.round(x*13+z*17));
    for(let i=0;i<6;i++) {
      const a=i*2.399+seed*.17, r=(.31+(i%3)*.1)*s;
      const xx=x+Math.cos(a)*r,zz=z+Math.sin(a)*r;
      this.add("taper",0x79573d,xx,1.08*s,zz,.1*s,.53*s,.1*s);
      this.add("sphere",[0x47783f,0x578748,0x65934c][(i+seed)%3],
        xx,(1.48+(i%3)*.19)*s,zz,.94*s,.88*s,.94*s);
      for(let n=0;n<2;n++) {
        const aa=a+(n?-.6:.6);
        this.add("sphere",[0x719e53,0x548542,0x80a95d][(i+n)%3],
          xx+Math.cos(aa)*.29*s,(1.7+(i%3)*.18)*s,zz+Math.sin(aa)*.29*s,
          .46*s,.48*s,.46*s);
      }
    }
    this.add("sphere",0x709b51,x,1.98*s,z,.93*s,.87*s,.93*s);
  }
  flowers(x:number,z:number) {
    this.shadow(x,z,.84,.72);
    for(let i=0;i<4;i++) {
      const xx=x+Math.cos(i*1.57)*.19,zz=z+Math.sin(i*1.57)*.19,h=.23+(i%2)*.1;
      this.add("cylinder",0x477c3f,xx,h/2,zz,.035,h,.035);
      this.add("sphere",[0xf2ad69,0xd97b9b,0xe7ca77][i%3],xx,h,zz,.18,.13,.18);
    }
  }
  bench(x:number,z:number) {
    this.shadow(x,z,2.4,1.1);
    for(const dx of [-.72,.72]) {
      this.box(metal,x+dx,.24,z,.1,.48,.53);
      this.box(metal,x+dx,.56,z-.25,.075,.64,.08);
      this.box(metal,x+dx,.56,z,.07,.08,.57);
    }
    for(let i=0;i<3;i++) this.box(wood,x,.43,z-.19+i*.19,1.85,.09,.15);
    for(let i=0;i<2;i++) this.box(0xa7774c,x,.67+i*.18,z-.26,1.85,.13,.08);
  }
  streetLamp(x:number,z:number) {
    this.shadow(x,z,.9,.9);
    this.add("cylinder",metal,x,.1,z,.34,.2,.34);
    this.add("cylinder",metal,x,.95,z,.09,1.8,.09);
    this.box(metal,x+.19,1.82,z,.45,.09,.1);
    this.add("round",0xf3d69a,x+.37,1.76,z,.4,.15,.28);
    this.box(metal,x+.37,1.86,z,.44,.06,.32);
  }
  car(x: number, z: number, paint: number, style=0) {
    this.shadow(x,z,2.2,1.12);
    const length=style===1?1.77:1.65, roof=style===2?.83:.76;
    this.add("round",paint,x,.34,z,length,.39,.75);
    this.add("round",paint,x+.57,.47,z,.48,.14,.7);
    this.add("round",paint,x-.64,.45,z,.34,.13,.7);
    this.add("cab",0x315568,x-.1,.62,z,1.03,.36,.65);
    this.add("round",paint,x-.15,.81,z,roof,.095,.57);
    for(const side of [-1,1]) {
      const zz=z+side*.326;
      this.box(paint,x-.17,.65,zz,.055,.3,.035);
      this.box(paint,x-.1,.49,zz,.96,.055,.035);
      this.box(0xaeb7b8,x-.34,.46,z+side*.378,.16,.038,.025);
      this.add("round",paint,x+.34,.57,z+side*.42,.19,.12,.16);
      this.box(0x9db2bc,x+.31,.57,z+side*.485,.1,.075,.025);
      this.box(0x55626b,x,.25,z+side*.38,.95,.045,.025);
      for(const dx of [-.53,.53]) {
        // Cylinders face sideways, with a separate alloy hub and center cap.
        this.add("cylinder",0x222a30,x+dx,.24,z+side*.365,.31,.16,.31);
        this.parts[this.parts.length-1].rx=Math.PI/2;
        this.add("cylinder",0x9ca8ae,x+dx,.24,z+side*.451,.19,.025,.19);
        this.parts[this.parts.length-1].rx=Math.PI/2;
        this.add("sphere",0x53616b,x+dx,.24,z+side*.469,.075,.075,.03);
      }
      this.add("round",0xf0dfa9,x+length/2-.015,.39,z+side*.235,.075,.13,.22);
      this.add("round",0xb7463a,x-length/2+.015,.4,z+side*.24,.075,.13,.2);
    }
    this.box(0x3d4952,x+length/2,.29,z,.045,.12,.36);
    this.box(0xd4d0be,x-length/2,.29,z,.04,.08,.21);
    if(style===1) this.add("round",0xe9c36c,x-.1,.9,z,.32,.14,.2);
    if(style===2) for(const side of [-1,1]) this.box(metal,x-.15,.88,z+side*.22,.65,.045,.035);
  }
  // Wall-mounted fittings and shallow finishes stay outside the walkable floor.
  roomFinish(zone: ZoneId, floor: number, width: number, depth: number) {
    const brass=0xb99659, paper=0xe3d4b4, walnut=0x765239, ink=0x303c49;
    const panel=(x:number,y:number,w:number,h:number,col:number)=>{
      this.box(walnut,x,y,.55,w+.12,h+.12,.14);
      this.box(col,x,y,.635,w,h,.045);
    };
    const sconce=(x:number)=>{
      this.box(brass,x,2.12,.56,.12,.42,.16);
      this.add("round",paper,x,2.2,.69,.29,.34,.22);
      this.box(brass,x,2.39,.69,.33,.055,.25);
    };
    const flutes=(x:number,w:number,col:number)=>{
      this.box(col,x,.87,.52,w,1.45,.13);
      for(let n=0;n<Math.floor(w/.16);n++)
        this.box(walnut,x-w/2+.09+n*.16,.87,.6,.035,1.34,.035);
    };
    if(zone==="contact") {
      // Washable backsplash, shelves and ceramic cups behind the service bar.
      this.box(0xb9c5bd,10.5,1.38,.47,8,1.9,.14);
      for(let x=6.6;x<14.5;x+=.48) this.box(0x91a69d,x,1.35,.55,.018,1.75,.025);
      for(let y=.55;y<2.3;y+=.27) this.box(0x91a69d,10.5,y,.55,7.9,.018,.025);
      this.box(walnut,17.2,1.46,.57,2.6,.12,.52);
      for(let i=0;i<6;i++) {
        this.add("cylinder",paper,16.2+i*.38,1.64,.68,.21,.25,.21);
        this.add("cylinder",brass,16.2+i*.38,1.52,.68,.26,.035,.26);
      }
      panel(19.8,1.72,1.55,.88,0x52766c);
      for(let j=0;j<3;j++) this.box(paper,19.8,1.96-j*.2,.67,1.1,.035,.025);
      for(const x of [2.2,5.1,width-2.2]) sconce(x);
      // Window mullions and sill along the west return.
      this.box(walnut,.35,.86,depth*.52,.17,.12,depth*.62);
      for(let z=depth*.23;z<depth*.82;z+=1.15) {
        this.box(0x88b4bf,.33,1.65,z,.11,1.32,1.02);
        this.box(walnut,.4,1.65,z-.56,.13,1.5,.07);
      }
    } else if(zone==="work"&&floor===2) {
      flutes(5.6,4.6,0x88745f);
      panel(5.6,1.94,2.2,.78,0x50697b);
      for(let i=0;i<5;i++) this.box(0x99b6bf,4.8+i*.4,1.91,.67,.18,.25+(i%3)*.12,.02);
      panel(21.5,2.42,3.1,.22,ink);
      for(const x of [2,10,16,26]) sconce(x);
      // Conference wall acoustic panels and a low credenza.
      this.box(walnut,23.4,.43,2.15,2.4,.84,.65);
      this.box(paper,23.4,.88,2.15,2.46,.08,.7);
      for(let n=0;n<4;n++) this.box(brass,22.5+n*.6,.48,2.49,.16,.045,.045);
    } else if(zone==="work") {
      flutes(width/2,width-2,0x817262);
      for(let i=0;i<5;i++) {
        const x=3.2+i*(width-6.4)/4;
        panel(x,1.94,2.5,.87,[0x855f73,0x655d87,0x877050,0x4f786d,0x487a7c][i]);
        this.box(paper,x,2.05,.68,1.6,.065,.025);
      }
    } else if(zone==="education"&&floor===2) {
      for(let x=2;x<width-1;x+=2.7) {
        this.box(walnut,x,1.34,.57,2.25,2.38,.35);
        for(let r=0;r<3;r++) {
          this.box(brass,x,.36+r*.72,.77,2.2,.06,.24);
          for(let n=0;n<8;n++)
            this.box([0x697b70,0x9e7258,0x707b91,0xb29b67][(n+r)%4],
              x-.91+n*.26,.65+r*.72,.79,.18,.43+(n%3)*.06,.17);
        }
      }
    } else if(zone==="education") {
      for(let i=0;i<3;i++) {
        const x=5+i*(width-10)/2;
        panel(x,1.66,3.15,1.55,0x48695e);
        this.box(paper,x,2.15,.68,2.1,.075,.025);
        for(let j=0;j<3;j++) this.box(0xb6c6ad,x,1.87-j*.24,.68,1.7-j*.24,.035,.025);
      }
    } else if(zone==="projects") {
      for(let x=2.4;x<width-1;x+=4.1) {
        panel(x,1.63,2.45,1.45,0x465d70);
        this.box(0x85b8c3,x-.42,1.7,.68,.8,.81,.025);
        for(let j=0;j<3;j++) this.box(paper,x+.61,1.98-j*.23,.68,.67,.045,.025);
      }
    } else if(zone==="arcade") {
      for(let x=2;x<width-1;x+=2.4) {
        panel(x,1.78,1.65,1.02,0x373553);
        this.box([0xbb72a2,0x6dc1c3,0xd0a55d][Math.floor(x)%3],x,1.98,.68,1.23,.12,.025);
        for(let j=0;j<3;j++) this.box(brass,x-.45+j*.45,1.61,.68,.19,.19,.025);
      }
    } else if(zone==="hobbies") {
      const colors=[0x825575,0x8a704a,0x527960,0x557888,0x5a6388,0x80596f];
      for(let i=0;i<6;i++) {
        const x=2.4+i*(width-4.8)/5;
        panel(x,1.66,1.62,1.43,colors[i]);
        if(i===0) this.add("cylinder",ink,x,1.68,.7,.8,.05,.8);
        else for(let j=0;j<3;j++) this.box(paper,x-.48+j*.48,1.6,.68,.21,.38+(j%2)*.26,.025);
      }
    } else if(zone==="skills") {
      for(let i=0;i<4;i++) {
        const x=3+i*(width-6)/3;
        panel(x,1.7,2.25,1.2,0x344e60);
        for(let j=0;j<4;j++) this.box(0x85b9b4,x-.72+j*.48,1.5+j*.12,.68,.26,.2+j*.1,.025);
      }
    } else {
      flutes(width/2,width-2,0x87715b);
      for(const x of [3,width-3]) sconce(x);
      panel(width/2,1.85,2.1,.92,0x607986);
    }
  }
  furniture(k: string, x: number, z: number, accent: number) {
    this.shadow(x, z, /table|counter|reception|cubicle|sofa|bench/.test(k) ? 2.4 : 1.25, .94);
    if (/plant|tree|bush|flower/.test(k)) { this.tree(x,z,.48); return; }
    if(/^cubicle/.test(k)) {
      const panel=k.includes("design")?0xb97a9c:k.includes("ai")?0xb89a55:k.includes("qa")?0x589879:0x3c8ca4;
      this.box(panel,x,.57,z-.42,1.85,1.14,.09);
      this.box(panel,x-.9,.52,z,.08,1.04,.85);
      this.add("round",wood,x,.57,z,1.65,.13,.74);
      this.box(metal,x-.65,.27,z,.13,.54,.52);
      this.box(metal,x+.65,.27,z,.13,.54,.52);
      this.box(dark,x,.91,z-.2,.62,.4,.09);
      this.box(accent,x,.91,z-.14,.54,.32,.025);
      this.box(metal,x,.67,z+.13,.52,.04,.17);
      if(k.includes("design")) {
        this.box(0xe1a0af,x+.53,.68,z,.3,.04,.35);
        for(let n=0;n<3;n++) this.box([0xeab56b,0x6e9d9a,0x9177a0][n],x+.43+n*.1,.71,z,.08,.02,.16);
        this.box(dark,x-.65,.69,z+.15,.22,.035,.3);
      }
      else if(k.includes("ai")) {
        for(let n=0;n<3;n++) this.box(0xd5b36e,x-.58+n*.15,.7,z+.1,.1,.07,.18);
        this.box(metal,x+.58,.77,z-.12,.28,.25,.12);
        for(let n=0;n<3;n++) this.box(0x6ab9a3,x+.49+n*.09,.77,z-.05,.04,.12,.02);
      }
      else this.add("cylinder",0xe6d3ad,x+.6,.73,z,.15,.2,.15);
      return;
    }
    if(k==="round_table") {
      this.add("cylinder",wood,x,.63,z,2.3,.17,1.55);
      this.add("cylinder",metal,x,.33,z,.46,.61,.46);
      for(const dx of [-.72,.72]) this.box(0xe3d2af,x+dx,.73,z,.32,.035,.23);
      return;
    }
    if(/^cafe_(laptop|sketch|pair|reader)$/.test(k)) {
      this.add("cylinder",wood,x,.59,z,1.12,.12,1.03);
      this.add("cylinder",metal,x,.3,z,.13,.57,.13);
      this.add("cylinder",metal,x,.07,z,.5,.1,.5);
      this.add("cylinder",0xe8d7b6,x-.31,.72,z+.12,.15,.19,.15);
      if(k==="cafe_laptop") {
        this.box(metal,x,.69,z,.51,.055,.35);
        this.box(dark,x,.9,z-.15,.51,.37,.045);
        this.box(glass,x,.9,z-.12,.44,.29,.025);
        this.box(0x78858c,x+.35,.665,z-.22,.16,.035,.2);
        this.box(dark,x+.35,.685,z-.22,.11,.012,.15);
      } else if(k==="cafe_sketch") {
        this.box(0x70533c,x,.678,z,.46,.045,.37);
        this.box(0xeee1c6,x,.704,z,.42,.026,.34);
        for(let i=0;i<3;i++) this.box([0x809e9a,0xb78373,0xd5b269][i],x+.25,.687,z-.13+i*.12,.12,.035,.1);
        this.box(wood,x-.12,.734,z,.035,.025,.34);
      } else if(k==="cafe_reader") {
        this.box(0x54766c,x,.678,z,.47,.045,.36);
        for(const dx of [-.105,.105]) this.box(0xe9d9b5,x+dx,.708,z,.2,.036,.33);
        for(let i=0;i<3;i++) this.box(wood,x+.105,.73,z-.1+i*.085,.15,.008,.012);
      } else {
        this.add("cylinder",0xd3bb99,x+.26,.72,z-.1,.15,.19,.15);
        this.box(0xe9d9b5,x,.68,z+.2,.24,.035,.17);
      }
      return;
    }
    if (/cafe_counter|reception|meeting_table|book_table/.test(k)) {
      const width=2.25;
      this.add("round",wood,x,.59,z,width,.16,.85);
      this.box(0x70513b,x,.3,z-.05,width-.18,.49,.58);
      this.box(accent,x,.34,z+.25,width-.25,.06,.04);
      for(let i=0;i<7;i++) this.box(0x956d4c,x-.86+i*.28,.35,z+.27,.035,.39,.035);
      if(k==="cafe_counter") {
        this.add("round",metal,x-.62,.89,z-.06,.57,.48,.49);
        this.box(dark,x-.62,.91,z+.2,.42,.12,.04);
        this.add("cylinder",0xf1dfba,x+.52,.76,z+.1,.16,.2,.16);
        this.add("cylinder",0xf1dfba,x+.78,.76,z+.1,.16,.2,.16);
      } else {
        for(let i=0;i<3;i++) this.box([accent,0xe8d5ad,0x617d92][i],x-.64+i*.46,.72,z,.32,.07,.42);
      }
      return;
    }
    if(k==="condiment_stand"||k==="printer"||k==="water_cooler") {
      if(k==="water_cooler") {
        this.add("round",0xb6c3c9,x,.42,z,.48,.84,.47);
        this.add("cylinder",glass,x,1.08,z,.37,.5,.37);
        this.box(dark,x,.57,z+.24,.26,.25,.055);
        this.box(metal,x,.45,z+.29,.32,.045,.15);
      } else if(k==="printer") {
        this.box(metal,x,.32,z,.78,.64,.58);
        this.add("round",0xc4c9c5,x,.77,z,.83,.32,.6);
        this.box(dark,x,.88,z,.58,.055,.41);
        this.box(0xe8dfc8,x,.68,z+.35,.49,.035,.24);
      } else {
        this.box(wood,x,.33,z,.63,.66,.43);
        this.box(0x765239,x,.68,z,.7,.07,.49);
        for(let i=0;i<3;i++) {
          this.add("cylinder", [0x967044,0xd1b888,0x684b35][i],x-.21+i*.21,.84,z,.14,.27,.14);
          this.add("cylinder",metal,x-.21+i*.21,.99,z,.15,.045,.15);
        }
      }
      return;
    }
    if(k==="bar") {
      this.add("round",wood,x,.58,z,1.65,.15,.72);
      for(const dx of [-.64,.64]) this.box(metal,x+dx,.28,z,.1,.56,.5);
      this.add("cylinder",0xe6d8bc,x-.4,.73,z,.19,.22,.19);
      this.box(dark,x+.24,.7,z,.51,.07,.31);
      this.add("sphere",0xba854b,x+.24,.77,z,.28,.08,.2);
      return;
    }
    if(k==="coffee_machine") {
      this.add("round",metal,x,.49,z,.72,.98,.59);
      this.box(dark,x,.55,z+.3,.53,.46,.06);
      this.add("cylinder",0xf1dfba,x,.36,z+.35,.16,.2,.16);
      this.add("sphere",0x71d5a2,x+.22,.81,z+.31,.09,.09,.06);
      return;
    }
    if(/vinyl_turntable|cricket_corner/.test(k)) {
      this.box(wood,x,.4,z,.94,.8,.61);
      if(k==="vinyl_turntable") {
        this.box(dark,x,.84,z,.86,.1,.55);
        this.add("cylinder",0x20252c,x-.12,.91,z,.43,.04,.43);
        this.add("cylinder",accent,x-.12,.94,z,.12,.035,.12);
      } else {
        this.add("round",0xc69a62,x,.88,z,.14,.66,.18);
        this.add("sphere",0xb6493c,x+.24,.86,z,.16,.16,.16);
      }
      return;
    }
    if (/elevator|stairs/.test(k)) {
      this.box(metal,x,.83,z-.16,1.05,1.66,.26); this.box(0x9caab1,x,.76,z,.81,1.45,.06);
      this.box(dark,x,.76,z+.04,.025,1.45,.025); this.box(accent,x,1.56,z+.04,.4,.09,.05); return;
    }
    if (/screen|arcade|server|cinema|board|poster|ps_station/.test(k)) {
      this.add("round",dark,x,.58,z,.85,1.16,.49);
      if(k.includes("arcade")) {
        this.box(accent,x,1.13,z+.22,.8,.14,.12);
        this.box(metal,x,.12,z+.03,.91,.2,.57);
      }
      this.box(metal,x,.86,z+.25,.75,.53,.045);
      this.box(accent,x,.86,z+.28,.64,.41,.025);
      this.box(0xa9d9e5,x-.21,.95,z+.297,.12,.025,.012);
      this.box(metal,x,.49,z+.28,.76,.11,.36);
      for(let i=0;i<3;i++) this.add("sphere",[0xf0ba60,0x59ad9e,0xd96d75][i],x-.2+i*.2,.56,z+.38,.08,.06,.08);
      return;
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
    if (/bench/.test(k)) { this.bench(x,z); return; }
    if (/sofa/.test(k)) {
      this.add("round",0x527f82,x,.3,z,2.1,.34,.65);
      this.add("round",0x426d72,x,.58,z-.23,2.1,.48,.19);
      for(const dx of [-.93,.93]) this.add("round",0x426d72,x+dx,.48,z,.21,.37,.68);
      for(const dx of [-.59,0,.59]) this.add("round",0x638f91,x+dx,.46,z+.05,.56,.13,.49);
      return;
    }
    const w = /table|counter|reception|cubicle|bar/.test(k) ? 2.1 : 1;
    this.add("round",wood,x,.57,z,w,.13,.69);
    for (const dx of [-w*.36,w*.36]) this.box(metal,x+dx,.27,z,.12,.54,.47);
    if (/desk|cubicle/.test(k)) {
      this.add("round",dark,x,.88,z-.12,.55,.4,.1); this.box(accent,x,.88,z-.06,.46,.3,.015);
      this.box(metal,x,.66,z+.15,.49,.035,.16);
      this.add("cylinder",metal,x+.36,.66,z-.12,.17,.04,.17);
      this.box(metal,x+.36,.76,z-.12,.045,.2,.045);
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
    taper: new THREE.CylinderGeometry(.39,.5,1,16),
    capsule: new THREE.CapsuleGeometry(.5,1,5,12).scale(1,.5,1),
    cab: makeCabGeometry(),
  };
  private material = new THREE.MeshStandardMaterial({ roughness: .83, metalness: .06 });
  private glazing = new THREE.MeshPhysicalMaterial({
    color:0x9bc7d0, transparent:true, opacity:.22, roughness:.22,
    metalness:.08, depthWrite:false, side:THREE.DoubleSide,
  });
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
  private motion: { x:number; z:number; angle:number; phase:number; stride:number }[] = [];
  private lastMotionTime = 0;
  private actorShadows: THREE.InstancedMesh | null = null;
  private fountain: THREE.InstancedMesh | null = null;
  private fountainCenter = { x:0, z:0 };
  private backdrop: THREE.CanvasTexture;
  private backdropNight: THREE.CanvasTexture;
  private motes: THREE.InstancedMesh | null = null;
  private roomShadow: THREE.Mesh | null = null;
  private fountainMaterial = new THREE.MeshStandardMaterial({color:0x9adfee,roughness:.2,metalness:.12});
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
    const backdrop=(night:boolean) => {
      const c=document.createElement("canvas"); c.width=8; c.height=256;
      const cx=c.getContext("2d")!,g=cx.createLinearGradient(0,0,0,256);
      g.addColorStop(0,night?"#101827":"#263e52");
      g.addColorStop(.6,night?"#253349":"#607e8c");
      g.addColorStop(1,night?"#151e2d":"#344e60");
      cx.fillStyle=g;cx.fillRect(0,0,8,256);
      const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;
    };
    this.backdrop=backdrop(false);this.backdropNight=backdrop(true);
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
        m.position.set(v.x,v.y,v.z); m.scale.set(v.a,v.b,v.c);
        m.rotation.set(v.rx||0,v.ry||0,v.rz||0); m.updateMatrix();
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
      const variation=((x*17+z*31)%7)-3;
      const base=new THREE.Color(palette[kind]);
      base.multiplyScalar(1+variation*.012);
      p.box(base.getHex(),x+.5,-.08,z+.5,1,.16,1);
      if(kind==="sidewalk"||kind==="plaza") {
        p.box(kind==="sidewalk"?0x9e9f95:0xbba98c,x+.5,.003,z+.02,.98,.006,.025);
        p.box(kind==="sidewalk"?0x9e9f95:0xbba98c,x+.02,.003,z+.5,.025,.006,.98);
      }
      if(kind==="grass" && (x*13+z*7)%11===0) {
        p.add("sphere",0x719e51,x+.35,.025,z+.35,.24,.055,.18);
        p.add("sphere",0x85af5d,x+.59,.025,z+.52,.2,.05,.16);
      }
      if(kind==="sidewalk" && (x*7+z*11)%13===0) {
        p.add("cylinder",0x767d79,x+.52,.009,z+.52,.32,.018,.32);
        p.add("cylinder",0x596360,x+.52,.02,z+.52,.25,.012,.25);
      }
      if((kind==="road_h"||kind==="road_v") && (x*11+z*17)%31===0) {
        p.add("cylinder",0x505858,x+.48,.008,z+.48,.36,.016,.36);
        for(let n=0;n<3;n++) p.box(0x68706e,x+.38+n*.1,.019,z+.48,.035,.009,.21);
      }
      if (kind==="road_h" && x%2===0) p.box(0xe3bd64,x+.5,.006,z+.5,.46,.012,.055);
      if (kind==="road_v" && z%2===0) p.box(0xe3bd64,x+.5,.006,z+.5,.055,.012,.46);
      if (kind.startsWith("crosswalk")) for(let i=0;i<3;i++) p.box(0xd9d6c6,x+.2+i*.3,.008,z+.5,.13,.014,.85);
    }));
    for (const b of map.buildings) {
      const x=b.tileX+b.w/2,z=b.tileY+b.h/2, accent=hex(b.accent), h=Math.max(2.7,(b.floors||2)*1.35);
      p.shadow(x+.2,z+.25,b.w+2.2,b.h+2.2);
      p.box(0x9c9b90,x,.08,z,b.w+.24,.16,b.h+.24);
      const facade:Record<string,number>={work:0x687d89,skills:0x667f85,projects:0x84788a,
        arcade:0x696882,education:0x917c68,hobbies:0x827568,contact:0x917968,hub:0x687d89};
      p.add("round",facade[b.zoneId]||0x607483,x,h/2+.16,z,b.w,h,b.h);
      p.add("round",accent,x,h+.17,z,b.w+.16,.2,b.h+.16);
      p.box(dark,x,h+.31,z,b.w-.32,.12,b.h-.32);
      // Roof parapets, service units and distinct facade trim.
      for(const zz of [b.tileY+.08,b.tileY+b.h-.08])
        p.box(accent,x,h+.43,zz,b.w,.25,.13);
      for(const xx of [b.tileX+.08,b.tileX+b.w-.08])
        p.box(accent,xx,h+.43,z,.13,.25,b.h);
      for(let v=0;v<3;v++) {
        p.box(metal,x+b.w*.14+v*.7,h+.52,z,.56,.34,.72);
        for(let n=0;n<3;n++) p.box(dark,x+b.w*.14+v*.7-.16+n*.16,h+.7,z,.06,.035,.56);
      }
      const doorX=b.doorX+.5,doorZ=b.doorY+.5;
      p.box(metal,doorX,1.06,doorZ,1.12,.14,.82);
      p.box(accent,doorX,1.16,doorZ,1.18,.08,.88);
      p.box(metal,x-b.w*.24,h+.48,z,.9,.27,.8);
      for(let xx=b.tileX+.42;xx<b.tileX+b.w-.25;xx+=.73) for(let yy=.8;yy<h-.1;yy+=.92) {
        p.box(glass,xx,yy,b.tileY+b.h+.012,.51,.57,.035);
        p.box(0x89bcc7,xx-.17,yy+.06,b.tileY+b.h+.034,.055,.4,.018);
        p.box(glass,xx,yy,b.tileY-.012,.51,.57,.035);
        p.box(accent,xx,yy-.33,b.tileY+b.h+.025,.61,.06,.09);
        if((Math.round(xx*10)+Math.round(yy*10))%4===0)
          p.box(0xd7b981,xx+.1,yy,b.tileY+b.h+.04,.19,.52,.018);
      }
      for(let zz=b.tileY+.42;zz<b.tileY+b.h-.25;zz+=.73) for(let yy=.8;yy<h-.1;yy+=.92) {
        p.box(glass,b.tileX-.012,yy,zz,.035,.57,.51); p.box(glass,b.tileX+b.w+.012,yy,zz,.035,.57,.51);
      }
      for(let xx=b.tileX+.12;xx<b.tileX+b.w;xx+=1.46) {
        p.box(metal,xx,h/2+.12,b.tileY+b.h+.035,.075,h-.15,.1);
        p.box(accent,xx,h/2+.12,b.tileY+b.h+.09,.035,h-.15,.025);
      }
      for(const xx of [x-b.w*.34,x+b.w*.34]) {
        p.box(metal,xx,h+.45,z,.76,.18,1.1);
        p.box(0x637746,xx,h+.56,z,.62,.1,.94);
        p.add("sphere",0x639054,xx,h+.72,z,.6,.44,.82);
      }
      if(b.zoneId==="work"||b.zoneId==="skills") {
        // Continuous floor bands and vertical fins give the offices a curtain wall.
        for(let y=1.55;y<h;y+=1.35) {
          p.box(0x81949a,x,y,b.tileY+b.h+.065,b.w,.095,.13);
          p.box(0x81949a,b.tileX+b.w+.055,y,z,.12,.095,b.h);
        }
        for(let xx=b.tileX+.35;xx<b.tileX+b.w;xx+=.73)
          p.box(0x859a9f,xx,h*.54,b.tileY+b.h+.11,.035,h*.86,.2);
      } else if(b.zoneId==="education"||b.zoneId==="hub") {
        // Warm masonry piers and deep window surrounds.
        for(let xx=b.tileX+.15;xx<b.tileX+b.w;xx+=1.46) {
          p.box(0xb59a7a,xx,h/2+.15,b.tileY+b.h+.1,.16,h,.2);
          p.box(0xc4ad8e,xx,h+.08,b.tileY+b.h+.1,.24,.15,.24);
        }
      } else if(b.zoneId==="arcade"||b.zoneId==="hobbies") {
        p.box(0x564c69,x,1.28,b.tileY+b.h+.11,b.w,.17,.23);
        for(let xx=b.tileX+.4;xx<b.tileX+b.w;xx+=1.46)
          p.add("round",accent,xx,1.27,b.tileY+b.h+.24,.46,.08,.045);
      } else if(b.zoneId==="projects") {
        for(let xx=b.tileX+.2;xx<b.tileX+b.w;xx+=1.46)
          p.box(0xb9aaa1,xx,h/2+.14,b.tileY+b.h+.12,.21,h-.12,.26);
      }
      if(b.zoneId==="contact") {
        // Canvas storefront canopy with a scalloped edge above the cafe entrance.
        p.add("round",0x496b59,doorX,1.43,doorZ+.18,2.05,.16,1.08);
        for(let n=0;n<8;n++) {
          const xx=doorX-.89+n*.255;
          p.add("round",n%2?0xd7c49d:0x53745e,xx,1.52,doorZ+.2,.25,.055,.99);
          p.add("sphere",n%2?0xd7c49d:0x53745e,xx,1.4,doorZ+.7,.25,.22,.09);
        }
      }
      p.box(accent,b.doorX+.5,.015,b.doorY+.5,.95,.03,.65); this.label(b.label,x,h+.9,z,accent);
    }
    for (const prop of map.props) {
      const x=prop.tileX+.5,z=prop.tileY+.5,k=prop.kind;
      if(k==="tree") p.tree(x,z);
      else if(k==="flower") p.flowers(x,z);
      else if(k==="bush"||k==="lilypad") {
        p.add("sphere",0x528746,x,.17,z,.64,.35,.64);
        if(k==="bush") p.add("sphere",0x709b4f,x-.12,.29,z,.4,.25,.4);
      }
      else if(k==="bench") p.bench(x,z);
      else if(k.startsWith("parked")) p.car(x,z,k.includes("taxi")?0xe9ad3c:0x5e91a6,k.includes("taxi")?1:0);
      else if(k==="lamp") p.streetLamp(x,z);
      else if(k==="traffic") {
        p.add("cylinder",metal,x,.65,z,.1,1.3,.1);
        p.add("round",dark,x,1.28,z,.28,.64,.25);
        for(let i=0;i<3;i++) p.add("sphere",[0xd95b50,0xe3b759,0x60bd81][i],x,1.48-i*.19,z+.13,.12,.12,.07);
      }
      else if(k.includes("fence")||k.includes("pillar")) p.box(metal,x,.28,z,.95,.55,.11);
      else p.furniture(k,x,z,0x5da5ad);
    }
    const f=map.fountain,x=f.centerTileX,z=f.centerTileY;
    p.add("cylinder",0xb5ac98,x,.16,z,5.4,.32,3.6); p.add("cylinder",0x55aabd,x,.33,z,4.9,.08,3.1);
    p.add("cylinder",0xb5ac98,x,.75,z,.47,.9,.47); p.add("cylinder",0x55aabd,x,1.19,z,1.7,.15,1.3);
    this.fountainCenter={x,z};
    this.fountain=new THREE.InstancedMesh(this.geometry.sphere,this.fountainMaterial,36);
    this.fountain.frustumCulled=false; this.statics.add(this.fountain);
    this.batch(p,this.statics);
  }
  private interior(zone: ZoneId,floor: number) {
    const bp=INTERIORS[zone],fl=floor===2&&bp.upperFloor?bp.upperFloor:bp,p=new Parts();
    for(const wall of designWalls(zone,floor===2?2:1)) {
      const horizontal=wall.axis==="x", x=wall.x+(horizontal?wall.length/2:.5),
        z=wall.y+(horizontal?.5:wall.length/2), w=horizontal?wall.length:.12,d=horizontal?.12:wall.length;
      const h=wall.height, base=wall.finish==="oak"?wood:wall.finish==="slate"?dark:0x74a7b0;
      p.box(metal,x,.06,z,w+.03,.12,d+.03);
      if(wall.finish==="glass") {
        const pane=new THREE.InstancedMesh(this.geometry.box,this.glazing,1);
        const transform=new THREE.Object3D();
        transform.position.set(x,h/2,z); transform.scale.set(w,h,d);
        transform.updateMatrix(); pane.setMatrixAt(0,transform.matrix);
        pane.renderOrder=2; this.statics.add(pane);
      } else p.box(base,x,h/2,z,w,h,d);
      p.box(metal,x,h,z,w+.04,.065,d+.04);
      if(wall.finish==="glass") {
        for(let i=0;i<=wall.length;i++) {
          const xx=horizontal?wall.x+i:x,zz=horizontal?z:wall.y+i;
          p.box(metal,xx,h/2,zz,.065,h,.065);
        }
      }
    }
    if(zone==="work"&&floor===2) {
      // Conference display, suspended projector and table microphones.
      p.box(dark,21.5,1.22,3.59,2.3,1.15,.13);
      p.box(0x438b9d,21.5,1.23,3.68,2.05,.91,.06);
      for(let i=0;i<4;i++) p.box(0x9ed9d5,20.8+i*.44,1.13+i*.07,3.72,.23,.35+i*.12,.03);
      p.box(metal,21.5,2.06,5.5,.12,.34,.12);
      p.add("round",0xd6dce0,21.5,1.87,5.5,.64,.21,.43);
      p.add("cylinder",glass,21.5,1.85,5.72,.14,.12,.14);
      for(const dx of [-.7,0,.7]) {
        p.box(dark,21.5+dx,.72,6.5,.18,.05,.12);
        p.box(metal,21.5+dx,.82,6.5,.035,.2,.035);
      }
      // Manager's desk accessories and individually colored cubicle panels.
      p.box(0xe2c99c,5.7,.68,5.6,.3,.045,.37);
      p.add("cylinder",0xe8d9bd,4.3,.75,5.45,.16,.18,.16);
      // Desk lamp and a document tray, positioned on the manager's worktop.
      p.add("cylinder",metal,4.35,.68,5.2,.23,.055,.23);
      p.add("cylinder",metal,4.35,.87,5.2,.045,.38,.045);
      p.add("cone",0xd8b779,4.35,1.07,5.2,.31,.18,.31);
      p.box(0x6e5848,5.7,.7,5.25,.35,.1,.31);
      p.box(0xe2d4bc,5.7,.76,5.25,.3,.025,.26);

    }
    if(zone==="contact") {
      // Back bar, espresso group heads, pastry display and menu boards.
      p.box(wood,10.5,.48,3.1,8,.96,.72);
      p.box(0xddd0b5,10.5,.98,3.1,8.1,.14,.83);
      p.add("round",metal,8.3,1.28,3.1,1.1,.5,.66);
      for(const dx of [-.28,.28]) {
        p.add("cylinder",dark,8.3+dx,1.06,3.35,.18,.16,.18);
        p.add("cylinder",0xf3dfbd,8.3+dx,1.08,3.53,.14,.16,.14);
      }
      p.box(dark,12.3,1.23,3.1,1.55,.35,.6);
      p.box(glass,12.3,1.45,3.1,1.55,.08,.6);
      for(let i=0;i<4;i++) p.add("sphere",0xb97940,11.8+i*.32,1.4,3.1,.25,.17,.32);
      p.box(dark,10.5,1.85,.46,5.1,.87,.12);
      // Coffee grinder, steam pitcher and a clear pickup area on the back bar.
      p.add("taper",dark,9.65,1.23,3.1,.34,.47,.34);
      p.add("cylinder",0x836140,9.65,1.55,3.1,.3,.27,.3);
      p.add("cylinder",metal,10.35,1.2,3.1,.2,.37,.2);
      p.add("round",metal,10.49,1.23,3.1,.09,.22,.1);
      p.box(0x9b7754,14.6,1.08,3.1,.95,.1,.6);
      for(let i=0;i<3;i++) {
        p.add("cylinder",0xe2d4b7,14.28+i*.3,1.25,3.1,.19,.26,.19);
        p.add("cylinder",0xa48868,14.28+i*.3,1.385,3.1,.13,.02,.13);
      }
      // Pendant shades align over the service counter.
      for(const x of [8.7,11.5,14.3]) {
        p.add("cylinder",0x554f45,x,2.35,4.4,.045,.65,.045);
        p.add("cone",0x53705b,x,2.03,4.4,.48,.28,.48);
        p.add("sphere",0xf1d59c,x,1.9,4.4,.24,.12,.24);
      }
      for(let i=0;i<3;i++) {
        p.box(0xe1c394,8.8+i*1.65,2.12,.54,1.18,.055,.025);
        for(let j=0;j<3;j++) p.box(0xaac6b7,8.8+i*1.65,1.94-j*.16,.54,.91,.025,.025);
      }
    }
    p.box(dark,bp.cols/2,-.29,bp.rows/2,bp.cols+.16,.27,bp.rows+.16);
    p.box(hex(bp.accent),bp.cols/2,-.32,bp.rows+.07,bp.cols+.15,.045,.045);
    this.roomShadow=new THREE.Mesh(this.shadowGeo,this.shadowMat);
    this.roomShadow.rotation.x=-Math.PI/2;
    this.roomShadow.position.set(bp.cols/2,-.44,bp.rows/2);
    this.roomShadow.scale.set(bp.cols+5,bp.rows+5,1);
    this.statics.add(this.roomShadow);
    for(let z=0;z<bp.rows;z++) for(let x=0;x<bp.cols;x++)
      p.box((x+z)%2?bp.floorHex:new THREE.Color(bp.floorHex).lerp(new THREE.Color(bp.floorAltHex),.26).getHex(),x+.5,-.08,z+.5,1,.16,1);
    p.box(bp.wallHex,bp.cols/2,1.35,.18,bp.cols,2.7,.36);
    p.box(bp.wallTopHex,bp.cols/2,2.73,.18,bp.cols+.1,.14,.44);
    for(const x of [.16,bp.cols-.16]) p.box(bp.wallHex,x,.42,bp.rows/2,.32,.84,bp.rows);
    for(let x=2;x<bp.cols-1;x+=3) {
      if(bp.theme==="library") {
        p.box(wood,x,1.4,.41,2.15,2.2,.16);
        for(let row=0;row<3;row++) for(let col=0;col<7;col++) {
          const h=.38+(col%3)*.06;
          p.box([0x8e624f,0x537b7b,0xc69e5b,0x746284][(col+row)%4],
            x-.84+col*.28,.62+row*.64+h/2,.52,.2,h,.13);
        }
      } else if(bp.theme==="arcade"||bp.theme==="cyber"||bp.theme==="gallery") {
        p.box(dark,x,1.65,.4,2.15,1.4,.13);
        p.box(hex(bp.accent),x,1.65,.49,1.94,1.18,.04);
        for(let n=0;n<3;n++) p.box(metal,x-.58+n*.58,1.65,.52,.34,.63,.025);
      } else {
        p.box(metal,x,1.65,.39,2.1,1.3,.09); p.box(glass,x,1.65,.45,1.9,1.08,.04);
        p.box(metal,x,1.65,.48,.04,1.12,.04);
        p.box(0x8ebec6,x-.61,1.76,.485,.06,.77,.025);
      }
      p.box(metal,x,2.5,.45,1.08,.1,.19);
      p.box(0xf2d49a,x,2.44,.52,.84,.055,.14);
    }
    p.roomFinish(zone,floor,bp.cols,bp.rows);
    this.label(fl.title,bp.cols/2,3.25,.2,hex(bp.accent));
    // Baseboards, wall panels and inlaid floor borders.
    p.box(metal,bp.cols/2,.13,.4,bp.cols-.3,.22,.09);
    for(const xx of [.34,bp.cols-.34]) p.box(metal,xx,.12,bp.rows/2,.08,.2,bp.rows-.3);
    p.box(bp.rugHex,bp.cols/2,.007,bp.rows-2.1,2.1,.014,2.2);
    for(let xx=1;xx<bp.cols-1;xx+=2) {
      p.box(bp.wallTopHex,xx,.64,.4,1.55,.55,.1);
      p.box(hex(bp.accent),xx,.4,.46,1.4,.045,.055);
    }
    // Flush floor strips and small inset lights follow the room perimeter.
    for(const zz of [.8,bp.rows-.7]) {
      p.box(bp.wallTopHex,bp.cols/2,.008,zz,bp.cols-1,.016,.035);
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
      this.actorShadows=new THREE.InstancedMesh(this.shadowGeo,this.shadowMat,this.capacity);
      this.actorShadows.frustumCulled=false; this.actors.add(this.actorShadows);
      for(const shape of shapes) {
        const mesh=new THREE.InstancedMesh(this.geometry[shape],this.material,this.capacity*24);
        mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); mesh.frustumCulled=false;
        this.actors.add(mesh); this.batches.set(shape,mesh);
      }
    }
    const counts: Record<Shape,number>={box:0,round:0,sphere:0,cylinder:0,cone:0,taper:0,capsule:0,cab:0},m=new THREE.Object3D();
    const dt=this.lastMotionTime?Math.min(.06,Math.max(.001,(t-this.lastMotionTime)/1000)):1/60;
    this.lastMotionTime=t;
    const blend=1-Math.exp(-18*dt);
    people.forEach((p,i) => {
      const person=i?s.people[i-1]:undefined, design=person?.design;
      const facing=design?.facing ?? (i===0?s.player.facing:p.key), angle=facing.includes("up")?Math.PI:facing.includes("left")?-Math.PI/2:facing.includes("right")?Math.PI/2:0;
      const tx=p.x/TILE_SIZE,tz=p.y/TILE_SIZE;
      let state=this.motion[i];
      if(!state || Math.hypot(state.x-tx,state.z-tz)>2) {
        state={x:tx,z:tz,angle,phase:i*.83,stride:0}; this.motion[i]=state;
      }
      const distance=Math.hypot(tx-state.x,tz-state.z);
      const moving=distance>.006;
      state.x+=(tx-state.x)*blend; state.z+=(tz-state.z)*blend;
      const turn=Math.atan2(Math.sin(angle-state.angle),Math.cos(angle-state.angle));
      state.angle+=turn*(1-Math.exp(-14*dt));
      state.stride+=(Number(moving)-state.stride)*(1-Math.exp(-12*dt));
      state.phase+=dt*(moving?10:2.2);
      const sin=Math.sin(state.angle),cos=Math.cos(state.angle),x=state.x,z=state.z;
      const gait=Math.sin(state.phase)*state.stride;
      const bob=(Math.abs(Math.cos(state.phase))*.035)*state.stride;
      const add=(shape:Shape,col:number,dx:number,y:number,dz:number,a:number,b:number,c:number,tilt=0) => {
        const mesh=this.batches.get(shape)!,n=counts[shape]++;
        m.position.set(x+dx*cos+dz*sin,y+.02+bob,z-dx*sin+dz*cos);
        m.rotation.set(tilt,state.angle,0,"YXZ"); m.scale.set(a,b,c);
        m.updateMatrix(); mesh.setMatrixAt(n,m.matrix); mesh.setColorAt(n,new THREE.Color(col));
      };
      const shirt=i===0?0x267ab1:person?.color?hex(person.color):[0xb86b4c,0x527f82,0x8973a5,0x71884b][i%4];
      const seated=!!design?.seated, lower=seated?.28:0;
      const identity=Array.from(person?.id||"hero").reduce((n,c)=>n+c.charCodeAt(0),0);
      const skin=[0xc68d67,0xa96e4d,0xe2aa80,0x87583f][identity%4];
      const hair=[0x302c31,0x49352b,0x242c37,0x614535][identity%4];
      const pants=[0x34485d,0x424755,0x45584f,0x554b4b][identity%4];
      const shoe=[0x39343a,0x74533f,0x343f4b][identity%3];
      const breathe=Math.sin(t*.002+identity)*.012*(1-state.stride);
      if(seated) {
        add("round",wood,0,.38,-.11,.64,.12,.58);
        add("round",wood,0,.63,-.34,.62,.45,.1);
        for(const side of [-1,1]) {
          add("box",metal,side*.23,.2,-.16,.07,.38,.08);
          add("round",dark,side*.12,.42,.19,.18,.18,.43);
          add("round",dark,side*.12,.23,.37,.17,.37,.17);
          add("round",0x28313a,side*.12,.08,.43,.19,.12,.28);
        }
      } else for(const side of [-1,1]) {
        const swing=side*gait*.72, dx=side*.12;
        add("capsule",pants,dx,.48-Math.cos(swing)*.17,-Math.sin(swing)*.17,.19,.36,.2,swing);
        add("capsule",pants,dx,.48-Math.cos(swing)*.37,-Math.sin(swing)*.37,.16,.27,.17,swing);
        const fy=.48-Math.cos(swing)*.43, fz=.055-Math.sin(swing)*.43;
        add("round",0xb5a894,dx,fy-.047,fz,.19,.045,.31,swing);
        add("round",shoe,dx,fy,fz,.19,.12,.3,swing);
      }
      const activity=design?.activity;
      for(const side of [-1,1]) {
        const taskMotion=activity==="typing"||activity==="sketching"||activity==="research"||
          activity==="notes"||activity==="coffee"||activity==="playing"
          ?Math.sin(t*(activity==="typing"?.012:.004)+identity+side*2)*(activity==="typing"?.19:.13):0;
        const gesture=(activity==="presenting"||activity==="conversation"||activity==="reception")&&side===1
          ? .32+Math.sin(t*.003+identity)*.27:0;
        const arm=seated?-.73+taskMotion+gesture:gesture-side*gait*.65;
        const sx=side*.255, sy=.85-lower+breathe;
        add("capsule",shirt,sx,sy-Math.cos(arm)*.12,-Math.sin(arm)*.12,.16,.27,.17,arm);
        const elbowY=sy-Math.cos(arm)*.23, elbowZ=-Math.sin(arm)*.23;
        const fore=seated?-1.12+taskMotion:arm-.12;
        add("capsule",skin,sx,elbowY-Math.cos(fore)*.095,elbowZ-Math.sin(fore)*.095,.115,.22,.12,fore);
        add("sphere",skin,sx,elbowY-Math.cos(fore)*.2,elbowZ-Math.sin(fore)*.2,.13,.15,.13);
      }
      // Tapered clothing, rounded shoulders and a visible neck soften the silhouette.
      add("taper",shirt,0,.69-lower+breathe,0,.47,.43,.3);
      add("sphere",shirt,0,.86-lower+breathe,0,.48,.19,.29);
      add("cylinder",skin,0,.94-lower+breathe,0,.14,.17,.14);
      add("sphere",skin,0,1.13-lower+breathe,.015,.4,.43,.39);
      for(const dx of [-.2,.2]) add("sphere",skin,dx,1.12-lower+breathe,0,.075,.13,.08);
      add("sphere",hair,0,1.31-lower+breathe,-.025,.42,.22,.41);
      add("sphere",hair,0,1.2-lower+breathe,-.155,.36,.29,.15);
      if(identity%3===0) {
        add("sphere",hair,-.035,1.29-lower+breathe,.135,.29,.13,.16);
        add("sphere",hair,0,1.16-lower+breathe,-.22,.23,.24,.17);
      } else if(identity%3===1) {
        add("sphere",hair,.105,1.28-lower+breathe,.12,.2,.14,.18);
      } else {
        for(let n=0;n<3;n++) add("sphere",hair,-.12+n*.12,1.32-lower+breathe,.08,.16,.14,.2);
      }
      // Small facial features remain legible at the game's orthographic scale.
      for(const dx of [-.083,.083]) {
        add("sphere",0x302d31,dx,1.15-lower+breathe,.192,.047,.059,.035);
        add("sphere",hair,dx,1.205-lower+breathe,.184,.085,.024,.035);
      }
      add("sphere",skin,0,1.095-lower+breathe,.211,.075,.085,.075);
      add("sphere",0x9b594c,0,1.035-lower+breathe,.187,.087,.025,.025);
      if(identity%2===0) {
        for(const dx of [-.075,.075]) add("round",0xd5c5aa,dx,.89-lower+breathe,.115,.08,.1,.045);
      }
      add("taper",pants,0,.475-lower,0,.43,.15,.29);
      if(identity%3===1) {
        add("round",0xb9aa91,0,.74-lower+breathe,.148,.035,.3,.023);
        for(const y of [.65,.75,.85]) add("sphere",0xe1c99c,0,y-lower+breathe,.164,.035,.035,.025);
      } else if(identity%3===2) {
        add("round",0x647b87,0,.82-lower+breathe,-.19,.28,.32,.12);
      }
      if(design?.accessory==="glasses") {
        for(const dx of [-.095,.095]) add("box",dark,dx,1.15-lower+breathe,.21,.15,.065,.035);
      }
      if(design?.accessory==="headphones") {
        for(const dx of [-.21,.21]) add("round",metal,dx,1.15-lower+breathe,0,.09,.18,.17);
      }
      if(design?.accessory==="apron") add("round",0x355e54,0,.66-lower,.15,.36,.44,.05);
      if(design?.activity==="reading"||design?.activity==="notes"||design?.activity==="sketching")
        add("box",0xe8d6aa,0,.65-lower,.38,.39,.055,.29);
      if(design?.activity==="coffee")
        add("cylinder",0xe8d6aa,.27,.61-lower,.36,.15,.2,.15);
      if(!i) add("round",0xe5ab53,0,.73,-.19,.31,.35,.15);
      if(this.actorShadows) {
        m.position.set(x,.03,z); m.rotation.set(-Math.PI/2,0,0); m.scale.set(.75,.65,1);
        m.updateMatrix(); this.actorShadows.setMatrixAt(i,m.matrix);
      }
    });
    this.motion.length=people.length;
    if(this.actorShadows) { this.actorShadows.count=people.length; this.actorShadows.instanceMatrix.needsUpdate=true; }
    this.batches.forEach((mesh,shape) => {
      mesh.count=counts[shape]; mesh.instanceMatrix.needsUpdate=true; if(mesh.instanceColor) mesh.instanceColor.needsUpdate=true;
    });
  }
  render(s: Snapshot,t: number) {
    const key=s.zone?s.zone+":"+s.floor:"world";
    if(key!==this.key) {
      this.key=key; this.fountain=null; this.roomShadow=null; this.motes=null; this.motion=[]; this.lastMotionTime=0; this.clear(this.statics); this.clear(this.cars); this.carModels=[];
      this.labels.forEach(x=>x.dispose()); this.labels=[];
      if(s.zone) this.interior(s.zone,s.floor||1); else this.world();
      this.motes=new THREE.InstancedMesh(this.geometry.sphere,this.material,s.zone?0:24);
      this.motes.frustumCulled=false;
      for(let i=0;i<24;i++) this.motes.setColorAt(i,new THREE.Color(i%2?0xf3d28f:0xa4d8bc));
      this.statics.add(this.motes);
    }
    if(t-this.last<(this.width<768?24:15)) return; this.last=t;
    const night=document.documentElement.dataset.theme==="dark";
    this.sun.intensity=night?.65:2.2; this.ambient.intensity=night?1.05:1.8;
    if(s.zone) this.scene.background=night?this.backdropNight:this.backdrop;
    else {
      if(!(this.scene.background instanceof THREE.Color)) this.scene.background=new THREE.Color();
      this.scene.background.setHex(night?0x17253b:0xa8d7e7);
    }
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
    if(this.motes) {
      const m=new THREE.Object3D(),bp=s.zone?INTERIORS[s.zone]:null;
      for(let i=0;i<this.motes.count;i++) {
        const x=bp?1+(i*7.31)%(bp.cols-2):23.5+(i*1.37)%16;
        const z=bp?1+(i*5.73)%(bp.rows-2):17.5+(i*2.13)%13;
        const t0=t*.00055+i*2.4;
        m.position.set(x+Math.sin(t0*2)*.22,.45+(i%5)*.17+Math.sin(t0*3)*.14,z+Math.cos(t0*2)*.22);
        const size=bp?.022:.05;
        m.scale.set(size,size,size);m.updateMatrix();this.motes.setMatrixAt(i,m.matrix);
      }
      this.motes.instanceMatrix.needsUpdate=true;
    }
    if(this.fountain) {
      const m=new THREE.Object3D();
      for(let i=0;i<36;i++) {
        const phase=(t*.00065+i/36)%1,angle=i*2.39996,r=phase*1.48;
        m.position.set(this.fountainCenter.x+Math.cos(angle)*r,1.22+Math.sin(phase*Math.PI)*.9,this.fountainCenter.z+Math.sin(angle)*r*.67);
        m.scale.set(.065,.13,.065); m.updateMatrix(); this.fountain.setMatrixAt(i,m.matrix);
      }
      this.fountain.instanceMatrix.needsUpdate=true;
    }
    const cars=s.cars||[];
    while(this.carModels.length<cars.length) {
      const g=new THREE.Group(),p=new Parts(); p.car(0,0,[0xe4ad42,0x4c9d9d,0x697caf,0xa75d4f][this.carModels.length%4],this.carModels.length%3);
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
    this.glazing.dispose(); this.backdrop.dispose(); this.backdropNight.dispose(); this.fountainMaterial.dispose(); this.shadowGeo.dispose(); this.shadowTex.dispose(); this.shadowMat.dispose(); this.material.dispose(); this.renderer.dispose();
  }
}
