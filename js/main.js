import { Game } from './game.js';

// Initialize and start the game
document.addEventListener('DOMContentLoaded', () => {
    const game = new Game();
    game.start();
    
    // Add some helpful console messages
    console.log('🌍 Open World Adventure Loaded!');
    console.log('📋 Controls:');
    console.log('  • WASD or Arrow Keys - Move');
    console.log('  • Click inventory items - Use/Drop items');
    console.log('  • Collect items by walking over them');
    console.log('  • Avoid red enemies - they hurt!');
    console.log('  • Health potions restore 30 HP');
    console.log('  • Gems and coins give bonus points');
    
    // Make game accessible globally for debugging
    window.game = game;
});