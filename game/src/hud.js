import { RECIPES } from './crafting.js';
import { ITEMS } from './items.js';

export function renderHUD(ctx, player, dayCycle, gameState, craftingOpen) {
  if (gameState === 'title') {
    // Title Screen backdrop banner card
    ctx.fillStyle = 'rgba(15, 23, 42, 0.82)';
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(ctx.canvas.width / 2 - 450, ctx.canvas.height / 2 - 200, 900, 400, 16);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 64px system-ui';
    ctx.textAlign = 'center';
    ctx.fillText('AETHELGARD', ctx.canvas.width / 2, ctx.canvas.height / 2 - 100);

    ctx.fillStyle = '#38bdf8';
    ctx.font = '24px system-ui';
    ctx.fillText('Survival in the Untamed Wilds', ctx.canvas.width / 2, ctx.canvas.height / 2 - 40);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '18px system-ui';
    ctx.fillText('Press [ ENTER ] or Click to Begin Your Journey', ctx.canvas.width / 2, ctx.canvas.height / 2 + 30);

    ctx.fillStyle = '#64748b';
    ctx.font = '14px system-ui';
    ctx.fillText('Controls: WASD to Move | Mouse to Gather & Attack | E or Click Craft | 1-9 Hotbar', ctx.canvas.width / 2, ctx.canvas.height / 2 + 90);
    return;
  }

  if (gameState === 'gameover') {
    ctx.fillStyle = 'rgba(127, 29, 29, 0.85)';
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 64px system-ui';
    ctx.textAlign = 'center';
    ctx.fillText('YOU DIED', ctx.canvas.width / 2, ctx.canvas.height / 2 - 40);

    ctx.fillStyle = '#fecaca';
    ctx.font = '22px system-ui';
    ctx.fillText('The wilderness claimed another wanderer.', ctx.canvas.width / 2, ctx.canvas.height / 2 + 20);

    ctx.fillStyle = '#f8fafc';
    ctx.font = '18px system-ui';
    ctx.fillText('Press [ R ] to Restart', ctx.canvas.width / 2, ctx.canvas.height / 2 + 80);
    return;
  }

  // Playing HUD
  // Health Bar
  ctx.fillStyle = 'rgba(15, 23, 42, 0.7)';
  ctx.fillRect(20, 20, 240, 28);
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(22, 22, (player.health / player.maxHealth) * 236, 24);
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 14px system-ui';
  ctx.textAlign = 'left';
  ctx.fillText(`Health: ${Math.ceil(player.health)}/${player.maxHealth}`, 30, 39);

  // Hunger Bar
  ctx.fillStyle = 'rgba(15, 23, 42, 0.7)';
  ctx.fillRect(20, 58, 240, 28);
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(22, 60, (player.hunger / player.maxHunger) * 236, 24);
  ctx.fillStyle = '#f8fafc';
  ctx.fillText(`Hunger: ${Math.ceil(player.hunger)}/${player.maxHunger}`, 30, 77);

  // Time & Day / Night Clock
  ctx.fillStyle = 'rgba(15, 23, 42, 0.8)';
  ctx.beginPath();
  ctx.roundRect(ctx.canvas.width - 180, 20, 160, 50, 8);
  ctx.fill();
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 16px system-ui';
  ctx.textAlign = 'center';
  const isNight = dayCycle.isNight();
  ctx.fillText(`${isNight ? '🌙 Night' : '☀️ Day'} (${dayCycle.getTimeString()})`, ctx.canvas.width - 100, 50);

  // Hotbar
  const slotSize = 54;
  const hotbarWidth = 9 * slotSize;
  const startX = (ctx.canvas.width - hotbarWidth) / 2;
  const startY = ctx.canvas.height - 70;

  for (let i = 0; i < 9; i++) {
    const sx = startX + i * slotSize;
    ctx.fillStyle = i === player.inventory.selectedSlot ? 'rgba(56, 189, 248, 0.3)' : 'rgba(15, 23, 42, 0.8)';
    ctx.strokeStyle = i === player.inventory.selectedSlot ? '#38bdf8' : '#334155';
    ctx.lineWidth = i === player.inventory.selectedSlot ? 3 : 2;
    ctx.beginPath();
    ctx.roundRect(sx, startY, slotSize - 4, slotSize - 4, 6);
    ctx.fill();
    ctx.stroke();

    const slot = player.inventory.slots[i];
    if (slot && slot.item) {
      const itemDef = ITEMS[slot.item];
      ctx.fillStyle = itemDef ? itemDef.color : '#fff';
      ctx.beginPath();
      ctx.arc(sx + slotSize / 2 - 2, startY + slotSize / 2 - 2, 16, 0, Math.PI * 2);
      ctx.fill();

      if (slot.count > 1) {
        ctx.fillStyle = '#f8fafc';
        ctx.font = '12px system-ui';
        ctx.textAlign = 'right';
        ctx.fillText(slot.count, sx + slotSize - 10, startY + slotSize - 12);
      }
    }
  }

  // Crafting Menu Button / Panel
  ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
  ctx.strokeStyle = craftingOpen ? '#38bdf8' : '#334155';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(ctx.canvas.width - 200, ctx.canvas.height - 140, 180, 50, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 16px system-ui';
  ctx.textAlign = 'center';
  ctx.fillText(`[E] Crafting ${craftingOpen ? '▼' : '▲'}`, ctx.canvas.width - 110, ctx.canvas.height - 110);

  if (craftingOpen) {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.95)';
    ctx.strokeStyle = '#334155';
    ctx.beginPath();
    ctx.roundRect(ctx.canvas.width - 320, ctx.canvas.height - 380, 300, 220, 10);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 16px system-ui';
    ctx.textAlign = 'left';
    ctx.fillText('Crafting Recipes', ctx.canvas.width - 300, ctx.canvas.height - 345);

    RECIPES.forEach((rec, idx) => {
      const ry = ctx.canvas.height - 320 + idx * 48;
      ctx.fillStyle = 'rgba(30, 41, 59, 0.8)';
      ctx.fillRect(ctx.canvas.width - 310, ry, 280, 40);

      ctx.fillStyle = '#f8fafc';
      ctx.font = '14px system-ui';
      ctx.fillText(rec.name, ctx.canvas.width - 290, ry + 25);

      let costStr = Object.entries(rec.cost).map(([k, v]) => `${v} ${k}`).join(', ');
      ctx.fillStyle = '#94a3b8';
      ctx.font = '11px system-ui';
      ctx.fillText(costStr, ctx.canvas.width - 290, ry + 39);

      ctx.fillStyle = '#38bdf8';
      ctx.font = '12px system-ui';
      ctx.textAlign = 'right';
      ctx.fillText(`[${idx + 1}] Craft`, ctx.canvas.width - 45, ry + 25);
      ctx.textAlign = 'left';
    });
  }
}
