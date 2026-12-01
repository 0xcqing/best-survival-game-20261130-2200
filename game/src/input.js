export const input = {
  keys: {},
  mouse: { x: 0, y: 0, worldX: 0, worldY: 0, clicked: false, rightClicked: false },
  keysPressed: {},
  
  init(canvas) {
    window.addEventListener('keydown', (e) => {
      if (!this.keys[e.code]) {
        this.keysPressed[e.code] = true;
      }
      this.keys[e.code] = true;
      if (['Space', 'KeyW', 'KeyS', 'KeyA', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
        e.preventDefault();
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys[e.code] = false;
    });

    canvas.addEventListener('mousemove', (e) => {
      const rect = canvas.getBoundingClientRect();
      this.mouse.x = e.clientX - rect.left;
      this.mouse.y = e.clientY - rect.top;
    });

    canvas.addEventListener('mousedown', (e) => {
      const rect = canvas.getBoundingClientRect();
      this.mouse.x = e.clientX - rect.left;
      this.mouse.y = e.clientY - rect.top;
      if (e.button === 0) {
        this.mouse.clicked = true;
      } else if (e.button === 2) {
        this.mouse.rightClicked = true;
      }
    });

    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  },

  clearFrame() {
    this.keysPressed = {};
    this.mouse.clicked = false;
    this.mouse.rightClicked = false;
  }
};
