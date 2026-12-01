export const RECIPES = [
  { id: 'campfire', name: 'Embershine Campfire', cost: { wood: 5, stone: 3 }, desc: 'Warmth & Light' },
  { id: 'wall', name: 'Bastion Wall', cost: { wood: 3 }, desc: 'Protective Barrier' },
  { id: 'torch', name: 'Solar Torch', cost: { wood: 2, stone: 1 }, desc: 'Portable Light' },
  { id: 'spear', name: 'GleamSpear', cost: { wood: 4, stone: 2 }, desc: 'Melee Weapon' }
];

export function canCraft(inventory, recipe) {
  for (let [item, count] of Object.entries(recipe.cost)) {
    if (!inventory.has(item, count)) return false;
  }
  return true;
}

export function craftItem(inventory, recipe) {
  if (!canCraft(inventory, recipe)) return false;
  for (let [item, count] of Object.entries(recipe.cost)) {
    inventory.remove(item, count);
  }
  inventory.add(recipe.id, 1);
  return true;
}
