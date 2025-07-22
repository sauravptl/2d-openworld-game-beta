import { Vector2, TILE_SIZE, WORLD_WIDTH, WORLD_HEIGHT } from './utils.js';
import { TileType } from './world.js';
import { gameState } from './gameState.js';

// Entity base class
export class Entity {
    constructor(x, y, width = TILE_SIZE, height = TILE_SIZE) {
        this.position = new Vector2(x, y);
        this.velocity = new Vector2(0, 0);
        this.width = width;
        this.height = height;
        this.health = 100;
        this.maxHealth = 100;
        this.active = true;
    }
    
    update(deltaTime) {
        this.position = this.position.add(new Vector2(
            this.velocity.x * deltaTime,
            this.velocity.y * deltaTime
        ));
    }
    
    draw(ctx, camera) {
        const screenX = this.position.x - camera.x;
        const screenY = this.position.y - camera.y;
        
        if (screenX < -this.width || screenX > 800 ||
            screenY < -this.height || screenY > 600) {
            return;
        }
        
        this.render(ctx, screenX, screenY);
    }
    
    render(ctx, x, y) {
        ctx.fillStyle = '#ff0000';
        ctx.fillRect(x, y, this.width, this.height);
    }
    
    getBounds() {
        return {
            left: this.position.x,
            right: this.position.x + this.width,
            top: this.position.y,
            bottom: this.position.y + this.height
        };
    }
    
    intersects(other) {
        const a = this.getBounds();
        const b = other.getBounds();
        
        return !(a.right <= b.left || 
                a.left >= b.right || 
                a.bottom <= b.top || 
                a.top >= b.bottom);
    }
}

// Player class
export class Player extends Entity {
    constructor(x, y) {
        super(x, y, TILE_SIZE - 4, TILE_SIZE - 4);
        this.speed = 120;
        this.experience = 0;
        this.level = 1;
        this.invulnerabilityTimer = 0;
    }
    
    update(deltaTime) {
        this.invulnerabilityTimer -= deltaTime;
        this.handleMovement(deltaTime);
        this.checkWorldCollision();
        super.update(deltaTime);
        
        // Regenerate health slowly
        if (this.health < this.maxHealth) {
            this.health = Math.min(this.maxHealth, this.health + 5 * deltaTime);
        }
    }
    
    handleMovement(deltaTime) {
        this.velocity.x = 0;
        this.velocity.y = 0;
        
        if (gameState.keys['w'] || gameState.keys['W'] || gameState.keys['ArrowUp']) this.velocity.y = -this.speed;
        if (gameState.keys['s'] || gameState.keys['S'] || gameState.keys['ArrowDown']) this.velocity.y = this.speed;
        if (gameState.keys['a'] || gameState.keys['A'] || gameState.keys['ArrowLeft']) this.velocity.x = -this.speed;
        if (gameState.keys['d'] || gameState.keys['D'] || gameState.keys['ArrowRight']) this.velocity.x = this.speed;
        
        // Diagonal movement normalization
        if (this.velocity.x !== 0 && this.velocity.y !== 0) {
            this.velocity.x *= 0.707;
            this.velocity.y *= 0.707;
        }
    }
    
    checkWorldCollision() {
        const futureX = this.position.x + this.velocity.x * (1/60);
        const futureY = this.position.y + this.velocity.y * (1/60);
        
        // Check tile collision
        const tileX = Math.floor((futureX + this.width/2) / TILE_SIZE);
        const tileY = Math.floor((futureY + this.height/2) / TILE_SIZE);
        
        if (tileX >= 0 && tileX < WORLD_WIDTH && tileY >= 0 && tileY < WORLD_HEIGHT) {
            const tile = gameState.world[tileY][tileX];
            if (tile === TileType.WATER || tile === TileType.TREE || tile === TileType.STONE) {
                this.velocity.x = 0;
                this.velocity.y = 0;
            }
        } else {
            // World boundaries
            this.velocity.x = 0;
            this.velocity.y = 0;
        }
    }
    
    takeDamage(amount) {
        if (this.invulnerabilityTimer <= 0) {
            this.health -= amount;
            this.invulnerabilityTimer = 1.0; // 1 second invulnerability
            return true;
        }
        return false;
    }
    
