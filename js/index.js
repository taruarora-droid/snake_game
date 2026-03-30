/**
 * Class representing the Snake game
 */
class SnakeGame {
    /**
     * Create a new SnakeGame instance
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
            head: document.createElement('div'),
            food: document.createElement('div')
        };

        this.elementPool.head.classList.add('head');
        this.elementPool.food.classList.add('food');

        // Bind methods
        this.main = this.main.bind(this);
        this.handleKeydown = this.handleKeydown.bind(this);

        this.initGame();
    }

    /**
     * Creates an audio element with error handling
     * @param {string} src - The source path of the audio file
     * @returns {HTMLAudioElement} The created audio element
     */
    createAudio(src) {
        const audio = new Audio(src);
        audio.addEventListener('error', (e) => {
            console.error(`Error loading audio ${src}:`, e);
        });
        return audio;
    }

    /**
     * Plays an audio element with error handling
     * @param {HTMLAudioElement} audio - The audio element to play
     */
    playSound(audio) {
        const playPromise = audio.play();
        if (playPromise !== undefined) {
            playPromise.catch(error => {
                console.warn(`Audio playback failed:`, error);
            });
        }
    }

    /**
     * Checks if the snake has collided with itself or walls
     * @param {Array<{x: number, y: number}>} snake - Array of snake segments
     * @returns {boolean} True if collision detected, false otherwise
     */
    isCollide(snake) {
        // If you bump into yourself 
        for (let i = 1; i < snake.length; i++) {
            if(snake[i].x === snake[0].x && snake[i].y === snake[0].y){
                return true;
            }
        }
        // If you bump into the wall
        if(snake[0].x >= 18 || snake[0].x <=0 || snake[0].y >= 18 || snake[0].y <=0){
            return true;
        }
        return false;
    }

    /**
     * Main game logic - updates snake position, handles collisions and food
     */
    gameEngine() {
        // Part 1: Updating the snake array & Food
        if(this.isCollide(this.snakeArr)){
            this.playSound(this.gameOverSound);
            this.musicSound.pause();
            this.inputDir = {x: 0, y: 0}; 
            alert("Game Over. Press any key to play again!");
            this.snakeArr = [{x: 13, y: 15}];
            this.playSound(this.musicSound);
            this.score = 0; 
        }

        // If you have eaten the food, increment the score and regenerate the food
        if(this.snakeArr[0].y === this.food.y && this.snakeArr[0].x === this.food.x){
            this.playSound(this.foodSound);
            this.score += 1;
            if(this.score > this.hiscoreval){
                this.hiscoreval = this.score;
                try {
                    localStorage.setItem("hiscore", JSON.stringify(this.hiscoreval));
                    hiscoreBox.innerHTML = "HiScore: " + this.hiscoreval;
                } catch (error) {
                    console.warn('Failed to save high score to localStorage:', error);
                }
            }
            scoreBox.innerHTML = "Score: " + this.score;
            this.snakeArr.unshift({x: this.snakeArr[0].x + this.inputDir.x, y: this.snakeArr[0].y + this.inputDir.y});
            let a = 2;
            let b = 16;
            this.food = {x: Math.round(a + (b-a)* Math.random()), y: Math.round(a + (b-a)* Math.random())};
        }

        // Moving the snake
        for (let i = this.snakeArr.length - 2; i>=0; i--) { 
            this.snakeArr[i+1] = {...this.snakeArr[i]};
        }

        this.snakeArr[0].x += this.inputDir.x;
        this.snakeArr[0].y += this.inputDir.y;

        // Part 2: Display the snake and Food using element pool
        board.innerHTML = "";
        
        // Display snake head
        const head = this.elementPool.head;
        head.style.gridRowStart = this.snakeArr[0].y;
        head.style.gridColumnStart = this.snakeArr[0].x;
        board.appendChild(head);

        // Display snake body
        for(let i = 1; i < this.snakeArr.length; i++) {
            const segment = this.elementPool.snake[i-1];
            segment.style.gridRowStart = this.snakeArr[i].y;
            segment.style.gridColumnStart = this.snakeArr[i].x;
            board.appendChild(segment);
        }

        // Display food
        this.elementPool.food.style.gridRowStart = this.food.y;
        this.elementPool.food.style.gridColumnStart = this.food.x;
        board.appendChild(this.elementPool.food);
    }

    /**
     * Game animation loop
     * @param {number} ctime - Current timestamp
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
     * @param {KeyboardEvent} e - Keyboard event
     */
    handleKeydown(e) {
        this.inputDir = {x: 0, y: 1}; // Start the game
        this.playSound(this.moveSound);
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
     * Initializes the game state and event listeners
     */
    initGame() {
        this.playSound(this.musicSound);
        try {
            let hiscore = localStorage.getItem("hiscore");
            if(hiscore === null){
                this.hiscoreval = 0;
                localStorage.setItem("hiscore", JSON.stringify(this.hiscoreval));
            } else {
                this.hiscoreval = JSON.parse(hiscore);
                hiscoreBox.innerHTML = "HiScore: " + hiscore;
            }
        } catch (error) {
            console.warn('Failed to access localStorage:', error);
            this.hiscoreval = 0;
        }

        window.requestAnimationFrame(this.main);
        window.addEventListener('keydown', this.handleKeydown);
    }
}

// Initialize game
const game = new SnakeGame();