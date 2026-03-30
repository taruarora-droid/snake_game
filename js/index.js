// Game logic and tests
class SnakeGame {
    constructor() {
        this.state = {
            inputDir: {x: 0, y: 0},
            speed: 10,
            score: 0,
            lastPaintTime: 0,
            snakeArr: [{x: 13, y: 15}],
            food: {x: 6, y: 7},
            hiscoreval: 0,
            isGameOver: false
        };
        
        // Audio setup
        this.audio = {
            food: this.createAudio('music/food.mp3'),
            gameOver: this.createAudio('music/gameover.mp3'),
            move: this.createAudio('music/move.mp3'),
            music: this.createAudio('music/music.mp3')
        };
        
        // DOM elements
        this.elements = {
            board: document.getElementById('board'),
            scoreBox: document.getElementById('scoreBox'),
            hiscoreBox: document.getElementById('hiscoreBox')
        };
        
        this.initGame();
    }

    createAudio(src) {
        const audio = new Audio(src);
        audio.addEventListener('error', (e) => {
            console.error(`Error loading audio ${src}:`, e);
        });
        return audio;
    }

    initGame() {
        this.audio.music.play().catch(e => console.error('Error playing initial music:', e));
        let hiscore = localStorage.getItem("hiscore");
        if(hiscore === null){
            this.state.hiscoreval = 0;
            localStorage.setItem("hiscore", JSON.stringify(this.state.hiscoreval));
        } else {
            this.state.hiscoreval = JSON.parse(hiscore);
            this.elements.hiscoreBox.textContent = "HiScore: " + hiscore;
        }

        window.requestAnimationFrame(this.main.bind(this));
        window.addEventListener('keydown', this.handleKeyPress.bind(this));
    }

    main(ctime) {
        window.requestAnimationFrame(this.main.bind(this));
        if((ctime - this.state.lastPaintTime)/1000 < 1/this.state.speed){
            return;
        }
        this.state.lastPaintTime = ctime;
        this.gameEngine();
    }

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

    generateFood() {
        let a = 2;
        let b = 16;
        let newFood;
        do {
            newFood = {
                x: Math.round(a + (b-a)* Math.random()), 
                y: Math.round(a + (b-a)* Math.random())
            };
        } while (this.state.snakeArr.some(segment => 
            segment.x === newFood.x && segment.y === newFood.y
        ));
        return newFood;
    }

    gameEngine() {
        if(this.isCollide(this.state.snakeArr)){
            this.audio.gameOver.play().catch(e => console.error('Error playing game over sound:', e));
            this.audio.music.pause();
            this.state.inputDir = {x: 0, y: 0};
            alert("Game Over. Press any key to play again!");
            this.state.snakeArr = [{x: 13, y: 15}];
            this.audio.music.play().catch(e => console.error('Error playing music sound:', e));
            this.state.score = 0;
        }

        if(this.state.snakeArr[0].y === this.state.food.y && this.state.snakeArr[0].x === this.state.food.x){
            this.audio.food.play().catch(e => console.error('Error playing food sound:', e));
            this.state.score += 1;
            if(this.state.score > this.state.hiscoreval){
                this.state.hiscoreval = this.state.score;
                localStorage.setItem("hiscore", JSON.stringify(this.state.hiscoreval));
                this.elements.hiscoreBox.textContent = "HiScore: " + this.state.hiscoreval;
            }
            this.elements.scoreBox.textContent = "Score: " + this.state.score;
            this.state.snakeArr.unshift({x: this.state.snakeArr[0].x + this.state.inputDir.x, y: this.state.snakeArr[0].y + this.state.inputDir.y});
            this.state.food = this.generateFood();
        }

        for (let i = this.state.snakeArr.length - 2; i>=0; i--) {
            this.state.snakeArr[i+1] = {...this.state.snakeArr[i]};
        }

        this.state.snakeArr[0].x += this.state.inputDir.x;
        this.state.snakeArr[0].y += this.state.inputDir.y;

        this.elements.board.innerHTML = "";
        this.state.snakeArr.forEach((e, index)=>{
            let snakeElement = document.createElement('div');
            snakeElement.style.gridRowStart = e.y;
            snakeElement.style.gridColumnStart = e.x;

            if(index === 0){
                snakeElement.classList.add('head');
            } else {
                snakeElement.classList.add('snake');
            }
            this.elements.board.appendChild(snakeElement);
        });

        let foodElement = document.createElement('div');
        foodElement.style.gridRowStart = this.state.food.y;
        foodElement.style.gridColumnStart = this.state.food.x;
        foodElement.classList.add('food');
        this.elements.board.appendChild(foodElement);
    }

    handleKeyPress(e) {
        this.state.inputDir = {x: 0, y: 1};
        this.audio.move.play().catch(e => console.error('Error playing move sound:', e));
        switch (e.key) {
            case "ArrowUp":
                console.log("ArrowUp");
                this.state.inputDir.x = 0;
                this.state.inputDir.y = -1;
                break;
            case "ArrowDown":
                console.log("ArrowDown");
                this.state.inputDir.x = 0;
                this.state.inputDir.y = 1;
                break;
            case "ArrowLeft":
                console.log("ArrowLeft");
                this.state.inputDir.x = -1;
                this.state.inputDir.y = 0;
                break;
            case "ArrowRight":
                console.log("ArrowRight");
                this.state.inputDir.x = 1;
                this.state.inputDir.y = 0;
                break;
            default:
                break;
        }
    }
}

// Export for testing
if (typeof module !== 'undefined' && module.exports) {
    module.exports = SnakeGame;
} else {
    // Initialize game in browser
    const game = new SnakeGame();
}

// Test suite (if in Node environment)
if (typeof module !== 'undefined' && module.exports) {
    const assert = require('assert');

    describe('SnakeGame', () => {
        describe('isCollide()', () => {
            it('should detect self collision', () => {
                const snake = [
                    {x: 5, y: 5},
                    {x: 6, y: 5},
                    {x: 5, y: 5}
                ];
                const game = new SnakeGame();
                assert.strictEqual(game.isCollide(snake), true);
            });

            it('should detect wall collision', () => {
                const snake = [{x: 19, y: 5}];
                const game = new SnakeGame();
                assert.strictEqual(game.isCollide(snake), true);
            });

            it('should return false for valid position', () => {
                const snake = [{x: 5, y: 5}];
                const game = new SnakeGame();
                assert.strictEqual(game.isCollide(snake), false);
            });
        });

        describe('generateFood()', () => {
            it('should generate food within bounds', () => {
                const game = new SnakeGame();
                const food = game.generateFood();
                assert(food.x >= 2 && food.x <= 16);
                assert(food.y >= 2 && food.y <= 16);
            });

            it('should not generate food on snake', () => {
                const game = new SnakeGame();
                const food = game.generateFood();
                const isOnSnake = game.state.snakeArr.some(segment => 
                    segment.x === food.x && segment.y === food.y
                );
                assert.strictEqual(isOnSnake, false);
            });
        });
    });
}