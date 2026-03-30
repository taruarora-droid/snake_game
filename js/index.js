/**
 * Class representing the Snake game
 */
class SnakeGame {
    /**
     * Initialize game state and setup
     */
    constructor() {
        this.inputDir = {x: 0, y: 0};
        this.foodSound = new Audio('music/food.mp3');
        this.gameOverSound = new Audio('music/gameover.mp3');
        this.moveSound = new Audio('music/move.mp3');
        this.musicSound = new Audio('music/music.mp3');
        this.speed = 10;
        this.score = 0;
        this.lastPaintTime = 0;
        this.snakeArr = [{x: 13, y: 15}];
        this.food = {x: 6, y: 7};
        this.hiscoreval = 0;
        
        this.elementPool = {
            snake: [],
            food: document.createElement('div')
        };

        this.initializePool();
        this.setupEventListeners();
        this.initializeGame();
    }

    /**
     * Initialize the pool of reusable DOM elements
     */
    initializePool() {
        this.elementPool.food.classList.add('food');
        for(let i = 0; i < 50; i++) {
            const div = document.createElement('div');
            div.classList.add('snake');
            this.elementPool.snake.push(div);
        }
    }

    /**
     * Check if snake has collided with itself or walls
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
     * Update game state
     */
    update() {
        if(this.isCollide(this.snakeArr)){
            this.gameOverSound.play();
            this.musicSound.pause();
            this.inputDir = {x: 0, y: 0};
            alert("Game Over. Press any key to play again!");
            this.snakeArr = [{x: 13, y: 15}];
            this.musicSound.play();
            this.score = 0;
        }

        if(this.snakeArr[0].y === this.food.y && this.snakeArr[0].x === this.food.x){
            this.foodSound.play();
            this.score += 1;
            if(this.score > this.hiscoreval){
                this.hiscoreval = this.score;
                try {
                    localStorage.setItem("hiscore", JSON.stringify(this.hiscoreval));
                    hiscoreBox.textContent = "HiScore: " + this.hiscoreval;
                } catch (e) {
                    console.warn('Failed to save high score to localStorage:', e);
                }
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
    }

    /**
     * Render game state to DOM
     */
    render() {
        while(board.children.length > this.snakeArr.length + 1) {
            board.removeChild(board.lastChild);
        }
        
        this.snakeArr.forEach((e, index) => {
            let snakeElement;
            if(index < board.children.length) {
                snakeElement = board.children[index];
            } else {
                snakeElement = this.elementPool.snake[index].cloneNode();
                board.appendChild(snakeElement);
            }
            
            snakeElement.style.gridRowStart = e.y;
            snakeElement.style.gridColumnStart = e.x;
            
            if(index === 0) {
                snakeElement.className = 'head';
            } else {
                snakeElement.className = 'snake';
            }
        });

        let foodElement = board.lastChild;
        if(!foodElement || !foodElement.classList.contains('food')) {
            foodElement = this.elementPool.food.cloneNode();
            board.appendChild(foodElement);
        }
        foodElement.style.gridRowStart = this.food.y;
        foodElement.style.gridColumnStart = this.food.x;
    }

    /**
     * Game animation loop
     * @param {number} ctime - Current timestamp
     */
    main(ctime) {
        window.requestAnimationFrame(this.main.bind(this));
        if((ctime - this.lastPaintTime)/1000 < 1/this.speed){
            return;
        }
        this.lastPaintTime = ctime;
        this.update();
        this.render();
    }

    /**
     * Setup keyboard event listeners for game controls
     */
    setupEventListeners() {
        window.addEventListener('keydown', e => {
            this.inputDir = {x: 0, y: 1};
            this.moveSound.play();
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
        });
    }

    /**
     * Initialize game state and start game loop
     */
    initializeGame() {
        this.musicSound.play();
        try {
            let hiscore = localStorage.getItem("hiscore");
            if(hiscore === null){
                this.hiscoreval = 0;
                localStorage.setItem("hiscore", JSON.stringify(this.hiscoreval));
            } else {
                this.hiscoreval = JSON.parse(hiscore);
                hiscoreBox.textContent = "HiScore: " + hiscore;
            }
        } catch (e) {
            console.warn('Failed to access localStorage:', e);
            this.hiscoreval = 0;
        }
        window.requestAnimationFrame(this.main.bind(this));
    }
}

// Start the game
const game = new SnakeGame();

// Export for testing
if (typeof module !== 'undefined' && module.exports) {
    module.exports = SnakeGame;
}