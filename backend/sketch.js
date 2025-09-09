// Daniel Shiffman
// http://codingtra.in
// http://patreon.com/codingtrain
// Code for: https://youtu.be/JXuxYMGe4KI

var blob; // Player 1
var player2; // Player 2 for co-op
var powerups = []; // Power-up items
var multiplayerMode = false; // Toggle for single/multi

// Achievement system
var achievements = JSON.parse(localStorage.getItem('blobAchievements')) || [];
var achievementCounters = {
  eats: 0,
  bossesDefeated: 0,
  multiplayerWins: 0
};
var achievementDefinitions = [
  { id: 'blobEater', name: 'Blob Eater', desc: 'Eat 100 blobs', target: 100 },
  { id: 'bossSlayer', name: 'Boss Slayer', desc: 'Defeat 5 bosses', target: 5 },
  { id: 'multiMaster', name: 'Multi Master', desc: 'Win 10 multiplayer games', target: 10 }
];

// Game state variables
var foods = [];
var enemies = [];
var boss = null;
var currentLevel = 1;
var speedMultiplier = 1;
var selectedSkin = 'green'; // Default skin
var MIN_SIZE = 8;
var particles = [];
var backgroundParticles = [];
var currentWeather = 'stars'; // 'rain', 'snow', 'stars'

// Power-up states
var p1_shieldActive = false;
var p1_invincibilityActive = false;
var p2_shieldActive = false;
var p2_invincibilityActive = false;

// Input handling
var keys = {};

function preload() {
  // Preload sounds if needed
}

function setup() {
  createCanvas(windowWidth, windowHeight);
  blob = new Blob(width / 2, height / 2, 32, 'normal');
  if (multiplayerMode) {
    player2 = new Blob(width / 2 - 50, height / 2, 32, 'normal');
  }
  
  // Initialize background particles
  for (var i = 0; i < 100; i++) {
    backgroundParticles.push(new BackgroundParticle());
  }
  
  // Spawn initial foods
  for (var i = 0; i < 20; i++) {
    spawnFood();
  }
  
  // Spawn initial enemies based on level
  spawnEnemies();
}

function draw() {
  // Update weather effects
  updateBackground();
  
  // Clear background with gradient or color based on weather
  if (currentWeather === 'rain') {
    background(20, 20, 60);
  } else if (currentWeather === 'snow') {
    background(30, 30, 50);
  } else {
    background(0, 0, 40);
  }
  
  // Update background particles
  for (var i = backgroundParticles.length - 1; i >= 0; i--) {
    backgroundParticles[i].update(currentWeather);
    backgroundParticles[i].show();
  }
  
  // Handle input
  handleInput();
  
  // Update player(s)
  blob.update();
  if (multiplayerMode && player2) {
    player2.update();
  }
  
  // Update and show foods
  for (var i = foods.length - 1; i >= 0; i--) {
    var food = foods[i];
    // Foods don't move, just static blobs
    if (blob.eats(food)) {
      achievementCounters.eats++;
      checkAchievements();
      createParticles(food.pos.x, food.pos.y, color(255, 255, 0));
      foods.splice(i, 1);
      spawnFood();
    } else if (multiplayerMode && player2 && player2.eats(food)) {
      achievementCounters.eats++;
      checkAchievements();
      createParticles(food.pos.x, food.pos.y, color(255, 255, 0));
      foods.splice(i, 1);
      spawnFood();
    } else {
      food.show();
    }
  }
  
  // Update power-ups
  for (var i = powerups.length - 1; i >= 0; i--) {
    var pu = powerups[i];
    pu.update();
    if (pu.isDead()) {
      powerups.splice(i, 1);
    } else {
      pu.show();
      if (pu.collects(blob)) {
        applyPowerUp(pu.type, blob);
        createParticles(pu.pos.x, pu.pos.y, color(0, 255, 0));
        powerups.splice(i, 1);
      } else if (multiplayerMode && player2 && pu.collects(player2)) {
        applyPowerUp(pu.type, player2);
        createParticles(pu.pos.x, pu.pos.y, color(0, 255, 0));
        powerups.splice(i, 1);
      }
    }
  }
  
  // Spawn new power-ups occasionally
  if (random() < 0.001) {
    var types = ['speed', 'shield', 'invincibility', 'rapidfire', 'sizeboost'];
    var randType = random(types);
    powerups.push(new PowerUp(random(width), random(height), randType));
  }
  
  // Update enemies
  for (var i = enemies.length - 1; i >= 0; i--) {
    var enemy = enemies[i];
    enemy.update();
    if (enemy.hurts(blob)) {
      createParticles(blob.pos.x, blob.pos.y, color(255, 0, 0));
    }
    if (multiplayerMode && player2 && enemy.hurts(player2)) {
      createParticles(player2.pos.x, player2.pos.y, color(255, 0, 0));
    }
    enemy.show();
  }
  
  // Boss logic
  if (currentLevel % 5 === 0 && !boss) {
    boss = new BossEnemy(random(width), random(height));
  }
  if (boss) {
    boss.update();
    var bossHit = boss.hurts(blob);
    if (multiplayerMode && player2) {
      bossHit = bossHit || boss.hurts(player2);
    }
    if (bossHit === 'bossHit') {
      createParticles(boss.pos.x, boss.pos.y, color(255, 0, 0));
    } else if (bossHit) {
      createParticles(blob.pos.x, blob.pos.y, color(255, 0, 0));
      if (multiplayerMode && player2) {
        createParticles(player2.pos.x, player2.pos.y, color(255, 0, 0));
      }
    }
    boss.show();
    if (boss.isDefeated()) {
      achievementCounters.bossesDefeated++;
      checkAchievements();
      boss = null;
      currentLevel++;
      spawnEnemies();
    }
  }
  
  // Update particles
  for (var i = particles.length - 1; i >= 0; i--) {
    particles[i].update();
    particles[i].show();
    if (particles[i].isDead()) {
      particles.splice(i, 1);
    }
  }
  
  // Show players
  blob.show();
  if (multiplayerMode && player2) {
    player2.show();
  }
  
  // Level up logic
  if (achievementCounters.eats % 50 === 0 && achievementCounters.eats > 0) {
    currentLevel = ceil(achievementCounters.eats / 50);
    spawnEnemies();
  }
  
  // Power-up timers (example: shield lasts 10 seconds)
  if (p1_shieldActive && frameCount % 600 === 0) p1_shieldActive = false;
  if (p1_invincibilityActive && frameCount % 900 === 0) p1_invincibilityActive = false;
  if (p2_shieldActive && frameCount % 600 === 0) p2_shieldActive = false;
  if (p2_invincibilityActive && frameCount % 900 === 0) p2_invincibilityActive = false;
}

