// memorygame.js
import { ShapeCard } from './shapecard.js'; // i'll use this later

class MemoryGame extends HTMLElement {
  static observedAttributes = ['size'];

  constructor() {
    super();
    this.rows = 0;
    this.cols = 0;

    this.handleCardClick = this.handleCardClick.bind(this); //handler for card clicks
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
    const totalCards = this.rows * this.cols;
    const pairCount = totalCards / 2;

    // Use ShapeCard helper to get random pairs
    const cardsHTML = ShapeCard.getUniqueRandomCardsAsHTML(pairCount, true);

    this.innerHTML = `
        <style>
        .mg-container {
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 1rem;
            font-family: system-ui, sans-serif;
        }

        .mg-title {
            margin: 0.5rem 0;
        }

        .mg-board {
            display: grid;
            grid-template-columns: repeat(${this.cols}, auto);
            gap: 1rem;
        }
        </style>

        <section class="mg-container">
        <h2 class="mg-title">Memory game (${this.rows} × ${this.cols})</h2>
        <div class="mg-board">
            ${cardsHTML}
        </div>
        </section>`;

        this.attachCardListeners(); //adding click handler to the cards
    }


    attachCardListeners() {
        const cards = this.querySelectorAll('shape-card');
        cards.forEach(card => {
            card.addEventListener('click', this.handleCardClick);
        });
    }

    handleCardClick(event) {
        const card = event.currentTarget;
        card.flip();                  // use ShapeCard’s public method
        console.log('Card flipped:', card.getAttribute('type'), card.getAttribute('colour'));
    }

}

customElements.define('memory-game', MemoryGame);
