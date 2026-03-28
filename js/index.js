// Game Constants & Variables
(function() {
    // Named constants for magic numbers
    const FOOD_MIN_POSITION = 2;
    const FOOD_MAX_POSITION = 16;
    const GRID_BOUNDARY = 18;
    const INITIAL_SNAKE_X = 13;
    const INITIAL_SNAKE_Y = 15;
    const INITIAL_FOOD_X = 6;
    const INITIAL_FOOD_Y = 7;
    const INITIAL_SPEED = 10;

    let inputDir = {x: 0, y: 0}; 
    const foodSound = new Audio('music/food.mp3');
    const gameOverSound = new Audio('music/gameover.mp3');
    const moveSound = new Audio('music/move.mp3');
    const musicSound = new Audio('music/music.mp3');
    let speed = INITIAL_SPEED;
    let score = 0;
    let lastPaintTime = 0;
    let snakeArr = [
        {x: INITIAL_SNAKE_X, y: INITIAL_SNAKE_Y}
    ];
    let food = {x: INITIAL_FOOD_X, y: INITIAL_FOOD_Y};
    let hiscoreval;
    let isGameOver = false;

    // Get DOM elements and check if they exist
    const board = document.getElementById('board');
    const hiscoreBox = document.getElementById('hiscoreBox');
    const scoreBox = document.getElementById('scoreBox');

    if (!board || !hiscoreBox || !scoreBox) {
        console.error("Required DOM elements (board, hiscoreBox, scoreBox) are missing.");
        return;
    }

    // Create Game Over Modal
    const gameOverModal = document.createElement('div');
    gameOverModal.id = 'gameOverModal';
    gameOverModal.style.position = 'absolute';
    gameOverModal.style.top = '0';
    gameOverModal.style.left = '0';
    gameOverModal.style.width = '100%';
    gameOverModal.style.height = '100%';
    gameOverModal.style.display = 'none';
    gameOverModal.style.flexDirection = 'column';
    gameOverModal.style.justifyContent = 'center';
    gameOverModal.style.alignItems = 'center';
    gameOverModal.style.backgroundColor = 'rgba(0, 0, 0, 0.7)';
    gameOverModal.style.zIndex = '10';
    gameOverModal.style.color = 'white';
    gameOverModal.style.fontFamily = 'sans-serif';
    
    const gameOverText = document.createElement('h1');
    gameOverText.textContent = 'Game Over';
    gameOverText.style.fontSize = '3rem';
    gameOverText.style.marginBottom = '20px';
    
    const restartText = document.createElement('p');
    restartText.textContent = 'Press any key to play again!';
    restartText.style.fontSize = '1.5rem';
    
    gameOverModal.appendChild(gameOverText);
    gameOverModal.appendChild(restartText);
    
    // Append modal to the board's parent to ensure it covers the game area
    if (board.parentElement) {
        board.parentElement.appendChild(gameOverModal);
    } else {
        document.body.appendChild(gameOverModal);
    }

    // Game Functions
    /**
     * The main game loop function that controls the frame rate and triggers game updates.
     * Uses requestAnimationFrame for smooth rendering and throttles updates based on game speed.
     * 
     * @param {number} ctime - The current timestamp provided by requestAnimationFrame.
     * @returns {void}
     */
    function main(ctime) {
        window.requestAnimationFrame(main);
        if((ctime - lastPaintTime)/1000 < 1/speed){
            return;
        }
        lastPaintTime = ctime;
        gameEngine();
    }

    /**
     * Checks if the snake has collided with itself or the grid boundaries.
     * 
     * @param {Array<{x: number, y: number}>} snake - The array of snake segments to check.
     * @returns {boolean} True if a collision is detected, false otherwise.
     */
    function isCollide(snake) {
        // If you bump into yourself 
        for (let i = 1; i < snakeArr.length; i++) {
            if(snake[i].x === snake[0].x && snake[i].y === snake[0].y){
                return true;
            }
        }
        // If you bump into the wall
        if(snake[0].x >= GRID_BOUNDARY || snake[0].x <=0 || snake[0].y >= GRID_BOUNDARY || snake[0].y <=0){
            return true;
        }
            
        return false;
    }

    /**
     * The core game engine that updates game state and renders the game board.
     * Handles collision detection, snake movement, food consumption, score updates,
     * and rendering of DOM elements.
     * 
     * @returns {void}
     */
    function gameEngine(){
        // Part 1: Updating the snake array & Food
        if(isCollide(snakeArr)){
            isGameOver = true;
            try {
                gameOverSound.play();
            } catch (e) {
                console.error("Error playing game over sound", e);
            }
            try {
                musicSound.pause();
            } catch (e) {
                console.error("Error pausing music", e);
            }
            inputDir =  {x: 0, y: 0}; 
            
            // Show custom modal instead of alert
            gameOverModal.style.display = 'flex';
        }

        // If you have eaten the food, increment the score and regenerate the food
        if(snakeArr[0].y === food.y && snakeArr[0].x ===food.x){
            try {
                foodSound.play();
            } catch (e) {
                console.error("Error playing food sound", e);
            }
            score += 1;
            if(score>hiscoreval){
                hiscoreval = score;
                localStorage.setItem("hiscore", JSON.stringify(hiscoreval));
                hiscoreBox.textContent = "HiScore: " + hiscoreval;
            }
            scoreBox.textContent = "Score: " + score;
            snakeArr.unshift({x: snakeArr[0].x + inputDir.x, y: snakeArr[0].y + inputDir.y});
            food = {x: Math.round(FOOD_MIN_POSITION + (FOOD_MAX_POSITION - FOOD_MIN_POSITION) * Math.random()), y: Math.round(FOOD_MIN_POSITION + (FOOD_MAX_POSITION - FOOD_MIN_POSITION) * Math.random())}
        }

        // Moving the snake
        for (let i = snakeArr.length - 2; i>=0; i--) { 
            snakeArr[i+1] = {...snake[i]};
        }

        snakeArr[0].x += inputDir.x;
        snakeArr[0].y += inputDir.y;

        // Part 2: Display the snake and Food
        // Display the snake
        board.innerHTML = "";
        snakeArr.forEach((e, index)=>{
            const snakeElement = document.createElement('div');
            snakeElement.style.gridRowStart = e.y;
            snakeElement.style.gridColumnStart = e.x;

            if(index === 0){
                snakeElement.classList.add('head');
            }
            else{
                snakeElement.classList.add('snake');
            }
            board.appendChild(snakeElement);
        });
        // Display the food
        const foodElement = document.createElement('div');
        foodElement.style.gridRowStart = food.y;
        foodElement.style.gridColumnStart = food.x;
        foodElement.classList.add('food')
        board.appendChild(foodElement);

    }


    // Main logic starts here
    try {
        musicSound.play();
    } catch (e) {
        console.error("Error playing initial music", e);
    }
    let hiscore = localStorage.getItem("hiscore");
    if(hiscore === null){
        hiscoreval = 0;
        localStorage.setItem("hiscore", JSON.stringify(hiscoreval))
    }
    else{
        try {
            hiscoreval = JSON.parse(hiscore);
            if (typeof hiscoreval !== 'number' || isNaN(hiscoreval)) {
                hiscoreval = 0;
            }
        } catch (e) {
            hiscoreval = 0;
        }
        hiscoreBox.textContent = "HiScore: " + hiscore;
    }

    window.requestAnimationFrame(main);
    window.addEventListener('keydown', e =>{
        // Handle restart if game is over
        if (isGameOver) {
            isGameOver = false;
            gameOverModal.style.display = 'none';
            snakeArr = [{x: INITIAL_SNAKE_X, y: INITIAL_SNAKE_Y}];
            try {
                musicSound.play();
            } catch (e) {
                console.error("Error playing music", e);
            }
            score = 0;
            scoreBox.textContent = "Score: " + score;
            inputDir = {x: 0, y: 1}; // Start moving down immediately
            return;
        }

        inputDir = {x: 0, y: 1} // Start the game
        try {
            moveSound.play();
        } catch (e) {
            console.error("Error playing move sound", e);
        }
        switch (e.key) {
            case "ArrowUp":
                // Prevent reversing direction
                if(inputDir.y !== 1){
                    inputDir.x = 0;
                    inputDir.y = -1;
                }
                break;

            case "ArrowDown":
                // Prevent reversing direction
                if(inputDir.y !== -1){
                    inputDir.x = 0;
                    inputDir.y = 1;
                }
                break;

            case "ArrowLeft":
                // Prevent reversing direction
                if(inputDir.x !== 1){
                    inputDir.x = -1;
                    inputDir.y = 0;
                }
                break;

            case "ArrowRight":
                // Prevent reversing direction
                if(inputDir.x !== -1){
                    inputDir.x = 1;
                    inputDir.y = 0;
                }
                break;
            default:
                break;
        }

    });
})();