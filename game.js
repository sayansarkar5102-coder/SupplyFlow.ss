// Game Configuration
const CONFIG = {
    CANVAS_WIDTH: 800,
    CANVAS_HEIGHT: 600,
    LANES: 3,
    LANE_WIDTH: 200,
    INITIAL_SPEED: 5,
    SPEED_INCREMENT: 0.001,
    MAX_SPEED: 15,
    GRAVITY: 0.8,
    JUMP_POWER: -15,
    PLAYER_WIDTH: 50,
    PLAYER_HEIGHT: 70,
    OBSTACLE_WIDTH: 50,
    OBSTACLE_HEIGHT: 60,
    COIN_SIZE: 20,
    OBSTACLE_SPAWN_RATE: 0.02,
    COIN_SPAWN_RATE: 0.05
};

// Game State
class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.canvas.width = CONFIG.CANVAS_WIDTH;
        this.canvas.height = CONFIG.CANVAS_HEIGHT;

        this.isRunning = false;
        this.score = 0;
        this.coins = 0;
        this.speed = CONFIG.INITIAL_SPEED;
        this.gameTime = 0;

        this.player = new Player();
        this.obstacles = [];
        this.coinObjects = [];
        this.tracks = [];

        this.keys = {};

        this.init();
    }

    init() {
        // Create track lines
        for (let i = 0; i < 4; i++) {
            this.tracks.push(new TrackLine(i * CONFIG.LANE_WIDTH + 100));
        }

        // Event listeners
        document.getElementById('start-button').addEventListener('click', () => this.start());
        document.getElementById('restart-button').addEventListener('click', () => this.restart());

        window.addEventListener('keydown', (e) => {
            this.keys[e.key] = true;
            if (this.isRunning) {
                if (e.key === 'ArrowLeft') this.player.moveLeft();
                if (e.key === 'ArrowRight') this.player.moveRight();
                if (e.key === 'ArrowUp' || e.key === ' ') {
                    e.preventDefault();
                    this.player.jump();
                }
                if (e.key === 'ArrowDown') this.player.roll();
            }
        });

        window.addEventListener('keyup', (e) => {
            this.keys[e.key] = false;
            if (e.key === 'ArrowDown') this.player.stopRoll();
        });
    }

    start() {
        document.getElementById('start-screen').classList.add('hidden');
        document.getElementById('hud').classList.remove('hidden');
        this.isRunning = true;
        this.gameLoop();
    }

    restart() {
        this.score = 0;
        this.coins = 0;
        this.speed = CONFIG.INITIAL_SPEED;
        this.gameTime = 0;
        this.player = new Player();
        this.obstacles = [];
        this.coinObjects = [];
        document.getElementById('game-over-screen').classList.add('hidden');
        this.start();
    }

    gameLoop() {
        if (!this.isRunning) return;

        this.update();
        this.render();
        requestAnimationFrame(() => this.gameLoop());
    }

    update() {
        this.gameTime++;

        // Increase speed over time
        if (this.speed < CONFIG.MAX_SPEED) {
            this.speed += CONFIG.SPEED_INCREMENT;
        }

        // Update score based on distance
        this.score += Math.floor(this.speed / 2);

        // Update player
        this.player.update();

        // Update tracks
        this.tracks.forEach(track => track.update(this.speed));

        // Spawn obstacles
        if (Math.random() < CONFIG.OBSTACLE_SPAWN_RATE) {
            const lane = Math.floor(Math.random() * CONFIG.LANES);
            this.obstacles.push(new Obstacle(lane));
        }

        // Spawn coins
        if (Math.random() < CONFIG.COIN_SPAWN_RATE) {
            const lane = Math.floor(Math.random() * CONFIG.LANES);
            this.coinObjects.push(new Coin(lane));
        }

        // Update obstacles
        this.obstacles = this.obstacles.filter(obstacle => {
            obstacle.update(this.speed);

            // Check collision
            if (this.checkCollision(this.player, obstacle)) {
                this.gameOver();
                return false;
            }

            return obstacle.y < CONFIG.CANVAS_HEIGHT + 100;
        });

        // Update coins
        this.coinObjects = this.coinObjects.filter(coin => {
            coin.update(this.speed);

            // Check collection
            if (this.checkCollision(this.player, coin)) {
                this.coins++;
                this.score += 10;
                return false;
            }

            return coin.y < CONFIG.CANVAS_HEIGHT + 100;
        });

        // Update UI
        this.updateHUD();
    }

    checkCollision(player, object) {
        const playerBox = player.getHitbox();
        const objectBox = object.getHitbox();

        return playerBox.x < objectBox.x + objectBox.width &&
               playerBox.x + playerBox.width > objectBox.x &&
               playerBox.y < objectBox.y + objectBox.height &&
               playerBox.y + playerBox.height > objectBox.y;
    }

    render() {
        // Clear canvas
        this.ctx.fillStyle = '#87CEEB';
        this.ctx.fillRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);

        // Draw ground gradient
        const gradient = this.ctx.createLinearGradient(0, CONFIG.CANVAS_HEIGHT - 200, 0, CONFIG.CANVAS_HEIGHT);
        gradient.addColorStop(0, '#8B7355');
        gradient.addColorStop(1, '#654321');
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, CONFIG.CANVAS_HEIGHT - 200, CONFIG.CANVAS_WIDTH, 200);

        // Draw tracks
        this.tracks.forEach(track => track.render(this.ctx));

        // Draw coins
        this.coinObjects.forEach(coin => coin.render(this.ctx));

        // Draw obstacles
        this.obstacles.forEach(obstacle => obstacle.render(this.ctx));

        // Draw player
        this.player.render(this.ctx);
    }

    updateHUD() {
        document.getElementById('score').textContent = Math.floor(this.score);
        document.getElementById('coins').textContent = this.coins;
        document.getElementById('speed').textContent = (this.speed / CONFIG.INITIAL_SPEED).toFixed(1) + 'x';
    }

    gameOver() {
        this.isRunning = false;
        document.getElementById('final-score').textContent = Math.floor(this.score);
        document.getElementById('final-coins').textContent = this.coins;
        document.getElementById('game-over-screen').classList.remove('hidden');
        document.getElementById('hud').classList.add('hidden');
    }
}

