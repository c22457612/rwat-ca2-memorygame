import { db } from "./firebaseConfig.js";
import { collection, addDoc, serverTimestamp, getDocs } from "firebase/firestore";
import { ShapeCard } from './shapecard.js'; 
import { parseBoardSize } from './gameStats.js'; 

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

    // Parse size="rows x cols" using helper from gameStats.js
    parseSize(size) {
        const { rows, cols } = parseBoardSize(size);
        this.rows = rows;
        this.cols = cols;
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

                <!-- Live region so screen readers hear click count updates -->
                <div class="mg-info" id="mg-info" aria-live="polite">
                    Clicks: <span id="mg-click-count">0</span>
                </div>

                <!-- Live region for messages like “Match found” / “Try again” -->
                <div
                    class="mg-status"
                    id="mg-status"
                    aria-live="polite"
                    role="status"
                ></div> 

                <div
                    class="mg-board"
                >
                    ${cardsHTML}
                </div>
            </section>`;


            this.attachCardListeners(); //adding click handler to the cards
        }


    attachCardListeners() {
    const cards = this.querySelectorAll('shape-card');
    cards.forEach((card, index) => {
        card.setAttribute('role', 'button');
        card.tabIndex = 0;
        card.setAttribute('aria-pressed', 'false');
        card.setAttribute('aria-label', `Face-down card ${index + 1}. Press Enter to flip.`);

        card.addEventListener('click', this.handleCardClick);
        card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            card.click();
        }
        });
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

        // Update the status text for accessibility
        const status = this.querySelector('#mg-status');
        if (status) {
            status.textContent = 'Match found!';
        }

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

                // Update the status text for accessibility
                const status = this.querySelector('#mg-status');
                if (status) {
                    status.textContent = 'Cards did not match. Try again.';
                }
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
        // 1. Save this game’s result
        await this.saveGameResult();

        // 2. Show the “game finished” screen with two buttons
        this.innerHTML = `
        <style>
            .mg-finish {
            font-family: system-ui, sans-serif;
            text-align: center;
            margin-top: 2rem;
            }

            .mg-btn {
            margin-top: 0.75rem;
            padding: 0.5rem 1rem;
            font-size: 1rem;
            cursor: pointer;
            }

            #mg-average-text {
            margin-top: 0.75rem;
            font-size: 0.95rem;
            }
        </style>

        <div class="mg-finish" role="status" aria-live="polite">
            <p>You completed the game in ${this.clicks} clicks!</p>

            <button id="mg-play-again" class="mg-btn" type="button">
            Play Again
            </button>

            <button id="mg-show-average" class="mg-btn" type="button">
            Show average clicks
            </button>

            <p id="mg-average-text" aria-live="polite"></p>
        </div>
        `;

        // Play again button
        const playAgainBtn = this.querySelector('#mg-play-again');
        playAgainBtn?.addEventListener('click', () => this.restartGame());
        if (playAgainBtn) {
            playAgainBtn.focus();
        }


        // “Show average clicks” button
        const showAverageBtn = this.querySelector('#mg-show-average');
        const averageText = this.querySelector('#mg-average-text');

        if (showAverageBtn && averageText) {
        showAverageBtn.addEventListener('click', async () => {
            averageText.textContent = 'Loading average...';

            try {
            const stats = await this.fetchAverageClicks();

            if (!stats || stats.count === 0 || stats.average === null) {
                averageText.textContent = 'No previous game results stored yet.';
            } else {
                averageText.textContent =
                `Average clicks over ${stats.count} games: ${stats.average.toFixed(1)}.`;
            }
            } catch (err) {
            console.error('Error fetching average clicks', err);
            averageText.textContent = 'Sorry, could not load the average right now.';
            }
        });
        }
    }

    // Load all game results from Firestore and compute average clicks
    async fetchAverageClicks() {
        const snap = await getDocs(collection(db, "gameResults"));

        let total = 0;
        let count = 0;

        snap.forEach(doc => {
        const data = doc.data();
        if (typeof data.clicks === "number") {
            total += data.clicks;
            count += 1;
        }
        });

        if (count === 0) {
        return { average: null, count: 0 };
        }

        return { average: total / count, count };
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
