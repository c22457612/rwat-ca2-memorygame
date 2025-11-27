// memorygame.js
import { ShapeCard } from './shapecard.js'; // i'll use this later

class MemoryGame extends HTMLElement {
  static observedAttributes = ['size'];

  constructor() {
    super();
    this.rows = 0;
    this.cols = 0;
  }

  connectedCallback() {
    const sizeAttr = this.getAttribute('size') || '3 x 4';
    this.parseSize(sizeAttr);
    this.render();
  }

  attributeChangedCallback(name, oldValue, newValue) {
    if (name === 'size' && oldValue !== newValue && this.isConnected) {
      this.parseSize(newValue);
      this.render();
    }
  }

  // Parse size="rows x cols"
  parseSize(size) {
    const match = size.toLowerCase().match(/(\d+)\s*x\s*(\d+)/);
    if (!match) {
      console.warn('Invalid size attribute, expected e.g. "3 x 4". Falling back to 3 x 4.');
      this.rows = 3;
      this.cols = 4;
      return;
    }

    this.rows = parseInt(match[1], 10);
    this.cols = parseInt(match[2], 10);

    if ((this.rows * this.cols) % 2 !== 0) {
      console.warn('Board must have an even number of cards; falling back to 3 x 4.');
      this.rows = 3;
      this.cols = 4;
    }
  }

  // placeholder 
  render() {
    this.innerHTML = `
      <section class="mg-placeholder">
        <h2>Memory game</h2>
        <p>Board size: ${this.rows} × ${this.cols}</p>
      </section>
    `;
  }
}

customElements.define('memory-game', MemoryGame);
