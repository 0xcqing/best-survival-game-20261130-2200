import { ITEMS } from './items.js';

export class Inventory {
  constructor(size = 9) {
    this.size = size;
    this.slots = new Array(size).fill(null).map(() => ({ item: null, count: 0 }));
    this.selectedSlot = 0;
  }

  add(itemId, count = 1) {
    const itemDef = ITEMS[itemId];
    if (!itemDef) return false;

    // First try stacking into existing slots
    for (let slot of this.slots) {
      if (slot.item === itemId && slot.count < itemDef.stack) {
        const canAdd = Math.min(count, itemDef.stack - slot.count);
        slot.count += canAdd;
        count -= canAdd;
        if (count <= 0) return true;
      }
    }

    // Then put in empty slots
    for (let slot of this.slots) {
      if (!slot.item) {
        slot.item = itemId;
        const canAdd = Math.min(count, itemDef.stack);
        slot.count = canAdd;
        count -= canAdd;
        if (count <= 0) return true;
      }
    }

    return count === 0;
  }

  has(itemId, count = 1) {
    let total = 0;
    for (let slot of this.slots) {
      if (slot.item === itemId) total += slot.count;
    }
    return total >= count;
  }

  remove(itemId, count = 1) {
    for (let slot of this.slots) {
      if (slot.item === itemId) {
        const take = Math.min(count, slot.count);
        slot.count -= take;
        count -= take;
        if (slot.count <= 0) {
          slot.item = null;
          slot.count = 0;
        }
        if (count <= 0) return true;
      }
    }
    return count <= 0;
  }

  getSelectedItem() {
    return this.slots[this.selectedSlot];
  }
}
