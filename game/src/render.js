import { CONFIG } from './config.js';

export function renderGame(ctx, world, player, creatureManager, dayCycle, camera) {
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);

  // Background Terrain (grassland feel)
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);

  // Draw grid / world texture pattern
  const tileSize = CONFIG.TILE_SIZE;
  const startX = Math.floor((camera.x - CONFIG.CANVAS_WIDTH / 2) / tileSize) * tileSize;
  const startY = Math.floor((camera.y - CONFIG.CANVAS_HEIGHT / 2) / tileSize) * tileSize;
  const endX = startX + CONFIG.CANVAS_WIDTH + tileSize * 2;
  const endY = startY + CONFIG.CANVAS_HEIGHT + tileSize * 2;

  ctx.strokeStyle = 'rgba(51, 65, 85, 0.4)';
  ctx.lineWidth = 1;
  for (let x = startX; x < endX; x += tileSize) {
    const screenPos = camera.toScreen(x, 0);
    ctx.beginPath();
    ctx.moveTo(screenPos.x, 0);
    ctx.lineTo(screenPos.x, ctx.canvas.height);
    ctx.stroke();
  }
  for (let y = startY; y < endY; y += tileSize) {
    const screenPos = camera.toScreen(0, y);
    ctx.beginPath();
    ctx.moveTo(0, screenPos.y);
    ctx.lineTo(ctx.canvas.width, screenPos.y);
    ctx.stroke();
  }

  // Draw Trees
  for (const tree of world.trees) {
    if (tree.x < -1000) continue;
    const sp = camera.toScreen(tree.x, tree.y);
    if (sp.x < -100 || sp.x > ctx.canvas.width + 100 || sp.y < -100 || sp.y > ctx.canvas.height + 100) continue;

    // Tree shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.beginPath();
    ctx.arc(sp.x + 5, sp.y + 10, tree.radius, 0, Math.PI * 2);
    ctx.fill();

    // Trunk
    ctx.fillStyle = '#78350f';
    ctx.beginPath();
    ctx.arc(sp.x, sp.y, tree.radius * 0.4, 0, Math.PI * 2);
    ctx.fill();

    // Foliage
    ctx.fillStyle = '#166534';
    ctx.beginPath();
    ctx.arc(sp.x, sp.y - 5, tree.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.arc(sp.x - 5, sp.y - 10, tree.radius * 0.7, 0, Math.PI * 2);
    ctx.fill();
  }

  // Draw Rocks
  for (const rock of world.rocks) {
    if (rock.x < -1000) continue;
    const sp = camera.toScreen(rock.x, rock.y);
    if (sp.x < -100 || sp.x > ctx.canvas.width + 100 || sp.y < -100 || sp.y > ctx.canvas.height + 100) continue;

    ctx.fillStyle = '#475569';
    ctx.beginPath();
    ctx.arc(sp.x, sp.y, rock.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#64748b';
    ctx.beginPath();
    ctx.arc(sp.x - 4, sp.y - 4, rock.radius * 0.6, 0, Math.PI * 2);
    ctx.fill();
  }

  // Draw Berries
  for (const b of world.berries) {
    const sp = camera.toScreen(b.x, b.y);
    if (sp.x < -100 || sp.x > ctx.canvas.width + 100 || sp.y < -100 || sp.y > ctx.canvas.height + 100) continue;

    ctx.fillStyle = '#15803d';
    ctx.beginPath();
    ctx.arc(sp.x, sp.y, b.radius, 0, Math.PI * 2);
    ctx.fill();

    if (b.hasBerries) {
      ctx.fillStyle = '#e11d48';
      for (let i = 0; i < 4; i++) {
        const angle = (i / 4) * Math.PI * 2;
        const bx = sp.x + Math.cos(angle) * 8;
        const by = sp.y + Math.sin(angle) * 8;
        ctx.beginPath();
        ctx.arc(bx, by, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // Draw Structures
  for (const st of world.structures) {
    const sp = camera.toScreen(st.x, st.y);
    if (sp.x < -100 || sp.x > ctx.canvas.width + 100 || sp.y < -100 || sp.y > ctx.canvas.height + 100) continue;

    if (st.type === 'campfire') {
      ctx.fillStyle = '#78350f';
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, st.radius, 0, Math.PI * 2);
      ctx.fill();

      // Fire flame glow
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.arc(sp.x, sp.y - 4, st.radius * 0.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(sp.x, sp.y - 6, st.radius * 0.3, 0, Math.PI * 2);
      ctx.fill();
    } else if (st.type === 'wall') {
      ctx.fillStyle = '#334155';
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(sp.x - 24, sp.y - 24, 48, 48, 6);
      ctx.fill();
      ctx.stroke();
    }
  }

  // Draw Creatures
  for (const c of creatureManager.creatures) {
    const sp = camera.toScreen(c.x, c.y);
    if (sp.x < -100 || sp.x > ctx.canvas.width + 100 || sp.y < -100 || sp.y > ctx.canvas.height + 100) continue;

    if (c.type === 'grazer') {
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, c.radius, 0, Math.PI * 2);
      ctx.fill();
    } else if (c.type === 'predator') {
      ctx.fillStyle = '#991b1b';
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, c.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#f87171';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      // Glowing eyes
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(sp.x - 6, sp.y - 5, 3.5, 0, Math.PI * 2);
      ctx.arc(sp.x + 6, sp.y - 5, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Draw Player
  const psp = camera.toScreen(player.x, player.y);
  // Player night glow halo
  const lightLevel = dayCycle.getLightLevel();
  if (lightLevel < 0.95) {
    ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
    ctx.beginPath();
    ctx.arc(psp.x, psp.y, player.radius + 8, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = '#0284c7';
  ctx.beginPath();
  ctx.arc(psp.x, psp.y, player.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#f8fafc';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Player facing direction indicator
  ctx.strokeStyle = '#f8fafc';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(psp.x, psp.y);
  ctx.lineTo(psp.x + player.facing.x * 25, psp.y + player.facing.y * 25);
  ctx.stroke();

  // Day/Night Lighting Overlay
  if (lightLevel < 0.95) {
    ctx.fillStyle = `rgba(11, 18, 32, ${0.55 * (1.0 - lightLevel)})`;
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);

    // Additive lights for player and campfires
    ctx.save();
    ctx.globalCompositeOperation = 'screen';

    // Player torch / glow
    const playerGrad = ctx.createRadialGradient(psp.x, psp.y, 10, psp.x, psp.y, 280);
    playerGrad.addColorStop(0, 'rgba(255, 225, 150, 0.85)');
    playerGrad.addColorStop(0.5, 'rgba(255, 170, 70, 0.4)');
    playerGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = playerGrad;
    ctx.beginPath();
    ctx.arc(psp.x, psp.y, 280, 0, Math.PI * 2);
    ctx.fill();

    // Campfire lights
    for (const st of world.structures) {
      if (st.type === 'campfire' && st.lit) {
        const csp = camera.toScreen(st.x, st.y);
        const fireGrad = ctx.createRadialGradient(csp.x, csp.y, 15, csp.x, csp.y, 380);
        fireGrad.addColorStop(0, 'rgba(255, 140, 40, 0.95)');
        fireGrad.addColorStop(0.4, 'rgba(255, 90, 20, 0.45)');
        fireGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = fireGrad;
        ctx.beginPath();
        ctx.arc(csp.x, csp.y, 380, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
  }
}
