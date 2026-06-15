// Configuração principal do jogo
const config = {
    type: Phaser.AUTO,
    width: 1200,
    height: 800,
    parent: 'game-container',
    backgroundColor: '#1a1a2e',
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { y: 0 },
            debug: false
        }
    },
    scene: {
        preload: preload,
        create: create,
        update: update
    }
};

// Variáveis globais
let player;
let cursors;
let wasd;
let enemies = [];
let attacks = [];
let score = 0;
let playerHealth = 100;
let isAttacking = false;
let attackCooldown = false;
let mapWidth = 2000;
let mapHeight = 2000;
let camera;

// Inicializar o jogo
const game = new Phaser.Game(config);

function preload() {
    // Criar texturas programaticamente (sem precisar de imagens externas)
    createPlayerTexture(this);
    createEnemyTexture(this);
    createGroundTexture(this);
    createAttackTexture(this);
    createBackgroundTexture(this);
}

function createPlayerTexture(scene) {
    const graphics = scene.make.graphics({ x: 0, y: 0, add: false });
    
    // Corpo do jogador
    graphics.fillStyle(0x4a90d9, 1);
    graphics.fillRect(0, 0, 40, 50);
    
    // Cabeça
    graphics.fillStyle(0xffd93d, 1);
    graphics.fillRect(5, -15, 30, 20);
    
    // Olhos
    graphics.fillStyle(0x000000, 1);
    graphics.fillRect(10, -10, 5, 5);
    graphics.fillRect(25, -10, 5, 5);
    
    // Braços
    graphics.fillStyle(0x4a90d9, 1);
    graphics.fillRect(-10, 5, 10, 25);
    graphics.fillRect(40, 5, 10, 25);
    
    // Pernas
    graphics.fillStyle(0x2d5a87, 1);
    graphics.fillRect(5, 50, 12, 20);
    graphics.fillRect(23, 50, 12, 20);
    
    graphics.generateTexture('player', 60, 70);
}

function createEnemyTexture(scene) {
    const graphics = scene.make.graphics({ x: 0, y: 0, add: false });
    
    // Corpo do inimigo
    graphics.fillStyle(0xe94560, 1);
    graphics.fillRect(0, 0, 45, 55);
    
    // Cabeça
    graphics.fillStyle(0x8b0000, 1);
    graphics.fillRect(5, -18, 35, 22);
    
    // Olhos (vermelhos)
    graphics.fillStyle(0xff0000, 1);
    graphics.fillRect(10, -12, 8, 6);
    graphics.fillRect(27, -12, 8, 6);
    
    // Braços
    graphics.fillStyle(0xc73e54, 1);
    graphics.fillRect(-12, 8, 12, 28);
    graphics.fillRect(45, 8, 12, 28);
    
    // Pernas
    graphics.fillStyle(0x8b2a3a, 1);
    graphics.fillRect(5, 55, 15, 22);
    graphics.fillRect(25, 55, 15, 22);
    
    graphics.generateTexture('enemy', 60, 80);
}

function createGroundTexture(scene) {
    const graphics = scene.make.graphics({ x: 0, y: 0, add: false });
    
    // Grama
    graphics.fillStyle(0x2d5a27, 1);
    graphics.fillRect(0, 0, 64, 64);
    
    // Detalhes de grama
    graphics.fillStyle(0x3d7a37, 1);
    for (let i = 0; i < 10; i++) {
        const x = Math.random() * 64;
        const y = Math.random() * 64;
        graphics.fillRect(x, y, 4, 8);
    }
    
    graphics.generateTexture('ground', 64, 64);
}

function createAttackTexture(scene) {
    const graphics = scene.make.graphics({ x: 0, y: 0, add: false });
    
    // Efeito de ataque
    graphics.fillStyle(0xffffff, 0.8);
    graphics.beginPath();
    graphics.arc(30, 30, 25, 0, Math.PI * 2);
    graphics.fillPath();
    
    graphics.fillStyle(0xffd700, 0.6);
    graphics.beginPath();
    graphics.arc(30, 30, 15, 0, Math.PI * 2);
    graphics.fillPath();
    
    graphics.generateTexture('attack', 60, 60);
}

function createBackgroundTexture(scene) {
    const graphics = scene.make.graphics({ x: 0, y: 0, add: false });
    
    // Fundo com gradiente
    graphics.fillStyle(0x1a1a2e, 1);
    graphics.fillRect(0, 0, 100, 100);
    
    // Estrelas
    graphics.fillStyle(0xffffff, 0.5);
    for (let i = 0; i < 20; i++) {
        const x = Math.random() * 100;
        const y = Math.random() * 100;
        graphics.fillRect(x, y, 2, 2);
    }
    
    graphics.generateTexture('background', 100, 100);
}