// Player Class
class Player {
    constructor() {
        this.lane = 1; // Middle lane
        this.x = this.getLaneX();
        this.y = CONFIG.CANVAS_HEIGHT - 300;
        this.targetY = this.y;
        this.width = CONFIG.PLAYER_WIDTH;
        this.height = CONFIG.PLAYER_HEIGHT;
        this.velocityY = 0;
        this.isJumping = false;
        this.isRolling = false;
        this.animationFrame = 0;
        this.rollHeight = CONFIG.PLAYER_HEIGHT / 2;
    }

    getLaneX() {
        return 100 + this.lane * CONFIG.LANE_WIDTH + CONFIG.LANE_WIDTH / 2 - this.width / 2;
    }

    moveLeft() {
        if (this.lane > 0) {
            this.lane--;
        }
    }

    moveRight() {
        if (this.lane < CONFIG.LANES - 1) {
            this.lane++;
        }
    }

    jump() {
        if (!this.isJumping && !this.isRolling) {
            this.velocityY = CONFIG.JUMP_POWER;
            this.isJumping = true;
        }
    }

    roll() {
        if (!this.isJumping && !this.isRolling) {
            this.isRolling = true;
        }
    }

    stopRoll() {
        this.isRolling = false;
    }

    update() {
        // Smooth lane transition
        const targetX = this.getLaneX();
        this.x += (targetX - this.x) * 0.2;

        // Jumping physics
        if (this.isJumping) {
            this.velocityY += CONFIG.GRAVITY;
            this.y += this.velocityY;

            if (this.y >= this.targetY) {
                this.y = this.targetY;
                this.velocityY = 0;
                this.isJumping = false;
            }
        }

        // Animation frame
        this.animationFrame++;
    }

    getHitbox() {
        const height = this.isRolling ? this.rollHeight : this.height;
        const yOffset = this.isRolling ? this.height - this.rollHeight : 0;

        return {
            x: this.x + 5,
            y: this.y + yOffset + 5,
            width: this.width - 10,
            height: height - 10
        };
    }

    render(ctx) {
        const height = this.isRolling ? this.rollHeight : this.height;
        const yOffset = this.isRolling ? this.height - this.rollHeight : 0;

        // Player body
        ctx.fillStyle = '#FF6B6B';
        ctx.fillRect(this.x, this.y + yOffset, this.width, height);

        // Player head (not shown when rolling)
        if (!this.isRolling) {
            ctx.fillStyle = '#FFE5B4';
            ctx.beginPath();
            ctx.arc(this.x + this.width / 2, this.y + 15, 12, 0, Math.PI * 2);
            ctx.fill();
        }

        // Arms
        ctx.fillStyle = '#FFE5B4';
        const armSwing = Math.sin(this.animationFrame * 0.2) * 5;
        ctx.fillRect(this.x - 8, this.y + yOffset + 20, 8, 20);
        ctx.fillRect(this.x + this.width, this.y + yOffset + 20, 8, 20);

        // Legs (animated)
        if (!this.isRolling) {
            ctx.fillStyle = '#4169E1';
            const legSwing = Math.sin(this.animationFrame * 0.3) * 8;
            ctx.fillRect(this.x + 10, this.y + 50, 10, 20);
            ctx.fillRect(this.x + 30, this.y + 50, 10, 20);
        }

        // Shadow
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.beginPath();
        ctx.ellipse(this.x + this.width / 2, this.targetY + height, this.width / 2, 8, 0, 0, Math.PI * 2);
        ctx.fill();
    }
}

