import { TILE_SIZE, VIEWPORT_WIDTH, VIEWPORT_HEIGHT, WORLD_WIDTH, WORLD_HEIGHT } from './utils.js';
import { TileType } from './world.js';

// Renderer
export class Renderer {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.particleSystem = [];
    }
    
    drawTile(x, y, tileType) {
        const screenX = Math.floor(x - this.camera.x);
        const screenY = Math.floor(y - this.camera.y);
        
        // Skip if outside viewport
        if (screenX < -TILE_SIZE || screenX > VIEWPORT_WIDTH ||
            screenY < -TILE_SIZE || screenY > VIEWPORT_HEIGHT) {
            return;
        }
        
        let color, secondaryColor;
        switch(tileType) {
            case TileType.GRASS: 
                color = '#2a5f3f'; 
                secondaryColor = '#1e4a30';
                break;
            case TileType.WATER: 
                color = '#3498db'; 
                secondaryColor = '#2980b9';
                break;
            case TileType.STONE: 
                color = '#7f8c8d'; 
                secondaryColor = '#95a5a6';
                break;
            case TileType.TREE: 
                color = '#27ae60'; 
                secondaryColor = '#229954';
                break;
            case TileType.SAND: 
                color = '#f1c40f'; 
                secondaryColor = '#f39c12';
                break;
            case TileType.FLOWER:
                color = '#e91e63';
                secondaryColor = '#ad1457';
                break;
            default: 
                color = '#2a5f3f';
                secondaryColor = '#1e4a30';
        }
        
        // Base tile
        this.ctx.fillStyle = color;
        this.ctx.fillRect(screenX, screenY, TILE_SIZE, TILE_SIZE);
        
        // Add texture/detail
        if (tileType === TileType.WATER) {
            // Water animation effect
            const waveOffset = Math.sin((Date.now() * 0.003) + (x + y) * 0.1) * 2;
            this.ctx.fillStyle = secondaryColor;
            this.ctx.fillRect(screenX, screenY + waveOffset, TILE_SIZE, 2);
            this.ctx.fillRect(screenX, screenY + 16 + waveOffset, TILE_SIZE, 2);
        } else if (tileType === TileType.TREE) {
            // Tree trunk
            this.ctx.fillStyle = '#8b4513';
            this.ctx.fillRect(screenX + 12, screenY + 20, 8, 12);
            // Tree crown details
            this.ctx.fillStyle = secondaryColor;
            this.ctx.fillRect(screenX + 4, screenY + 4, 24, 20);
        } else if (tileType === TileType.FLOWER) {
            // Grass base
            this.ctx.fillStyle = '#2a5f3f';
            this.ctx.fillRect(screenX, screenY, TILE_SIZE, TILE_SIZE);
            // Flower petals
            this.ctx.fillStyle = color;
            this.ctx.fillRect(screenX + 12, screenY + 8, 8, 8);
            this.ctx.fillStyle = '#ffeb3b';
            this.ctx.fillRect(screenX + 14, screenY + 10, 4, 4);
        }
        
        // Subtle tile borders for better visibility
        this.ctx.strokeStyle = 'rgba(0,0,0,0.05)';
        this.ctx.lineWidth = 1;
        this.ctx.strokeRect(screenX, screenY, TILE_SIZE, TILE_SIZE);
    }
    
    addParticle(x, y, color, life = 1.0) {
        this.particleSystem.push({
            x, y, 
            vx: (Math.random() - 0.5) * 100,
            vy: (Math.random() - 0.5) * 100,
            color, 
            life, 
            maxLife: life
        });
    }
    
    updateParticles(deltaTime) {
        for (let i = this.particleSystem.length - 1; i >= 0; i--) {
            const particle = this.particleSystem[i];
            particle.x += particle.vx * deltaTime;
            particle.y += particle.vy * deltaTime;
            particle.life -= deltaTime;
            
            if (particle.life <= 0) {
                this.particleSystem.splice(i, 1);
            }
        }
    }
    
    renderParticles() {
        this.particleSystem.forEach(particle => {
            const alpha = particle.life / particle.maxLife;
            const screenX = particle.x - this.camera.x;
            const screenY = particle.y - this.camera.y;
            
            this.ctx.globalAlpha = alpha;
            this.ctx.fillStyle = particle.color;
            this.ctx.fillRect(screenX, screenY, 2, 2);
            this.ctx.globalAlpha = 1;
        });
    }
    
    render(gameState, camera, deltaTime) {
        this.camera = camera;
        
        // Clear canvas with gradient background
        const gradient = this.ctx.createLinearGradient(0, 0, 0, VIEWPORT_HEIGHT);
        gradient.addColorStop(0, '#87CEEB');
        gradient.addColorStop(1, '#98FB98');
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, VIEWPORT_WIDTH, VIEWPORT_HEIGHT);
        
        // Calculate visible tile range
        const startX = Math.max(0, Math.floor(camera.x / TILE_SIZE) - 1);
        const startY = Math.max(0, Math.floor(camera.y / TILE_SIZE) - 1);
        const endX = Math.min(WORLD_WIDTH, Math.ceil((camera.x + VIEWPORT_WIDTH) / TILE_SIZE) + 1);
        const endY = Math.min(WORLD_HEIGHT, Math.ceil((camera.y + VIEWPORT_HEIGHT) / TILE_SIZE) + 1);
        
        // Render world tiles
        for (let y = startY; y < endY; y++) {
            for (let x = startX; x < endX; x++) {
                this.drawTile(x * TILE_SIZE, y * TILE_SIZE, gameState.world[y][x]);
            }
        }
        
        // Render entities
        gameState.entities.forEach(entity => {
            if (entity.active) {
                entity.draw(this.ctx, camera);
            }
        });
        
        // Render items
        gameState.items.forEach(item => {
            if (item.active) {
                item.draw(this.ctx, camera);
            }
        });
        
        // Render player
        if (gameState.player) {
            gameState.player.draw(this.ctx, camera);
        }
        
        // Update and render particles
        this.updateParticles(deltaTime);
        this.renderParticles();
        
        // Add some atmospheric effects
        this.renderAtmosphere();
    }
    
    renderAtmosphere() {
        // Subtle vignette effect
        const gradient = this.ctx.createRadialGradient(
            VIEWPORT_WIDTH / 2, VIEWPORT_HEIGHT / 2, 0,
            VIEWPORT_WIDTH / 2, VIEWPORT_HEIGHT / 2, VIEWPORT_WIDTH
        );
        gradient.addColorStop(0, 'rgba(0,0,0,0)');
        gradient.addColorStop(1, 'rgba(0,0,0,0.1)');
        
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, VIEWPORT_WIDTH, VIEWPORT_HEIGHT);
    }
}