function create() {
    // Criar câmera
    camera = this.cameras.main;
    
    // Criar fundo
    const background = this.add.tileSprite(0, 0, mapWidth, mapHeight, 'background');
    background.setOrigin(0, 0);
    
    // Criar chão (mapa aberto)
    const ground = this.add.tileSprite(0, 0, mapWidth, mapHeight, 'ground');
    ground.setOrigin(0, 0);
    
    // Criar jogador
    player = this.physics.add.sprite(mapWidth / 2, mapHeight / 2, 'player');
    player.setCollideWorldBounds(true);
    player.setScale(1.2);
    
    // Configurar controles
    cursors = this.input.keyboard.createCursorKeys();
    wasd = this.input.keyboard.addKeys({
        up: Phaser.Input.Keyboard.KeyCodes.W,
        down: Phaser.Input.Keyboard.KeyCodes.S,
        left: Phaser.Input.Keyboard.KeyCodes.A,
        right: Phaser.Input.Keyboard.KeyCodes.D,
        attack: Phaser.Input.Keyboard.KeyCodes.SPACE,
        sprint: Phaser.Input.Keyboard.KeyCodes.SHIFT
    });
    
    // Configurar câmera para seguir o jogador
    camera.startFollow(player);
    camera.setBounds(0, 0, mapWidth, mapHeight);
    camera.setZoom(1);
    
    // Criar inimigos iniciais
    for (let i = 0; i < 5; i++) {
        spawnEnemy(this);
    }
    
    // Evento de ataque
    this.input.keyboard.on('keydown-SPACE', () => {
        if (!attackCooldown) {
            performAttack(this);
        }
    });
    
    // Atualizar UI
    updateUI();
}

function spawnEnemy(scene) {
    const x = Phaser.Math.Between(100, mapWidth - 100);
    const y = Phaser.Math.Between(100, mapHeight - 100);
    
    // Não spawnar muito perto do jogador
    const distance = Phaser.Math.Distance.Between(x, y, player.x, player.y);
    if (distance < 200) {
        spawnEnemy(scene);
        return;
    }
    
    const enemy = scene.physics.add.sprite(x, y, 'enemy');
    enemy.setCollideWorldBounds(true);
    enemy.setScale(1.1);
    enemy.health = 30;
    enemy.speed = Phaser.Math.Between(80, 120);
    enemy.lastAttackTime = 0;
    
    enemies.push(enemy);
}

function performAttack(scene) {
    if (isAttacking || attackCooldown) return;
    
    isAttacking = true;
    attackCooldown = true;
    
    // Criar efeito de ataque
    const attack = scene.physics.add.sprite(player.x, player.y, 'attack');
    attack.setScale(1.5);
    attack.setAlpha(0.8);
    
    // Posicionar ataque na direção do movimento
    if (cursors.left.isDown || wasd.left.isDown) {
        attack.x -= 40;
    } else if (cursors.right.isDown || wasd.right.isDown) {
        attack.x += 40;
    } else if (cursors.up.isDown || wasd.up.isDown) {
        attack.y -= 40;
    } else if (cursors.down.isDown || wasd.down.isDown) {
        attack.y += 40;
    }
    
    attacks.push(attack);
    
    // Verificar colisão com inimigos
    enemies.forEach((enemy, index) => {
        if (Phaser.Math.Distance.Between(attack.x, attack.y, enemy.x, enemy.y) < 50) {
            enemy.health -= 15;
            enemy.setTint(0xff0000);
            scene.time.delayedCall(100, () => {
                enemy.clearTint();
            });
            
            if (enemy.health <= 0) {
                enemy.destroy();
                enemies.splice(index, 1);
                score += 100;
                updateUI();
                
                // Spawnar novo inimigo
                scene.time.delayedCall(2000, () => {
                    spawnEnemy(scene);
                });
            }
        }
    });
    
    // Remover ataque após animação
    scene.time.delayedCall(200, () => {
        attack.destroy();
        const attackIndex = attacks.indexOf(attack);
        if (attackIndex > -1) {
            attacks.splice(attackIndex, 1);
        }
        isAttacking = false;
    });
    
    // Cooldown do ataque
    scene.time.delayedCall(500, () => {
        attackCooldown = false;
    });
}

function update(time, delta) {
    if (!player) return;
    
    // Velocidade base
    let speed = 200;
    
    // Sprint
    if (wasd.sprint.isDown) {
        speed = 350;
    }
    
    // Movimento do jogador
    player.setVelocity(0);
    
    if (cursors.left.isDown || wasd.left.isDown) {
        player.setVelocityX(-speed);
        player.setFlipX(true);
    } else if (cursors.right.isDown || wasd.right.isDown) {
        player.setVelocityX(speed);
        player.setFlipX(false);
    }
    
    if (cursors.up.isDown || wasd.up.isDown) {
        player.setVelocityY(-speed);
    } else if (cursors.down.isDown || wasd.down.isDown) {
        player.setVelocityY(speed);
    }
    
    // IA dos inimigos
    enemies.forEach(enemy => {
        if (!enemy.active) return;
        
        // Mover em direção ao jogador
        const angle = Phaser.Math.Angle.Between(enemy.x, enemy.y, player.x, player.y);
        enemy.setVelocity(
            Math.cos(angle) * enemy.speed,
            Math.sin(angle) * enemy.speed
        );
        
        // Atacar jogador se estiver perto
        const distance = Phaser.Math.Distance.Between(enemy.x, enemy.y, player.x, player.y);
        if (distance < 40 && time - enemy.lastAttackTime > 1000) {
            enemy.lastAttackTime = time;
            playerHealth -= 10;
            player.setTint(0xff0000);
            player.scene.time.delayedCall(100, () => {
                player.clearTint();
            });
            updateUI();
            
            if (playerHealth <= 0) {
                gameOver();
            }
        }
    });
    
    // Manter jogador dentro dos limites
    player.x = Phaser.Math.Clamp(player.x, 30, mapWidth - 30);
    player.y = Phaser.Math.Clamp(player.y, 30, mapHeight - 30);
}

function updateUI() {
    const healthFill = document.getElementById('health-fill');
    const scoreElement = document.getElementById('score');
    
    healthFill.style.width = Math.max(0, playerHealth) + '%';
    scoreElement.textContent = 'Score: ' + score;
}

function gameOver() {
    alert('Game Over! Score: ' + score);
    location.reload();
}
