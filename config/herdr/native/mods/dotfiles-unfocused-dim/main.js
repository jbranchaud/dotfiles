// Dims the Herdr window while it lacks OS focus, like Ghostty's unfocused-dim
// shader.
//
// Two copies of this mod: a watcher in a kept 0x0 window overlay (mod.json)
// that polls window focus, and a full-window veil overlay the watcher opens
// when focus is lost and closes when it returns. Overlays keep the size they
// opened at, so the veil can't simply be the watcher growing.

import { View, div } from 'gpui-kit';
import { closeOverlay, openOverlay, props, window as herdrWindow } from 'herdr';

// GPUI has no backdrop filters, so true grayscale (like Ghostty's shader)
// isn't possible. Blending toward a neutral dark gray both dims and mutes
// colors: higher opacity = grayer and darker.
const VEIL_COLOR = '#1c1c1c';
const VEIL_OPACITY = 0.6;
const POLL_MS = 250;

export default class UnfocusedDim extends View {
  init(_props, cx) {
    if (props()?.veil) return;
    this.active = true;
    this.veil = null;
    cx.timer.every(POLL_MS, () => {
      const active = herdrWindow()?.active ?? true;
      if (active === this.active) return;
      this.active = active;
      if (active) this.hide();
      else this.show();
    });
  }

  show() {
    if (this.veil) return;
    this.veil = openOverlay({
      mod: 'dotfiles-unfocused-dim',
      props: { veil: true },
      kind: 'window',
      frame: 'none',
      width: 1,
      height: 1,
      at: { x: 0, y: 0 },
    });
  }

  hide() {
    if (!this.veil) return;
    // The veil may already have closed itself (see its on_mouse_move).
    try {
      closeOverlay(this.veil);
    } catch (_e) {}
    this.veil = null;
  }

  async close() {
    this.hide();
  }

  render(_cx) {
    if (!props()?.veil) return div();
    return (
      div()
        .id('dotfiles-unfocused-dim-veil')
        .size_full()
        .bg(VEIL_COLOR)
        .opacity(VEIL_OPACITY)
        .on_mouse_down('left', (_e, cx) => cx.stop_propagation())
        // A file dragged in from another app (Finder, a screenshot) arrives while
        // Herdr is unfocused, as moves with a held button. Get out of the way so
        // the drop lands on the terminal underneath.
        .on_mouse_move((e) => {
          if (!e.pressed_button || this.leaving) return;
          this.leaving = true;
          closeOverlay(props().overlay);
        })
    );
  }
}