    render(ctx, x, y) {
        // Flashing effect when invulnerable
        const isFlashing = this.invulnerabilityTimer > 0 && Math.floor(Date.now() / 100) % 2;
        
        if (!isFlashing) {
            // Player body
            ctx.fillStyle = '#4a90e2';
            ctx.fillRect(x + 2, y + 2, this.width, this.height);
            
            // Player outline
            ctx.strokeStyle = '#2c5f8a';
            ctx.lineWidth = 2;
            ctx.strokeRect(x + 2, y + 2, this.width, this.height);
            
            // Simple face
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(x + 8, y + 8, 3, 3);
            ctx.fillRect(x + 15, y + 8, 3, 3);
            
            ctx.fillStyle = '#000000';
            ctx.fillRect(x + 8, y + 16, 8, 2);
        }
        
        // Health bar
        const barWidth = this.width;
        const barHeight = 4;
        const healthPercent = this.health / this.maxHealth;
        
        ctx.fillStyle = '#333333';
        ctx.fillRect(x + 2, y - 8, barWidth, barHeight);
        
        ctx.fillStyle = healthPercent > 0.5 ? '#00ff00' : 
                       healthPercent > 0.25 ? '#ffff00' : '#ff0000';
        ctx.fillRect(x + 2, y - 8, barWidth * healthPercent, barHeight);
    }
}

// Enemy class
export class Enemy extends Entity {
    constructor(x, y) {
        super(x, y, TILE_SIZE - 6, TILE_SIZE - 6);
        this.speed = 40 + Math.random() * 20;
        this.lastDirection = new Vector2(1, 0);
        this.changeDirectionTimer = 0;
        this.chaseDistance = 100;
        this.attackDistance = 35;
        this.attackCooldown = 0;
        this.health = 30;
        this.maxHealth = 30;
        this.wanderTimer = 0;
    }
    
    update(deltaTime) {
        this.attackCooldown -= deltaTime;
        this.wanderTimer -= deltaTime;
        this.ai(deltaTime);
        this.checkWorldCollision();
        super.update(deltaTime);
    }
    
    ai(deltaTime) {
        const player = gameState.player;
        const distance = this.position.distance(player.position);
        
        if (distance < this.attackDistance && this.attackCooldown <= 0) {
            this.attack(player);
            this.attackCooldown = 2.0; // 2 second cooldown
        } else if (distance < this.chaseDistance) {
            // Chase player
            const direction = new Vector2(
                player.position.x - this.position.x,
                player.position.y - this.position.y
            ).normalize();
            
            this.velocity.x = direction.x * this.speed;
            this.velocity.y = direction.y * this.speed;
        } else {
            // Wander randomly
            if (this.wanderTimer <= 0) {
                this.lastDirection.x = (Math.random() - 0.5) * 2;
                this.lastDirection.y = (Math.random() - 0.5) * 2;
                this.wanderTimer = 2 + Math.random() * 3;
            }
            
            this.velocity.x = this.lastDirection.x * this.speed * 0.3;
            this.velocity.y = this.lastDirection.y * this.speed * 0.3;
        }
    }
    
    attack(target) {
        if (this.intersects(target)) {
            if (target.takeDamage(15)) {
                console.log('Enemy attacks! Player health:', Math.floor(target.health));
            }
        }
    }
    
    checkWorldCollision() {
        const futureX = this.position.x + this.velocity.x * (1/60);
        const futureY = this.position.y + this.velocity.y * (1/60);
        
        const tileX = Math.floor((futureX + this.width/2) / TILE_SIZE);
        const tileY = Math.floor((futureY + this.height/2) / TILE_SIZE);
        
        if (tileX >= 0 && tileX < WORLD_WIDTH && tileY >= 0 && tileY < WORLD_HEIGHT) {
            const tile = gameState.world[tileY][tileX];
            if (tile === TileType.WATER || tile === TileType.TREE || tile === TileType.STONE) {
                this.velocity.x = -this.velocity.x * 0.5;
                this.velocity.y = -this.velocity.y * 0.5;
                this.wanderTimer = 0; // Force direction change
            }
        }
    }
    
