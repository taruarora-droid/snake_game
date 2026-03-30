// Game Configuration
const CONFIG = {
    speed: 10,
    gridSize: 18,
    initialSnakePosition: {x: 13, y: 15},
    foodBounds: {min: 2, max: 16},
    poolSize: 50,
    audio: {
        food: 'music/food.mp3',
        gameOver: 'music/gameover.mp3',
        move: 'music/move.mp3',
        music: 'music/music.mp3'
    },
    debug: false
};

// Game Constants & Variables
let inputDir = {x: 0, y: 0}; 
const foodSound = new Audio(CONFIG.audio.food);
const gameOverSound = new Audio(CONFIG.audio.gameOver);
const moveSound = new Audio(CONFIG.audio.move);
const musicSound = new Audio(CONFIG.audio.music);

// Add error handlers for all audio elements
const audioElements = [foodSound, gameOverSound, moveSound, musicSound];
audioElements.forEach(audio => {
    audio.addEventListener('error', (e) => {
        if (CONFIG.debug) {
            console.error(`Error loading audio file: ${e.target.src}`);
        }
    });
});

// Safe audio play function
function playAudio(audio) {
    if (audio.readyState >= 2) { // HAVE_CURRENT_DATA or better
        audio.play().catch(error => {
            if (CONFIG.debug) {
                console.warn(`Error playing audio: ${error}`);
            }
        });
    }
}

let score = 0;
let lastPaintTime = 0;
let snakeArr = [
    CONFIG.initialSnakePosition
];

let food = {x: 6, y: 7};
let snakeElements = [];
let foodElement;
const board = document.querySelector('.board');
const hiscoreBox = document.querySelector('.hiscoreBox');
const scoreBox = document.querySelector('.scoreBox');
let hiscoreval;

// Test functions
export function testIsCollide(snake) {
    return isCollide(snake);
}

export function testGameEngine() {
    return gameEngine();
}

// Initialize DOM pool for snake segments
function initializeSnakePool(poolSize) {
    for (let i = 0; i < poolSize; i++) {
        const element = document.createElement('div');
        element.style.display = 'none';
        board.appendChild(element);
        snakeElements.push(element);
    }
}

// Game Functions
function main(ctime) {
    window.requestAnimationFrame(main);
    if((ctime - lastPaintTime)/1000 < 1/CONFIG.speed){
        return;
    }
    lastPaintTime = ctime;
    gameEngine();
}

function isCollide(snake) {
    // If you bump into yourself 
    for (let i = 1; i < snakeArr.length; i++) {
        if(snake[i].x === snake[0].x && snake[i].y === snake[0].y){
            return true;
        }
    }
    // If you bump into the wall
    if(snake[0].x >= CONFIG.gridSize || snake[0].x <=0 || snake[0].y >= CONFIG.gridSize || snake[0].y <=0){
        return true;
    }
        
    return false;
}

function gameEngine(){
    // Part 1: Updating the snake array & Food
    if(isCollide(snakeArr)){
        playAudio(gameOverSound);
        musicSound.pause();
        inputDir =  {x: 0, y: 0}; 
        alert("Game Over. Press any key to play again!");
        snakeArr = [CONFIG.initialSnakePosition];
        playAudio(musicSound);
        score = 0; 
        return false;
    }

    // If you have eaten the food, increment the score and regenerate the food
    if(snakeArr[0].y === food.y && snakeArr[0].x ===food.x){
        playAudio(foodSound);
        score += 1;
        if(score>hiscoreval){
            hiscoreval = score;
            localStorage.setItem("hiscore", JSON.stringify(hiscoreval));
            hiscoreBox.innerHTML = "HiScore: " + hiscoreval;
        }
        scoreBox.innerHTML = "Score: " + score;
        snakeArr.unshift({x: snakeArr[0].x + inputDir.x, y: snakeArr[0].y + inputDir.y});
        food = {
            x: Math.round(CONFIG.foodBounds.min + (CONFIG.foodBounds.max-CONFIG.foodBounds.min)* Math.random()), 
            y: Math.round(CONFIG.foodBounds.min + (CONFIG.foodBounds.max-CONFIG.foodBounds.min)* Math.random())
        };
    }

    // Moving the snake
    for (let i = snakeArr.length - 2; i>=0; i--) { 
        snakeArr[i+1] = {...snakeArr[i]};
    }

    snakeArr[0].x += inputDir.x;
    snakeArr[0].y += inputDir.y;

    // Part 2: Display the snake and Food
    // Hide all snake elements
    snakeElements.forEach(element => {
        element.style.display = 'none';
    });

    // Display the snake using pooled elements
    snakeArr.forEach((e, index) => {
        if (index >= snakeElements.length) {
            const element = document.createElement('div');
            board.appendChild(element);
            snakeElements.push(element);
        }
        const element = snakeElements[index];
        element.style.display = 'block';
        element.style.gridRowStart = e.y;
        element.style.gridColumnStart = e.x;
        element.className = index === 0 ? 'head' : 'snake';
    });

    // Display the food
    if (!foodElement) {
        foodElement = document.createElement('div');
        foodElement.classList.add('food');
        board.appendChild(foodElement);
    }
    foodElement.style.gridRowStart = food.y;
    foodElement.style.gridColumnStart = food.x;
    return true;
}

// Initialize snake element pool
initializeSnakePool(CONFIG.poolSize);

// Main logic starts here
playAudio(musicSound);
let hiscore = localStorage.getItem("hiscore");
if(hiscore === null){
    hiscoreval = 0;
    localStorage.setItem("hiscore", JSON.stringify(hiscoreval))
}
else{
    hiscoreval = JSON.parse(hiscore);
    hiscoreBox.innerHTML = "HiScore: " + hiscore;
}

window.requestAnimationFrame(main);
window.addEventListener('keydown', e =>{
    inputDir = {x: 0, y: 1} // Start the game
    playAudio(moveSound);
    switch (e.key) {
        case "ArrowUp":
            inputDir.x = 0;
            inputDir.y = -1;
            break;

        case "ArrowDown":
            inputDir.x = 0;
            inputDir.y = 1;
            break;

        case "ArrowLeft":
            inputDir.x = -1;
            inputDir.y = 0;
            break;

        case "ArrowRight":
            inputDir.x = 1;
            inputDir.y = 0;
            break;
        default:
            break;
    }

});