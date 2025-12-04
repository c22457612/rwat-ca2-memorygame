import { db } from "./firebaseConfig.js";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { ShapeCard } from './shapecard.js'; // i'll use this later

class MemoryGame extends HTMLElement {
  static observedAttributes = ['size'];

  constructor() {
    super();
    this.rows = 0;
    this.cols = 0;

    // new game state
    this.firstCard = null;
    this.secondCard = null;
    this.lockBoard = false;

    this.clicks = 0; //click counter

    this.matchedPairs = 0;    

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

    render() {
        // reset per-game state when we (re)build the board
        this.matchedPairs = 0;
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

            .mg-info {
                font-size: 1rem;
            }
            
            .mg-status {
                min-height: 1.5rem;
                font-size: 0.95rem;
            }

            .mg-board {
                display: grid;
                grid-template-columns: repeat(${this.cols}, auto);
                gap: 1rem;
            }
            </style>

            <section class="mg-container">
            <h2 class="mg-title">Memory game (${this.rows} x ${this.cols})</h2>
            <div class="mg-info">
                Clicks: <span id="mg-click-count">0</span>
            </div>
            <div class="mg-status" id="mg-status"></div> 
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

        // ignore clicks on cards that are already matched
        if (card.dataset.matched === 'true') return;

        // if we're waiting to flip cards back, ignore clicks
        if (this.lockBoard) return;

        // ignore clicking the same card twice in a row
        if (card === this.firstCard) return;

        // flip the clicked card
        card.flip();
        this.incrementClickCount();


        // if this is the first card in the pair
        if (!this.firstCard) {
            this.firstCard = card;
            return;
        }

        // this is the second card
        this.secondCard = card;
        this.lockBoard = true; // block extra clicks until we resolve

        const isMatch = this.cardsMatch(this.firstCard, this.secondCard);

        if (isMatch) {
            this.handleMatch();
        } else {
            this.handleMismatch();
        }
    }

    incrementClickCount() {
        this.clicks += 1;
        const span = this.querySelector('#mg-click-count');
        if (span) {
            span.textContent = String(this.clicks);
        }
    }

    cardsMatch(cardA, cardB) {
    return (
        cardA.getAttribute('type') === cardB.getAttribute('type') &&
        cardA.getAttribute('colour') === cardB.getAttribute('colour')
        );
    }

    handleMatch() {
        // mark as matched so future clicks are ignored if we want
        this.firstCard.dataset.matched = 'true';
        this.secondCard.dataset.matched = 'true';

        // increase matched pair count
        this.matchedPairs += 1;

        this.resetTurn();

        const totalPairs = (this.rows * this.cols) / 2;
        if (this.matchedPairs === totalPairs) {
            this.showGameComplete();
        }
    }


    handleMismatch() {
    // wait a bit then flip both back down
        setTimeout(() => {
            if (this.firstCard) this.firstCard.flip();
            if (this.secondCard) this.secondCard.flip();
            this.resetTurn();
            }, 800); // 0.8 second delay
    }

    resetTurn() {
        this.firstCard = null;
        this.secondCard = null;
        this.lockBoard = false;
    }

    async saveGameResult() {
        try {
        await addDoc(collection(db, "gameResults"), {
            clicks: this.clicks,
            createdAt: serverTimestamp(),
        });
        console.log("Saved game result to Firestore");
        } catch (err) {
        console.error("Error saving game result:", err);
        }
    }


    async showGameComplete() {
        await this.saveGameResult(); //save to firestore

        this.innerHTML = `
            <style>
            .mg-finish {
                font-family: system-ui, sans-serif;
                text-align: center;
                margin-top: 2rem;
            }

            .mg-btn {
                margin-top: 1rem;
                padding: 0.5rem 1rem;
                font-size: 1rem;
                cursor: pointer;
            }
            </style>

            <div class="mg-finish">
            <p>You completed the game in ${this.clicks} clicks!</p>
            <button class="mg-btn" type="button">Play Again</button>
            </div>
        `;

        const btn = this.querySelector('.mg-btn');
        btn.addEventListener('click', () => this.restartGame());
    }


    restartGame() {
        // reset state for a fresh game
        this.firstCard = null;
        this.secondCard = null;
        this.lockBoard = false;
        this.clicks = 0;
        this.matchedPairs = 0;

        const sizeAttr = this.getAttribute('size') || '3 x 4';
        this.parseSize(sizeAttr);
        this.render();          // rebuild the board and reattach listeners
    }
}

customElements.define('memory-game', MemoryGame);
