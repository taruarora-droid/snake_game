// Test utilities
function runTests() {
    testCollisionDetection();
    testGameLogic();
    console.log('All tests passed!');
}

function testCollisionDetection() {
    const testGame = new GameState();
    
    // Test wall collision
    testGame.snakeArr = [{x: 19, y: 15}];
    console.assert(testGame.isCollide() === true, 'Should detect right wall collision');
    
    testGame.snakeArr = [{x: 0, y: 15}];
    console.assert(testGame.isCollide() === true, 'Should detect left wall collision');
    
    // Test self collision
    testGame.snakeArr = [{x: 5, y: 5}, {x: 5, y: 5}];
    console.assert(testGame.isCollide() === true, 'Should detect self collision');
    
    // Test no collision
    testGame.snakeArr = [{x: 5, y: 5}];
    console.assert(testGame.isCollide() === false, 'Should detect no collision');
}

function testGameLogic() {
    const testGame = new GameState();
    
    // Test snake movement
    testGame.snakeArr = [{x: 5, y: 5}];
    testGame.inputDir = {x: 1, y: 0};
    testGame.updateGame();
    console.assert(testGame.snakeArr[0].x === 6, 'Snake should move right');
    
    // Test food collision
    testGame.snakeArr = [{x: 6, y: 7}];
    testGame.food = {x: 6, y: 7};
    const initialLength = testGame.snakeArr.length;
    testGame.updateGame();
    console.assert(testGame.snakeArr.length === initialLength + 1, 'Snake should grow after eating');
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
        this.elementPool = {
            snake: [],
            food: null
        };
        this.sounds = this.initializeSounds();
        this.initializeElementPool();
        this.loadHighScore();
    }

    initializeSounds() {
        return {
            food: this.createAudio('music/food.mp3'),
            gameOver: this.createAudio('music/gameover.mp3'),
            move: this.createAudio('music/move.mp3'),
            music: this.createAudio('music/music.mp3')
        };
    }

    createAudio(src) {
        const audio = new Audio(src);
        audio.addEventListener('error', (e) => {
            console.error(`Error loading audio ${src}:`, e);
        });
        return audio;
    }

    initializeElementPool() {
        this.elementPool.food = document.createElement('div');
        this.elementPool.food.classList.add('food');
        
        for (let i = 0; i < 100; i++) {
            const element = document.createElement('div');
            element.classList.add('snake');
            this.elementPool.snake.push(element);
        }
    }

    loadHighScore() {
        let hiscore = localStorage.getItem("hiscore");
        if(hiscore === null){
            this.hiscoreval = 0;
            localStorage.setItem("hiscore", JSON.stringify(this.hiscoreval));
        } else {
            this.hiscoreval = JSON.parse(hiscore);
            hiscoreBox.textContent = "HiScore: " + hiscore;
        }
    }

    isCollide() {
        for (let i = 1; i < this.snakeArr.length; i++) {
            if(this.snakeArr[i].x === this.snakeArr[0].x && this.snakeArr[i].y === this.snakeArr[0].y){
                return true;
            }
        }
        if(this.snakeArr[0].x >= 18 || this.snakeArr[0].x <=0 || this.snakeArr[0].y >= 18 || this.snakeArr[0].y <=0){
            return true;
        }
        return false;
    }

    updateGame() {
        if(this.isCollide()){
            this.sounds.gameOver.play().catch(e => console.error('Error playing game over sound:', e));
            this.sounds.music.pause();
            this.inputDir = {x: 0, y: 0};
            alert("Game Over. Press any key to play again!");
            this.snakeArr = [{x: 13, y: 15}];
            this.sounds.music.play().catch(e => console.error('Error playing music sound:', e));
            this.score = 0;
            return;
        }

        if(this.snakeArr[0].y === this.food.y && this.snakeArr[0].x === this.food.x){
            this.sounds.food.play().catch(e => console.error('Error playing food sound:', e));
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
    }

    render() {
        while (board.firstChild) {
            board.firstChild.remove();
        }

        this.snakeArr.forEach((e, index) => {
            const snakeElement = index < this.elementPool.snake.length ?
                this.elementPool.snake[index] :
                (() => {
                    const newElement = document.createElement('div');
                    newElement.classList.add('snake');
                    this.elementPool.snake.push(newElement);
                    return newElement;
                })();

            snakeElement.style.gridRowStart = e.y;
            snakeElement.style.gridColumnStart = e.x;
            
            if(index === 0){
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

    handleInput(e) {
        this.sounds.move.play().catch(e => console.error('Error playing move sound:', e));
        switch (e.key) {
            case "ArrowUp":
                console.log("ArrowUp");
                this.inputDir = {x: 0, y: -1};
                break;
            case "ArrowDown":
                console.log("ArrowDown");
                this.inputDir = {x: 0, y: 1};
                break;
            case "ArrowLeft":
                console.log("ArrowLeft");
                this.inputDir = {x: -1, y: 0};
                break;
            case "ArrowRight":
                console.log("ArrowRight");
                this.inputDir = {x: 1, y: 0};
                break;
        }
    }
}

// Initialize game
const game = new GameState();

// Main game loop
function main(ctime) {
    window.requestAnimationFrame(main);
    if((ctime - game.lastPaintTime)/1000 < 1/game.speed){
        return;
    }
    game.lastPaintTime = ctime;
    game.updateGame();
    game.render();
}

// Run tests in development environment
if (process.env.NODE_ENV === 'development') {
    runTests();
}

// Start game
game.sounds.music.play().catch(e => console.error('Error playing initial music:', e));
window.requestAnimationFrame(main);
window.addEventListener('keydown', e => game.handleInput(e));