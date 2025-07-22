import { SimpleNoise, TILE_SIZE, WORLD_WIDTH, WORLD_HEIGHT } from './utils.js';

// Tile types
export const TileType = {
    GRASS: 0,
    WATER: 1,
    STONE: 2,
    TREE: 3,
    SAND: 4,
    FLOWER: 5
};

// World generation
export class WorldGenerator {
    constructor() {
        this.noise = new SimpleNoise(42);
        this.detailNoise = new SimpleNoise(123);
    }
    
    generateTile(x, y) {
        const noiseValue = this.noise.noise(x * 0.1, y * 0.1);
        const elevation = this.noise.noise(x * 0.05, y * 0.05);
        const detail = this.detailNoise.noise(x * 0.2, y * 0.2);
        
        // Water bodies
        if (noiseValue < 0.15) return TileType.WATER;
        
        // Mountains and rocky areas
        if (elevation > 0.7) return TileType.STONE;
        
        // Forests
        if (noiseValue > 0.6 && elevation > 0.3 && elevation < 0.7) {
            return TileType.TREE;
        }
        
        // Beaches near water
        if (noiseValue < 0.25 && elevation < 0.4) return TileType.SAND;
        
        // Flower patches
        if (detail > 0.8 && noiseValue > 0.3 && noiseValue < 0.6) {
            return TileType.FLOWER;
        }
        
        return TileType.GRASS;
    }
    
    generateWorld() {
        const world = [];
        for (let y = 0; y < WORLD_HEIGHT; y++) {
            world[y] = [];
            for (let x = 0; x < WORLD_WIDTH; x++) {
                world[y][x] = this.generateTile(x, y);
            }
        }
        return world;
    }
    
    isSolid(tileType) {
        return tileType === TileType.WATER || 
               tileType === TileType.TREE || 
               tileType === TileType.STONE;
    }
}