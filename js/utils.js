// Game Constants
export const TILE_SIZE = 32;
export const WORLD_WIDTH = 200;
export const WORLD_HEIGHT = 200;
export const VIEWPORT_WIDTH = 800;
export const VIEWPORT_HEIGHT = 600;

// Vector2 utility class
export class Vector2 {
    constructor(x = 0, y = 0) {
        this.x = x;
        this.y = y;
    }
    
    add(other) {
        return new Vector2(this.x + other.x, this.y + other.y);
    }
    
    distance(other) {
        const dx = this.x - other.x;
        const dy = this.y - other.y;
        return Math.sqrt(dx * dx + dy * dy);
    }
    
    normalize() {
        const length = Math.sqrt(this.x * this.x + this.y * this.y);
        if (length === 0) return new Vector2(0, 0);
        return new Vector2(this.x / length, this.y / length);
    }
    
    multiply(scalar) {
        return new Vector2(this.x * scalar, this.y * scalar);
    }
}

// Noise generation for procedural world
export class SimpleNoise {
    constructor(seed = 1) {
        this.seed = seed;
    }
    
    random(x, y) {
        const n = Math.sin(x * 12.9898 + y * 78.233 + this.seed) * 43758.5453;
        return (n - Math.floor(n));
    }
    
    noise(x, y) {
        const i = Math.floor(x);
        const j = Math.floor(y);
        const fx = x - i;
        const fy = y - j;
        
        const a = this.random(i, j);
        const b = this.random(i + 1, j);
        const c = this.random(i, j + 1);
        const d = this.random(i + 1, j + 1);
        
        const i1 = this.lerp(a, b, this.smoothstep(fx));
        const i2 = this.lerp(c, d, this.smoothstep(fx));
        
        return this.lerp(i1, i2, this.smoothstep(fy));
    }
    
    lerp(a, b, t) {
        return a + t * (b - a);
    }
    
    smoothstep(t) {
        return t * t * (3 - 2 * t);
    }
}