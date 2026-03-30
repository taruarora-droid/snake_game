/**
 * Game configuration constants
 */
const CONFIG = {
    GRID_SIZE: 18,
    INITIAL_SPEED: 10,
    INITIAL_SNAKE_POS: {x: 13, y: 15},
    INITIAL_FOOD_POS: {x: 6, y: 7},
    FOOD_MIN: 2,
    FOOD_MAX: 16,
    MAX_SNAKE_LENGTH: 100
};

/**
 * Class representing the Snake game
 * Controls game logic, rendering, and state management
 */
class SnakeGame {
    /**
     * Initialize game state, audio, and DOM elements
     */
    constructor() {
        this.state = {
            inputDir: {x: 0, y: 0},  // Current direction of snake movement
            speed: CONFIG.INITIAL_SPEED, // Game speed (frames per second)
            score: 0,                 // Current game score
            lastPaintTime: 0,         // Timestamp of last frame render
            snakeArr: [CONFIG.INITIAL_SNAKE_POS], // Snake body segments positions
            food: CONFIG.INITIAL_FOOD_POS, // Food position
            hiscoreval: 0             // High score value
        };

        this.audio = {
            food: new Audio('music/food.mp3'),      // Sound when food is eaten
            gameOver: new Audio('music/gameover.mp3'), // Sound on game over
            move: new Audio('music/move.mp3'),      // Sound when snake moves
            music: new Audio('music/music.mp3')     // Background music
        };

        // Add error handlers for all audio elements
        Object.values(this.audio).forEach(audio => {
            audio.addEventListener('error', (e) => {
                console.error('Error loading audio file:', e);
            });
        });

        this.board = document.querySelector('.board');
        this.hiscoreBox = document.querySelector('.hiscoreBox');
        this.scoreBox = document.querySelector('.scoreBox');

        // Create DOM element pools for performance optimization
        this.elementPool = {
            snake: Array.from({length: CONFIG.MAX_SNAKE_LENGTH}, () => {
                const div = document.createElement('div');
                div.classList.add('snake');
                return div;
            }),
            head: document.createElement('div'),
            food: document.createElement('div')
        };

        // Initialize head and food elements
        this.elementPool.head.classList.add('head');
        this.elementPool.food.classList.add('food');

        this.initGame();
    }

    /**
     * Safely play audio with error handling
     * @param {HTMLAudioElement} audio - The audio element to play
     */
    playAudio(audio) {
        try {
            const playPromise = audio.play();
            if (playPromise !== undefined) {
                playPromise.catch(error => {
                    console.error('Error playing audio:', error);
                });
            }
        } catch (error) {
            console.error('Error playing audio:', error);
        }
    }

    /**
     * Check if snake has collided with walls or itself
     * @param {Array} snake - Array of snake body segment positions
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
        if(snake[0].x >= CONFIG.GRID_SIZE || snake[0].x <=0 || snake[0].y >= CONFIG.GRID_SIZE || snake[0].y <=0){
            return true;
        }
        return false;
    }

    /**
     * Main game logic - updates snake position, handles collisions,
     * food collection, and renders game state
     */
    gameEngine = () => {
        const { state } = this;
        // Part 1: Updating the snake array & Food
        if(this.isCollide(state.snakeArr)){
            this.playAudio(this.audio.gameOver);
            this.audio.music.pause();
            state.inputDir = {x: 0, y: 0}; 
            alert("Game Over. Press any key to play again!");
            state.snakeArr = [CONFIG.INITIAL_SNAKE_POS];
            this.playAudio(this.audio.music);
            state.score = 0; 
        }

        // If you have eaten the food, increment the score and regenerate the food
        if(state.snakeArr[0].y === state.food.y && state.snakeArr[0].x === state.food.x){
            this.playAudio(this.audio.food);
            state.score += 1;
            if(state.score > state.hiscoreval){
                state.hiscoreval = state.score;
                localStorage.setItem("hiscore", JSON.stringify(state.hiscoreval));
                this.hiscoreBox.textContent = "HiScore: " + state.hiscoreval;
            }
            this.scoreBox.textContent = "Score: " + state.score;
            state.snakeArr.unshift({x: state.snakeArr[0].x + state.inputDir.x, y: state.snakeArr[0].y + state.inputDir.y});
            state.food = {
                x: Math.round(CONFIG.FOOD_MIN + (CONFIG.FOOD_MAX-CONFIG.FOOD_MIN)* Math.random()), 
                y: Math.round(CONFIG.FOOD_MIN + (CONFIG.FOOD_MAX-CONFIG.FOOD_MIN)* Math.random())
            };
        }

        // Moving the snake
        for (let i = state.snakeArr.length - 2; i>=0; i--) { 
            state.snakeArr[i+1] = {...state.snakeArr[i]};
        }

        state.snakeArr[0].x += state.inputDir.x;
        state.snakeArr[0].y += state.inputDir.y;

        // Part 2: Display the snake and Food
        this.board.textContent = "";
        
        // Display the snake using pooled elements
        state.snakeArr.forEach((e, index)=>{
            const element = index === 0 ? this.elementPool.head : this.elementPool.snake[index-1];
            element.style.gridRowStart = e.y;
            element.style.gridColumnStart = e.x;
            this.board.appendChild(element);
        });

        // Display the food using pooled element
        this.elementPool.food.style.gridRowStart = state.food.y;
        this.elementPool.food.style.gridColumnStart = state.food.x;
        this.board.appendChild(this.elementPool.food);
    }

    /**
     * Game loop function - controls frame rate and calls game engine
     * @param {number} ctime - Current timestamp
     */
    main = (ctime) => {
        window.requestAnimationFrame(this.main);
        if((ctime - this.state.lastPaintTime)/1000 < 1/this.state.speed){
            return;
        }
        this.state.lastPaintTime = ctime;
        this.gameEngine();
    }

    /**
     * Handle keyboard input for snake movement
     * @param {KeyboardEvent} e - Keyboard event
     */
    handleKeydown = (e) => {
        this.state.inputDir = {x: 0, y: 1}; // Start the game
        this.playAudio(this.audio.move);
        switch (e.key) {
            case "ArrowUp":
                this.state.inputDir.x = 0;
                this.state.inputDir.y = -1;
                break;

            case "ArrowDown":
                this.state.inputDir.x = 0;
                this.state.inputDir.y = 1;
                break;

            case "ArrowLeft":
                this.state.inputDir.x = -1;
                this.state.inputDir.y = 0;
                break;

            case "ArrowRight":
                this.state.inputDir.x = 1;
                this.state.inputDir.y = 0;
                break;
            default:
                break;
        }
    }

    /**
     * Initialize game state, load high score, and set up event listeners
     */
    initGame() {
        this.playAudio(this.audio.music);
        let hiscore = localStorage.getItem("hiscore");
        if(hiscore === null){
            this.state.hiscoreval = 0;
            localStorage.setItem("hiscore", JSON.stringify(this.state.hiscoreval));
        } else {
            this.state.hiscoreval = JSON.parse(hiscore);
            this.hiscoreBox.textContent = "HiScore: " + hiscore;
        }

        window.requestAnimationFrame(this.main);
        window.addEventListener('keydown', this.handleKeydown);
    }
}

// Initialize game
const game = new SnakeGame();