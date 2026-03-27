(function() {
    // Game Constants & Variables
    let inputDir = {x: 0, y: 0}; 
    const foodSound = new Audio('music/food.mp3');
    const gameOverSound = new Audio('music/gameover.mp3');
    const moveSound = new Audio('music/move.mp3');
    const musicSound = new Audio('music/music.mp3');
    let speed = 10;
    let score = 0;
    let lastPaintTime = 0;
    let snakeArr = [
        {x: 13, y: 15}
    ];
    let food = {x: 6, y: 7};
    let hiscoreval;
    let board, scoreBox, hiscoreBox;

    // Game Functions
    function main(ctime) {
        window.requestAnimationFrame(main);
        // console.log(ctime)
        if((ctime - lastPaintTime)/1000 < 1/speed){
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
        if(snake[0].x >= 18 || snake[0].x <=0 || snake[0].y >= 18 || snake[0].y <=0){
            return true;
        }
            
        return false;
    }

    function gameEngine(){
        // Part 1: Updating the snake array & Food
        if(isCollide(snakeArr)){
            gameOverSound.play().catch(() => {});
            musicSound.pause();
            inputDir =  {x: 0, y: 0}; 
            
            // Show custom Game Over overlay instead of alert
            const overlay = document.createElement('div');
            overlay.id = 'game-over-overlay';
            overlay.innerHTML = '<h1>Game Over</h1><p>Press any key to play again!</p>';
            document.body.appendChild(overlay);

            // Reset game state immediately (don't wait for input)
            snakeArr = [{x: 13, y: 15}];
            score = 0; 
            scoreBox.textContent = "Score: " + score;
        }

        // If you have eaten the food, increment the score and regenerate the food
        if(snakeArr[0].y === food.y && snakeArr[0].x ===food.x){
            foodSound.play().catch(() => {});
            score += 1;
            if(score>hiscoreval){
                hiscoreval = score;
                localStorage.setItem("hiscore", JSON.stringify(hiscoreval));
                hiscoreBox.textContent = "HiScore: " + hiscoreval;
            }
            scoreBox.textContent = "Score: " + score;
            snakeArr.unshift({x: snakeArr[0].x + inputDir.x, y: snakeArr[0].y + inputDir.y});
            
            // Generate food coordinates that do not overlap with the snake
            let a = 2;
            let b = 16;
            let newFood;
            let onSnake = true;
            while (onSnake) {
                newFood = {
                    x: Math.round(a + (b-a)* Math.random()), 
                    y: Math.round(a + (b-a)* Math.random())
                };
                onSnake = false;
                for (let part of snakeArr) {
                    if (part.x === newFood.x && part.y === newFood.y) {
                        onSnake = true;
                        break;
                    }
                }
            }
            food = newFood;
        }

        // Moving the snake
        for (let i = snakeArr.length - 2; i>=0; i--) { 
            snakeArr[i+1] = {...snake[i]};
        }

        snakeArr[0].x += inputDir.x;
        snakeArr[0].y += inputDir.y;

        // Part 2: Display the snake and Food
        // Display the snake
        // Reuse existing DOM elements instead of clearing innerHTML
        let existingSnake = document.querySelectorAll('.snake');
        let existingHead = document.querySelectorAll('.head');
        let existingFood = document.querySelector('.food');

        // Update or create snake elements
        snakeArr.forEach((e, index)=>{
            let snakeElement;
            if(index === 0){
                snakeElement = existingHead[0] || document.createElement('div');
                snakeElement.className = 'head';
            }
            else{
                snakeElement = existingSnake[index - 1] || document.createElement('div');
                snakeElement.className = 'snake';
            }
            
            snakeElement.style.gridRowStart = e.y;
            snakeElement.style.gridColumnStart = e.x;
            
            if(!snakeElement.parentElement){
                board.appendChild(snakeElement);
            }
        });

        // Remove excess snake elements if snake shrank (not typical in this game logic, but good for safety)
        if(existingHead.length > 1) existingHead[1].remove();
        for(let i = snakeArr.length - 1; i < existingSnake.length; i++){
            existingSnake[i].remove();
        }

        // Display the food
        let foodElement = existingFood || document.createElement('div');
        foodElement.style.gridRowStart = food.y;
        foodElement.style.gridColumnStart = food.x;
        foodElement.classList.add('food');
        if(!foodElement.parentElement){
            board.appendChild(foodElement);
        }
    }


    // Main logic starts here
    document.addEventListener('DOMContentLoaded', () => {
        board = document.querySelector('.board');
        scoreBox = document.querySelector('#scoreBox');
        hiscoreBox = document.querySelector('#hiscoreBox');

        if (!board || !scoreBox || !hiscoreBox) {
            return;
        }

        musicSound.play().catch(() => {});
        let hiscore = localStorage.getItem("hiscore");
        if(hiscore === null){
            hiscoreval = 0;
            localStorage.setItem("hiscore", JSON.stringify(hiscoreval))
        }
        else{
            try {
                hiscoreval = JSON.parse(hiscore);
            } catch (e) {
                hiscoreval = 0;
                localStorage.setItem("hiscore", JSON.stringify(hiscoreval));
            }
            hiscoreBox.textContent = "HiScore: " + hiscore;
        }

        window.requestAnimationFrame(main);
        window.addEventListener('keydown', e =>{
            // Remove overlay if it exists on any key press
            const overlay = document.getElementById('game-over-overlay');
            if (overlay) {
                overlay.remove();
                musicSound.play().catch(() => {});
            }

            inputDir = {x: 0, y: 1} // Start the game
            moveSound.play().catch(() => {});
            switch (e.key) {
                case "ArrowUp":
                    if(inputDir.y !== 1) {
                        inputDir.x = 0;
                        inputDir.y = -1;
                    }
                    break;

                case "ArrowDown":
                    if(inputDir.y !== -1) {
                        inputDir.x = 0;
                        inputDir.y = 1;
                    }
                    break;

                case "ArrowLeft":
                    if(inputDir.x !== 1) {
                        inputDir.x = -1;
                        inputDir.y = 0;
                    }
                    break;

                case "ArrowRight":
                    if(inputDir.x !== -1) {
                        inputDir.x = 1;
                        inputDir.y = 0;
                    }
                    break;
                default:
                    break;
            }

        });
    });
})();