// Obstacle Class
class Obstacle {
    constructor(lane) {
        this.lane = lane;
        this.x = 100 + lane * CONFIG.LANE_WIDTH + CONFIG.LANE_WIDTH / 2 - CONFIG.OBSTACLE_WIDTH / 2;
        this.y = -CONFIG.OBSTACLE_HEIGHT;
        this.width = CONFIG.OBSTACLE_WIDTH;
        this.height = CONFIG.OBSTACLE_HEIGHT;
        this.type = Math.random() > 0.5 ? 'barrier' : 'train';
    }

    update(speed) {
        this.y += speed;
    }

    getHitbox() {
        return {
            x: this.x + 5,
            y: this.y + 5,
            width: this.width - 10,
            height: this.height - 10
        };
    }

    render(ctx) {
        if (this.type === 'barrier') {
            // Draw barrier
            ctx.fillStyle = '#FF4444';
            ctx.fillRect(this.x, this.y, this.width, this.height);

            // Stripes
            ctx.fillStyle = '#FFFFFF';
            for (let i = 0; i < 3; i++) {
                ctx.fillRect(this.x + 5, this.y + i * 20 + 5, this.width - 10, 8);
            }
        } else {
            // Draw train car
            ctx.fillStyle = '#4A4A4A';
            ctx.fillRect(this.x, this.y, this.width, this.height);

            // Windows
            ctx.fillStyle = '#87CEEB';
            ctx.fillRect(this.x + 8, this.y + 8, 15, 15);
            ctx.fillRect(this.x + 27, this.y + 8, 15, 15);

            // Details
            ctx.fillStyle = '#FFD700';
            ctx.fillRect(this.x, this.y + this.height - 8, this.width, 8);
        }
    }
}

// Coin Class
class Coin {
    constructor(lane) {
        this.lane = lane;
        this.x = 100 + lane * CONFIG.LANE_WIDTH + CONFIG.LANE_WIDTH / 2 - CONFIG.COIN_SIZE / 2;
        this.y = -CONFIG.COIN_SIZE;
        this.width = CONFIG.COIN_SIZE;
        this.height = CONFIG.COIN_SIZE;
        this.rotation = 0;
    }

    update(speed) {
        this.y += speed;
        this.rotation += 0.1;
    }

    getHitbox() {
        return {
            x: this.x,
            y: this.y,
            width: this.width,
            height: this.height
        };
    }

    render(ctx) {
        ctx.save();
        ctx.translate(this.x + this.width / 2, this.y + this.height / 2);
        ctx.rotate(this.rotation);

        // Coin
        ctx.fillStyle = '#FFD700';
        ctx.beginPath();
        ctx.arc(0, 0, CONFIG.COIN_SIZE / 2, 0, Math.PI * 2);
        ctx.fill();

        // Inner circle
        ctx.fillStyle = '#FFA500';
        ctx.beginPath();
        ctx.arc(0, 0, CONFIG.COIN_SIZE / 3, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }
}

// Track Line Class (for visual effect)
class TrackLine {
    constructor(x) {
        this.x = x;
        this.segments = [];
        this.segmentHeight = 40;
        this.segmentGap = 20;

        // Initialize segments
        for (let y = 0; y < CONFIG.CANVAS_HEIGHT + this.segmentHeight; y += this.segmentHeight + this.segmentGap) {
            this.segments.push(y);
        }
    }

    update(speed) {
        // Move segments down
        for (let i = 0; i < this.segments.length; i++) {
            this.segments[i] += speed;

            // Reset segment to top when it goes off screen
            if (this.segments[i] > CONFIG.CANVAS_HEIGHT) {
                this.segments[i] = -this.segmentHeight;
            }
        }
    }

    render(ctx) {
        ctx.fillStyle = '#FFFFFF';
        ctx.globalAlpha = 0.3;

        this.segments.forEach(y => {
            ctx.fillRect(this.x - 2, y, 4, this.segmentHeight);
        });

        ctx.globalAlpha = 1.0;
    }
}

// Initialize game when DOM is loaded
window.addEventListener('DOMContentLoaded', () => {
    const game = new Game();
});
