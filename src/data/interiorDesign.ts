import type { ZoneId } from "@/data/portfolio";

// Coordinates are tile indices. Wall segments leave deliberate openings for circulation.
export type DesignWall = { x:number; y:number; length:number; axis:"x"|"y"; finish:"glass"|"oak"|"slate"; height:number; solid:boolean };
const wall=(x:number,y:number,length:number,axis:"x"|"y",finish:DesignWall["finish"],height:number,solid=true):DesignWall =>
  ({x,y,length,axis,finish,height,solid});

export const DESIGN_WALLS: Partial<Record<ZoneId, Partial<Record<1|2,DesignWall[]>>>> = {
  work: { 2: [
    wall(3,3,5,"x","oak",1.8), wall(3,4,3,"y","glass",1.65),
    wall(8,4,3,"y","glass",1.65), wall(3,7,3,"x","glass",1.2),
    wall(18,3,7,"x","slate",1.9), wall(18,4,4,"y","glass",1.65),
    wall(25,4,4,"y","glass",1.65), wall(19,8,4,"x","glass",1.15),
  ] },
  contact: { 1: [wall(7,6,5,"x","oak",.75),wall(15,4,6,"x","glass",.9)] },
  projects: { 1: [wall(3,4,3,"y","glass",1.35),wall(23,4,3,"y","glass",1.35)] },
  arcade: { 1: [wall(3,7,5,"x","slate",.36,false),wall(18,7,5,"x","slate",.36,false)] },
  education: { 2: [wall(10,3,3,"y","oak",1.5),wall(15,8,3,"y","oak",1.5)] },
  hobbies: { 1: [wall(2,7,5,"x","oak",.3,false),wall(19,7,5,"x","oak",.3,false)] },
  skills: { 1: [wall(2,4,3,"y","glass",1.3),wall(25,4,3,"y","glass",1.3)] },
  hub: { 1: [wall(2,4,3,"y","oak",1.15),wall(21,4,3,"y","oak",1.15)] },
};

export type Activity = "reception"|"typing"|"sketching"|"research"|"monitoring"|"presenting"|"notes"|"coffee"|"reading"|"conversation"|"playing"|"curating"|"walking";
export type PersonDesign = { activity:Activity; seated:boolean; facing:"up"|"down"|"left"|"right"; accessory?:"glasses"|"headphones"|"apron"|"badge" };
const profiles: Record<string,PersonDesign> = {
  "work-receptionist":{activity:"reception",seated:false,facing:"down",accessory:"badge"},
  "work-visitor":{activity:"conversation",seated:true,facing:"right"},
  "work-lead":{activity:"notes",seated:true,facing:"down",accessory:"glasses"},
  "work-dev-1":{activity:"typing",seated:true,facing:"up",accessory:"headphones"},
  "work-dev-2":{activity:"sketching",seated:true,facing:"up",accessory:"glasses"},
  "work-ai-1":{activity:"research",seated:true,facing:"up",accessory:"headphones"},
  "work-qa-1":{activity:"monitoring",seated:true,facing:"up",accessory:"badge"},
  "work-conf-1":{activity:"presenting",seated:false,facing:"right",accessory:"badge"},
  "work-conf-2":{activity:"notes",seated:true,facing:"down",accessory:"glasses"},
  "work-conf-3":{activity:"research",seated:true,facing:"up"},
  "work-coffee":{activity:"coffee",seated:false,facing:"up"},
  "contact-barista":{activity:"coffee",seated:false,facing:"down",accessory:"apron"},
  "cafe-waiter":{activity:"reception",seated:false,facing:"right",accessory:"apron"},
  "cafe-worker-1":{activity:"typing",seated:true,facing:"up",accessory:"headphones"},
  "cafe-worker-2":{activity:"sketching",seated:true,facing:"up",accessory:"glasses"},
  "cafe-guest-1":{activity:"conversation",seated:true,facing:"right"},
  "cafe-guest-2":{activity:"conversation",seated:true,facing:"left",accessory:"glasses"},
  "cafe-reader":{activity:"reading",seated:true,facing:"up",accessory:"glasses"},
  "lib-reader-1":{activity:"reading",seated:true,facing:"right",accessory:"glasses"},
  "lib-reader-2":{activity:"notes",seated:true,facing:"left"},
  "lib-reader-3":{activity:"research",seated:true,facing:"right",accessory:"glasses"},
  "edu-guide":{activity:"presenting",seated:false,facing:"down",accessory:"badge"},
  "skills-architect":{activity:"monitoring",seated:false,facing:"down",accessory:"glasses"},
  "proj-curator":{activity:"curating",seated:false,facing:"down",accessory:"badge"},
  "arcade-insider":{activity:"playing",seated:false,facing:"up",accessory:"headphones"},
  "chai-host-inside":{activity:"coffee",seated:false,facing:"down"},
};
export function personDesign(id:string, role:string, facing?:string):PersonDesign {
  return profiles[id] ?? additionalProfiles[id] ?? {activity:"conversation",seated:false,
    facing:facing==="up"||facing==="left"||facing==="right"?facing:"down",
    accessory:role.toLowerCase().includes("guide")?"badge":undefined};
}
export function designWalls(zone:ZoneId,floor:1|2) { return DESIGN_WALLS[zone]?.[floor] ?? []; }

const additionalProfiles: Record<string,PersonDesign> = {
  "about-reader":{activity:"reading",seated:true,facing:"up",accessory:"glasses"},
  "about-visitor":{activity:"reading",seated:false,facing:"up"},
  "facts-reader":{activity:"reading",seated:false,facing:"up",accessory:"glasses"},
  "about-guest":{activity:"conversation",seated:true,facing:"left"},
  "work-display-reader":{activity:"reading",seated:false,facing:"up"},
  "work-lobby-guide":{activity:"reception",seated:false,facing:"down",accessory:"badge"},
  "skills-reader":{activity:"research",seated:false,facing:"up",accessory:"glasses"},
  "skills-analyst":{activity:"monitoring",seated:false,facing:"up",accessory:"headphones"},
  "proj-reviewer":{activity:"research",seated:false,facing:"up",accessory:"glasses"},
  "proj-builder":{activity:"notes",seated:false,facing:"up"},
  "arcade-snake-player":{activity:"playing",seated:false,facing:"up"},
  "arcade-shooter-player":{activity:"playing",seated:false,facing:"up",accessory:"headphones"},
  "arcade-platform-player":{activity:"playing",seated:false,facing:"up"},
  "edu-student":{activity:"reading",seated:false,facing:"up"},
  "lib-notes":{activity:"notes",seated:true,facing:"up",accessory:"glasses"},
  "hob-listener":{activity:"playing",seated:false,facing:"up",accessory:"headphones"},
  "hob-player":{activity:"playing",seated:false,facing:"up"},
  "hob-film":{activity:"conversation",seated:false,facing:"up"},
};