    render(ctx, x, y) {
        // Enemy body
        ctx.fillStyle = '#e74c3c';
        ctx.fillRect(x + 3, y + 3, this.width, this.height);
        
        // Enemy outline
        ctx.strokeStyle = '#c0392b';
        ctx.lineWidth = 1;
        ctx.strokeRect(x + 3, y + 3, this.width, this.height);
        
        // Eyes
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(x + 6, y + 8, 2, 2);
        ctx.fillRect(x + 12, y + 8, 2, 2);
        
        // Health bar
        const barWidth = this.width;
        const barHeight = 3;
        const healthPercent = this.health / this.maxHealth;
        
        ctx.fillStyle = '#333333';
        ctx.fillRect(x + 3, y - 6, barWidth, barHeight);
        ctx.fillStyle = '#00ff00';
        ctx.fillRect(x + 3, y - 6, barWidth * healthPercent, barHeight);
    }
}

// Item class
export class Item extends Entity {
    constructor(x, y, type, value = 1) {
        super(x, y, 20, 20);
        this.type = type;
        this.value = value;
        this.collectible = true;
        this.bobTimer = Math.random() * Math.PI * 2;
        this.originalY = y;
    }
    
    update(deltaTime) {
        // Floating animation
        this.bobTimer += deltaTime * 3;
        this.position.y = this.originalY + Math.sin(this.bobTimer) * 3;
        
        // Check if player is close enough to collect
        if (this.collectible && gameState.player.intersects(this)) {
            this.collect();
        }
    }
    
    collect() {
        if (gameState.inventory.addItem(this)) {
            this.active = false;
            gameState.score += this.value * 10;
            
            // Special item effects
            if (this.type === 'health') {
                gameState.player.health = Math.min(gameState.player.maxHealth, 
                    gameState.player.health + 30);
            }
            
            console.log(`Collected ${this.type}!`);
        }
    }
    
    render(ctx, x, y) {
        // Glow effect
        const glowSize = 24;
        const gradient = ctx.createRadialGradient(x + 10, y + 10, 0, x + 10, y + 10, glowSize/2);
        
        switch(this.type) {
            case 'coin':
                gradient.addColorStop(0, 'rgba(241, 196, 15, 0.3)');
                gradient.addColorStop(1, 'rgba(241, 196, 15, 0)');
                ctx.fillStyle = gradient;
                ctx.fillRect(x - 2, y - 2, glowSize, glowSize);
                
                ctx.fillStyle = '#f1c40f';
                ctx.beginPath();
                ctx.arc(x + 10, y + 10, 8, 0, Math.PI * 2);
                ctx.fill();
                
                ctx.strokeStyle = '#f39c12';
                ctx.lineWidth = 2;
                ctx.stroke();
                break;
                
            case 'health':
                gradient.addColorStop(0, 'rgba(231, 76, 60, 0.3)');
                gradient.addColorStop(1, 'rgba(231, 76, 60, 0)');
                ctx.fillStyle = gradient;
                ctx.fillRect(x - 2, y - 2, glowSize, glowSize);
                
                ctx.fillStyle = '#e74c3c';
                ctx.fillRect(x + 6, y + 4, 8, 4);
                ctx.fillRect(x + 8, y + 2, 4, 8);
                ctx.fillRect(x + 8, y + 10, 4, 6);
                break;
                
            case 'key':
                gradient.addColorStop(0, 'rgba(243, 156, 18, 0.3)');
                gradient.addColorStop(1, 'rgba(243, 156, 18, 0)');
                ctx.fillStyle = gradient;
                ctx.fillRect(x - 2, y - 2, glowSize, glowSize);
                
                ctx.fillStyle = '#f39c12';
                ctx.fillRect(x + 4, y + 10, 12, 4);
                ctx.fillRect(x + 4, y + 4, 4, 10);
                ctx.fillRect(x + 12, y + 8, 3, 2);
                ctx.fillRect(x + 12, y + 12, 3, 2);
                break;
                
            case 'gem':
                gradient.addColorStop(0, 'rgba(155, 89, 182, 0.3)');
                gradient.addColorStop(1, 'rgba(155, 89, 182, 0)');
                ctx.fillStyle = gradient;
                ctx.fillRect(x - 2, y - 2, glowSize, glowSize);
                
                ctx.fillStyle = '#9b59b6';
                ctx.beginPath();
                ctx.moveTo(x + 10, y + 4);
                ctx.lineTo(x + 16, y + 8);
                ctx.lineTo(x + 14, y + 16);
                ctx.lineTo(x + 6, y + 16);
                ctx.lineTo(x + 4, y + 8);
                ctx.closePath();
                ctx.fill();
                break;
        }
    }
}