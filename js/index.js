// Test utilities
function runTests() {
    testIsCollide();
    testGameEngine();
}

function assertEqual(actual, expected, message) {
    if (JSON.stringify(actual) !== JSON.stringify(expected)) {
        throw new Error(`${message}\nExpected: ${JSON.stringify(expected)}\nActual: ${JSON.stringify(actual)}`);
    }
}

class GameState {
    constructor() {
        this.inputDir = {x: 0, y: 0};
        this.speed = 10;
        this.score = 0;
        this.lastPaintTime = 0;
        this.snakeArr = [{x: 13, y: 15}];
        this.food = {x: 6, y: 7};
        this.hiscoreval = 0;
        this.board = document.getElementById('board');
        this.snakeElements = new Map();
        this.foodElement = document.createElement('div');
        this.foodElement.classList.add('food');
        
        // Audio setup
        this.setupAudio();
        this.setupEventListeners();
        this.initializeHighScore();
    }

    setupAudio() {
        const setupAudio = (src) => {
            const audio = new Audio(src);
            audio.addEventListener('error', (e) => {
                console.error(`Error loading audio ${src}:`, e);
            });
            return audio;
        };

        this.foodSound = setupAudio('music/food.mp3');
        this.gameOverSound = setupAudio('music/gameover.mp3');
        this.moveSound = setupAudio('music/move.mp3');
        this.musicSound = setupAudio('music/music.mp3');
        this.musicSound.play().catch(e => console.error('Error playing initial music:', e));
    }

    initializeHighScore() {
        try {
            let hiscore = localStorage.getItem("hiscore");
            if(hiscore === null){
                this.hiscoreval = 0;
                localStorage.setItem("hiscore", JSON.stringify(this.hiscoreval));
            } else {
                this.hiscoreval = JSON.parse(hiscore);
                hiscoreBox.textContent = "HiScore: " + hiscore;
            }
        } catch (error) {
            console.error('LocalStorage access failed:', error);
            this.hiscoreval = 0;
        }
    }

    setupEventListeners() {
        window.addEventListener('keydown', e => {
            this.inputDir = {x: 0, y: 1}; // Start the game
            this.moveSound.play().catch(e => console.error('Error playing move sound:', e));
            switch (e.key) {
                case "ArrowUp":
                    this.inputDir.x = 0;
                    this.inputDir.y = -1;
                    break;
                case "ArrowDown":
                    this.inputDir.x = 0;
                    this.inputDir.y = 1;
                    break;
                case "ArrowLeft":
                    this.inputDir.x = -1;
                    this.inputDir.y = 0;
                    break;
                case "ArrowRight":
                    this.inputDir.x = 1;
                    this.inputDir.y = 0;
                    break;
                default:
                    break;
            }
        });
    }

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

    gameEngine() {
        // Part 1: Updating the snake array & Food
        if(this.isCollide(this.snakeArr)){
            this.gameOverSound.play().catch(e => console.error('Error playing game over sound:', e));
            this.musicSound.pause();
            this.inputDir = {x: 0, y: 0}; 
            alert("Game Over. Press any key to play again!");
            this.snakeArr = [{x: 13, y: 15}];
            this.musicSound.play().catch(e => console.error('Error playing music sound:', e));
            this.score = 0; 
        }

        // If you have eaten the food, increment the score and regenerate the food
        if(this.snakeArr[0].y === this.food.y && this.snakeArr[0].x === this.food.x){
            this.foodSound.play().catch(e => console.error('Error playing food sound:', e));
            this.score += 1;
            if(this.score > this.hiscoreval){
                this.hiscoreval = this.score;
                try {
                    localStorage.setItem("hiscore", JSON.stringify(this.hiscoreval));
                    hiscoreBox.textContent = "HiScore: " + this.hiscoreval;
                } catch (error) {
                    console.error('Failed to save high score:', error);
                }
            }
            scoreBox.textContent = "Score: " + this.score;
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

        // Part 2: Display the snake and Food
        // Remove old elements that are no longer needed
        for (const [key, element] of this.snakeElements.entries()) {
            if (!this.snakeArr.some(pos => `${pos.x},${pos.y}` === key)) {
                element.remove();
                this.snakeElements.delete(key);
            }
        }

        // Update or create snake elements
        this.snakeArr.forEach((e, index) => {
            const key = `${e.x},${e.y}`;
            let snakeElement = this.snakeElements.get(key);
            
            if (!snakeElement) {
                snakeElement = document.createElement('div');
                this.board.appendChild(snakeElement);
                this.snakeElements.set(key, snakeElement);
            }

            snakeElement.style.gridRowStart = e.y;
            snakeElement.style.gridColumnStart = e.x;
            snakeElement.className = index === 0 ? 'head' : 'snake';
        });

        // Update food position
        this.foodElement.style.gridRowStart = this.food.y;
        this.foodElement.style.gridColumnStart = this.food.x;
        if (!this.foodElement.parentElement) {
            this.board.appendChild(this.foodElement);
        }
    }

    main(ctime) {
        window.requestAnimationFrame(this.main.bind(this));
        if((ctime - this.lastPaintTime)/1000 < 1/this.speed){
            return;
        }
        this.lastPaintTime = ctime;
        this.gameEngine();
    }

    start() {
        window.requestAnimationFrame(this.main.bind(this));
    }
}

// Unit Tests
function testIsCollide() {
    const game = new GameState();
    
    // Test self collision
    const snakeWithCollision = [
        {x: 5, y: 5},
        {x: 6, y: 5},
        {x: 5, y: 5}
    ];
    assertEqual(game.isCollide(snakeWithCollision), true, 'Should detect self collision');

    // Test wall collision
    const snakeAtWall = [{x: 19, y: 5}];
    assertEqual(game.isCollide(snakeAtWall), true, 'Should detect wall collision');

    // Test valid position
    const validSnake = [{x: 5, y: 5}];
    assertEqual(game.isCollide(validSnake), false, 'Should not detect collision for valid position');
}

function testGameEngine() {
    const game = new GameState();
    
    // Test food collection
    game.snakeArr = [{x: 6, y: 7}]; // Same position as initial food
    game.inputDir = {x: 1, y: 0};
    game.score = 0;
    
    // Mock audio and DOM elements
    game.foodSound = { play: () => Promise.resolve() };
    window.scoreBox = { textContent: '' };
    window.hiscoreBox = { textContent: '' };
    
    game.gameEngine();
    assertEqual(game.score, 1, 'Score should increase after collecting food');
    assertEqual(game.snakeArr.length, 2, 'Snake should grow after collecting food');
}

// Initialize and start the game
const game = new GameState();
game.start();

// Run tests in non-production environments
if (process.env.NODE_ENV !== 'production') {
    runTests();
}