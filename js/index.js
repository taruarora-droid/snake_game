/**
 * Class representing the Snake game
 */
class SnakeGame {
    /**
     * Create a new SnakeGame instance
     * Initializes game state, audio, and DOM elements
     */
    constructor() {
        this.inputDir = {x: 0, y: 0};
        this.speed = 10;
        this.score = 0;
        this.lastPaintTime = 0;
        this.snakeArr = [{x: 13, y: 15}];
        this.food = {x: 6, y: 7};
        this.hiscoreval = 0;

        // Audio setup
        this.foodSound = this.createAudio('music/food.mp3');
        this.gameOverSound = this.createAudio('music/gameover.mp3');
        this.moveSound = this.createAudio('music/move.mp3');
        this.musicSound = this.createAudio('music/music.mp3');

        // Initialize DOM elements pool
        this.elementPool = {
            snake: Array.from({length: 100}, () => {
                const div = document.createElement('div');
                div.classList.add('snake');
                return div;
            }),
            food: document.createElement('div')
        };
        this.elementPool.food.classList.add('food');

        // Bind methods
        this.main = this.main.bind(this);
        this.handleKeydown = this.handleKeydown.bind(this);

        this.initGame();
    }

    /**
     * Creates an audio element with error handling
     * @param {string} src - The source URL of the audio file
     * @returns {HTMLAudioElement} The created audio element
     */
    createAudio(src) {
        const audio = new Audio(src);
        audio.addEventListener('error', (e) => {
            console.warn(`Error loading audio ${src}:`, e);
        });
        return audio;
    }

    /**
     * Plays an audio element with error handling
     * @param {HTMLAudioElement} audio - The audio element to play
     */
    playAudio(audio) {
        const playPromise = audio.play();
        if (playPromise !== undefined) {
            playPromise.catch(error => {
                console.warn('Audio playback failed:', error);
            });
        }
    }

    /**
     * Checks if the snake has collided with itself or the walls
     * @param {Array<{x: number, y: number}>} snake - Array of snake segment positions
     * @returns {boolean} True if collision detected, false otherwise
     */
    isCollide(snake) {
        for (let i = 1; i < snake.length; i++) {
            if(snake[i].x === snake[0].x && snake[i].y === snake[0].y){
                return true;
            }
        }
        if(snake[0].x >= 18 || snake[0].x <=0 || snake[0].y >= 18 || snake[0].y <=0){
            return true;
        }
        return false;
    }

    /**
     * Main game logic - handles collisions, food collection, snake movement and rendering
     */
    gameEngine() {
        if(this.isCollide(this.snakeArr)){
            this.playAudio(this.gameOverSound);
            this.musicSound.pause();
            this.inputDir = {x: 0, y: 0};
            alert("Game Over. Press any key to play again!");
            this.snakeArr = [{x: 13, y: 15}];
            this.playAudio(this.musicSound);
            this.score = 0;
        }

        if(this.snakeArr[0].y === this.food.y && this.snakeArr[0].x === this.food.x){
            this.playAudio(this.foodSound);
            this.score += 1;
            if(this.score > this.hiscoreval){
                this.hiscoreval = this.score;
                localStorage.setItem("hiscore", JSON.stringify(this.hiscoreval));
                hiscoreBox.textContent = "HiScore: " + this.hiscoreval;
            }
            scoreBox.textContent = "Score: " + this.score;
            this.snakeArr.unshift({x: this.snakeArr[0].x + this.inputDir.x, y: this.snakeArr[0].y + this.inputDir.y});
            let a = 2;
            let b = 16;
            this.food = {x: Math.round(a + (b-a)* Math.random()), y: Math.round(a + (b-a)* Math.random())};
        }

        for (let i = this.snakeArr.length - 2; i>=0; i--) {
            this.snakeArr[i+1] = {...this.snakeArr[i]};
        }

        this.snakeArr[0].x += this.inputDir.x;
        this.snakeArr[0].y += this.inputDir.y;

        board.innerHTML = "";
        this.snakeArr.forEach((e, index) => {
            const snakeElement = index === 0 ? this.elementPool.snake[0] : this.elementPool.snake[index];
            snakeElement.style.gridRowStart = e.y;
            snakeElement.style.gridColumnStart = e.x;
            if(index === 0) {
                snakeElement.classList.add('head');
            } else {
                snakeElement.classList.remove('head');
            }
            board.appendChild(snakeElement);
        });

        this.elementPool.food.style.gridRowStart = this.food.y;
        this.elementPool.food.style.gridColumnStart = this.food.x;
        board.appendChild(this.elementPool.food);
    }

    /**
     * Game loop function that controls animation timing
     * @param {number} ctime - Current timestamp from requestAnimationFrame
     */
    main(ctime) {
        window.requestAnimationFrame(this.main);
        if((ctime - this.lastPaintTime)/1000 < 1/this.speed){
            return;
        }
        this.lastPaintTime = ctime;
        this.gameEngine();
    }

    /**
     * Handles keyboard input for snake movement
     * @param {KeyboardEvent} e - Keyboard event object
     */
    handleKeydown(e) {
        this.inputDir = {x: 0, y: 1};
        this.playAudio(this.moveSound);
        switch (e.key) {
            case "ArrowUp":
                console.log("ArrowUp");
                this.inputDir.x = 0;
                this.inputDir.y = -1;
                break;
            case "ArrowDown":
                console.log("ArrowDown");
                this.inputDir.x = 0;
                this.inputDir.y = 1;
                break;
            case "ArrowLeft":
                console.log("ArrowLeft");
                this.inputDir.x = -1;
                this.inputDir.y = 0;
                break;
            case "ArrowRight":
                console.log("ArrowRight");
                this.inputDir.x = 1;
                this.inputDir.y = 0;
                break;
            default:
                break;
        }
    }

    /**
     * Initializes the game state, loads high score, and sets up event listeners
     */
    initGame() {
        this.playAudio(this.musicSound);
        let hiscore = localStorage.getItem("hiscore");
        if(hiscore === null){
            this.hiscoreval = 0;
            localStorage.setItem("hiscore", JSON.stringify(this.hiscoreval));
        } else {
            this.hiscoreval = JSON.parse(hiscore);
            hiscoreBox.textContent = "HiScore: " + hiscore;
        }

        window.requestAnimationFrame(this.main);
        window.addEventListener('keydown', this.handleKeydown);
    }
}

// Initialize game
const game = new SnakeGame();