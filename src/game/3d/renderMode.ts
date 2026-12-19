// Keep the fallback Phaser renderer available when WebGL initialization fails.
const spatialGames = new WeakSet<object>();
export function markSpatialGame(game: object) { spatialGames.add(game); }
export function isSpatialGame(game: object) { return spatialGames.has(game); }
