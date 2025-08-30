class BreakoutGame {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.scoreElement = document.getElementById('score');
        this.livesElement = document.getElementById('lives');
        this.startBtn = document.getElementById('startBtn');
        this.resetBtn = document.getElementById('resetBtn');
        
        // ゲーム状態
        this.gameRunning = false;
        this.score = 0;
        this.lives = 3;
        
        // ゲームオブジェクト
        this.paddle = {
            x: this.canvas.width / 2 - 50,
            y: this.canvas.height - 30,
            width: 100,
            height: 10,
            speed: 8
        };
        
        this.ball = {
            x: this.canvas.width / 2,
            y: this.canvas.height - 50,
            radius: 8,
            dx: 4,
            dy: -4
        };
        
        this.blocks = [];
        this.blockRows = 5;
        this.blockCols = 10;
        this.blockWidth = 70;
        this.blockHeight = 20;
        this.blockPadding = 5;
        
        this.init();
    }
    
    init() {
        this.createBlocks();
        this.bindEvents();
        this.draw();
    }
    
    createBlocks() {
        this.blocks = [];
        for (let row = 0; row < this.blockRows; row++) {
            for (let col = 0; col < this.blockCols; col++) {
                this.blocks.push({
                    x: col * (this.blockWidth + this.blockPadding) + this.blockPadding,
                    y: row * (this.blockHeight + this.blockPadding) + this.blockPadding + 50,
                    width: this.blockWidth,
                    height: this.blockHeight,
                    visible: true,
                    color: this.getBlockColor(row)
                });
            }
        }
    }
    
    getBlockColor(row) {
        const colors = ['#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#feca57'];
        return colors[row % colors.length];
    }
    
    bindEvents() {
        this.startBtn.addEventListener('click', () => this.startGame());
        this.resetBtn.addEventListener('click', () => this.resetGame());
        
        // マウス移動でパドル操作
        this.canvas.addEventListener('mousemove', (e) => {
            if (this.gameRunning) {
                const rect = this.canvas.getBoundingClientRect();
                const mouseX = e.clientX - rect.left;
                this.paddle.x = mouseX - this.paddle.width / 2;
                
                // パドルが画面外に出ないように制限
                if (this.paddle.x < 0) this.paddle.x = 0;
                if (this.paddle.x + this.paddle.width > this.canvas.width) {
                    this.paddle.x = this.canvas.width - this.paddle.width;
                }
            }
        });
    }
    
    startGame() {
        if (!this.gameRunning) {
            this.gameRunning = true;
            this.startBtn.textContent = '一時停止';
            this.gameLoop();
        } else {
            this.gameRunning = false;
            this.startBtn.textContent = 'ゲーム開始';
        }
    }
    
    resetGame() {
        this.gameRunning = false;
        this.score = 0;
        this.lives = 3;
        this.ball.x = this.canvas.width / 2;
        this.ball.y = this.canvas.height - 50;
        this.ball.dx = 4;
        this.ball.dy = -4;
        this.paddle.x = this.canvas.width / 2 - 50;
        this.createBlocks();
        this.startBtn.textContent = 'ゲーム開始';
        this.updateUI();
        this.draw();
    }
    
    gameLoop() {
        if (!this.gameRunning) return;
        
        this.update();
        this.draw();
        
        if (this.lives > 0 && this.blocks.some(block => block.visible)) {
            requestAnimationFrame(() => this.gameLoop());
        } else {
            this.gameOver();
        }
    }
    
    update() {
        // ボールの移動
        this.ball.x += this.ball.dx;
        this.ball.y += this.ball.dy;
        
        // 壁との衝突判定
        if (this.ball.x + this.ball.radius > this.canvas.width || this.ball.x - this.ball.radius < 0) {
            this.ball.dx = -this.ball.dx;
        }
        
        if (this.ball.y - this.ball.radius < 0) {
            this.ball.dy = -this.ball.dy;
        }
        
        // パドルとの衝突判定
        if (this.ball.y + this.ball.radius > this.paddle.y &&
            this.ball.x > this.paddle.x &&
            this.ball.x < this.paddle.x + this.paddle.width) {
            this.ball.dy = -this.ball.dy;
            
            // パドルのどの位置に当たったかでボールの角度を調整
            const hitPos = (this.ball.x - this.paddle.x) / this.paddle.width;
            this.ball.dx = (hitPos - 0.5) * 8;
        }
        
        // ボールが画面下に落ちた場合
        if (this.ball.y + this.ball.radius > this.canvas.height) {
            this.lives--;
            this.updateUI();
            
            if (this.lives > 0) {
                // ボールをリセット
                this.ball.x = this.canvas.width / 2;
                this.ball.y = this.canvas.height - 50;
                this.ball.dx = 4;
                this.ball.dy = -4;
            }
        }
        
        // ブロックとの衝突判定
        this.blocks.forEach(block => {
            if (block.visible && this.checkCollision(this.ball, block)) {
                block.visible = false;
                this.ball.dy = -this.ball.dy;
                this.score += 10;
                this.updateUI();
            }
        });
    }
    
    checkCollision(ball, block) {
        return ball.x + ball.radius > block.x &&
               ball.x - ball.radius < block.x + block.width &&
               ball.y + ball.radius > block.y &&
               ball.y - ball.radius < block.y + block.height;
    }
    
    draw() {
        // 画面をクリア
        this.ctx.fillStyle = '#000';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // パドルを描画
        this.ctx.fillStyle = '#4ecdc4';
        this.ctx.fillRect(this.paddle.x, this.paddle.y, this.paddle.width, this.paddle.height);
        
        // ボールを描画
        this.ctx.beginPath();
        this.ctx.arc(this.ball.x, this.ball.y, this.ball.radius, 0, Math.PI * 2);
        this.ctx.fillStyle = '#ff6b6b';
        this.ctx.fill();
        this.ctx.closePath();
        
        // ブロックを描画
        this.blocks.forEach(block => {
            if (block.visible) {
                this.ctx.fillStyle = block.color;
                this.ctx.fillRect(block.x, block.y, block.width, block.height);
                
                // ブロックに光沢効果を追加
                this.ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
                this.ctx.fillRect(block.x, block.y, block.width, block.height / 3);
            }
        });
        
        // パドルに光沢効果を追加
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        this.ctx.fillRect(this.paddle.x, this.paddle.y, this.paddle.width, this.paddle.height / 3);
    }
    
    updateUI() {
        this.scoreElement.textContent = this.score;
        this.livesElement.textContent = this.lives;
    }
    
    gameOver() {
        this.gameRunning = false;
        this.startBtn.textContent = 'ゲーム開始';
        
        if (this.lives <= 0) {
            alert(`ゲームオーバー！\n最終スコア: ${this.score}`);
        } else {
            alert(`おめでとうございます！\nクリアスコア: ${this.score}`);
        }
    }
}

// ゲーム開始
document.addEventListener('DOMContentLoaded', () => {
    new BreakoutGame();
});
