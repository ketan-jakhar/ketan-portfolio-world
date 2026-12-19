import type Phaser from "phaser";

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  ctx.imageSmoothingEnabled = false;
  return [canvas, ctx];
}

function register(scene: Phaser.Scene, key: string, canvas: HTMLCanvasElement) {
  if (scene.textures.exists(key)) return;
  scene.textures.addCanvas(key, canvas);
}

function px(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

/** Crisp pixel avatar bust of Ketan for the GTA Top-Left HUD. */
export function generateAvatarDataUrl(): string {
  const [c, ctx] = makeCanvas(24, 24);
  px(ctx, 0, 0, 24, 24, "#0f172a");
  px(ctx, 0, 17, 24, 7, "#1e293b");
  px(ctx, 3, 2, 18, 18, "#1e293b");
  px(ctx, 4, 3, 16, 16, "#28354c");
  // Dark hoodie with cyan & amber accent
  px(ctx, 4, 17, 16, 7, "#0f172a");
  px(ctx, 6, 16, 12, 8, "#1e293b");
  px(ctx, 8, 16, 8, 2, "#38bdf8");
  px(ctx, 10, 18, 4, 6, "#0ea5e9");
  // Neck & face
  px(ctx, 10, 14, 4, 3, "#d69e72");
  px(ctx, 7, 7, 10, 8, "#eab68a");
  px(ctx, 8, 6, 8, 9, "#f0c097");
  px(ctx, 7, 12, 1, 2, "#d69e72");
  px(ctx, 16, 12, 1, 2, "#d69e72");
  // Hair
  px(ctx, 6, 5, 12, 3, "#1f1d2b");
  px(ctx, 7, 3, 10, 3, "#1f1d2b");
  px(ctx, 6, 7, 2, 3, "#1f1d2b");
  px(ctx, 16, 7, 2, 2, "#1f1d2b");
  px(ctx, 9, 4, 3, 1, "#3f3856");
  // Eyes & smile
  px(ctx, 9, 9, 2, 1, "#1f1d2b");
  px(ctx, 13, 9, 2, 1, "#1f1d2b");
  px(ctx, 9, 10, 2, 2, "#0f172a");
  px(ctx, 13, 10, 2, 2, "#0f172a");
  px(ctx, 9, 10, 1, 1, "#ffffff");
  px(ctx, 13, 10, 1, 1, "#ffffff");
  px(ctx, 10, 13, 4, 1, "#8c4a3c");
  px(ctx, 5, 9, 2, 3, "#38bdf8");
  return c.toDataURL();
}

export function generateWorldTextures(scene: Phaser.Scene) {
  generateTerrainTiles(scene);
  generateBuildingTextures(scene);
  generatePropTextures(scene);
  generatePlayerSprites(scene);
  generateEntityTextures(scene);
}

function generateTerrainTiles(scene: Phaser.Scene) {
  // Bright vibrant city park grass
  const grassPal = ["#58b860", "#51af59", "#62c06a", "#56b55e"];
  grassPal.forEach((base, i) => {
    const [c, ctx] = makeCanvas(16, 16);
    px(ctx, 0, 0, 16, 16, base);
    px(ctx, (i * 5 + 2) % 14, (i * 3 + 3) % 14, 1, 2, "#409848");
    px(ctx, (i * 5 + 3) % 14, (i * 3 + 4) % 14, 1, 1, "#79d880");
    if (i === 2) {
      px(ctx, 10, 5, 2, 2, "#fef9c3");
      px(ctx, 10, 5, 1, 1, "#f59e0b");
    }
    if (i === 3) {
      px(ctx, 4, 11, 2, 2, "#bae6fd");
      px(ctx, 5, 11, 1, 1, "#ffffff");
    }
    register(scene, `tile_grass_${i}`, c);
  });

  // Crisp concrete city sidewalk
  for (let i = 0; i < 2; i++) {
    const [c, ctx] = makeCanvas(16, 16);
    px(ctx, 0, 0, 16, 16, i === 0 ? "#e2e8f0" : "#dbe3ec");
    px(ctx, 0, 0, 16, 1, "#f8fafc");
    px(ctx, 0, 15, 16, 1, "#cbd5e1");
    px(ctx, 0, 0, 1, 16, "#f1f5f9");
    px(ctx, 15, 0, 1, 16, "#cbd5e1");
    px(ctx, 8, 1, 1, 14, "#cbd5e1");
    register(scene, `tile_sidewalk_${i}`, c);
  }

  // City park plaza stone pavers
  for (let i = 0; i < 2; i++) {
    const [c, ctx] = makeCanvas(16, 16);
    px(ctx, 0, 0, 16, 16, i === 0 ? "#efe7dc" : "#e7ddd0");
    px(ctx, 0, 0, 16, 1, "#f8f4ee");
    px(ctx, 0, 15, 16, 1, "#cfc3b4");
    px(ctx, 7, 0, 1, 16, "#d7cbbd");
    px(ctx, 0, 7, 16, 1, "#d7cbbd");
    register(scene, `tile_plaza_${i}`, c);
  }

  // Modern dark asphalt road (Horizontal dashed yellow line!)
  {
    const [c, ctx] = makeCanvas(16, 16);
    px(ctx, 0, 0, 16, 16, "#334155");
    px(ctx, 2, 3, 1, 1, "#475569");
    px(ctx, 11, 12, 1, 1, "#1e293b");
    px(ctx, 0, 0, 16, 1, "#94a3b8"); // crisp curb line
    px(ctx, 2, 15, 5, 1, "#facc15"); // dashed center lane divider
    px(ctx, 10, 15, 5, 1, "#facc15");
    register(scene, "tile_road_h", c);
  }

  // Vertical asphalt road
  {
    const [c, ctx] = makeCanvas(16, 16);
    px(ctx, 0, 0, 16, 16, "#334155");
    px(ctx, 4, 10, 1, 1, "#475569");
    px(ctx, 12, 3, 1, 1, "#1e293b");
    px(ctx, 0, 0, 1, 16, "#94a3b8");
    px(ctx, 15, 2, 1, 5, "#facc15");
    px(ctx, 15, 10, 1, 5, "#facc15");
    register(scene, "tile_road_v", c);
  }

  // Clean intersection asphalt
  {
    const [c, ctx] = makeCanvas(16, 16);
    px(ctx, 0, 0, 16, 16, "#2c384a");
    px(ctx, 5, 6, 1, 1, "#475569");
    px(ctx, 11, 11, 1, 1, "#1e293b");
    register(scene, "tile_intersection", c);
  }

  // Crisp Zebra Crosswalks
  {
    const [c, ctx] = makeCanvas(16, 16);
    px(ctx, 0, 0, 16, 16, "#334155");
    for (let x = 2; x < 15; x += 4) {
      px(ctx, x, 2, 2, 12, "#f8fafc");
    }
    register(scene, "tile_crosswalk_h", c);
  }
  {
    const [c, ctx] = makeCanvas(16, 16);
    px(ctx, 0, 0, 16, 16, "#334155");
    for (let y = 2; y < 15; y += 4) {
      px(ctx, 2, y, 12, 2, "#f8fafc");
    }
    register(scene, "tile_crosswalk_v", c);
  }

  // Cyber Tech Circuit Apron
  for (let i = 0; i < 2; i++) {
    const [c, ctx] = makeCanvas(16, 16);
    px(ctx, 0, 0, 16, 16, "#1e293b");
    px(ctx, 1, 1, 14, 14, i === 0 ? "#263349" : "#222e42");
    px(ctx, 0, 0, 16, 1, "#3b4c6b");
    px(ctx, 0, 0, 1, 16, "#3b4c6b");
    if (i === 1) {
      px(ctx, 3, 8, 10, 1, "#38bdf8");
      px(ctx, 12, 7, 2, 3, "#38bdf8");
    }
    register(scene, `tile_tech_${i}`, c);
  }

  // Wooden pedestrian bridge plank tile
  {
    const [c, ctx] = makeCanvas(16, 16);
    px(ctx, 0, 0, 16, 16, "#92400e");
    for (let x = 0; x < 16; x += 4) {
      px(ctx, x, 1, 3, 14, x % 8 === 0 ? "#b45309" : "#a16207");
      px(ctx, x, 1, 3, 1, "#fcd34d");
    }
    px(ctx, 0, 0, 16, 2, "#451a03");
    px(ctx, 0, 14, 16, 2, "#451a03");
    register(scene, "tile_bridge", c);
  }

  // Animated city riverfront / park water
  for (let f = 0; f < 2; f++) {
    const [c, ctx] = makeCanvas(16, 16);
    px(ctx, 0, 0, 16, 16, f === 0 ? "#0ea5e9" : "#159ee0");
    px(ctx, f === 0 ? 2 : 6, 4, 5, 1, "#bae6fd");
    px(ctx, f === 0 ? 8 : 3, 11, 6, 1, "#7dd3fc");
    px(ctx, f === 0 ? 12 : 9, 6, 2, 1, "#e0f2fe");
    register(scene, `tile_water_${f}`, c);
  }

  // Modern Metro Rail Track
  {
    const [c, ctx] = makeCanvas(16, 16);
    px(ctx, 0, 0, 16, 16, "#475569");
    for (let y = 0; y < 16; y += 4) {
      px(ctx, 1, y + 1, 14, 2, "#334155");
    }
    px(ctx, 3, 0, 2, 16, "#cbd5e1");
    px(ctx, 11, 0, 2, 16, "#cbd5e1");
    px(ctx, 4, 0, 1, 16, "#f8fafc");
    px(ctx, 12, 0, 1, 16, "#f8fafc");
    register(scene, "tile_rail", c);
  }
}

function drawModernBuilding(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  roofColor: string,
  trimColor: string,
  facadeColor: string,
  facadeShade: string,
  doorColor: string,
  glassColor: string,
  accentBand?: string
) {
  // Crisp soft shadow
  px(ctx, 4, h - 6, w - 4, 6, "rgba(0,0,0,0.24)");
  const roofH = Math.floor(h * 0.42);
  // Facade
  px(ctx, 3, roofH, w - 6, h - roofH - 2, facadeColor);
  px(ctx, 3, h - 9, w - 6, 7, facadeShade);
  // Sleek flat modern roof + rooftop parapet
  px(ctx, 1, 6, w - 2, roofH - 4, roofColor);
  px(ctx, 1, 4, w - 2, 3, trimColor);
  px(ctx, 0, roofH, w, 3, trimColor);
  // Modern rooftop AC unit, solar panels & architectural shadow
  px(ctx, 10, 12, 14, 8, "#64748b");
  px(ctx, 12, 14, 10, 4, "#334155");
  // Solar panel array on right roof
  px(ctx, w - 34, 12, 22, 10, "#0f172a");
  px(ctx, w - 32, 14, 8, 6, "#0284c7");
  px(ctx, w - 22, 14, 8, 6, "#0369a1");
  px(ctx, w - 31, 14, 2, 2, "#bae6fd");
  // Side architectural pilasters
  px(ctx, 3, roofH, 3, h - roofH - 2, facadeShade);
  px(ctx, w - 6, roofH, 3, h - roofH - 2, facadeShade);
  // Subtle roof edge highlight
  px(ctx, 2, 4, w - 4, 1, "rgba(255,255,255,0.45)");
  if (accentBand) {
    px(ctx, 3, roofH + 3, w - 6, 3, accentBand);
  }
  // Tall modern curtain-wall glass windows
  for (let x = 10; x < w - 18; x += 18) {
    if (Math.abs(x + 6 - w / 2) < 12) continue;
    px(ctx, x, roofH + 10, 12, 16, "#0f172a");
    px(ctx, x + 2, roofH + 12, 8, 12, glassColor);
    px(ctx, x + 2, roofH + 12, 3, 5, "rgba(255,255,255,0.65)");
  }
  // Glass lobby entrance
  const dx = Math.floor(w / 2) - 9;
  px(ctx, dx - 2, h - 25, 22, 23, "#0f172a");
  px(ctx, dx, h - 23, 18, 21, doorColor);
  px(ctx, dx + 8, h - 23, 2, 21, "#0f172a");
  px(ctx, dx + 2, h - 21, 4, 15, "rgba(255,255,255,0.35)");
  px(ctx, dx + 12, h - 21, 4, 15, "rgba(255,255,255,0.22)");
}

function generateBuildingTextures(scene: Phaser.Scene) {
  // Helper: architectural window bank with glass diagonal glint
  const winGrid = (
    ctx: CanvasRenderingContext2D,
    startX: number,
    endX: number,
    y: number,
    h: number,
    glass: string,
    skipMid?: number
  ) => {
    for (let x = startX; x < endX - 10; x += 16) {
      if (skipMid !== undefined && Math.abs(x + 5 - skipMid) < 15) continue;
      px(ctx, x, y, 11, h, "#0f172a");
      px(ctx, x + 1, y + 1, 9, h - 2, glass);
      px(ctx, x + 1, y + 1, 3, Math.floor(h * 0.45), "rgba(255,255,255,0.55)");
      px(ctx, x + 5, y + Math.floor(h * 0.55), 3, 1, "rgba(255,255,255,0.35)");
    }
  };

  // Helper: glowing revolving/double-glass lobby entrance + entry planters
  const lobby = (ctx: CanvasRenderingContext2D, cx: number, h: number, doorCol: string, awning?: string) => {
    px(ctx, cx - 14, h - 27, 28, 25, "#0f172a");
    px(ctx, cx - 12, h - 25, 24, 23, doorCol);
    px(ctx, cx - 1, h - 25, 2, 23, "#0f172a");
    px(ctx, cx - 10, h - 23, 5, 17, "rgba(255,255,255,0.35)");
    px(ctx, cx + 3, h - 23, 5, 17, "rgba(255,255,255,0.22)");
    if (awning) {
      px(ctx, cx - 18, h - 29, 36, 5, awning);
      px(ctx, cx - 18, h - 25, 36, 2, "rgba(0,0,0,0.28)");
    }
    // Flanking potted shrubs
    [-21, 15].forEach((ox) => {
      px(ctx, cx + ox, h - 8, 6, 6, "#92400e");
      px(ctx, cx + ox - 1, h - 14, 8, 7, "#16a34a");
      px(ctx, cx + ox + 1, h - 13, 4, 4, "#4ade80");
    });
  };

  // 1. WORK HQ (156 x 138) — Towering Modern Corporate Glass Skyscraper!
  {
    const [c, ctx] = makeCanvas(156, 138);
    // Ground drop shadow
    px(ctx, 10, 128, 138, 10, "rgba(0,0,0,0.32)");

    // Twin sleek rooftop communication spires & aviation beacons
    px(ctx, 44, 0, 2, 16, "#94a3b8");
    px(ctx, 43, 0, 4, 3, "#ef4444");
    px(ctx, 110, 3, 2, 13, "#94a3b8");
    px(ctx, 109, 3, 4, 3, "#38bdf8");

    // Mechanical penthouse crown & illuminated rim
    px(ctx, 32, 12, 92, 16, "#0f172a");
    px(ctx, 34, 14, 88, 12, "#1e293b");
    px(ctx, 32, 11, 92, 2, "#38bdf8");
    // Rooftop skylight vents
    px(ctx, 42, 16, 18, 6, "#0284c7");
    px(ctx, 96, 16, 18, 6, "#0284c7");
    // Crown glowing corporate accent bar
    px(ctx, 64, 16, 28, 6, "#a78bfa");
    px(ctx, 68, 18, 20, 2, "#f8fafc");

    // Main soaring glass curtain-wall skyscraper body
    px(ctx, 18, 26, 120, 102, "#0f172a");
    px(ctx, 20, 28, 116, 98, "#1e3a5f");
    // Subtle left-to-right sunlight gradient sheen
    px(ctx, 20, 28, 36, 98, "#254a78");
    px(ctx, 104, 28, 32, 98, "#162d4a");
    // Top cornice highlight
    px(ctx, 16, 25, 124, 3, "#cbd5e1");

    // 6 distinct mirrored office floors with varied lit panes & diagonal glare!
    const floors = [32, 46, 60, 74, 88, 102];
    const panes = [26, 40, 54, 68, 82, 96, 110, 124];
    floors.forEach((fy, fi) => {
      // Steel spandrel band between floors
      px(ctx, 20, fy - 2, 116, 2, "#0f172a");
      panes.forEach((wx, wi) => {
        // Varied sky reflection vs warm interior office lights
        const pattern = (fi * 3 + wi * 5) % 7;
        const paneCol =
          pattern === 0
            ? "#fef08a" // warm lit office
            : pattern === 1
              ? "#bae6fd" // bright sky reflection
              : pattern === 2
                ? "#7dd3fc"
                : pattern === 3
                  ? "#38bdf8"
                  : "#1d4e89"; // tinted glass
        px(ctx, wx, fy, 11, 10, paneCol);
        // Subtle crisp glass vertical glare
        px(ctx, wx, fy, 2, 6, "rgba(255,255,255,0.28)");
      });
    });

    // Stepped side glass wing buttresses (adds true skyscraper silhouette!)
    px(ctx, 8, 56, 12, 72, "#1e293b");
    px(ctx, 10, 58, 8, 68, "#334155");
    px(ctx, 8, 55, 12, 2, "#38bdf8");
    px(ctx, 136, 56, 12, 72, "#0f172a");
    px(ctx, 138, 58, 8, 68, "#1e293b");
    px(ctx, 136, 55, 12, 2, "#38bdf8");
    [64, 78, 92, 106].forEach((wy) => {
      px(ctx, 12, wy, 5, 8, "#7dd3fc");
      px(ctx, 139, wy, 5, 8, "#38bdf8");
    });

    // Grand dark-steel ground-floor lobby podium
    px(ctx, 6, 112, 144, 18, "#0f172a");
    px(ctx, 8, 114, 140, 14, "#1e293b");
    // Cantilevered corporate entrance canopy
    px(ctx, 48, 107, 60, 5, "#334155");
    px(ctx, 48, 106, 60, 2, "#a78bfa");
    // Double revolving glass lobby doors + warm lit atrium interior
    px(ctx, 58, 114, 40, 16, "#020617");
    px(ctx, 61, 116, 34, 14, "#fef08a");
    px(ctx, 61, 116, 34, 14, "rgba(56,189,248,0.45)");
    px(ctx, 77, 116, 2, 14, "#0f172a");
    px(ctx, 63, 117, 6, 12, "rgba(255,255,255,0.4)");
    px(ctx, 82, 117, 6, 12, "rgba(255,255,255,0.28)");

    // Flanking architectural entry planters
    [42, 106].forEach((ox) => {
      px(ctx, ox, 124, 8, 5, "#64748b");
      px(ctx, ox - 1, 117, 10, 8, "#15803d");
      px(ctx, ox + 1, 118, 6, 5, "#4ade80");
    });

    register(scene, "bldg_sephora", c);
  }

  // 2. PROJECTS STUDIO (144 x 96) — Indigo Maker Tower with Sawtooth Skylights & Rooftop Patio!
  {
    const [c, ctx] = makeCanvas(144, 96);
    px(ctx, 4, 88, 138, 8, "rgba(0,0,0,0.28)");
    px(ctx, 6, 36, 132, 54, "#ede9fe");
    px(ctx, 6, 80, 132, 10, "#c4b5fd");
    // Stepped studio roof with angled skylights
    px(ctx, 4, 10, 136, 28, "#312e81");
    px(ctx, 4, 8, 136, 3, "#f472b6");
    [16, 48, 80].forEach((sx) => {
      px(ctx, sx, 14, 24, 14, "#0f172a");
      px(ctx, sx + 2, 16, 20, 10, "#38bdf8");
      px(ctx, sx + 2, 16, 6, 5, "#e0f2fe");
    });
    // Tall broadcast mast
    px(ctx, 120, 0, 3, 20, "#cbd5e1");
    px(ctx, 119, 0, 5, 3, "#f472b6");
    px(ctx, 4, 35, 136, 4, "#f472b6");
    winGrid(ctx, 14, 132, 46, 14, "#a78bfa");
    winGrid(ctx, 14, 132, 66, 18, "#f472b6", 72);
    lobby(ctx, 72, 90, "#db2777", "#312e81");
    register(scene, "bldg_dashclicks", c);
  }

  // 3. SKILLS LAB (144 x 88) — Graphite Cyber Atrium with Glowing Server Louvers!
  {
    const [c, ctx] = makeCanvas(144, 88);
    px(ctx, 4, 80, 138, 8, "rgba(0,0,0,0.3)");
    px(ctx, 6, 30, 132, 52, "#1e293b");
    px(ctx, 6, 72, 132, 10, "#0f172a");
    // Steel roof deck & glowing cooling fins
    px(ctx, 2, 6, 140, 26, "#0f172a");
    px(ctx, 2, 5, 140, 3, "#38bdf8");
    for (let x = 14; x < 126; x += 22) {
      px(ctx, x, 11, 14, 14, "#1e293b");
      px(ctx, x + 2, 14, 10, 2, "#38bdf8");
      px(ctx, x + 2, 19, 10, 2, "#34d399");
    }
    px(ctx, 4, 30, 136, 3, "#38bdf8");
    winGrid(ctx, 12, 134, 40, 12, "#0ea5e9");
    winGrid(ctx, 12, 134, 58, 18, "#2dd4bf", 72);
    lobby(ctx, 72, 82, "#0284c7", "#0f172a");
    register(scene, "bldg_zeltalabs", c);
  }

  // 4. EDUCATION HALL (144 x 88) — Collegiate Red-Brick Campus with White Clock Cupola!
  {
    const [c, ctx] = makeCanvas(144, 88);
    px(ctx, 4, 80, 138, 8, "rgba(0,0,0,0.26)");
    px(ctx, 8, 34, 128, 48, "#b94a3e");
    px(ctx, 8, 74, 128, 8, "#7f1d1d");
    // Subtle brick texture lines
    for (let y = 40; y < 74; y += 6) {
      px(ctx, 8, y, 128, 1, "rgba(69,10,10,0.35)");
    }
    // Pitched slate roof + white cornice
    px(ctx, 2, 14, 140, 20, "#475569");
    px(ctx, 12, 8, 120, 8, "#64748b");
    px(ctx, 2, 33, 140, 4, "#f8fafc");
    // Classic White Clock Cupola
    px(ctx, 56, 2, 32, 28, "#f8fafc");
    px(ctx, 54, 0, 36, 5, "#991b1b");
    px(ctx, 63, 7, 18, 18, "#0f172a");
    px(ctx, 71, 10, 2, 7, "#fbbf24");
    px(ctx, 71, 15, 6, 2, "#fbbf24");
    // White neoclassical columns framing entry
    [46, 94].forEach((cx) => px(ctx, cx, 36, 5, 44, "#f8fafc"));
    winGrid(ctx, 14, 132, 44, 16, "#fef08a", 72);
    lobby(ctx, 72, 82, "#7f1d1d", "#f8fafc");
    register(scene, "bldg_lnmiit", c);
  }

  // 5. HOBBIES & CHAI LOUNGE (144 x 88) — Warm Cedar Mid-Century Building with Garden Roof & EQ Sign!
  {
    const [c, ctx] = makeCanvas(144, 88);
    px(ctx, 4, 80, 138, 8, "rgba(0,0,0,0.26)");
    px(ctx, 6, 32, 132, 50, "#ffedd5");
    px(ctx, 6, 72, 132, 10, "#fdba74");
    // Warm timber upper terrace & greenery garden bed!
    px(ctx, 4, 8, 136, 24, "#78350f");
    px(ctx, 4, 7, 136, 3, "#fb923c");
    px(ctx, 12, 12, 26, 12, "#16a34a");
    px(ctx, 16, 14, 18, 8, "#4ade80");
    // Rooftop EQ Audio Wave Billboard
    px(ctx, 50, 10, 56, 18, "#0f172a");
    [5, 11, 7, 14, 9, 15, 6, 12, 8, 10].forEach((bh, i) => {
      px(ctx, 55 + i * 5, 25 - bh, 3, bh, i % 2 === 0 ? "#fb923c" : "#fbbf24");
    });
    // Striped warm patio awning across facade
    for (let x = 6; x < 138; x += 12) {
      px(ctx, x, 32, 6, 6, "#ea580c");
      px(ctx, x + 6, 32, 6, 6, "#fef3c7");
    }
    winGrid(ctx, 14, 132, 46, 16, "#38bdf8", 72);
    lobby(ctx, 72, 82, "#ea580c", "#78350f");
    register(scene, "bldg_resourceplan", c);
  }

  // 6. CONTACT HUB (144 x 80) — Modern Waterfront Espresso & Connect Pavilion!
  {
    const [c, ctx] = makeCanvas(144, 80);
    px(ctx, 4, 72, 138, 8, "rgba(0,0,0,0.26)");
    px(ctx, 6, 28, 132, 46, "#fef3c7");
    px(ctx, 6, 64, 132, 10, "#fde68a");
    px(ctx, 4, 6, 136, 22, "#064e3b");
    px(ctx, 4, 5, 136, 3, "#34d399");
    // String fairy lights & scalloped cafe awning
    for (let x = 6; x < 138; x += 12) {
      px(ctx, x, 27, 6, 6, "#047857");
      px(ctx, x + 6, 27, 6, 6, "#fef3c7");
    }
    for (let x = 12; x < 134; x += 10) {
      px(ctx, x, 35, 3, 3, x % 20 === 0 ? "#fde047" : "#fb923c");
    }
    // Coffee cup rooftop beacon
    px(ctx, 60, 9, 24, 14, "#0f172a");
    px(ctx, 65, 14, 14, 6, "#fef3c7");
    px(ctx, 68, 10, 2, 3, "#fde68a");
    px(ctx, 73, 10, 2, 3, "#fde68a");
    winGrid(ctx, 14, 132, 42, 16, "#bae6fd", 72);
    lobby(ctx, 72, 74, "#059669", "#064e3b");
    register(scene, "bldg_contact", c);
  }

  // 7. ABOUT ME HQ (128 x 80) — Futuristic Sky-Glass Atrium Pavilion!
  {
    const [c, ctx] = makeCanvas(128, 80);
    px(ctx, 4, 72, 122, 8, "rgba(0,0,0,0.26)");
    px(ctx, 8, 28, 112, 46, "#f0f9ff");
    px(ctx, 8, 64, 112, 10, "#bae6fd");
    // Sleek vaulted glass dome roof!
    px(ctx, 10, 12, 108, 18, "#0369a1");
    px(ctx, 20, 6, 88, 10, "#0284c7");
    px(ctx, 32, 3, 64, 6, "#38bdf8");
    px(ctx, 36, 4, 24, 3, "#e0f2fe");
    px(ctx, 4, 28, 120, 4, "#38bdf8");
    winGrid(ctx, 16, 114, 38, 18, "#38bdf8", 64);
    lobby(ctx, 64, 74, "#0284c7", "#0c4a6e");
    register(scene, "bldg_about", c);
  }

  // 8. ARCADE HALL (160 x 96) — Vibrant Neon Retro-Modern Mini-Games Hub!
  {
    const [c, ctx] = makeCanvas(160, 96);
    px(ctx, 4, 88, 154, 8, "rgba(0,0,0,0.32)");
    // Deep midnight-indigo exterior facade with crisp neon edge trim
    px(ctx, 6, 32, 148, 58, "#1e1b4b");
    px(ctx, 6, 80, 148, 10, "#0f0720");
    px(ctx, 6, 32, 4, 58, "#312e81");
    px(ctx, 150, 32, 4, 58, "#312e81");
    // Stepped neon marquee roof
    px(ctx, 2, 10, 156, 24, "#0f0720");
    px(ctx, 2, 8, 156, 3, "#ec4899");
    px(ctx, 2, 31, 156, 3, "#38bdf8");
    // Iconic glowing pixel Joystick / Gamepad rooftop billboard!
    px(ctx, 44, 13, 72, 16, "#020617");
    px(ctx, 46, 15, 68, 12, "#311042");
    // Mini pixel controller icon
    px(ctx, 64, 17, 32, 8, "#ec4899");
    px(ctx, 68, 19, 6, 2, "#f8fafc");
    px(ctx, 70, 17, 2, 6, "#f8fafc");
    px(ctx, 88, 18, 2, 2, "#38bdf8");
    px(ctx, 91, 20, 2, 2, "#fbbf24");
    // Glowing flanking pixel stars
    px(ctx, 51, 19, 3, 3, "#fde047");
    px(ctx, 106, 19, 3, 3, "#34d399");
    // Striped neon retro canopy awning
    for (let x = 8; x < 152; x += 12) {
      px(ctx, x, 34, 6, 7, "#ec4899");
      px(ctx, x + 6, 34, 6, 7, "#38bdf8");
    }
    // Glowing display windows showing colorful arcade cabinets inside!
    [16, 40, 104, 128].forEach((wx, idx) => {
      px(ctx, wx, 48, 18, 28, "#020617");
      px(ctx, wx + 2, 50, 14, 24, "#1e1b4b");
      px(ctx, wx + 4, 54, 10, 9, ["#38bdf8", "#f472b6", "#34d399", "#fbbf24"][idx]);
      px(ctx, wx + 3, 66, 12, 6, "#475569");
    });
    // Grand glowing double-glass entrance
    lobby(ctx, 80, 90, "#ec4899", "#0f0720");
    register(scene, "bldg_arcade", c);
  }

  // Keep interior furniture & booth sprites below!

  // Interior Furniture Sprites (crisp cozy 8-bit/16-bit office & lounge props!)
  {
    const [c, ctx] = makeCanvas(28, 22);
    px(ctx, 2, 17, 24, 4, "rgba(0,0,0,0.28)");
    px(ctx, 2, 6, 24, 12, "#92400e");
    px(ctx, 2, 5, 24, 5, "#d97706");
    px(ctx, 4, 12, 20, 6, "#78350f");
    // Monitor on desk
    px(ctx, 8, 0, 12, 8, "#0f172a");
    px(ctx, 9, 1, 10, 5, "#38bdf8");
    px(ctx, 13, 8, 2, 2, "#475569");
    register(scene, "int_desk", c);
  }
  {
    const [c, ctx] = makeCanvas(24, 24);
    px(ctx, 2, 19, 20, 4, "rgba(0,0,0,0.25)");
    px(ctx, 10, 15, 4, 5, "#475569");
    px(ctx, 6, 19, 12, 2, "#334155");
    px(ctx, 2, 2, 20, 14, "#0f172a");
    px(ctx, 4, 4, 16, 10, "#1e293b");
    px(ctx, 5, 5, 14, 2, "#38bdf8");
    px(ctx, 5, 8, 9, 2, "#34d399");
    px(ctx, 5, 11, 12, 2, "#a78bfa");
    register(scene, "int_screen", c);
  }
  {
    const [c, ctx] = makeCanvas(20, 22);
    px(ctx, 3, 18, 14, 3, "rgba(0,0,0,0.25)");
    px(ctx, 6, 15, 8, 4, "#78350f");
    px(ctx, 5, 12, 10, 4, "#d97706");
    px(ctx, 8, 9, 4, 4, "#f59e0b");
    px(ctx, 4, 3, 12, 7, "#fbbf24");
    px(ctx, 6, 4, 4, 4, "#fef08a");
    register(scene, "int_trophy", c);
  }
  {
    const [c, ctx] = makeCanvas(30, 20);
    px(ctx, 2, 16, 26, 3, "rgba(0,0,0,0.26)");
    px(ctx, 2, 6, 26, 11, "#78350f");
    px(ctx, 1, 5, 28, 4, "#f59e0b");
    // Espresso / chai machine + cup
    px(ctx, 5, 0, 8, 7, "#cbd5e1");
    px(ctx, 6, 1, 6, 3, "#0f172a");
    px(ctx, 18, 2, 5, 4, "#fef3c7");
    px(ctx, 19, 0, 1, 2, "#ffffff");
    px(ctx, 21, 0, 1, 2, "#ffffff");
    register(scene, "int_bar", c);
  }
  {
    const [c, ctx] = makeCanvas(24, 24);
    px(ctx, 2, 20, 20, 3, "rgba(0,0,0,0.24)");
    px(ctx, 2, 2, 20, 19, "#78350f");
    px(ctx, 4, 4, 16, 4, "#0f172a");
    px(ctx, 4, 10, 16, 4, "#0f172a");
    px(ctx, 4, 16, 16, 3, "#0f172a");
    // Colorful books
    [4, 7, 11, 15].forEach((x, i) => {
      px(ctx, x, 4, 2, 4, ["#38bdf8", "#f472b6", "#34d399", "#fbbf24"][i]);
      px(ctx, x + 1, 10, 2, 4, ["#a78bfa", "#fb923c", "#facc15", "#2dd4bf"][i]);
    });
    register(scene, "int_shelf", c);
  }
  {
    const [c, ctx] = makeCanvas(28, 18);
    px(ctx, 2, 14, 24, 3, "rgba(0,0,0,0.22)");
    px(ctx, 2, 3, 24, 12, "#0284c7");
    px(ctx, 4, 5, 20, 6, "#38bdf8");
    px(ctx, 2, 8, 4, 7, "#0369a1");
    px(ctx, 22, 8, 4, 7, "#0369a1");
    register(scene, "int_sofa", c);
  }
  {
    const [c, ctx] = makeCanvas(16, 22);
    px(ctx, 3, 18, 10, 3, "rgba(0,0,0,0.2)");
    px(ctx, 4, 12, 8, 7, "#b45309");
    px(ctx, 3, 11, 10, 2, "#d97706");
    px(ctx, 4, 5, 8, 7, "#16a34a");
    px(ctx, 2, 6, 5, 4, "#22c55e");
    px(ctx, 9, 4, 5, 5, "#4ade80");
    register(scene, "int_plant", c);
  }
  {
    const [c, ctx] = makeCanvas(18, 26);
    px(ctx, 2, 22, 14, 3, "rgba(0,0,0,0.32)");
    px(ctx, 3, 2, 12, 21, "#0f172a");
    px(ctx, 4, 3, 10, 19, "#1e293b");
    for (let y = 5; y <= 17; y += 4) {
      px(ctx, 5, y, 8, 3, "#0f172a");
      px(ctx, 6, y + 1, 2, 1, "#38bdf8");
      px(ctx, 9, y + 1, 1, 1, y % 8 === 1 ? "#22c55e" : "#f59e0b");
      px(ctx, 11, y + 1, 1, 1, "#a78bfa");
    }
    register(scene, "int_server", c);
  }

  // Outdoor Server Rack Cabinet (blinking AI infra prop!)
  {
    const [c, ctx] = makeCanvas(16, 22);
    px(ctx, 2, 18, 12, 3, "rgba(0,0,0,0.28)");
    px(ctx, 3, 2, 10, 17, "#0f172a");
    px(ctx, 4, 3, 8, 15, "#1e293b");
    for (let y = 5; y <= 14; y += 3) {
      px(ctx, 5, y, 6, 2, "#0f172a");
      px(ctx, 6, y, 1, 1, "#38bdf8");
      px(ctx, 8, y, 1, 1, y % 2 === 0 ? "#22c55e" : "#f59e0b");
    }
    register(scene, "prop_server", c);
  }

  // City Street Bike Rack
  {
    const [c, ctx] = makeCanvas(22, 14);
    px(ctx, 2, 10, 18, 3, "rgba(0,0,0,0.2)");
    px(ctx, 3, 8, 16, 2, "#64748b");
    [5, 10, 15].forEach((x) => {
      px(ctx, x, 3, 2, 6, "#cbd5e1");
      px(ctx, x + 1, 2, 2, 2, "#94a3b8");
    });
    register(scene, "prop_bikerack", c);
  }

  // Roadside Career Billboard (42 x 24)
  {
    const [c, ctx] = makeCanvas(42, 24);
    px(ctx, 5, 20, 32, 3, "rgba(0,0,0,0.22)");
    px(ctx, 10, 13, 2, 9, "#475569");
    px(ctx, 30, 13, 2, 9, "#475569");
    px(ctx, 1, 2, 40, 13, "#0f172a");
    px(ctx, 2, 3, 38, 11, "#1e293b");
    px(ctx, 2, 3, 38, 2, "#38bdf8");
    register(scene, "prop_billboard", c);
  }

  // Wall Architecture Whiteboard (for interior north wall!)
  {
    const [c, ctx] = makeCanvas(36, 20);
    px(ctx, 2, 2, 32, 16, "#cbd5e1");
    px(ctx, 4, 4, 28, 12, "#f8fafc");
    // Mini flowchart diagram sketched on board!
    px(ctx, 6, 6, 6, 4, "#38bdf8");
    px(ctx, 15, 6, 6, 4, "#a78bfa");
    px(ctx, 24, 6, 6, 4, "#34d399");
    px(ctx, 12, 8, 3, 1, "#334155");
    px(ctx, 21, 8, 3, 1, "#334155");
    px(ctx, 7, 12, 20, 1, "#94a3b8");
    px(ctx, 7, 14, 14, 1, "#94a3b8");
    register(scene, "int_whiteboard", c);
  }

  // Soft Framed Wall Art / Diploma Plaque
  {
    const [c, ctx] = makeCanvas(22, 16);
    px(ctx, 2, 2, 18, 12, "#92400e");
    px(ctx, 4, 4, 14, 8, "#fef3c7");
    px(ctx, 6, 6, 10, 1, "#b45309");
    px(ctx, 6, 8, 7, 1, "#78350f");
    px(ctx, 13, 9, 3, 2, "#dc2626"); // wax seal!
    register(scene, "int_plaque", c);
  }

  // Soft Cloud Shadow puff (drifts gently over the whole city!)
  {
    const [c, ctx] = makeCanvas(96, 48);
    const grad = ctx.createRadialGradient(48, 24, 6, 48, 24, 46);
    grad.addColorStop(0, "rgba(15, 23, 42, 0.16)");
    grad.addColorStop(1, "rgba(15, 23, 42, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 96, 48);
    register(scene, "fx_cloud_shadow", c);
  }

  // Central City Fountain (sparkling animated plaza fountain — 2 frames, 48x48!)
  for (let f = 0; f < 2; f++) {
    const [c, ctx] = makeCanvas(48, 48);
    px(ctx, 4, 8, 40, 34, "#94a3b8");
    px(ctx, 8, 4, 32, 42, "#94a3b8");
    px(ctx, 6, 6, 36, 36, "#e2e8f0");
    px(ctx, 10, 10, 28, 28, "#0284c7");
    px(ctx, 12, 12, 24, 24, "#0ea5e9");
    if (f === 0) {
      px(ctx, 14, 18, 20, 2, "#bae6fd");
      px(ctx, 18, 30, 12, 2, "#e0f2fe");
    } else {
      px(ctx, 16, 14, 16, 2, "#bae6fd");
      px(ctx, 13, 25, 22, 2, "#e0f2fe");
    }
    // Sleek central water sculpture
    px(ctx, 19, 17, 10, 14, "#f8fafc");
    px(ctx, 21, 13, 6, 6, "#38bdf8");
    px(ctx, 22, f === 0 ? 5 : 7, 4, 8, "#e0f2fe");
    px(ctx, 19, f === 0 ? 9 : 11, 10, 3, "#bae6fd");
    register(scene, `city_fountain_${f}`, c);
  }

  // Pop-up Skill Kiosk (tintable per skill category!)
  {
    const [c, ctx] = makeCanvas(32, 24);
    px(ctx, 2, 18, 28, 6, "rgba(0,0,0,0.22)");
    px(ctx, 3, 12, 26, 9, "#1e293b");
    px(ctx, 5, 14, 22, 5, "#0f172a");
    px(ctx, 3, 6, 2, 15, "#cbd5e1");
    px(ctx, 27, 6, 2, 15, "#cbd5e1");
    px(ctx, 1, 1, 30, 7, "#ffffff");
    px(ctx, 1, 6, 30, 3, "#e2e8f0");
    for (let x = 1; x < 31; x += 6) {
      px(ctx, x, 1, 3, 7, "#cbd5e1");
    }
    register(scene, "skill_booth", c);
  }
}

function generatePropTextures(scene: Phaser.Scene) {
  // Modern leafy city tree
  {
    const [c, ctx] = makeCanvas(24, 32);
    px(ctx, 6, 26, 12, 4, "rgba(0,0,0,0.22)");
    px(ctx, 10, 18, 4, 11, "#7c4a26");
    px(ctx, 11, 18, 2, 11, "#9a5f32");
    px(ctx, 3, 6, 18, 14, "#15803d");
    px(ctx, 5, 2, 14, 16, "#22c55e");
    px(ctx, 7, 4, 10, 8, "#4ade80");
    px(ctx, 8, 5, 3, 3, "#86efac");
    register(scene, "prop_tree", c);
  }

  // Park bush
  {
    const [c, ctx] = makeCanvas(16, 14);
    px(ctx, 2, 5, 12, 7, "#16a34a");
    px(ctx, 4, 3, 8, 7, "#22c55e");
    register(scene, "prop_bush", c);
  }

  // Colorful city planter flowers
  {
    const [c, ctx] = makeCanvas(16, 16);
    px(ctx, 2, 5, 12, 9, "#15803d");
    px(ctx, 3, 4, 10, 9, "#22c55e");
    ([
      [4, 5, "#f472b6"],
      [9, 4, "#fbbf24"],
      [6, 9, "#38bdf8"],
      [11, 8, "#f8fafc"],
    ] as const).forEach(([x, y, col]) => {
      px(ctx, x, y, 3, 3, col);
      px(ctx, x + 1, y + 1, 1, 1, "#ffffff");
    });
    register(scene, "prop_flower", c);
  }

  // Sleek city streetlamp (12 x 26)
  {
    const [c, ctx] = makeCanvas(12, 26);
    px(ctx, 3, 22, 6, 3, "rgba(0,0,0,0.22)");
    px(ctx, 5, 5, 2, 18, "#334155");
    px(ctx, 4, 21, 4, 3, "#1e293b");
    px(ctx, 3, 3, 8, 3, "#0f172a");
    px(ctx, 4, 4, 6, 3, "#fef08a");
    register(scene, "prop_lamp", c);
  }

  // City Traffic Light (3 animated frames: green/amber/red!)
  for (let f = 0; f < 3; f++) {
    const [c, ctx] = makeCanvas(12, 26);
    px(ctx, 3, 22, 6, 3, "rgba(0,0,0,0.22)");
    px(ctx, 5, 12, 2, 11, "#475569");
    px(ctx, 3, 2, 6, 12, "#0f172a");
    px(ctx, 4, 3, 4, 3, f === 0 ? "#ef4444" : "#450a0a");
    px(ctx, 4, 7, 4, 3, f === 1 ? "#facc15" : "#422006");
    px(ctx, 4, 11, 4, 2, f === 2 ? "#22c55e" : "#052e16");
    register(scene, `prop_traffic_${f}`, c);
  }

  // Cafe Patio Umbrella (18 x 22)
  {
    const [c, ctx] = makeCanvas(18, 22);
    px(ctx, 4, 18, 10, 3, "rgba(0,0,0,0.2)");
    px(ctx, 8, 10, 2, 10, "#475569");
    px(ctx, 5, 14, 8, 3, "#f8fafc");
    px(ctx, 2, 4, 14, 7, "#0ea5e9");
    px(ctx, 4, 2, 10, 4, "#38bdf8");
    px(ctx, 7, 4, 4, 7, "#f8fafc");
    register(scene, "prop_umbrella", c);
  }

  // Modern city park bench
  {
    const [c, ctx] = makeCanvas(20, 14);
    px(ctx, 2, 11, 16, 3, "rgba(0,0,0,0.2)");
    px(ctx, 2, 3, 16, 4, "#92400e");
    px(ctx, 2, 7, 16, 3, "#b45309");
    px(ctx, 3, 9, 2, 4, "#334155");
    px(ctx, 15, 9, 2, 4, "#334155");
    register(scene, "prop_bench", c);
  }

  // Modern street signpost
  {
    const [c, ctx] = makeCanvas(16, 20);
    px(ctx, 4, 16, 8, 3, "rgba(0,0,0,0.2)");
    px(ctx, 7, 9, 2, 9, "#475569");
    px(ctx, 1, 3, 14, 7, "#0284c7");
    px(ctx, 2, 4, 12, 5, "#0ea5e9");
    px(ctx, 4, 6, 8, 1, "#f8fafc");
    register(scene, "prop_sign", c);
  }
}

function generatePlayerSprites(scene: Phaser.Scene) {
  const dirs: ("down" | "up" | "left" | "right")[] = ["down", "up", "left", "right"];
  dirs.forEach((dir) => {
    for (let f = 0; f < 4; f++) {
      const [c, ctx] = makeCanvas(16, 24);
      const bob = f === 1 || f === 3 ? -1 : 0;
      const stepL = f === 1 ? -1 : f === 3 ? 1 : 0;
      const stepR = -stepL;

      px(ctx, 3, 21, 10, 3, "rgba(0,0,0,0.28)");
      px(ctx, 5, 17 + stepL, 2, 5, "#1e293b");
      px(ctx, 9, 17 + stepR, 2, 5, "#1e293b");
      px(ctx, 5, 20 + stepL, 2, 2, "#f8fafc");
      px(ctx, 9, 20 + stepR, 2, 2, "#f8fafc");

      // Sleek city hoodie (dark slate + sky-cyan zipper)
      px(ctx, 4, 11 + bob, 8, 7, "#0f172a");
      px(ctx, 5, 11 + bob, 6, 6, "#1e293b");
      if (dir === "down") px(ctx, 7, 11 + bob, 2, 6, "#38bdf8");
      else if (dir === "up") {
        px(ctx, 5, 12 + bob, 6, 4, "#334155");
        px(ctx, 6, 13 + bob, 4, 2, "#38bdf8");
      } else {
        px(ctx, dir === "left" ? 5 : 9, 12 + bob, 2, 4, "#38bdf8");
      }

      px(ctx, 2, 12 + bob - stepL, 2, 5, "#1e293b");
      px(ctx, 12, 12 + bob - stepR, 2, 5, "#1e293b");
      px(ctx, 2, 16 + bob - stepL, 2, 1, "#eab68a");
      px(ctx, 12, 16 + bob - stepR, 2, 1, "#eab68a");

      px(ctx, 4, 4 + bob, 8, 7, "#f0c097");
      px(ctx, 3, 2 + bob, 10, 4, "#1f1d2b");
      if (dir === "up") {
        px(ctx, 3, 4 + bob, 10, 6, "#1f1d2b");
      } else if (dir === "down") {
        px(ctx, 3, 4 + bob, 2, 3, "#1f1d2b");
        px(ctx, 11, 4 + bob, 2, 3, "#1f1d2b");
        px(ctx, 5, 7 + bob, 2, 2, "#0f172a");
        px(ctx, 9, 7 + bob, 2, 2, "#0f172a");
        px(ctx, 5, 7 + bob, 1, 1, "#ffffff");
        px(ctx, 9, 7 + bob, 1, 1, "#ffffff");
      } else if (dir === "left") {
        px(ctx, 9, 4 + bob, 4, 5, "#1f1d2b");
        px(ctx, 5, 7 + bob, 2, 2, "#0f172a");
        px(ctx, 5, 7 + bob, 1, 1, "#ffffff");
      } else {
        px(ctx, 3, 4 + bob, 4, 5, "#1f1d2b");
        px(ctx, 9, 7 + bob, 2, 2, "#0f172a");
        px(ctx, 10, 7 + bob, 1, 1, "#ffffff");
      }

      register(scene, `player_${dir}_${f}`, c);
    }
  });
}

export const NPC_SPRITE_BY_ID: Record<string, string> = {
  // Outdoor NPCs — rich mix of distinct Humans (5) + Robots (2)!
  "work-guide": "npc_human_0",     // Woman in plum blazer (corporate guide)
  "skills-guide": "npc_bot_classic", // Sleek white/cyan AI assistant bot
  "projects-guide": "npc_human_2", // Creative designer in coral jacket
  "arcade-host": "npc_bot_arcade", // Retro pink boxy arcade robot
  "campus-guide": "npc_human_3",   // Student in crimson varsity jacket & cap
  "hobbies-host": "npc_human_4",   // Cozy barista in amber apron
  "chai-master": "npc_human_1",    // Friendly dev host in sky hoodie & glasses

  // Indoor NPCs — varied mix of Humans + Robots tailored per room!
  "about-host": "npc_bot_classic",
  "work-eng-lead": "npc_human_0",
  "work-qa-agent": "npc_bot_classic",
  "skills-architect": "npc_human_1",
  "proj-curator": "npc_human_2",
  "arcade-insider": "npc_bot_arcade",
  "edu-guide": "npc_human_3",
  "chai-host-inside": "npc_human_4",
  "contact-concierge": "npc_bot_tall",
};

export function getNpcSpriteBase(npcId: string): string {
  return NPC_SPRITE_BY_ID[npcId] ?? "npc_human_1";
}

function generateEntityTextures(scene: Phaser.Scene) {
  // 5 Distinct Hand-Colored Human NPCs (2 idle bob frames each!)
  const humanSpecs: {
    key: string;
    skin: string;
    hair: string;
    hairStyle: "bob" | "short" | "bun" | "cap" | "wavy";
    top: string;
    topAccent: string;
    pants: string;
    shoes: string;
    accessory?: "glasses" | "headphones" | "scarf" | "apron" | "badge";
  }[] = [
    {
      key: "npc_human_0", // Corporateblazer woman
      skin: "#eab68a",
      hair: "#23192d",
      hairStyle: "bob",
      top: "#7e22ce",
      topAccent: "#f8fafc",
      pants: "#1e293b",
      shoes: "#0f172a",
      accessory: "badge",
    },
    {
      key: "npc_human_1", // Friendly hoodie dev with glasses
      skin: "#d99b6c",
      hair: "#3b2314",
      hairStyle: "short",
      top: "#0284c7",
      topAccent: "#bae6fd",
      pants: "#334155",
      shoes: "#f8fafc",
      accessory: "glasses",
    },
    {
      key: "npc_human_2", // Creative designer in coral jacket & scarf
      skin: "#8d5524",
      hair: "#111827",
      hairStyle: "bun",
      top: "#e11d48",
      topAccent: "#fde047",
      pants: "#1f2937",
      shoes: "#f1f5f9",
      accessory: "scarf",
    },
    {
      key: "npc_human_3", // Campus student in crimson varsity jacket & cap
      skin: "#f1c29b",
      hair: "#271c19",
      hairStyle: "cap",
      top: "#dc2626",
      topAccent: "#f8fafc",
      pants: "#1d4ed8",
      shoes: "#ffffff",
    },
    {
      key: "npc_human_4", // Cozy barista in olive shirt & amber apron
      skin: "#c68655",
      hair: "#451a03",
      hairStyle: "wavy",
      top: "#15803d",
      topAccent: "#f59e0b",
      pants: "#292524",
      shoes: "#44403c",
      accessory: "apron",
    },
  ];

  humanSpecs.forEach((h) => {
    for (let f = 0; f < 2; f++) {
      const [c, ctx] = makeCanvas(16, 22);
      const bob = f === 1 ? -1 : 0;

      // Ground shadow
      px(ctx, 3, 19, 10, 3, "rgba(0,0,0,0.26)");
      // Legs & shoes
      px(ctx, 5, 16, 2, 4, h.pants);
      px(ctx, 9, 16, 2, 4, h.pants);
      px(ctx, 4, 19, 3, 2, h.shoes);
      px(ctx, 9, 19, 3, 2, h.shoes);
      // Torso & sleeves
      px(ctx, 4, 10 + bob, 8, 6, h.top);
      px(ctx, 2, 11 + bob, 2, 4, h.top);
      px(ctx, 12, 11 + bob, 2, 4, h.top);
      px(ctx, 2, 15 + bob, 2, 1, h.skin);
      px(ctx, 12, 15 + bob, 2, 1, h.skin);

      // Outfit accents
      if (h.accessory === "apron") {
        px(ctx, 5, 11 + bob, 6, 6, h.topAccent);
        px(ctx, 6, 12 + bob, 4, 2, "#78350f");
      } else if (h.accessory === "scarf") {
        px(ctx, 4, 10 + bob, 8, 2, h.topAccent);
        px(ctx, 9, 12 + bob, 2, 3, h.topAccent);
      } else if (h.accessory === "badge") {
        px(ctx, 7, 10 + bob, 2, 5, h.topAccent);
        px(ctx, 9, 12 + bob, 2, 2, "#38bdf8");
      } else {
        px(ctx, 7, 10 + bob, 2, 5, h.topAccent);
      }

      // Head & face
      px(ctx, 4, 3 + bob, 8, 7, h.skin);
      px(ctx, 5, 6 + bob, 2, 2, "#0f172a");
      px(ctx, 9, 6 + bob, 2, 2, "#0f172a");
      px(ctx, 5, 6 + bob, 1, 1, "#ffffff");
      px(ctx, 9, 6 + bob, 1, 1, "#ffffff");
      px(ctx, 6, 9 + bob, 4, 1, "#7c2d12"); // warm subtle smile

      if (h.accessory === "glasses") {
        px(ctx, 4, 6 + bob, 3, 2, "rgba(15,23,42,0.22)");
        px(ctx, 9, 6 + bob, 3, 2, "rgba(15,23,42,0.22)");
        px(ctx, 7, 6 + bob, 2, 1, "#0f172a");
      }

      // Distinct Hairstyles
      if (h.hairStyle === "bob") {
        px(ctx, 3, 2 + bob, 10, 3, h.hair);
        px(ctx, 3, 4 + bob, 1, 6, h.hair);
        px(ctx, 12, 4 + bob, 1, 6, h.hair);
      } else if (h.hairStyle === "bun") {
        px(ctx, 5, 0 + bob, 6, 3, h.hair);
        px(ctx, 3, 2 + bob, 10, 3, h.hair);
        px(ctx, 3, 4 + bob, 1, 3, h.hair);
        px(ctx, 12, 4 + bob, 1, 3, h.hair);
      } else if (h.hairStyle === "cap") {
        px(ctx, 3, 1 + bob, 10, 3, "#1d4ed8");
        px(ctx, 2, 3 + bob, 12, 1, "#1e3a8a"); // cap brim
        px(ctx, 3, 4 + bob, 1, 2, h.hair);
        px(ctx, 12, 4 + bob, 1, 2, h.hair);
      } else if (h.hairStyle === "wavy") {
        px(ctx, 3, 1 + bob, 10, 4, h.hair);
        px(ctx, 3, 4 + bob, 2, 4, h.hair);
        px(ctx, 11, 4 + bob, 2, 4, h.hair);
      } else {
        px(ctx, 3, 2 + bob, 10, 3, h.hair);
        px(ctx, 3, 4 + bob, 1, 2, h.hair);
        px(ctx, 12, 4 + bob, 1, 2, h.hair);
      }

      register(scene, `${h.key}_${f}`, c);
    }
  });

  // 3 Distinct Robot NPCs (2 idle frames each!)
  // 1. Sleek White/Cyan AI Assistant Bot
  for (let f = 0; f < 2; f++) {
    const [c, ctx] = makeCanvas(16, 20);
    const bob = f === 1 ? -1 : 0;
    px(ctx, 3, 17, 10, 3, "rgba(0,0,0,0.25)");
    px(ctx, 7, 1 + bob, 2, 3, "#94a3b8");
    px(ctx, 6, 0 + bob, 4, 2, "#38bdf8");
    px(ctx, 3, 4 + bob, 10, 8, "#f8fafc");
    px(ctx, 4, 6 + bob, 8, 4, "#0f172a");
    px(ctx, 5, 7 + bob, 2, 2, "#38bdf8");
    px(ctx, 9, 7 + bob, 2, 2, "#38bdf8");
    px(ctx, 4, 12 + bob, 8, 5, "#e2e8f0");
    px(ctx, 6, 13 + bob, 4, 2, "#0ea5e9");
    register(scene, `npc_bot_classic_${f}`, c);
    register(scene, `npc_bot_${f}`, c); // legacy alias
  }

  // 2. Retro Pink Boxy Arcade Robot
  for (let f = 0; f < 2; f++) {
    const [c, ctx] = makeCanvas(16, 20);
    const bob = f === 1 ? -1 : 0;
    px(ctx, 3, 17, 10, 3, "rgba(0,0,0,0.26)");
    px(ctx, 7, 0 + bob, 2, 3, "#fbbf24");
    px(ctx, 6, 0 + bob, 4, 2, "#ef4444"); // joystick knob
    px(ctx, 2, 3 + bob, 12, 8, "#be185d");
    px(ctx, 3, 4 + bob, 10, 6, "#ec4899");
    px(ctx, 4, 5 + bob, 8, 4, "#090d1f");
    px(ctx, 5, 6 + bob, 2, 2, f === 0 ? "#4ade80" : "#facc15");
    px(ctx, 9, 6 + bob, 2, 2, f === 0 ? "#4ade80" : "#facc15");
    px(ctx, 4, 11 + bob, 8, 6, "#312e81");
    px(ctx, 6, 12 + bob, 4, 3, "#38bdf8");
    px(ctx, 5, 17, 2, 2, "#64748b");
    px(ctx, 9, 17, 2, 2, "#64748b");
    register(scene, `npc_bot_arcade_${f}`, c);
  }

  // 3. Tall Emerald-Teal Concierge Droid
  for (let f = 0; f < 2; f++) {
    const [c, ctx] = makeCanvas(16, 22);
    const bob = f === 1 ? -1 : 0;
    px(ctx, 3, 19, 10, 3, "rgba(0,0,0,0.25)");
    px(ctx, 4, 2 + bob, 8, 7, "#0f766e");
    px(ctx, 5, 3 + bob, 6, 5, "#14b8a6");
    px(ctx, 5, 5 + bob, 6, 2, "#0f172a");
    px(ctx, f === 0 ? 6 : 8, 5 + bob, 2, 2, "#6ee7b7"); // scanning eye
    px(ctx, 3, 9 + bob, 10, 7, "#115e59");
    px(ctx, 2, 10 + bob, 1, 3, "#fbbf24"); // shoulder glow
    px(ctx, 13, 10 + bob, 1, 3, "#fbbf24");
    px(ctx, 6, 11 + bob, 4, 3, "#34d399");
    px(ctx, 5, 16, 2, 4, "#334155");
    px(ctx, 9, 16, 2, 4, "#334155");
    register(scene, `npc_bot_tall_${f}`, c);
  }

  // Jira bug sprite
  {
    const [c, ctx] = makeCanvas(14, 12);
    px(ctx, 2, 9, 10, 3, "rgba(0,0,0,0.22)");
    px(ctx, 3, 3, 8, 6, "#ef4444");
    px(ctx, 4, 2, 6, 8, "#dc2626");
    px(ctx, 1, 3, 2, 1, "#1e293b");
    px(ctx, 1, 7, 2, 1, "#1e293b");
    px(ctx, 11, 3, 2, 1, "#1e293b");
    px(ctx, 11, 7, 2, 1, "#1e293b");
    px(ctx, 4, 4, 2, 2, "#fef08a");
    px(ctx, 8, 4, 2, 2, "#fef08a");
    register(scene, "sprite_bug", c);
  }

  // Sleek Metro Express car
  {
    const [c, ctx] = makeCanvas(14, 28);
    px(ctx, 1, 1, 12, 26, "#065f46");
    px(ctx, 2, 2, 10, 24, "#10b981");
    px(ctx, 3, 4, 8, 5, "#d1fae5");
    px(ctx, 3, 12, 8, 5, "#d1fae5");
    px(ctx, 3, 20, 8, 4, "#d1fae5");
    px(ctx, 1, 0, 12, 2, "#fde047");
    register(scene, "sprite_train", c);
  }

  // 5 Distinct Hand-Colored City Vehicles (NO flat tinting!)
  // 1. Classic Yellow Taxi Cab
  {
    const [c, ctx] = makeCanvas(26, 13);
    px(ctx, 1, 10, 24, 3, "rgba(0,0,0,0.28)");
    px(ctx, 1, 5, 24, 5, "#facc15");
    px(ctx, 2, 4, 22, 2, "#fde047");
    px(ctx, 6, 1, 13, 4, "#eab308");
    px(ctx, 8, 2, 4, 3, "#1e293b");
    px(ctx, 13, 2, 4, 3, "#1e293b");
    px(ctx, 10, 0, 5, 2, "#fef9c3"); // TAXI roof sign
    // Black/white checker stripe
    for (let x = 4; x <= 20; x += 4) px(ctx, x, 7, 2, 1, "#0f172a");
    px(ctx, 4, 9, 4, 3, "#0f172a");
    px(ctx, 18, 9, 4, 3, "#0f172a");
    px(ctx, 5, 10, 2, 1, "#94a3b8");
    px(ctx, 19, 10, 2, 1, "#94a3b8");
    px(ctx, 23, 6, 2, 2, "#fef08a");
    px(ctx, 1, 6, 1, 2, "#ef4444");
    register(scene, "car_taxi", c);
  }

  // 2. Sleek Cyan Electric Coupe
  {
    const [c, ctx] = makeCanvas(26, 12);
    px(ctx, 1, 9, 24, 3, "rgba(0,0,0,0.28)");
    px(ctx, 2, 5, 22, 4, "#0284c7");
    px(ctx, 4, 4, 18, 2, "#38bdf8");
    px(ctx, 7, 1, 11, 4, "#0f172a"); // panoramic glass roof
    px(ctx, 8, 2, 9, 2, "#bae6fd");
    px(ctx, 4, 8, 4, 3, "#0f172a");
    px(ctx, 18, 8, 4, 3, "#0f172a");
    px(ctx, 5, 9, 2, 1, "#cbd5e1");
    px(ctx, 19, 9, 2, 1, "#cbd5e1");
    px(ctx, 23, 5, 2, 2, "#e0f2fe"); // LED lightbar
    px(ctx, 1, 5, 2, 1, "#f43f5e");
    register(scene, "car_ev", c);
  }

  // 3. Coral/Ruby City SUV with Roof Rack
  {
    const [c, ctx] = makeCanvas(28, 14);
    px(ctx, 1, 11, 26, 3, "rgba(0,0,0,0.28)");
    px(ctx, 2, 5, 24, 6, "#be123c");
    px(ctx, 2, 4, 23, 2, "#f43f5e");
    px(ctx, 3, 1, 17, 4, "#e11d48");
    px(ctx, 5, 2, 5, 3, "#0f172a");
    px(ctx, 11, 2, 6, 3, "#0f172a");
    px(ctx, 4, 0, 15, 1, "#334155"); // roof rack
    px(ctx, 4, 9, 5, 4, "#0f172a");
    px(ctx, 19, 9, 5, 4, "#0f172a");
    px(ctx, 5, 10, 3, 2, "#94a3b8");
    px(ctx, 20, 10, 3, 2, "#94a3b8");
    px(ctx, 25, 6, 2, 2, "#fef08a");
    px(ctx, 1, 6, 2, 2, "#ef4444");
    register(scene, "car_suv", c);
  }

  // 4. White/Emerald Delivery Van
  {
    const [c, ctx] = makeCanvas(30, 14);
    px(ctx, 1, 11, 28, 3, "rgba(0,0,0,0.28)");
    px(ctx, 2, 2, 20, 9, "#f8fafc"); // tall cargo body
    px(ctx, 2, 7, 20, 2, "#10b981"); // emerald stripe
    px(ctx, 22, 5, 6, 6, "#e2e8f0"); // cab
    px(ctx, 21, 3, 5, 4, "#1e293b"); // windshield
    px(ctx, 10, 0, 3, 2, "#f59e0b"); // roof beacon
    px(ctx, 5, 10, 4, 3, "#0f172a");
    px(ctx, 21, 10, 4, 3, "#0f172a");
    px(ctx, 6, 11, 2, 1, "#cbd5e1");
    px(ctx, 22, 11, 2, 1, "#cbd5e1");
    px(ctx, 27, 7, 2, 2, "#fef08a");
    px(ctx, 1, 7, 1, 2, "#ef4444");
    register(scene, "car_van", c);
  }

  // 5. Sleek Slate Executive Sedan
  {
    const [c, ctx] = makeCanvas(26, 12);
    px(ctx, 1, 9, 24, 3, "rgba(0,0,0,0.28)");
    px(ctx, 1, 5, 24, 4, "#334155");
    px(ctx, 2, 4, 22, 2, "#64748b");
    px(ctx, 6, 1, 13, 4, "#475569");
    px(ctx, 8, 2, 4, 3, "#0f172a");
    px(ctx, 13, 2, 4, 3, "#0f172a");
    px(ctx, 3, 7, 20, 1, "#94a3b8"); // subtle chrome trim
    px(ctx, 4, 8, 4, 3, "#0f172a");
    px(ctx, 18, 8, 4, 3, "#0f172a");
    px(ctx, 5, 9, 2, 1, "#e2e8f0");
    px(ctx, 19, 9, 2, 1, "#e2e8f0");
    px(ctx, 23, 5, 2, 2, "#fef08a");
    px(ctx, 1, 5, 1, 2, "#ef4444");
    register(scene, "car_sedan", c);
    register(scene, "sprite_car", c); // legacy alias
  }

  {
    const [c, ctx] = makeCanvas(16, 16);
    const grad = ctx.createRadialGradient(8, 8, 0, 8, 8, 8);
    grad.addColorStop(0, "rgba(255,255,255,0.95)");
    grad.addColorStop(0.5, "rgba(255,255,255,0.42)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 16, 16);
    register(scene, "fx_glow", c);
  }

  {
    const [c, ctx] = makeCanvas(10, 8);
    px(ctx, 2, 3, 5, 3, "#f8fafc");
    px(ctx, 6, 2, 2, 2, "#ffffff");
    px(ctx, 8, 3, 2, 1, "#f97316");
    px(ctx, 3, 6, 1, 2, "#b45309");
    px(ctx, 5, 6, 1, 2, "#b45309");
    register(scene, "sprite_bird", c);
  }

  {
    const [c, ctx] = makeCanvas(10, 14);
    px(ctx, 1, 0, 8, 12, "#0f172a");
    px(ctx, 2, 1, 6, 10, "#38bdf8");
    px(ctx, 4, 2, 2, 5, "#0f172a");
    px(ctx, 4, 8, 2, 2, "#0f172a");
    px(ctx, 3, 12, 4, 2, "#0f172a");
    register(scene, "fx_marker", c);
  }
}
