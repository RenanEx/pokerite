// Entrada bruta (teclado, mouse, gamepad) e "controles" que viram intenções
// de jogo. Humano e bot entregam o mesmo formato de intenção:
//   { mx, my, aimX, aimY, m1, pressed: Set<slot>, ex }
(function (PR) {
  const Input = (PR.Input = {
    keys: new Set(),
    pressedKeys: new Set(), // teclas apertadas neste frame
    mouse: { sx: 0, sy: 0, left: false, right: false, rightPressed: false, leftPressed: false },
    canvas: null,
  });

  Input.attach = function (canvas) {
    Input.canvas = canvas;
    window.addEventListener('keydown', (e) => {
      if (['Space', 'Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
      if (!Input.keys.has(e.code)) Input.pressedKeys.add(e.code);
      Input.keys.add(e.code);
    });
    window.addEventListener('keyup', (e) => Input.keys.delete(e.code));
    window.addEventListener('blur', () => {
      Input.keys.clear();
      Input.mouse.left = Input.mouse.right = false;
    });
    canvas.addEventListener('mousemove', (e) => {
      const r = canvas.getBoundingClientRect();
      Input.mouse.sx = e.clientX - r.left;
      Input.mouse.sy = e.clientY - r.top;
    });
    canvas.addEventListener('mousedown', (e) => {
      if (e.button === 0) { Input.mouse.left = true; Input.mouse.leftPressed = true; }
      if (e.button === 2) { Input.mouse.right = true; Input.mouse.rightPressed = true; }
    });
    window.addEventListener('mouseup', (e) => {
      if (e.button === 0) Input.mouse.left = false;
      if (e.button === 2) Input.mouse.right = false;
    });
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  };

  Input.endFrame = function () {
    Input.pressedKeys.clear();
    Input.mouse.leftPressed = Input.mouse.rightPressed = false;
  };

  Input.down = (code) => Input.keys.has(code);
  Input.hit = (code) => Input.pressedKeys.has(code);

  // ---------- Jogador 1: WASD + mouse ----------
  class MouseKeyboardController {
    constructor(game) { this.game = game; this.kind = 'human'; this.label = 'Teclado + mouse'; }
    intent(f) {
      const g = this.game;
      let mx = 0, my = 0;
      if (Input.down('KeyW')) my -= 1;
      if (Input.down('KeyS')) my += 1;
      if (Input.down('KeyA')) mx -= 1;
      if (Input.down('KeyD')) mx += 1;
      const w = g.camera.screenToWorld(Input.mouse.sx, Input.mouse.sy);
      const pressed = new Set();
      if (Input.mouse.rightPressed) pressed.add('m2');
      if (Input.hit('Space')) pressed.add('space');
      if (Input.hit('KeyQ')) pressed.add('q');
      if (Input.hit('KeyE')) pressed.add('e');
      if (Input.hit('KeyR')) pressed.add('r');
      if (Input.hit('KeyF')) pressed.add('evo');
      return {
        mx, my, aimX: w.x, aimY: w.y,
        m1: Input.mouse.left, pressed,
        ex: Input.down('ShiftLeft') || Input.down('ShiftRight'),
      };
    }
  }

  // ---------- Jogador 2: setas + teclado numérico, ou controle (gamepad) ----------
  // Sem mouse, a mira vai sozinha no inimigo mais perto (ou no stick direito do controle).
  class Keyboard2Controller {
    constructor(game) { this.game = game; this.kind = 'human'; this.label = 'Setas + teclado numérico / controle'; this.prevPad = {}; }
    padButtons() {
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      for (const p of pads) if (p && p.connected) return p;
      return null;
    }
    intent(f) {
      const g = this.game;
      let mx = 0, my = 0;
      if (Input.down('ArrowUp')) my -= 1;
      if (Input.down('ArrowDown')) my += 1;
      if (Input.down('ArrowLeft')) mx -= 1;
      if (Input.down('ArrowRight')) mx += 1;
      const pressed = new Set();
      if (Input.hit('Numpad1') || Input.hit('KeyK')) pressed.add('m2');
      if (Input.hit('Numpad0') || Input.hit('KeyL')) pressed.add('space');
      if (Input.hit('Numpad4') || Input.hit('KeyU')) pressed.add('q');
      if (Input.hit('Numpad5') || Input.hit('KeyI')) pressed.add('e');
      if (Input.hit('Numpad6') || Input.hit('KeyO')) pressed.add('r');
      if (Input.hit('Numpad7') || Input.hit('KeyY')) pressed.add('evo');
      let m1 = Input.down('Numpad2') || Input.down('NumpadDecimal') || Input.down('KeyJ');
      let ex = Input.down('NumpadEnter') || Input.down('ShiftRight') || Input.down('KeyH');

      // Sem trava no alvo: mira para onde está andando (ou para onde andou por último).
      if (this.facing == null) this.facing = f.aim;
      if (mx || my) this.facing = Math.atan2(my, mx);
      let aimX = f.x + Math.cos(this.facing) * 6;
      let aimY = f.y + Math.sin(this.facing) * 6;

      const pad = this.padButtons();
      if (pad) {
        const dz = (v) => (Math.abs(v) < 0.2 ? 0 : v);
        const lx = dz(pad.axes[0] || 0), ly = dz(pad.axes[1] || 0);
        if (lx || ly) { mx = lx; my = ly; }
        const rx = dz(pad.axes[2] || 0), ry = dz(pad.axes[3] || 0);
        if (lx || ly) this.facing = Math.atan2(ly, lx);
        aimX = f.x + Math.cos(this.facing) * 6; aimY = f.y + Math.sin(this.facing) * 6;
        if (rx || ry) { aimX = f.x + rx * 6; aimY = f.y + ry * 6; }
        const b = (i) => !!(pad.buttons[i] && pad.buttons[i].pressed);
        const edge = (i, slot) => { if (b(i) && !this.prevPad[i]) pressed.add(slot); this.prevPad[i] = b(i); };
        edge(5, 'm2'); edge(0, 'space'); edge(1, 'q'); edge(2, 'e'); edge(3, 'r'); edge(10, 'evo'); edge(11, 'evo');
        if (b(7)) m1 = true;
        if (b(4) || b(6)) ex = true;
      }
      return { mx, my, aimX, aimY, m1, pressed, ex };
    }
  }

  PR.Controllers = { MouseKeyboardController, Keyboard2Controller };
})(window.PR);