function spawnFood() {
  var x = random(width);
  var y = random(height);
  var r = random(4, 8);
  foods.push(new Blob(x, y, r, 'normal'));
}

function spawnEnemies() {
  var numEnemies = 5 + currentLevel * 2;
  enemies = [];
  for (var i = 0; i < numEnemies; i++) {
    var x = random(width);
    var y = random(height);
    enemies.push(new EnemyBlob(x, y));
  }
}

function handleInput() {
  // WASD or arrows for blob
  if (keyIsDown(UP_ARROW) || keyIsDown(87)) { // W
    blob.vel.y -= 0.2 * speedMultiplier;
  }
  if (keyIsDown(DOWN_ARROW) || keyIsDown(83)) { // S
    blob.vel.y += 0.2 * speedMultiplier;
  }
  if (keyIsDown(LEFT_ARROW) || keyIsDown(65)) { // A
    blob.vel.x -= 0.2 * speedMultiplier;
  }
  if (keyIsDown(RIGHT_ARROW) || keyIsDown(68)) { // D
    blob.vel.x += 0.2 * speedMultiplier;
  }
  
  // For player2 (IJKL keys in multiplayer)
  if (multiplayerMode && player2) {
    if (keyIsDown(73)) { // I
      player2.vel.y -= 0.2 * speedMultiplier;
    }
    if (keyIsDown(75)) { // K
      player2.vel.y += 0.2 * speedMultiplier;
    }
    if (keyIsDown(74)) { // J
      player2.vel.x -= 0.2 * speedMultiplier;
    }
    if (keyIsDown(76)) { // L
      player2.vel.x += 0.2 * speedMultiplier;
    }
  }
  
  // Toggle multiplayer with M
  if (key === 'm' || key === 'M') {
    multiplayerMode = !multiplayerMode;
    if (!multiplayerMode && player2) {
      player2 = null;
    } else if (multiplayerMode && !player2) {
      player2 = new Blob(width / 2 - 50, height / 2, 32, 'normal');
    }
  }
  
  // Cycle skins with S
  if (key === 's' || key === 'S') {
    var skins = ['green', 'purple', 'blue', 'yellow'];
    var index = skins.indexOf(selectedSkin);
    selectedSkin = skins[(index + 1) % skins.length];
  }
  
  // Cycle weather with W
  if (key === 'w' || key === 'W') {
    var weathers = ['stars', 'rain', 'snow'];
    var index = weathers.indexOf(currentWeather);
    currentWeather = weathers[(index + 1) % weathers.length];
  }
}

function applyPowerUp(type, player) {
  switch(type) {
    case 'speed':
      speedMultiplier = 1.5;
      setTimeout(() => speedMultiplier = 1, 5000);
      break;
    case 'shield':
      if (player === blob) p1_shieldActive = true;
      else p2_shieldActive = true;
      break;
    case 'invincibility':
      if (player === blob) p1_invincibilityActive = true;
      else p2_invincibilityActive = true;
      break;
    case 'rapidfire':
      // Implement rapid fire if shooting mechanic added
      break;
    case 'sizeboost':
      player.r *= 1.2;
      break;
  }
}

function createParticles(x, y, col) {
  for (var i = 0; i < 10; i++) {
    particles.push(new Particle(x, y, col));
  }
}

function updateBackground() {
  // Update weather effects if needed
}

function checkAchievements() {
  for (var ach of achievementDefinitions) {
    if (achievementCounters[ach.id.split(' ')[0].toLowerCase()] >= ach.target && !achievements.includes(ach.id)) {
      achievements.push(ach.id);
      localStorage.setItem('blobAchievements', JSON.stringify(achievements));
      // Could add notification here
    }
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}

function keyPressed() {
  keys[keyCode] = true;
}

function keyReleased() {
  keys[keyCode] = false;
}
