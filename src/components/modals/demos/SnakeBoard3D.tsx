"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
type Cell = { x:number; y:number };
type Board = { draw:()=>void; update:(s:Cell[],f:Cell)=>void; dispose:()=>void };
export default function SnakeBoard3D({snake,food,cols,rows}:{snake:Cell[];food:Cell;cols:number;rows:number}) {
  const host=useRef<HTMLDivElement>(null), board=useRef<Board|null>(null);
  useEffect(()=>{
    const el=host.current;if(!el)return;
    let renderer:THREE.WebGLRenderer;
    try {renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:"low-power"});} catch{return;}
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.25));el.appendChild(renderer.domElement);
    renderer.domElement.style.cssText="width:100%;height:100%;display:block";
    const scene=new THREE.Scene();scene.background=new THREE.Color(0x102535);
    const camera=new THREE.OrthographicCamera(-1,1,1,-1,.1,100);
    camera.position.set(0,24,19);camera.lookAt(0,0,0);
    const tile=new THREE.BoxGeometry(.98,.12,.98), tileMat=new THREE.MeshStandardMaterial({roughness:.8});
    const tiles=new THREE.InstancedMesh(tile,tileMat,cols*rows),dummy=new THREE.Object3D();
    for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
      dummy.position.set(x-(cols-1)/2,-.06,y-(rows-1)/2);dummy.updateMatrix();
      tiles.setMatrixAt(y*cols+x,dummy.matrix);tiles.setColorAt(y*cols+x,new THREE.Color((x+y)%2?0x294657:0x304e5e));
    }
    const segment=new RoundedBoxGeometry(.88,.76,.88,2,.16),segmentMat=new THREE.MeshStandardMaterial({roughness:.36});
    const body=new THREE.InstancedMesh(segment,segmentMat,cols*rows);body.frustumCulled=false;
    const foodGeo=new THREE.SphereGeometry(.36,16,12),foodMat=new THREE.MeshStandardMaterial({color:0xf26378,roughness:.3});
    const berry=new THREE.Mesh(foodGeo,foodMat);
    const baseGeo=new THREE.BoxGeometry(cols+.25,.3,rows+.25),baseMat=new THREE.MeshStandardMaterial({color:0x172c3a});
    const base=new THREE.Mesh(baseGeo,baseMat);base.position.y=-.27;
    const sun=new THREE.DirectionalLight(0xffe5bf,2.3);sun.position.set(5,14,8);
    scene.add(tiles,body,berry,base,sun,new THREE.HemisphereLight(0xcceaff,0x496078,1.8));
    const draw=()=>renderer.render(scene,camera);
    const resize=()=>{
      const w=Math.max(1,el.clientWidth),h=Math.max(1,el.clientHeight),aspect=w/h,span=Math.max(rows*.68+1.5,(cols+1.5)/aspect);
      camera.left=-span*aspect/2;camera.right=span*aspect/2;camera.top=span/2;camera.bottom=-span/2;
      camera.updateProjectionMatrix();renderer.setSize(w,h,false);draw();
    };
    const update=(s:Cell[],f:Cell)=>{
      body.count=s.length;s.forEach((c,i)=>{
        dummy.position.set(c.x-(cols-1)/2,.38,c.y-(rows-1)/2);dummy.updateMatrix();body.setMatrixAt(i,dummy.matrix);
        body.setColorAt(i,new THREE.Color(i?0x74c5a5:0xd8ff85));
      });
      body.instanceMatrix.needsUpdate=true;if(body.instanceColor)body.instanceColor.needsUpdate=true;
      berry.position.set(f.x-(cols-1)/2,.36,f.y-(rows-1)/2);draw();
    };
    const observer=new ResizeObserver(resize);observer.observe(el);resize();
    board.current={draw,update,dispose:()=>{
      observer.disconnect();renderer.domElement.remove();renderer.dispose();tiles.dispose();body.dispose();
      [tile,segment,foodGeo,baseGeo].forEach(g=>g.dispose());[tileMat,segmentMat,foodMat,baseMat].forEach(m=>m.dispose());
    }};
    return()=>{board.current?.dispose();board.current=null;};
  },[cols,rows]);
  useEffect(()=>{board.current?.update(snake,food);},[snake,food,cols,rows]);
  return <div ref={host} className="absolute inset-0" role="img" aria-label="3D snake board" />;
}
