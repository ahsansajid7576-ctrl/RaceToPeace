"use strict";

const LEVELS = [
  {
    groundColor: 0x4caf50,
    platforms: [
      { x: 0.2, y: 0.76, width: 0.16, color: 0xff7043 },
      { x: 0.4, y: 0.64, width: 0.15, color: 0xffca28 },
      { x: 0.63, y: 0.53, width: 0.15, color: 0x26a69a },
      { x: 0.82, y: 0.64, width: 0.15, color: 0xab47bc }
    ],
    enemies: [
      { surface: "ground", x: 0.72, minX: 0.6, maxX: 0.84 },
      { surface: "platform", index: 1, x: 0.4 }
    ],
    enemySpeed: 72,
    checkpointX: 0.5,
    goal: { x: 0.88, platform: 3 }
  },
  {
    groundColor: 0x557a46,
    platforms: [
      { x: 0.16, y: 0.76, width: 0.16, color: 0x42a5f5 },
      { x: 0.39, y: 0.63, width: 0.15, color: 0xff8a65 },
      { x: 0.64, y: 0.5, width: 0.15, color: 0x9575cd },
      { x: 0.85, y: 0.64, width: 0.15, color: 0x26c6da }
    ],
    movingPlatforms: [
      { x: 0.3, y: 0.69, width: 0.14, minX: 0.24, maxX: 0.48, speed: 90, color: 0xfdd835 },
      { x: 0.71, y: 0.57, width: 0.14, minX: 0.57, maxX: 0.82, speed: 105, color: 0xec407a }
    ],
    enemies: [
      { surface: "ground", x: 0.77, minX: 0.62, maxX: 0.9 },
      { surface: "platform", index: 1, x: 0.39 },
      { surface: "platform", index: 3, x: 0.85 }
    ],
    enemySpeed: 95,
    checkpointX: 0.5,
    goal: { x: 0.9, platform: 3 }
  },
  {
    groundColor: 0x567d46,
    platforms: [
      { x: 0.17, y: 0.76, width: 0.16, color: 0x26a69a },
      { x: 0.4, y: 0.63, width: 0.15, color: 0xef5350 },
      { x: 0.63, y: 0.51, width: 0.15, color: 0xffca28 },
      { x: 0.84, y: 0.64, width: 0.15, color: 0x5c6bc0 }
    ],
    spikes: [0.29, 0.58, 0.75],
    enemies: [
      { surface: "ground", x: 0.82, minX: 0.68, maxX: 0.91 },
      { surface: "platform", index: 1, x: 0.4 },
      { surface: "platform", index: 2, x: 0.63 }
    ],
    enemySpeed: 110,
    checkpointX: 0.49,
    goal: { x: 0.89, platform: 3 }
  },
  {
    groundColor: 0x536d36,
    platforms: [
      { x: 0.15, y: 0.76, width: 0.15, color: 0xff7043 },
      { x: 0.34, y: 0.64, width: 0.14, color: 0x29b6f6 },
      { x: 0.54, y: 0.52, width: 0.14, color: 0x9ccc65 },
      { x: 0.73, y: 0.64, width: 0.14, color: 0xffca28 },
      { x: 0.89, y: 0.5, width: 0.14, color: 0xab47bc }
    ],
    enemies: [
      { surface: "ground", x: 0.72, minX: 0.58, maxX: 0.86 },
      { surface: "platform", index: 0, x: 0.15 },
      { surface: "platform", index: 2, x: 0.54 },
      { surface: "platform", index: 4, x: 0.89 }
    ],
    enemySpeed: 170,
    checkpointX: 0.5,
    goal: { x: 0.93, platform: 4 }
  },
  {
    groundColor: 0x4d7041,
    platforms: [
      { x: 0.2, y: 0.76, width: 0.16, color: 0x26c6da },
      { x: 0.43, y: 0.63, width: 0.15, color: 0xffca28 },
      { x: 0.67, y: 0.52, width: 0.15, color: 0x7e57c2 },
      { x: 0.86, y: 0.65, width: 0.15, color: 0xff7043 }
    ],
    enemies: [],
    enemySpeed: 100,
    checkpointX: 0.5,
    goal: { x: 0.91, platform: 3 },
    boss: true
  }
];

class PlatformAdventure extends Phaser.Scene {
  constructor() {
    super("PlatformAdventure");
  }

  create() {
    this.physics.world.resume();
    this.physics.world.gravity.y = 1100;
    this.gameOverOverlay = null;
    this.gameOverTitle = null;
    this.restartButton = null;
    this.restartLabel = null;
    this.endingText = null;
    this.developerLabel = null;
    this.touchButtons = [];
    this.pauseButton = null;
    this.touchShootHeld = false;
    this.touchControlPointers = {
      left: new Set(),
      right: new Set(),
      shoot: new Set()
    };
    this.screenObjects = [];
    this.screenTimer = null;
    this.typingTimer = null;
    this.subtitleTimer = null;
    this.screenLayout = null;
    this.levelObjects = [];
    this.levelColliders = [];
    this.platforms = null;
    this.groundSurface = null;
    this.fixedSurfaces = [];
    this.movingSurfaces = [];
    this.enemies = [];
    this.bullets = [];
    this.bossBullets = [];
    this.goal = null;
    this.checkpoint = null;
    this.boss = null;
    this.isInvulnerable = false;
    this.isGameOver = false;
    this.isTransitioning = false;
    this.facing = 1;
    this.lives = 3;
    this.score = 0;
    this.shootCooldown = 250;
    this.nextShotAt = 0;
    this.gameplayTime = 0;

    this.clouds = [];
    for (let i = 0; i < 4; i += 1) {
      const cloud = this.createCloud();
      cloud.speed = 0.3 + i * 0.04;
      this.clouds.push(cloud);
      cloud.setPosition((this.scale.width * (i + 1)) / 5, 65 + (i % 2) * 55);
    }

    this.player = this.add.rectangle(80, 100, 30, 54, 0x2563eb);
    this.physics.add.existing(this.player);
    this.player.body.setSize(30, 54);
    this.player.body.setCollideWorldBounds(true);
    this.player.setVisible(false);
    this.ali = this.createAliVisual().setDepth(5);
    this.nameLabel = this.add.text(80, 59, "Ali", {
      fontFamily: "Arial, sans-serif",
      fontSize: "16px",
      fontStyle: "bold",
      color: "#17324d",
      stroke: "#ffffff",
      strokeThickness: 3
    }).setOrigin(0.5, 1).setDepth(6);

    this.livesLabel = this.add.text(20, 16, "", {
      fontFamily: "Arial, sans-serif",
      fontSize: "20px",
      fontStyle: "bold",
      color: "#17324d",
      stroke: "#ffffff",
      strokeThickness: 4
    }).setDepth(20);
    this.levelLabel = this.add.text(0, 16, "", {
      fontFamily: "Arial, sans-serif",
      fontSize: "20px",
      fontStyle: "bold",
      color: "#17324d",
      stroke: "#ffffff",
      strokeThickness: 4
    }).setOrigin(0.5, 0).setDepth(20);
    this.scoreLabel = this.add.text(0, 16, "", {
      fontFamily: "Arial, sans-serif",
      fontSize: "20px",
      fontStyle: "bold",
      color: "#17324d",
      stroke: "#ffffff",
      strokeThickness: 4
    }).setOrigin(1, 0).setDepth(20);
    this.messageLabel = this.add.text(0, 47, "", {
      fontFamily: "Arial, sans-serif",
      fontSize: "16px",
      fontStyle: "bold",
      color: "#17324d",
      stroke: "#ffffff",
      strokeThickness: 3
    }).setOrigin(0.5, 0).setDepth(20);
    this.levelSubtitlePanel = this.add.rectangle(0, 0, 1, 1, 0x102a3a, 0.88)
      .setDepth(18)
      .setVisible(false);
    this.levelSubtitle = this.add.text(0, 0, "", {
      fontFamily: "Arial, sans-serif",
      fontSize: "18px",
      fontStyle: "bold",
      color: "#ffffff",
      align: "center",
      wordWrap: { width: Math.max(260, this.scale.width - 80) }
    }).setOrigin(0.5).setDepth(19).setVisible(false);

    this.cursors = this.input.keyboard.createCursorKeys();
    this.jumpKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    this.shootKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.X);
    this.input.on("pointerup", this.releaseTouchControl, this);
    this.input.on("pointerupoutside", this.releaseTouchControl, this);
    this.createTouchControls();
    this.createPauseButton();

