// Inventory system
export class Inventory {
    constructor(size) {
        this.slots = new Array(size).fill(null);
        this.size = size;
    }
    
    addItem(item) {
        // Try to stack with existing items first
        for (let i = 0; i < this.size; i++) {
            if (this.slots[i] && this.slots[i].type === item.type) {
                this.slots[i].count += item.value;
                this.updateUI();
                return true;
            }
        }
        
        // If no stacking possible, find empty slot
        for (let i = 0; i < this.size; i++) {
            if (this.slots[i] === null) {
                this.slots[i] = {
                    type: item.type,
                    value: item.value,
                    count: item.value
                };
                this.updateUI();
                return true;
            }
        }
        
        return false; // Inventory full
    }
    
    removeItem(index) {
        if (index >= 0 && index < this.size && this.slots[index]) {
            const item = this.slots[index];
            
            // Use item effect
            this.useItem(item);
            
            item.count--;
            if (item.count <= 0) {
                this.slots[index] = null;
            }
            this.updateUI();
            return true;
        }
        return false;
    }
    
    useItem(item) {
        // Import gameState here to avoid circular dependency
        import('./gameState.js').then(module => {
            const { gameState } = module;
            
            switch(item.type) {
                case 'health':
                    gameState.player.health = Math.min(gameState.player.maxHealth, 
                        gameState.player.health + 25);
                    console.log('Used health potion!');
                    break;
                case 'coin':
                    gameState.score += item.value * 5;
                    console.log('Spent coin for bonus points!');
                    break;
                case 'key':
                    console.log('Used key! (No locked doors yet)');
                    break;
                case 'gem':
                    gameState.score += item.value * 20;
                    console.log('Sold gem for big points!');
                    break;
            }
        });
    }
    
    updateUI() {
        for (let i = 0; i < this.size; i++) {
            const slot = document.getElementById(`slot-${i}`);
            if (this.slots[i]) {
                const item = this.slots[i];
                const shortName = this.getShortName(item.type);
                const itemName = item.type.charAt(0).toUpperCase() + item.type.slice(1);

                slot.innerHTML = `<span style="font-size: 8px; display: block;">${shortName}</span><span style="font-size: 10px; display: block;">${item.count}</span>`;
                slot.className = 'inventory-slot filled';
                slot.setAttribute('aria-label', `${itemName}, Quantity: ${item.count}`);
                slot.setAttribute('title', `${itemName} (x${item.count})`);
            } else {
                slot.innerHTML = '';
                slot.className = 'inventory-slot';
                slot.setAttribute('aria-label', 'Empty inventory slot');
                slot.removeAttribute('title');
            }
        }
    }
    
    getShortName(type) {
        const names = {
            'coin': 'COIN',
            'health': 'HP',
            'key': 'KEY',
            'gem': 'GEM'
        };
        return names[type] || type.toUpperCase().substr(0, 3);
    }
}