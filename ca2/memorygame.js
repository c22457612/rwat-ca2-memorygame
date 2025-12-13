import { db } from "./firebaseConfig.js";
import { collection, addDoc, serverTimestamp, getDocs } from "firebase/firestore";

// I import ShapeCard so I can use the helper it exposes to generate random card pairs as HTML.
// (I still don’t modify shapecard.js — I just reuse what it already provides.)
import { ShapeCard } from "./shapecard.js";

// I keep parsing/validation of the board size in a separate helper (gameStats.js),
// so the logic is reusable + easy to test.
import { parseBoardSize } from "./gameStats.js";

class MemoryGame extends HTMLElement {
  // I observe "size" so if the attribute changes, I can rebuild the board.
  static observedAttributes = ["size"];

  constructor() {
    super();

    // I store the board dimensions (rows x cols) so I can build the grid layout.
    this.rows = 0;
    this.cols = 0;

    // My “turn” state: the first and second selected cards.
    this.firstCard = null;
    this.secondCard = null;

    // I use this flag to prevent extra clicks while I’m handling a mismatch animation.
    this.lockBoard = false;

    // I count every flip/click as the player’s “score” for the game.
    this.clicks = 0;

    // I track how many pairs have been matched so I know when the game is complete.
    this.matchedPairs = 0;

    // I bind the handler so `this` inside handleCardClick always refers to this component.
    this.handleCardClick = this.handleCardClick.bind(this);
  }

  connectedCallback() {
    // This runs when <memory-game> is inserted into the DOM.
    // I read the size attribute (or default) and build the initial UI.
    const sizeAttr = this.getAttribute("size") || "3 x 4";
    this.parseSize(sizeAttr);
    this.render();
  }

  attributeChangedCallback(name, oldValue, newValue) {
    // If someone changes size="..." after the component is already on the page,
    // I re-parse and re-render the board.
    if (name === "size" && oldValue !== newValue && this.isConnected) {
      this.parseSize(newValue);
      this.render();
    }
  }

  // I parse size="rows x cols" using my helper so this file stays focused on game behaviour.
  parseSize(size) {
    const { rows, cols } = parseBoardSize(size);
    this.rows = rows;
    this.cols = cols;
  }

  render() {
    // When I rebuild the board, I reset the per-board matched count.
    // (I reset click count in restartGame().)
    this.matchedPairs = 0;

    const totalCards = this.rows * this.cols;
    const pairCount = totalCards / 2;

    // I use the ShapeCard helper to generate random pairs of <shape-card> elements as HTML.
    const cardsHTML = ShapeCard.getUniqueRandomCardsAsHTML(pairCount, true);

    // I render everything inside the custom element (no shadow DOM here),
    // then I attach listeners after the HTML exists.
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

                <!-- I use a live region so screen readers hear the click count change -->
                <div class="mg-info" id="mg-info" aria-live="polite">
                    Clicks: <span id="mg-click-count">0</span>
                </div>

                <!-- I use another live region for “Match found” / “Try again” messages -->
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

    // After rendering, I attach interactions to every <shape-card>.
    this.attachCardListeners();
  }

