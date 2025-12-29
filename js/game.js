import { TILE_SIZE, WORLD_WIDTH, WORLD_HEIGHT } from './utils.js';
import { WorldGenerator } from './world.js';
import { Player, Enemy, Item } from './entities.js';
import { Inventory } from './inventory.js';
import { Camera } from './camera.js';
import { Renderer } from './renderer.js';
import { gameState } from './gameState.js';

// Game class
export class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.renderer = new Renderer(this.canvas);
        this.camera = new Camera();
        this.lastTime = 0;
        this.running = false;
        
        this.init();
    }
    
    init() {
        // Generate world
        const worldGen = new WorldGenerator();
        gameState.world = worldGen.generateWorld();
        
        // Create player
        gameState.player = new Player(WORLD_WIDTH * TILE_SIZE / 2, WORLD_HEIGHT * TILE_SIZE / 2);
        this.camera.follow(gameState.player);
        gameState.camera = this.camera;
        
        // Create inventory
        gameState.inventory = new Inventory(5);
        
        // Spawn enemies
        this.spawnEnemies();
        
        // Spawn items
        this.spawnItems();
        
        this.setupEventListeners();
    }
    
    spawnEnemies() {
        gameState.entities = [];
        for (let i = 0; i < 15; i++) {
            let x, y;
            let attempts = 0;
            
            do {
                x = Math.random() * WORLD_WIDTH * TILE_SIZE;
                y = Math.random() * WORLD_HEIGHT * TILE_SIZE;
                attempts++;
            } while (this.isSpawnLocationBlocked(x, y) && attempts < 50);
            
            if (attempts < 50) {
                gameState.entities.push(new Enemy(x, y));
            }
        }
    }
    
    spawnItems() {
        gameState.items = [];
        const itemTypes = ['coin', 'health', 'key', 'gem'];
        
        for (let i = 0; i < 30; i++) {
            let x, y;
            let attempts = 0;
            
            do {
                x = Math.random() * WORLD_WIDTH * TILE_SIZE;
                y = Math.random() * WORLD_HEIGHT * TILE_SIZE;
                attempts++;
            } while (this.isSpawnLocationBlocked(x, y) && attempts < 50);
            
            if (attempts < 50) {
                const type = itemTypes[Math.floor(Math.random() * itemTypes.length)];
                const value = type === 'gem' ? Math.floor(Math.random() * 5) + 3 :
                             type === 'coin' ? Math.floor(Math.random() * 3) + 1 :
                             1;
                gameState.items.push(new Item(x, y, type, value));
            }
        }
    }
    
    isSpawnLocationBlocked(x, y) {
        const tileX = Math.floor(x / TILE_SIZE);
        const tileY = Math.floor(y / TILE_SIZE);
        
        if (tileX < 0 || tileX >= WORLD_WIDTH || tileY < 0 || tileY >= WORLD_HEIGHT) {
            return true;
        }
        
        const tile = gameState.world[tileY][tileX];
        return tile === 1 || tile === 2 || tile === 3; // Water, Stone, Tree
    }
    
    setupEventListeners() {
        // Keyboard input
        document.addEventListener('keydown', (e) => {
            gameState.keys[e.key] = true;
            
            // Prevent default for game keys
            if (['w', 'a', 's', 'd', 'W', 'A', 'S', 'D', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
                e.preventDefault();
            }
        });
        
        document.addEventListener('keyup', (e) => {
            gameState.keys[e.key] = false;
        });
        
        // Inventory interactions
        const handleInventoryInteraction = (target) => {
            const slot = target.closest('.inventory-slot');
            if (slot) {
                const index = parseInt(slot.id.split('-')[1]);
                // Only attempt to use item if slot is filled (or if we want to support empty slot interactions later)
                // The removeItem method checks bounds and existence internally
                if (gameState.inventory.removeItem(index)) {
                    // Refocus the slot after action if it's still focusable,
                    // though removeItem triggers updateUI which might mess with focus if we weren't careful.
                    // Since we're not destroying the slot element itself in updateUI, focus should persist.
                    slot.focus();
                }
            }
        };

        document.addEventListener('click', (e) => {
            handleInventoryInteraction(e.target);
        });

        // Keyboard support for inventory
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                const activeElement = document.activeElement;
                if (activeElement && activeElement.classList.contains('inventory-slot')) {
                    e.preventDefault(); // Prevent scrolling for Space
                    handleInventoryInteraction(activeElement);
                }
            }
        });
        
        // Prevent context menu on right click
        this.canvas.addEventListener('contextmenu', (e) => {
            e.preventDefault();
        });
    }
    
    update(deltaTime) {
        if (gameState.paused) return;
        
        // Update camera
        this.camera.update(deltaTime);
        
        // Update player
        if (gameState.player) {
            gameState.player.update(deltaTime);
        }
        
        // Update entities
        gameState.entities.forEach(entity => {
            if (entity.active) {
                entity.update(deltaTime);
                if (entity.health <= 0) {
                    entity.active = false;
                    gameState.score += 100;
                    
                    // Add particle effect
                    this.renderer.addParticle(
                        entity.position.x + entity.width/2,
                        entity.position.y + entity.height/2,
                        '#ff6b6b',
                        2.0
                    );
                }
            }
        });
        
        // Update items
        gameState.items.forEach(item => {
            if (item.active) {
                item.update(deltaTime);
            }
        });
        
        // Clean up inactive entities and items
        gameState.entities = gameState.entities.filter(entity => entity.active);
        gameState.items = gameState.items.filter(item => item.active);
        
        // Spawn new enemies if needed
        if (gameState.entities.length < 5) {
            this.spawnEnemies();
        }
        
        // Spawn new items if needed
        if (gameState.items.length < 10) {
            this.spawnItems();
        }
        
        // Update UI
        this.updateUI();
        
        // Check game over
        if (gameState.player && gameState.player.health <= 0) {
            this.gameOver();
        }
    }
    
    updateUI() {
        const healthElement = document.getElementById('health');
        const scoreElement = document.getElementById('score');
        const levelElement = document.getElementById('level');
        const healthBarElement = document.getElementById('healthBar');
        
        if (gameState.player) {
            const health = Math.max(0, Math.floor(gameState.player.health));
            healthElement.textContent = health;
            
            const healthPercent = health / gameState.player.maxHealth * 100;
            healthBarElement.style.width = `${healthPercent}%`;
        }
        
        scoreElement.textContent = gameState.score;
        levelElement.textContent = gameState.level;
    }
    
    gameLoop(currentTime) {
        if (!this.running) return;
        
        const deltaTime = Math.min((currentTime - this.lastTime) / 1000, 0.016); // Cap at 60fps
        this.lastTime = currentTime;
        
        this.update(deltaTime);
        this.renderer.render(gameState, this.camera, deltaTime);
        
        requestAnimationFrame((time) => this.gameLoop(time));
    }
    
    start() {
        this.running = true;
        this.lastTime = performance.now();
        requestAnimationFrame((time) => this.gameLoop(time));
        console.log('🎮 Open World Game Started! Use WASD to move around!');
    }
    
    stop() {
        this.running = false;
    }
    
    gameOver() {
        gameState.paused = true;
        
        setTimeout(() => {
            const restart = confirm(`Game Over! Your Score: ${gameState.score}\n\nWould you like to restart?`);
            if (restart) {
                this.restart();
            }
        }, 1000);
    }
    
    restart() {
        // Reset game state
        gameState.entities = [];
        gameState.items = [];
        gameState.score = 0;
        gameState.level = 1;
        gameState.paused = false;
        
        // Reinitialize
        this.init();
        console.log('🔄 Game Restarted!');
    }
}