    this.level = 0;
    this.loadLevel(1);
    this.scale.off("resize", this.layoutWorld, this);
    this.scale.on("resize", this.layoutWorld, this);
    this.pauseButton.setVisible(false);
    this.physics.world.pause();
    this.showSplash();
  }

  createPauseButton() {
    this.pauseButton = this.add.container(0, 0).setDepth(20);
    const background = this.add.rectangle(0, 0, 82, 36, 0x17324d, 0.88)
      .setInteractive({ useHandCursor: true });
    const label = this.add.text(0, 0, "PAUSE", {
      fontFamily: "Arial, sans-serif",
      fontSize: "15px",
      fontStyle: "bold",
      color: "#ffffff"
    }).setOrigin(0.5);
    this.pauseButton.add([background, label]);
    background.on("pointerdown", this.pauseGame, this);
  }

  addScreenObject(object) {
    this.screenObjects.push(object);
    return object;
  }

  clearScreenObjects() {
    if (this.screenTimer) {
      this.screenTimer.remove(false);
      this.screenTimer = null;
    }
    if (this.typingTimer) {
      this.typingTimer.remove(false);
      this.typingTimer = null;
    }
    this.screenObjects.forEach((object) => {
      if (object instanceof Phaser.GameObjects.Container) {
        object.removeAll(true);
      }
      object.destroy();
    });
    this.screenObjects = [];
    this.screenBackground = null;
    this.screenLayout = null;
  }

  showScreenBackground(alpha = 0.94) {
    this.screenBackground = this.addScreenObject(
      this.add.rectangle(
        this.scale.width / 2,
        this.scale.height / 2,
        this.scale.width,
        this.scale.height,
        0x102a43,
        alpha
      ).setDepth(90)
    );
  }

  addScreenText(x, y, text, style, originX = 0.5, originY = 0.5) {
    const label = this.add.text(x, y, text, style)
      .setOrigin(originX, originY)
      .setDepth(100);
    return this.addScreenObject(label);
  }

  addFlagLogo(x, y, size) {
    const darkBlue = 0x0b1f33;
    const logo = this.add.graphics()
      .setPosition(x - size / 2, y - size / 2)
      .setDepth(100);
    const point = (px, py) => ({ x: size * px, y: size * py });
    const drawPolygon = (points, color) => {
      logo.fillStyle(color, 1);
      logo.beginPath();
      logo.moveTo(points[0].x, points[0].y);
      points.slice(1).forEach(({ x: px, y: py }) => logo.lineTo(px, py));
      logo.closePath();
      logo.fillPath();
    };

    logo.fillStyle(darkBlue, 1);
    logo.fillRect(0, 0, size, size);

    logo.lineStyle(size * 0.045, 0xcbd6df, 1);
    logo.beginPath();
    logo.moveTo(size * 0.29, size * 0.16);
    logo.lineTo(size * 0.29, size * 0.82);
    logo.strokePath();
    logo.lineStyle(size * 0.035, 0xcbd6df, 1);
    logo.beginPath();
    logo.moveTo(size * 0.22, size * 0.82);
    logo.lineTo(size * 0.36, size * 0.82);
    logo.strokePath();
    logo.fillStyle(0xe4ebf0, 1);
    logo.fillCircle(size * 0.29, size * 0.15, size * 0.04);

    drawPolygon([
      point(0.30, 0.20), point(0.47, 0.19), point(0.54, 0.22),
      point(0.62, 0.19), point(0.80, 0.21), point(0.77, 0.28),
      point(0.84, 0.31), point(0.77, 0.36), point(0.81, 0.41),
      point(0.75, 0.45), point(0.79, 0.50), point(0.71, 0.56),
      point(0.66, 0.51), point(0.61, 0.57), point(0.56, 0.52),
      point(0.51, 0.57), point(0.46, 0.52), point(0.41, 0.56),
      point(0.36, 0.51), point(0.30, 0.54)
    ], 0xf6f7f4);

    drawPolygon([
      point(0.53, 0.25), point(0.60, 0.28), point(0.57, 0.32),
      point(0.62, 0.37), point(0.55, 0.36), point(0.51, 0.31)
    ], darkBlue);
    drawPolygon([
      point(0.69, 0.40), point(0.74, 0.42), point(0.70, 0.46)
    ], darkBlue);

    logo.lineStyle(size * 0.012, 0xb9c3cb, 1);
    logo.beginPath();
    logo.moveTo(size * 0.37, size * 0.29);
    logo.lineTo(size * 0.48, size * 0.32);
    logo.lineTo(size * 0.45, size * 0.39);
    logo.strokePath();
    logo.beginPath();
    logo.moveTo(size * 0.59, size * 0.47);
    logo.lineTo(size * 0.66, size * 0.43);
    logo.strokePath();

    return this.addScreenObject(logo);
  }

  addScreenButton(x, y, text, callback, width = 190, height = 58) {
    const background = this.addScreenObject(
      this.add.rectangle(x, y, width, height, 0xe53935)
        .setInteractive({ useHandCursor: true })
        .setDepth(101)
    );
    const label = this.addScreenText(x, y, text, {
      fontFamily: "Arial, sans-serif",
      fontSize: "24px",
      fontStyle: "bold",
      color: "#ffffff"
    }).setDepth(102);
    background.on("pointerdown", callback);
    return { background, label };
  }

  showSplash() {
    this.clearScreenObjects();
    this.screenState = "splash";
    this.levelSubtitlePanel.setVisible(false);
    this.levelSubtitle.setVisible(false);
    this.pauseButton.setVisible(false);
    this.showScreenBackground(1);
    const logoSize = Math.min(this.scale.width * 0.28, this.scale.height * 0.28, 150);
    this.splashLogo = this.addFlagLogo(this.scale.width / 2, this.scale.height * 0.25, logoSize);
    this.splashTitle = this.addScreenText(this.scale.width / 2, this.scale.height * 0.58, "Race to Peace", {
      fontFamily: "Arial, sans-serif",
      fontSize: "54px",
      fontStyle: "bold",
      color: "#ffffff",
      stroke: "#17324d",
      strokeThickness: 6
    });
    this.splashDeveloper = this.addScreenText(
      this.scale.width / 2,
      this.scale.height * 0.71,
      "Developed by Ahsan",
      {
        fontFamily: "Arial, sans-serif",
        fontSize: "22px",
        color: "#ffffff"
      }
    );
    this.screenLayout = () => {
      const size = Math.min(this.scale.width * 0.28, this.scale.height * 0.28, 150);
      this.splashLogo.setPosition(this.scale.width / 2 - size / 2, this.scale.height * 0.25 - size / 2);
      this.splashLogo.setScale(size / logoSize);
      this.splashTitle.setPosition(this.scale.width / 2, this.scale.height * 0.58);
      this.splashDeveloper.setPosition(this.scale.width / 2, this.scale.height * 0.71);
    };
    this.screenTimer = this.time.delayedCall(3000, () => this.showMainMenu());
  }

  showMainMenu() {
    this.clearScreenObjects();
    this.screenState = "menu";
    this.levelSubtitlePanel.setVisible(false);
    this.levelSubtitle.setVisible(false);
    this.showScreenBackground(1);
    const logoSize = Math.min(this.scale.width * 0.23, this.scale.height * 0.24, 128);
    this.menuLogo = this.addFlagLogo(this.scale.width / 2, this.scale.height * 0.19, logoSize);
    this.menuTitle = this.addScreenText(this.scale.width / 2, this.scale.height * 0.41, "Race to Peace", {
      fontFamily: "Arial, sans-serif",
      fontSize: "52px",
      fontStyle: "bold",
      color: "#ffffff",
      stroke: "#17324d",
      strokeThickness: 6
    });
    this.playButton = this.addScreenButton(
      this.scale.width / 2,
      this.scale.height * 0.61,
      "Play",
      () => this.showStoryIntro()
    );
    this.menuDeveloper = this.addScreenText(
      this.scale.width / 2,
      this.scale.height * 0.84,
      "Developed by Ahsan",
      {
        fontFamily: "Arial, sans-serif",
        fontSize: "20px",
        color: "#ffffff"
      }
    );
    this.screenLayout = () => {
      const size = Math.min(this.scale.width * 0.23, this.scale.height * 0.24, 128);
      this.menuLogo.setPosition(this.scale.width / 2 - size / 2, this.scale.height * 0.19 - size / 2);
      this.menuLogo.setScale(size / logoSize);
      this.menuTitle.setPosition(this.scale.width / 2, this.scale.height * 0.41);
      this.playButton.background.setPosition(this.scale.width / 2, this.scale.height * 0.61);
      this.playButton.label.setPosition(this.scale.width / 2, this.scale.height * 0.61);
      this.menuDeveloper.setPosition(this.scale.width / 2, this.scale.height * 0.84);
    };
  }

  showStoryIntro() {
    this.clearScreenObjects();
    this.screenState = "intro";
    this.showScreenBackground(1);
    this.addScreenText(this.scale.width / 2, this.scale.height * 0.2, "The Story", {
      fontFamily: "Arial, sans-serif",
      fontSize: "34px",
      fontStyle: "bold",
      color: "#ffffff"
    });
    this.storyText = this.addScreenText(this.scale.width / 2, this.scale.height * 0.5, "", {
      fontFamily: "Arial, sans-serif",
      fontSize: "26px",
      color: "#ffffff",
      align: "center",
      wordWrap: { width: Math.min(820, this.scale.width * 0.82) }
    });
    this.skipButton = this.addScreenButton(
      this.scale.width - 92,
      this.scale.height - 46,
      "Skip",
      () => this.showMissionCard(),
      140,
      48
    );
    this.screenLayout = () => {
      this.storyText.setPosition(this.scale.width / 2, this.scale.height * 0.5);
      this.storyText.setWordWrapWidth(Math.min(820, this.scale.width * 0.82));
      this.skipButton.background.setPosition(this.scale.width - 92, this.scale.height - 46);
      this.skipButton.label.setPosition(this.scale.width - 92, this.scale.height - 46);
    };
    this.storyLines = [
      "The world is on the edge of war between the USA and Egypt.",
      "Someone wants this war to happen.",
      "A hidden group plans to attack the president.",
      "Only one boy, Ali, knows the truth.",
      "He must reach the president before it's too late."
    ];
    this.storyLineIndex = 0;
    this.typeStoryLine();
  }

  typeStoryLine() {
    if (this.screenState !== "intro") {
      return;
    }
    if (this.storyLineIndex >= this.storyLines.length) {
      this.screenTimer = this.time.delayedCall(700, () => this.showMissionCard());
      return;
    }

    const line = this.storyLines[this.storyLineIndex];
    let characterIndex = 0;
    this.storyText.setText("");
    const typeNextCharacter = () => {
      if (this.screenState !== "intro") {
        return;
      }
      characterIndex += 1;
      this.storyText.setText(line.slice(0, characterIndex));
      if (characterIndex < line.length) {
        this.typingTimer = this.time.delayedCall(32, typeNextCharacter);
      } else {
        this.storyLineIndex += 1;
        this.screenTimer = this.time.delayedCall(1050, () => this.typeStoryLine());
      }
    };
    typeNextCharacter();
  }

  showMissionCard() {
    this.clearScreenObjects();
    this.screenState = "mission";
    this.showScreenBackground(1);
    const panelWidth = Math.min(760, this.scale.width - 48);
    this.missionPanel = this.addScreenObject(
      this.add.rectangle(
        this.scale.width / 2,
        this.scale.height / 2,
        panelWidth,
        Math.min(300, this.scale.height - 90),
        0x17324d,
        0.96
      ).setDepth(95)
    );
    this.missionTitle = this.addScreenText(this.scale.width / 2, this.scale.height * 0.32, "Mission", {
      fontFamily: "Arial, sans-serif",
      fontSize: "34px",
      fontStyle: "bold",
      color: "#ffca28"
    });
    this.missionText = this.addScreenText(
      this.scale.width / 2,
      this.scale.height * 0.5,
      "Mission: Save the president and stop the war.\nRun, jump, defeat enemies, reach the flag, and don't lose all 3 lives.",
      {
        fontFamily: "Arial, sans-serif",
        fontSize: "23px",
        color: "#ffffff",
        align: "center",
        wordWrap: { width: panelWidth - 64 }
      }
    );
    this.startButton = this.addScreenButton(
      this.scale.width / 2,
      this.scale.height * 0.72,
      "Start Mission",
      () => this.startMission(),
      230,
      58
    );
    this.screenLayout = () => {
      const width = Math.min(760, this.scale.width - 48);
      const height = Math.min(300, this.scale.height - 90);
      this.missionPanel.setPosition(this.scale.width / 2, this.scale.height / 2);
      this.missionPanel.setSize(width, height);
      this.missionTitle.setPosition(this.scale.width / 2, this.scale.height * 0.32);
      this.missionText.setPosition(this.scale.width / 2, this.scale.height * 0.5);
      this.missionText.setWordWrapWidth(width - 64);
      this.startButton.background.setPosition(this.scale.width / 2, this.scale.height * 0.72);
      this.startButton.label.setPosition(this.scale.width / 2, this.scale.height * 0.72);
    };
  }

  startMission() {
    this.clearScreenObjects();
    this.screenState = "playing";
    this.isGameOver = false;
    this.isTransitioning = false;
    this.lives = 3;
    this.score = 0;
    this.gameplayTime = 0;
    this.nextShotAt = 0;
    this.updateHud();
    this.physics.world.resume();
    this.loadLevel(1);
    this.pauseButton.setVisible(true);
    this.startLevelSubtitle();
  }

  startLevelSubtitle() {
    if (this.subtitleTimer) {
      this.subtitleTimer.remove(false);
      this.subtitleTimer = null;
    }
    const lines = [
      "Ali finds clues and fights the hidden group.",
      "Ali finds more clues while fighting the group.",
      "Ali follows a dangerous clue and fights the group.",
      "Ali finds the final clue and fights the group.",
      "Ali faces the boss to save the president."
    ];
    const line = lines[this.level - 1];
    let characterIndex = 0;
    this.levelSubtitle.setText("");
    this.levelSubtitlePanel.setVisible(true);
    this.levelSubtitle.setVisible(true);

    const typeNextCharacter = () => {
      if (this.screenState === "paused") {
        this.subtitleTimer = this.time.delayedCall(100, typeNextCharacter);
        return;
      }
      if (this.screenState !== "playing") {
        return;
      }
      characterIndex += 1;
      this.levelSubtitle.setText(line.slice(0, characterIndex));
      if (characterIndex < line.length) {
        this.subtitleTimer = this.time.delayedCall(34, typeNextCharacter);
      } else {
        this.subtitleTimer = this.time.delayedCall(2600, () => {
          this.levelSubtitlePanel.setVisible(false);
          this.levelSubtitle.setVisible(false);
        });
      }
    };
    typeNextCharacter();
  }

  pauseGame() {
    if (this.screenState !== "playing") {
      return;
    }
    this.screenState = "paused";
    this.physics.world.pause();
    this.pauseButton.setVisible(false);
    this.showPauseScreen();
  }

  showPauseScreen() {
    this.clearScreenObjects();
    this.screenState = "paused";
    this.showScreenBackground(0.88);
    this.addScreenText(this.scale.width / 2, this.scale.height * 0.34, "Paused", {
      fontFamily: "Arial, sans-serif",
      fontSize: "48px",
      fontStyle: "bold",
      color: "#ffffff"
    });
    this.resumeButton = this.addScreenButton(
      this.scale.width / 2,
      this.scale.height * 0.52,
      "Resume",
      () => this.resumeGame()
    );
    this.menuButton = this.addScreenButton(
      this.scale.width / 2,
      this.scale.height * 0.68,
      "Main Menu",
      () => this.showMainMenu(),
      220
    );
    this.screenLayout = () => {
      const x = this.scale.width / 2;
      this.resumeButton.background.setPosition(x, this.scale.height * 0.52);
      this.resumeButton.label.setPosition(x, this.scale.height * 0.52);
      this.menuButton.background.setPosition(x, this.scale.height * 0.68);
      this.menuButton.label.setPosition(x, this.scale.height * 0.68);
    };
  }

  resumeGame() {
    this.clearScreenObjects();
    this.screenState = "playing";
    this.physics.world.resume();
    this.pauseButton.setVisible(true);
  }

  layoutScreen() {
    if (this.screenBackground) {
      this.screenBackground.setPosition(this.scale.width / 2, this.scale.height / 2);
      this.screenBackground.setSize(this.scale.width, this.scale.height);
    }
    if (this.screenLayout) {
      this.screenLayout();
    }
  }

  createCloud() {
    const cloud = this.add.container(0, 0);
    cloud.add([
      this.add.ellipse(-28, 4, 46, 28, 0xffffff),
      this.add.ellipse(0, -6, 54, 38, 0xffffff),
      this.add.ellipse(29, 5, 42, 26, 0xffffff)
    ]);
    return cloud.setAlpha(0.9);
  }

  createAliVisual() {
    const ali = this.add.container(0, 0);
    const skin = 0xf2bd91;
    const black = 0x171717;
    const pieces = [
      this.add.rectangle(-6, 18, 11, 18, 0x2457a6),
      this.add.rectangle(6, 18, 11, 18, 0x2457a6),
      this.add.rectangle(-6, 28, 14, 5, 0x292929),
      this.add.rectangle(6, 28, 14, 5, 0x292929),
      this.add.rectangle(0, 2, 27, 24, 0xe53935),
      this.add.rectangle(-16, 2, 7, 17, 0xe53935),
      this.add.rectangle(16, 2, 7, 17, 0xe53935),
      this.add.rectangle(-16, 11, 7, 6, skin),
      this.add.rectangle(16, 11, 7, 6, skin),
      this.add.rectangle(0, -11, 8, 8, skin),
      this.add.ellipse(-12, -20, 7, 10, skin),
      this.add.ellipse(12, -20, 7, 10, skin),
      this.add.ellipse(0, -20, 25, 29, skin),
      this.add.ellipse(0, -30, 28, 17, black),
      this.add.triangle(0, -24, -12, -3, 4, 5, 12, -3, black),
      this.add.ellipse(-5, -17, 4, 5, 0xffffff),
      this.add.ellipse(5, -17, 4, 5, 0xffffff),
      this.add.ellipse(-4, -17, 2, 3, black),
      this.add.ellipse(6, -17, 2, 3, black)
    ];
    const smile = this.add.graphics();
    smile.lineStyle(2, 0x7a3d32, 1);
    smile.beginPath();
    smile.moveTo(-3, -9);
    smile.lineTo(0, -7);
    smile.lineTo(3, -9);
    smile.strokePath();
    pieces.push(smile);
    ali.add(pieces);
    return ali;
  }

  createEnemyVisual(color, scale = 1) {
    const visual = this.add.container(0, 0);
    visual.add([
      this.add.ellipse(0, 5, 32, 42, color),
      this.add.ellipse(0, -18, 34, 29, color),
      this.add.triangle(-11, -29, -7, 7, 0, -5, 7, 7, 0x34234a),
      this.add.triangle(11, -29, -7, 7, 0, -5, 7, 7, 0x34234a),
      this.add.ellipse(-6, -19, 6, 8, 0xffffff),
      this.add.ellipse(6, -19, 6, 8, 0xffffff),
      this.add.ellipse(-5, -18, 2, 4, 0x171717),
      this.add.ellipse(7, -18, 2, 4, 0x171717),
      this.add.rectangle(-8, 27, 12, 8, color),
      this.add.rectangle(8, 27, 12, 8, color)
    ]);
    visual.setScale(scale);
    return visual.setDepth(2);
  }

  registerLevelObject(object) {
    this.levelObjects.push(object);
    return object;
  }

  addLevelCollider(isOverlap, object1, object2, callback) {
    const collider = isOverlap
      ? this.physics.add.overlap(object1, object2, callback, undefined, this)
      : this.physics.add.collider(object1, object2, callback, undefined, this);
    this.levelColliders.push(collider);
    return collider;
  }

  clearLevel() {
    this.levelColliders.forEach((collider) => this.physics.world.removeCollider(collider));
    this.levelColliders = [];

    this.bullets.forEach((bullet) => bullet.destroy());
    this.bullets = [];
    this.bossBullets = [];

    if (this.platforms) {
      this.platforms.clear(false, false);
      this.platforms.destroy(true);
      this.platforms = null;
    }
    this.levelObjects.forEach((object) => {
      if (object instanceof Phaser.GameObjects.Container) {
        object.removeAll(true);
      }
      object.destroy();
    });
    this.levelObjects = [];
  }

  loadLevel(level) {
    this.clearLevel();
    this.physics.world.resume();
    this.level = level;
    this.levelDefinition = LEVELS[level - 1];
    this.levelColliders = [];
    this.levelObjects = [];
    this.enemies = [];
    this.bullets = [];
    this.bossBullets = [];
    this.movingSurfaces = [];
    this.isTransitioning = false;
    this.isInvulnerable = false;
    Object.keys(this.touchControlPointers).forEach((control) => {
      this.touchControlPointers[control].clear();
    });
    this.touchShootHeld = false;
    this.ali.setAlpha(1);
    this.checkpointActivated = false;
    this.checkpointPosition = null;
    this.boss = null;
    this.bossDefeated = false;
    this.goal = null;
    this.checkpoint = null;
    this.spikes = [];
    this.messageLabel.setText("");
    this.levelLabel.setText(`Level ${this.level}`);

    this.platforms = this.physics.add.staticGroup();
    const groundObject = this.add.rectangle(0, 0, 1, 1, this.levelDefinition.groundColor);
    this.physics.add.existing(groundObject, true);
    this.platforms.add(groundObject);
    this.registerLevelObject(groundObject);
    this.groundSurface = { object: groundObject, ground: true };

    this.fixedSurfaces = this.levelDefinition.platforms.map((spec) => {
      const object = this.add.rectangle(0, 0, 1, 1, spec.color);
      this.physics.add.existing(object, true);
      this.platforms.add(object);
      this.registerLevelObject(object);
      return { object, spec, moving: false };
    });
    this.movingSurfaces = (this.levelDefinition.movingPlatforms || []).map((spec) => {
      const object = this.add.rectangle(0, 0, 1, 1, spec.color);
      this.physics.add.existing(object);
      object.body.setAllowGravity(false);
      object.body.setImmovable(true);
      this.registerLevelObject(object);
      return { object, spec, moving: true, direction: 1 };
    });

    this.layoutWorld();
    this.addLevelCollider(false, this.player, this.platforms);
    this.movingSurfaces.forEach((surface) => {
      this.addLevelCollider(false, this.player, surface.object);
    });

    this.createCheckpoint();
    this.createGoal();
    this.createSpikes();
    this.createEnemies();
    if (this.levelDefinition.boss) {
      this.createBoss();
    }
    this.resetPlayerToCheckpoint();
    this.updateHud();
  }

  createEnemies() {
    const colors = [0xef5350, 0x8e44ad, 0x2e86de, 0xe67e22, 0x16a085];
    this.levelDefinition.enemies.forEach((spawn, index) => {
      const surface = spawn.surface === "ground"
        ? this.groundSurface
        : this.fixedSurfaces[spawn.index];
      this.createEnemy(spawn, surface, colors[index % colors.length], false);
    });
  }

  createEnemy(spawn, surface, color, isBoss) {
    const bodyWidth = isBoss ? 64 : 30;
    const bodyHeight = isBoss ? 100 : 54;
    const x = this.scale.width * spawn.x;
    const y = surface.object.y - surface.object.height / 2 - bodyHeight / 2;
    const bodyObject = this.add.rectangle(x, y, bodyWidth, bodyHeight, color);
    this.physics.add.existing(bodyObject);
    bodyObject.body.setSize(bodyWidth, bodyHeight);
    bodyObject.body.setCollideWorldBounds(true);
    bodyObject.setVisible(false);
    this.registerLevelObject(bodyObject);

    const visual = this.registerLevelObject(this.createEnemyVisual(color, isBoss ? 1.65 : 1));
    visual.setPosition(x, y);
    const enemy = {
      bodyObject,
      visual,
      surface,
      spawn,
      bodyWidth,
      bodyHeight,
      speed: isBoss ? 92 : this.levelDefinition.enemySpeed,
      direction: indexDirection(spawn.x),
      defeated: false,
      isBoss,
      health: isBoss ? 10 : 1
    };
    this.enemies.push(enemy);

    this.addLevelCollider(false, bodyObject, this.platforms);
    this.movingSurfaces.forEach((movingSurface) => {
      this.addLevelCollider(false, bodyObject, movingSurface.object);
    });
    this.addLevelCollider(true, this.player, bodyObject, this.handlePlayerHit);
    this.positionEnemy(enemy);
    return enemy;
  }

  positionEnemy(enemy) {
    const surface = enemy.surface;
    const margin = enemy.bodyWidth / 2;
    const left = surface.object.x - surface.object.width / 2 + margin;
    const right = surface.object.x + surface.object.width / 2 - margin;
    enemy.minX = enemy.spawn.minX === undefined
      ? left
      : Math.max(left, this.scale.width * enemy.spawn.minX);
    enemy.maxX = enemy.spawn.maxX === undefined
      ? right
      : Math.min(right, this.scale.width * enemy.spawn.maxX);
    const x = Phaser.Math.Clamp(this.scale.width * enemy.spawn.x, enemy.minX, enemy.maxX);
    const y = surface.object.y - surface.object.height / 2 - enemy.bodyHeight / 2;
    enemy.bodyObject.body.reset(x, y);
    enemy.visual.setPosition(x, y);
    enemy.visual.setScale(enemy.isBoss ? 1.65 * enemy.direction : enemy.direction, enemy.isBoss ? 1.65 : 1);
  }

  createBoss() {
    this.boss = this.createEnemy(
      { surface: "ground", x: 0.78, minX: 0.68, maxX: 0.9 },
      this.groundSurface,
      0x8e24aa,
      true
    );
    this.boss.nextShotAt = this.gameplayTime + 2000;
    this.boss.nextSpecialAt = this.gameplayTime + 6000;
    this.boss.nextSpecialType = "charge";
    this.boss.attackMode = "patrol";
    this.boss.chargeDirection = 1;
    this.bossHealthLabel = this.registerLevelObject(this.add.text(0, 0, "BOSS 10 / 10", {
      fontFamily: "Arial, sans-serif",
      fontSize: "16px",
      fontStyle: "bold",
      color: "#17324d",
      stroke: "#ffffff",
      strokeThickness: 3
    }).setOrigin(0.5, 0).setDepth(20));
    this.bossHealthBar = this.registerLevelObject(this.add.graphics().setDepth(20));
    this.layoutBossHealth();
  }

  createCheckpoint() {
    const x = this.scale.width * this.levelDefinition.checkpointX;
    const groundTop = this.groundSurface.object.y - this.groundSurface.object.height / 2;
    const y = groundTop - this.player.body.height / 2;
    const trigger = this.add.rectangle(x, y, 34, 54, 0x000000, 0);
    this.physics.add.existing(trigger, true);
    trigger.body.setSize(34, 54);
    trigger.body.updateFromGameObject();
    trigger.setVisible(false);
    this.registerLevelObject(trigger);

    const pole = this.registerLevelObject(this.add.rectangle(x, groundTop - 34, 4, 68, 0x37474f));
    const flag = this.registerLevelObject(this.add.triangle(
      x + 15,
      groundTop - 53,
      -13,
      -9,
      13,
      0,
      -13,
      9,
      0xffca28
    ));
    this.checkpoint = { trigger, pole, flag };
    this.addLevelCollider(true, this.player, trigger, this.activateCheckpoint);
  }

  createGoal() {
    const trigger = this.add.rectangle(0, 0, 42, 64, 0x000000, 0);
    this.physics.add.existing(trigger, true);
    trigger.body.setSize(42, 64);
    trigger.setVisible(false);
    this.registerLevelObject(trigger);

    this.goalPole = this.registerLevelObject(this.add.rectangle(0, 0, 5, 70, 0x37474f));
    this.goalFlag = this.registerLevelObject(this.add.triangle(
      0,
      0,
      -16,
      -11,
      16,
      0,
      -16,
      11,
      this.level === 5 ? 0xef5350 : 0x4caf50
    ));
    this.goal = { trigger, spec: this.levelDefinition.goal };
    this.layoutGoal();
    this.addLevelCollider(true, this.player, trigger, this.reachGoal);
  }

  createSpikes() {
    (this.levelDefinition.spikes || []).forEach((xFraction) => {
      const spike = this.add.triangle(
        0,
        0,
        -14,
        12,
        0,
        -14,
        14,
        12,
        0xe53935
      );
      this.physics.add.existing(spike, true);
      spike.body.setSize(28, 26);
      spike.body.updateFromGameObject();
      this.registerLevelObject(spike);
      this.spikes.push({ object: spike, xFraction });
      this.addLevelCollider(true, this.player, spike, this.handlePlayerHit);
    });
    this.layoutSpikes();
  }

  createTouchControls() {
    const hasTouchInput = this.sys.game.device.input.touch ||
      (typeof navigator !== "undefined" && navigator.maxTouchPoints > 0);
    if (!hasTouchInput) {
      return;
    }

    const controls = [
      { control: "left", label: "LEFT", x: 70 },
      { control: "right", label: "RIGHT", x: 190 },
      { control: "jump", label: "JUMP", x: 770 },
      { control: "shoot", label: "SHOOT", x: 890 }
    ];
    this.touchButtons = controls.map(({ control, label }) => {
      const button = this.add.container(0, 0).setDepth(30);
      const background = this.add.rectangle(0, 0, 112, 88, 0x17324d, 0.55)
        .setInteractive({ useHandCursor: true });
      const text = this.add.text(0, 0, label, {
        fontFamily: "Arial, sans-serif",
        fontSize: "18px",
        fontStyle: "bold",
        color: "#ffffff"
      }).setOrigin(0.5);
      button.add([background, text]);
      background.on("pointerdown", (pointer) => this.pressTouchControl(control, pointer));
      return { control, object: button };
    });
  }

  pressTouchControl(control, pointer) {
    if (this.screenState !== "playing" || this.isGameOver) {
      return;
    }

    if (control === "jump") {
      const onGround = this.player.body.blocked.down || this.player.body.touching.down;
      if (onGround) {
        this.player.body.setVelocityY(-520);
      }
      return;
    }

    this.touchControlPointers[control].add(pointer.id);
    if (control === "shoot") {
      this.touchShootHeld = true;
      this.shoot();
    }
  }

  releaseTouchControl(pointer) {
    Object.keys(this.touchControlPointers).forEach((control) => {
      this.touchControlPointers[control].delete(pointer.id);
    });
    this.touchShootHeld = this.touchControlPointers.shoot.size > 0;
  }

  handleBulletHit(bullet, enemyBody) {
    if (!bullet.active) {
      return;
    }
    const enemy = this.enemies.find((item) => item.bodyObject === enemyBody);
    if (!enemy || enemy.defeated) {
      return;
    }

    this.destroyBullet(bullet);
    if (enemy.isBoss) {
      enemy.health -= 1;
      this.drawBossHealth();
      this.bossHealthLabel.setText(`BOSS ${enemy.health} / 10`);
      if (enemy.health > 0) {
        return;
      }
      this.bossDefeated = true;
      this.goalFlag.setFillStyle(0x4caf50);
      this.bossHealthLabel.setText("BOSS DEFEATED!");
      this.bossBullets.slice().forEach((bossBullet) => this.destroyBossBullet(bossBullet));
    }

    enemy.defeated = true;
    enemy.bodyObject.body.enable = false;
    enemy.bodyObject.setActive(false).setVisible(false);
    enemy.visual.setVisible(false);
    this.score += 10;
    this.updateHud();
  }

  destroyBullet(bullet) {
    if (!bullet.active) {
      return;
    }
    bullet.overlapColliders.forEach((collider) => {
      this.physics.world.removeCollider(collider);
      this.levelColliders = this.levelColliders.filter((item) => item !== collider);
    });
    bullet.destroy();
    this.bullets = this.bullets.filter((item) => item !== bullet);
  }

  handlePlayerHit() {
    if (this.isInvulnerable || this.isGameOver || this.isTransitioning) {
      return;
    }
    this.lives -= 1;
    this.updateHud();
    if (this.lives <= 0) {
      this.showEndScreen("GAME OVER", "Restart");
      return;
    }

    this.isInvulnerable = true;
    this.resetPlayerToCheckpoint();
    this.ali.setAlpha(0.45);
    this.time.delayedCall(1000, () => {
      this.isInvulnerable = false;
      this.ali.setAlpha(1);
    });
  }

  activateCheckpoint() {
    if (this.checkpointActivated || this.isTransitioning) {
      return;
    }
    this.checkpointActivated = true;
    const groundTop = this.groundSurface.object.y - this.groundSurface.object.height / 2;
    this.checkpointPosition = {
      x: this.scale.width * this.levelDefinition.checkpointX,
      y: groundTop - this.player.body.height / 2
    };
    this.checkpoint.flag.setFillStyle(0x4caf50);
    this.messageLabel.setText("Checkpoint reached!");
    this.time.delayedCall(1500, () => this.messageLabel.setText(""));
  }

  resetPlayerToCheckpoint() {
    const groundTop = this.groundSurface.object.y - this.groundSurface.object.height / 2;
    const start = this.checkpointPosition || {
      x: Math.min(80, this.scale.width * 0.15),
      y: groundTop - this.player.body.height / 2
    };
    this.player.body.reset(start.x, start.y);
    this.player.body.setVelocity(0, 0);
    this.player.body.setAcceleration(0, 0);
    this.facing = 1;
    this.ali.setScale(1, 1).setPosition(start.x, start.y);
    this.nameLabel.setPosition(start.x, start.y - 41);
  }

  reachGoal() {
    if (this.isTransitioning || this.isGameOver) {
      return;
    }
    if (this.levelDefinition.boss && !this.bossDefeated) {
      this.messageLabel.setText("Defeat the boss first!");
      return;
    }
    this.isTransitioning = true;
    if (this.level === LEVELS.length) {
      this.showEndScreen("YOU WIN!", "Play Again");
    } else {
      this.loadLevel(this.level + 1);
      this.startLevelSubtitle();
    }
  }

  shoot() {
    if (this.isGameOver || this.isTransitioning || this.gameplayTime < this.nextShotAt) {
      return;
    }
    this.nextShotAt = this.gameplayTime + this.shootCooldown;
    const bullet = this.add.rectangle(
      this.player.x + this.facing * 22,
      this.player.y - 2,
      16,
      6,
      0xffee58
    ).setDepth(3);
    this.physics.add.existing(bullet);
    bullet.body.setAllowGravity(false);
    bullet.body.setVelocity(this.facing * 540, 0);
    bullet.overlapColliders = this.enemies.map((enemy) =>
      this.addLevelCollider(true, bullet, enemy.bodyObject, this.handleBulletHit)
    );
    this.bullets.push(bullet);
  }

  fireBossBullet() {
    if (!this.boss || this.boss.defeated || this.isGameOver) {
      return;
    }

    const x = this.boss.bodyObject.x;
    const y = this.boss.bodyObject.y - 12;
    const bullet = this.registerLevelObject(
      this.add.ellipse(x, y, 18, 14, 0xf0263c).setDepth(4)
    );
    this.physics.add.existing(bullet);
    bullet.body.setAllowGravity(false);

    const dx = this.player.x - x;
    const dy = this.player.y - y;
    const distance = Math.max(1, Math.sqrt(dx * dx + dy * dy));
    const speed = 260;
    bullet.body.setVelocity((dx / distance) * speed, (dy / distance) * speed);
    bullet.playerCollider = this.addLevelCollider(
      true,
      bullet,
      this.player,
      this.handleBossBulletHit
    );
    this.bossBullets.push(bullet);
  }

  handleBossBulletHit(bullet) {
    if (!bullet.active) {
      return;
    }
    this.destroyBossBullet(bullet);
    this.handlePlayerHit();
  }

  destroyBossBullet(bullet) {
    if (!bullet.active) {
      return;
    }
    if (bullet.playerCollider) {
      this.physics.world.removeCollider(bullet.playerCollider);
      this.levelColliders = this.levelColliders.filter(
        (collider) => collider !== bullet.playerCollider
      );
    }
    this.levelObjects = this.levelObjects.filter((object) => object !== bullet);
    bullet.destroy();
    this.bossBullets = this.bossBullets.filter((item) => item !== bullet);
  }

  updateBoss(gameplayTime) {
    const boss = this.boss;
    if (!boss || boss.defeated) {
      return;
    }

    const body = boss.bodyObject.body;
    if (gameplayTime >= boss.nextShotAt) {
      this.fireBossBullet();
      boss.nextShotAt = gameplayTime + 2000;
    }

    if (boss.attackMode === "warning") {
      body.setVelocityX(0);
      boss.visual.setAlpha(Math.floor(gameplayTime / 90) % 2 === 0 ? 1 : 0.25);
      if (gameplayTime >= boss.warningEndsAt) {
        boss.attackMode = "charge";
        boss.chargeEndsAt = gameplayTime + 1400;
        boss.visual.setAlpha(1);
      }
    } else if (boss.attackMode === "charge") {
      body.setVelocityX(boss.chargeDirection * 500);
      if (
        gameplayTime >= boss.chargeEndsAt ||
        boss.bodyObject.x <= boss.bodyWidth / 2 ||
        boss.bodyObject.x >= this.scale.width - boss.bodyWidth / 2
      ) {
        boss.attackMode = "patrol";
        boss.direction = -boss.chargeDirection;
        body.setVelocityX(boss.direction * boss.speed);
      }
    } else if (boss.attackMode === "jump") {
      body.setVelocityX(boss.chargeDirection * 180);
      const landed = body.blocked.down || body.touching.down;
      if (
        (gameplayTime > boss.jumpStartedAt + 250 && landed) ||
        gameplayTime >= boss.jumpEndsAt
      ) {
        boss.attackMode = "patrol";
        body.setVelocityY(0);
      }
    } else if (gameplayTime >= boss.nextSpecialAt) {
      boss.nextSpecialAt = gameplayTime + 6000;
      boss.chargeDirection = this.player.x < boss.bodyObject.x ? -1 : 1;
      boss.direction = boss.chargeDirection;
      if (boss.nextSpecialType === "charge") {
        boss.nextSpecialType = "jump";
        boss.attackMode = "warning";
        boss.warningEndsAt = gameplayTime + 650;
      } else {
        boss.nextSpecialType = "charge";
        boss.attackMode = "jump";
        boss.jumpStartedAt = gameplayTime;
        boss.jumpEndsAt = gameplayTime + 1500;
        body.setVelocityY(-650);
      }
    } else {
      if (boss.bodyObject.x <= boss.minX) {
        boss.direction = 1;
      } else if (boss.bodyObject.x >= boss.maxX) {
        boss.direction = -1;
      }
      body.setVelocityX(boss.direction * boss.speed);
    }

    boss.visual.setPosition(boss.bodyObject.x, boss.bodyObject.y);
    boss.visual.setScale(1.65 * boss.direction, 1.65);
  }

  showEndScreen(title, buttonText) {
    this.clearScreenObjects();
    this.screenState = title === "YOU WIN!" ? "win" : "gameover";
    this.isGameOver = true;
    this.physics.world.pause();
    this.player.body.setVelocity(0, 0);
    this.pauseButton.setVisible(false);
    this.levelSubtitlePanel.setVisible(false);
    this.levelSubtitle.setVisible(false);
    this.gameOverOverlay = this.add.rectangle(
      this.scale.width / 2,
      this.scale.height / 2,
      this.scale.width,
      this.scale.height,
      0x07121e,
      0.78
    ).setDepth(100);
    const isWin = this.screenState === "win";
    this.gameOverTitle = this.add.text(0, 0, isWin ? title : `${title}\nScore: ${this.score}`, {
      fontFamily: "Arial, sans-serif",
      fontSize: "42px",
      fontStyle: "bold",
      color: "#ffffff",
      align: "center",
      stroke: "#17324d",
      strokeThickness: 5
    }).setOrigin(0.5).setDepth(101);
    if (isWin) {
      this.endingText = this.add.text(
        0,
        0,
        "Ali saved the president. The war is stopped and peace is saved.",
        {
          fontFamily: "Arial, sans-serif",
          fontSize: "24px",
          color: "#ffffff",
          align: "center",
          wordWrap: { width: Math.min(720, this.scale.width - 80) }
        }
      ).setOrigin(0.5).setDepth(101);
      this.developerLabel = this.add.text(0, 0, "Developed by Ahsan", {
        fontFamily: "Arial, sans-serif",
        fontSize: "20px",
        color: "#ffffff"
      }).setOrigin(0.5).setDepth(101);
    }
    this.restartButton = this.add.rectangle(0, 0, 190, 58, 0xe53935)
      .setInteractive({ useHandCursor: true })
      .setDepth(101);
    this.restartLabel = this.add.text(0, 0, buttonText, {
      fontFamily: "Arial, sans-serif",
      fontSize: "24px",
      fontStyle: "bold",
      color: "#ffffff"
    }).setOrigin(0.5).setDepth(102);
    this.restartButton.on("pointerdown", () => this.scene.restart());
    this.layoutEndScreen();
  }

  layoutEndScreen() {
    if (!this.gameOverOverlay) {
      return;
    }
    const width = this.scale.width;
    const height = this.scale.height;
    this.gameOverOverlay.setPosition(width / 2, height / 2);
    this.gameOverOverlay.setSize(width, height);
    if (this.screenState === "win") {
      this.gameOverTitle.setPosition(width / 2, height / 2 - 125);
      this.endingText.setPosition(width / 2, height / 2 - 35);
      this.endingText.setWordWrapWidth(Math.min(720, width - 80));
      this.developerLabel.setPosition(width / 2, height / 2 + 45);
      this.restartButton.setPosition(width / 2, height / 2 + 125);
      this.restartLabel.setPosition(width / 2, height / 2 + 125);
    } else {
      this.gameOverTitle.setPosition(width / 2, height / 2 - 55);
      this.restartButton.setPosition(width / 2, height / 2 + 55);
      this.restartLabel.setPosition(width / 2, height / 2 + 55);
    }
  }

  updateHud() {
    this.livesLabel.setText(`Lives: ${this.lives}`);
    this.scoreLabel.setText(`Score: ${this.score}`);
  }

  layoutGoal() {
    if (!this.goal) {
      return;
    }
    const surface = this.fixedSurfaces[this.goal.spec.platform];
    const platformTop = surface.object.y - surface.object.height / 2;
    const x = this.scale.width * this.goal.spec.x;
    const y = platformTop - 32;
    this.goal.trigger.setPosition(x, y);
    this.goal.trigger.body.updateFromGameObject();
    this.goalPole.setPosition(x, platformTop - 35);
    this.goalFlag.setPosition(x + 16, platformTop - 53);
  }

  layoutCheckpoint() {
    if (!this.checkpoint) {
      return;
    }
    const groundTop = this.groundSurface.object.y - this.groundSurface.object.height / 2;
    const x = this.scale.width * this.levelDefinition.checkpointX;
    const y = groundTop - this.player.body.height / 2;
    this.checkpoint.trigger.setPosition(x, y);
    this.checkpoint.trigger.body.updateFromGameObject();
    this.checkpoint.pole.setPosition(x, groundTop - 34);
    this.checkpoint.flag.setPosition(x + 15, groundTop - 53);
    if (this.checkpointActivated) {
      this.checkpointPosition = { x, y };
    }
  }

  layoutSpikes() {
    if (!this.spikes || !this.groundSurface) {
      return;
    }
    const groundTop = this.groundSurface.object.y - this.groundSurface.object.height / 2;
    this.spikes.forEach((spike) => {
      spike.object.setPosition(this.scale.width * spike.xFraction, groundTop - 12);
      spike.object.body.updateFromGameObject();
    });
  }

  layoutBossHealth() {
    if (!this.bossHealthLabel || !this.bossHealthBar || !this.boss) {
      return;
    }
    this.bossHealthLabel.setPosition(this.scale.width / 2, 48);
    this.drawBossHealth();
  }

  drawBossHealth() {
    if (!this.bossHealthBar || !this.boss) {
      return;
    }
    const barWidth = Math.min(240, this.scale.width * 0.45);
    const x = (this.scale.width - barWidth) / 2;
    const y = 70;
    const ratio = Math.max(0, this.boss.health / 10);
    this.bossHealthBar.clear();
    this.bossHealthBar.fillStyle(0x263238, 0.9);
    this.bossHealthBar.fillRoundedRect(x, y, barWidth, 16, 5);
    this.bossHealthBar.fillStyle(0xef5350, 1);
    this.bossHealthBar.fillRoundedRect(x + 2, y + 2, (barWidth - 4) * ratio, 12, 4);
  }

  layoutWorld() {
    if (!this.groundSurface || !this.player) {
      return;
    }
    const width = this.scale.width;
    const height = this.scale.height;
    const groundHeight = Math.max(50, height * 0.1);
    const groundY = height - groundHeight / 2;
    this.physics.world.setBounds(0, 0, width, height);

    const ground = this.groundSurface.object;
    ground.setPosition(width / 2, groundY);
    ground.setSize(width, groundHeight);
    ground.body.updateFromGameObject();
    this.groundSurface.width = width;
    this.groundSurface.height = groundHeight;

    this.fixedSurfaces.forEach((surface) => {
      const platformWidth = Math.max(90, Math.min(160, width * surface.spec.width));
      const platformHeight = 18;
      surface.object.setPosition(width * surface.spec.x, height * surface.spec.y);
      surface.object.setSize(platformWidth, platformHeight);
      surface.object.body.updateFromGameObject();
      surface.width = platformWidth;
      surface.height = platformHeight;
    });

    this.movingSurfaces.forEach((surface) => {
      const platformWidth = Math.max(90, Math.min(150, width * surface.spec.width));
      const platformHeight = 18;
      const x = width * surface.spec.x;
      const y = height * surface.spec.y;
      surface.minX = width * surface.spec.minX;
      surface.maxX = width * surface.spec.maxX;
      surface.object.setSize(platformWidth, platformHeight);
      surface.object.body.setSize(platformWidth, platformHeight);
      surface.object.body.reset(x, y);
      surface.object.body.setAllowGravity(false);
      surface.object.body.setImmovable(true);
      surface.width = platformWidth;
      surface.height = platformHeight;
      surface.direction = 1;
    });

    this.enemies.forEach((enemy) => this.positionEnemy(enemy));
    this.layoutCheckpoint();
    this.layoutGoal();
    this.layoutSpikes();
    this.layoutBossHealth();

    if (this.player.y > height) {
      this.resetPlayerToCheckpoint();
    }
    this.ali.setPosition(this.player.x, this.player.y);
    this.nameLabel.setPosition(this.player.x, this.player.y - 41);
    this.livesLabel.setPosition(20, 16);
    this.levelLabel.setPosition(width / 2, 16);
    this.scoreLabel.setPosition(width - 20, 16);
    this.messageLabel.setPosition(width / 2, this.levelDefinition.boss ? 106 : 47);
    this.touchButtons.forEach(({ control, object }) => {
      const positions = { left: 70, right: 190, jump: width - 190, shoot: width - 70 };
      object.setPosition(positions[control], height - 66);
    });
    this.pauseButton.setPosition(width - 55, 58);
    const subtitleReserved = this.touchButtons.length ? 500 : 32;
    const subtitleWidth = Math.max(260, width - subtitleReserved);
    const subtitleX = width / 2;
    this.levelSubtitlePanel.setPosition(subtitleX, height - 35);
    this.levelSubtitlePanel.setSize(subtitleWidth, 58);
    this.levelSubtitle.setPosition(subtitleX, height - 35);
    this.levelSubtitle.setWordWrapWidth(subtitleWidth - 24);
    this.layoutEndScreen();
    this.layoutScreen();
  }

  update(_time, delta) {
    this.clouds.forEach((cloud) => {
      cloud.x += cloud.speed;
      if (cloud.x > this.scale.width + 100) {
        cloud.x = -100;
      }
    });

    if (this.screenState !== "playing" || this.isGameOver) {
      return;
    }
    this.gameplayTime += delta;

    if (this.cursors.left.isDown || this.touchControlPointers.left.size > 0) {
      this.player.body.setVelocityX(-230);
      this.facing = -1;
      this.ali.setScale(-1, 1);
    } else if (this.cursors.right.isDown || this.touchControlPointers.right.size > 0) {
      this.player.body.setVelocityX(230);
      this.facing = 1;
      this.ali.setScale(1, 1);
    } else {
      this.player.body.setVelocityX(0);
    }

    const onGround = this.player.body.blocked.down || this.player.body.touching.down;
    if (Phaser.Input.Keyboard.JustDown(this.jumpKey) && onGround) {
      this.player.body.setVelocityY(-520);
    }
    if ((this.shootKey.isDown || this.touchShootHeld) && this.gameplayTime >= this.nextShotAt) {
      this.shoot();
    }

    this.movingSurfaces.forEach((surface) => {
      if (surface.object.x <= surface.minX) {
        surface.object.x = surface.minX;
        surface.direction = 1;
      } else if (surface.object.x >= surface.maxX) {
        surface.object.x = surface.maxX;
        surface.direction = -1;
      }
      surface.object.body.setVelocityX(surface.direction * surface.spec.speed);
    });

    this.enemies.forEach((enemy) => {
      if (enemy.defeated || enemy.isBoss) {
        return;
      }
      if (enemy.bodyObject.x <= enemy.minX) {
        enemy.bodyObject.x = enemy.minX;
        enemy.direction = 1;
      } else if (enemy.bodyObject.x >= enemy.maxX) {
        enemy.bodyObject.x = enemy.maxX;
        enemy.direction = -1;
      }
      enemy.bodyObject.body.setVelocityX(enemy.direction * enemy.speed);
      enemy.visual.setPosition(enemy.bodyObject.x, enemy.bodyObject.y);
      enemy.visual.setScale(enemy.direction, 1);
    });
    this.updateBoss(this.gameplayTime);

    this.bullets.slice().forEach((bullet) => {
      if (bullet.x < 0 || bullet.x > this.scale.width) {
        this.destroyBullet(bullet);
      }
    });
    this.bossBullets.slice().forEach((bullet) => {
      if (
        bullet.x < -24 ||
        bullet.x > this.scale.width + 24 ||
        bullet.y < -24 ||
        bullet.y > this.scale.height + 24
      ) {
        this.destroyBossBullet(bullet);
      }
    });

    this.ali.setPosition(this.player.x, this.player.y);
    this.nameLabel.setPosition(this.player.x, this.player.y - 41);
  }
}

function indexDirection(x) {
  return x < 0.5 ? 1 : -1;
}

const config = {
  type: Phaser.AUTO,
  parent: "game",
  backgroundColor: "#87ceeb",
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: 960,
    height: 540
  },
  input: {
    activePointers: 4
  },
  physics: {
    default: "arcade",
    arcade: {
      debug: false
    }
  },
  scene: PlatformAdventure
};

new Phaser.Game(config);
