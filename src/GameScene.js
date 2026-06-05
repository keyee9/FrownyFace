class GameScene extends Phaser.Scene {
    constructor() {
        super('GameScene');
    }

    preload() {
        this.load.image('red_body_circle', 'assets/red_body_circle.png');
        this.load.image('red_body_rhombus', 'assets/red_body_rhombus.png');
        this.load.image('green_body_circle', 'assets/green_body_circle.png');
        this.load.image('green_body_rhombus', 'assets/green_body_rhombus.png');
        this.load.image('face_smile', 'assets/face_smile_open_eye.png');
        this.load.image('face_frown', 'assets/face_frown_open_eye.png');
    }

    create() {
        this.creatures = [];
        this.redCount = 0;
        this.won = false;

        this.add.text(400, 28, 'FaceClicker', {
            fontSize: '36px',
            fontFamily: 'Arial',
            color: '#333333',
            fontStyle: 'bold'
        }).setOrigin(0.5);

        this.add.text(400, 62, 'Click the sad red faces to cheer them up!', {
            fontSize: '16px',
            fontFamily: 'Arial',
            color: '#666666'
        }).setOrigin(0.5);

        this.counterText = this.add.text(400, 90, '', {
            fontSize: '20px',
            fontFamily: 'Arial',
            color: '#cc3333',
            fontStyle: 'bold'
        }).setOrigin(0.5);

        this.winText = this.add.text(400, 300, '', {
            fontSize: '48px',
            fontFamily: 'Arial',
            color: '#33aa33',
            fontStyle: 'bold',
            stroke: '#ffffff',
            strokeThickness: 4
        }).setOrigin(0.5).setDepth(100).setVisible(false);

        this.winSubText = this.add.text(400, 355, '', {
            fontSize: '20px',
            fontFamily: 'Arial',
            color: '#555555'
        }).setOrigin(0.5).setDepth(100).setVisible(false);

        const shapes = ['circle', 'rhombus'];
        const cols = 6;
        const rows = 3;
        const spacingX = 115;
        const spacingY = 155;
        const gridWidth = (cols - 1) * spacingX;
        const gridHeight = (rows - 1) * spacingY;
        const startX = 400 - gridWidth / 2;
        const startY = 170 + (300 - gridHeight / 2) - gridHeight / 2 + 40;

        const numRed = Phaser.Math.Between(5, 14);

        const indices = Array.from({ length: 18 }, (_, i) => i);
        Phaser.Utils.Array.Shuffle(indices);
        const redSet = new Set(indices.slice(0, numRed));

        for (let i = 0; i < 18; i++) {
            const col = i % cols;
            const row = Math.floor(i / cols);
            const x = startX + col * spacingX + Phaser.Math.Between(-8, 8);
            const y = startY + row * spacingY + Phaser.Math.Between(-8, 8);
            const shape = shapes[Phaser.Math.Between(0, 1)];
            const isRed = redSet.has(i);

            this.createCreature(x, y, shape, isRed);
        }

        this.redCount = numRed;
        this.updateCounter();

        this.add.text(400, 570, 'Click any red body or its frown to convert it', {
            fontSize: '13px',
            fontFamily: 'Arial',
            color: '#999999'
        }).setOrigin(0.5);
    }

    createCreature(x, y, shape, isRed) {
        const bodyKey = isRed ? `red_body_${shape}` : `green_body_${shape}`;
        const faceKey = isRed ? 'face_frown' : 'face_smile';

        const body = this.add.image(x, y, bodyKey).setInteractive({ useHandCursor: true });
        const face = this.add.image(x, y, faceKey).setInteractive({ useHandCursor: true });

        body.on('pointerover', () => {
            if (creature.isRed) {
                this.tweens.add({ targets: [body, face], scaleX: 1.15, scaleY: 1.15, duration: 80 });
            }
        });
        body.on('pointerout', () => {
            this.tweens.add({ targets: [body, face], scaleX: 1, scaleY: 1, duration: 80 });
        });

        const creature = { body, face, shape, isRed };
        this.creatures.push(creature);

        const convert = () => this.convertCreature(creature);
        body.on('pointerdown', convert);
        face.on('pointerdown', convert);

        body.setScale(0);
        face.setScale(0);
        const delay = Phaser.Math.Between(0, 600);
        this.tweens.add({
            targets: [body, face],
            scaleX: 1,
            scaleY: 1,
            duration: 300,
            delay: delay,
            ease: 'Back.Out'
        });
    }

    convertCreature(creature) {
        if (!creature.isRed || this.won) return;

        creature.isRed = false;
        creature.body.setTexture(`green_body_${creature.shape}`);
        creature.face.setTexture('face_smile');

        this.redCount--;
        this.updateCounter();

        this.tweens.add({
            targets: [creature.body, creature.face],
            scaleX: 1.3,
            scaleY: 1.3,
            duration: 100,
            yoyo: true,
            ease: 'Quad.easeOut'
        });

        const cam = this.cameras.main;
        cam.shake(80, 0.003);

        if (this.redCount === 0) {
            this.winGame();
        }
    }

    updateCounter() {
        this.counterText.setText(`Sad faces remaining: ${this.redCount}`);
        this.counterText.setColor(this.redCount === 0 ? '#33aa33' : '#cc3333');
    }

    winGame() {
        this.won = true;

        this.winText.setText('Everyone is happy!');
        this.winSubText.setText('Click anywhere to play again');
        this.winText.setVisible(true);
        this.winSubText.setVisible(true);

        this.winText.setScale(0);
        this.tweens.add({
            targets: this.winText,
            scaleX: 1,
            scaleY: 1,
            duration: 600,
            ease: 'Elastic.Out'
        });

        this.cameras.main.flash(500, 100, 255, 100);

        this.time.delayedCall(400, () => {
            for (const creature of this.creatures) {
                this.tweens.add({
                    targets: [creature.body, creature.face],
                    y: creature.body.y - 10,
                    duration: 300,
                    yoyo: true,
                    delay: Phaser.Math.Between(0, 600),
                    ease: 'Sine.easeInOut'
                });
            }
        });

        this.time.delayedCall(1000, () => {
            this.input.on('pointerdown', () => {
                this.scene.restart();
            });
        });

        this.celebrateParticles();
    }

    celebrateParticles() {
        const colors = [0xff6b6b, 0x51cf66, 0x339af0, 0xfcc419, 0xcc5de8, 0xff922b];

        for (let i = 0; i < 60; i++) {
            const x = Phaser.Math.Between(50, 750);
            const startY = Phaser.Math.Between(-50, -10);
            const endY = Phaser.Math.Between(550, 700);
            const color = Phaser.Math.RND.pick(colors);
            const size = Phaser.Math.Between(4, 10);

            const particle = this.add.rectangle(x, startY, size, size, color).setDepth(99);

            this.tweens.add({
                targets: particle,
                y: endY,
                x: x + Phaser.Math.Between(-100, 100),
                angle: Phaser.Math.Between(0, 720),
                duration: Phaser.Math.Between(1500, 3500),
                delay: Phaser.Math.Between(0, 1200),
                ease: 'Cubic.In',
                onComplete: () => particle.destroy()
            });

            this.tweens.add({
                targets: particle,
                alpha: 0,
                duration: 500,
                delay: Phaser.Math.Between(1000, 2800)
            });
        }
    }
}
