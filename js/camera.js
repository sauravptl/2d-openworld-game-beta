import { VIEWPORT_WIDTH, VIEWPORT_HEIGHT, WORLD_WIDTH, WORLD_HEIGHT, TILE_SIZE } from './utils.js';

// Camera system
export class Camera {
    constructor() {
        this.x = 0;
        this.y = 0;
        this.target = null;
        this.smoothing = 0.1;
    }
    
    follow(target) {
        this.target = target;
    }
    
    update(deltaTime) {
        if (this.target) {
            const targetX = this.target.position.x - VIEWPORT_WIDTH / 2;
            const targetY = this.target.position.y - VIEWPORT_HEIGHT / 2;
            
            // Smooth camera movement
            this.x += (targetX - this.x) * this.smoothing;
            this.y += (targetY - this.y) * this.smoothing;
            
            // World boundaries
            this.x = Math.max(0, Math.min(this.x, WORLD_WIDTH * TILE_SIZE - VIEWPORT_WIDTH));
            this.y = Math.max(0, Math.min(this.y, WORLD_HEIGHT * TILE_SIZE - VIEWPORT_HEIGHT));
        }
    }
    
    getViewBounds() {
        return {
            left: this.x,
            top: this.y,
            right: this.x + VIEWPORT_WIDTH,
            bottom: this.y + VIEWPORT_HEIGHT
        };
    }
}