  attachCardListeners() {
    const cards = this.querySelectorAll("shape-card");

    cards.forEach((card, index) => {
      // I treat each card like a button for accessibility.
      card.setAttribute("role", "button");
      card.tabIndex = 0;
      card.setAttribute("aria-pressed", "false");

      // I give each card a basic label so a screen reader user knows what it is.
      card.setAttribute(
        "aria-label",
        `Face-down card ${index + 1}. Press Enter to flip.`
      );

      // Mouse / touch interaction.
      card.addEventListener("click", this.handleCardClick);

      // Keyboard interaction: Enter/Space triggers the same behaviour as clicking.
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          card.click();
        }
      });
    });
  }

  handleCardClick(event) {
    const card = event.currentTarget;

    // I ignore clicks on cards already marked as matched.
    if (card.dataset.matched === "true") return;

    // If I’m in the middle of resolving a mismatch, I ignore extra input.
    if (this.lockBoard) return;

    // I prevent clicking the exact same card twice as a “pair”.
    if (card === this.firstCard) return;

    // Flip the clicked card, then count it as a click/attempt.
    card.flip();
    this.incrementClickCount();

    // If this is the first pick of the pair, I store it and wait for the second pick.
    if (!this.firstCard) {
      this.firstCard = card;
      return;
    }

    // Otherwise this is the second pick: now I can check if they match.
    this.secondCard = card;

    // I lock the board so the user can’t flip more cards while I evaluate this pair.
    this.lockBoard = true;

    const isMatch = this.cardsMatch(this.firstCard, this.secondCard);

    if (isMatch) {
      this.handleMatch();
    } else {
      this.handleMismatch();
    }
  }

  incrementClickCount() {
    // I keep the click count in state and also update the UI.
    this.clicks += 1;

    const span = this.querySelector("#mg-click-count");
    if (span) {
      span.textContent = String(this.clicks);
    }
  }

  cardsMatch(cardA, cardB) {
    // I define a match as: same shape type AND same colour (based on shape-card attributes).
    return (
      cardA.getAttribute("type") === cardB.getAttribute("type") &&
      cardA.getAttribute("colour") === cardB.getAttribute("colour")
    );
  }

  handleMatch() {
    // I mark matched cards so future clicks are ignored.
    this.firstCard.dataset.matched = "true";
    this.secondCard.dataset.matched = "true";

    // I track how many pairs have been solved.
    this.matchedPairs += 1;

    // I update the status text (screen readers will announce it because it’s a live region).
    const status = this.querySelector("#mg-status");
    if (status) {
      status.textContent = "Match found!";
    }

    // Clear selection and unlock the board for the next turn.
    this.resetTurn();

    // If all pairs are matched, the game is complete.
    const totalPairs = (this.rows * this.cols) / 2;
    if (this.matchedPairs === totalPairs) {
      this.showGameComplete();
    }
  }

  handleMismatch() {
    // For a mismatch, I wait briefly so the user can see both cards,
    // then I flip them back down and allow the next turn.
    setTimeout(() => {
      if (this.firstCard) this.firstCard.flip();
      if (this.secondCard) this.secondCard.flip();

      this.resetTurn();

      // Update status message for accessibility.
      const status = this.querySelector("#mg-status");
      if (status) {
        status.textContent = "Cards did not match. Try again.";
      }
    }, 800); // 0.8 second delay
  }

  resetTurn() {
    // I clear the selected cards and unlock the board so the next turn can begin.
    this.firstCard = null;
    this.secondCard = null;
    this.lockBoard = false;
  }

  async saveGameResult() {
    // When a game finishes, I store a document in Firestore so I can compute averages later.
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
    // 1) First I save the result of this completed run.
    await this.saveGameResult();

    // 2) Then I replace the board with a simple “finished” screen that has:
    //    - Play Again (restarts immediately)
    //    - Show average clicks (reads previous results from Firestore)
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

    // I focus the first button so keyboard users land somewhere useful immediately.
    const playAgainBtn = this.querySelector("#mg-play-again");
    playAgainBtn?.addEventListener("click", () => this.restartGame());
    if (playAgainBtn) {
      playAgainBtn.focus();
    }

    // “Show average clicks” fetches stats and prints them to the page.
    const showAverageBtn = this.querySelector("#mg-show-average");
    const averageText = this.querySelector("#mg-average-text");

    if (showAverageBtn && averageText) {
      showAverageBtn.addEventListener("click", async () => {
        averageText.textContent = "Loading average...";

        try {
          const stats = await this.fetchAverageClicks();

          if (!stats || stats.count === 0 || stats.average === null) {
            averageText.textContent = "No previous game results stored yet.";
          } else {
            averageText.textContent = `Average clicks over ${stats.count} games: ${stats.average.toFixed(
              1
            )}.`;
          }
        } catch (err) {
          console.error("Error fetching average clicks", err);
          averageText.textContent = "Sorry, could not load the average right now.";
        }
      });
    }
  }

  // I load all game results from Firestore and compute the average click count.
  async fetchAverageClicks() {
    const snap = await getDocs(collection(db, "gameResults"));

    let total = 0;
    let count = 0;

    snap.forEach((doc) => {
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
    // When I restart, I reset all state to the “fresh game” defaults.
    this.firstCard = null;
    this.secondCard = null;
    this.lockBoard = false;
    this.clicks = 0;
    this.matchedPairs = 0;

    // I rebuild based on the current size attribute (or default).
    const sizeAttr = this.getAttribute("size") || "3 x 4";
    this.parseSize(sizeAttr);

    // Re-render recreates the board and reattaches listeners.
    this.render();
  }
}

customElements.define("memory-game", MemoryGame);
