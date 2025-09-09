// Daniel Shiffman
// http://codingtra.in
// http://patreon.com/codingtrain
// Code for: https://youtu.be/JXuxYMGe4KI

function BackgroundParticle() {
  this.pos = createVector(random(width), random(height));
  this.vel = createVector(0, 0);
  this.size = random(1, 3);
  this.lifespan = 255;
  this.type = 'star'; // default

  this.update = function(weather) {
    if (weather === 'rain') {
      this.vel = createVector(0, 3 + random(2));
      this.pos.add(this.vel);
      if (this.pos.y > height) {
        this.pos.y = 0;
        this.pos.x = random(width);
      }
    } else if (weather === 'snow') {
      this.vel = createVector(random(-0.5, 0.5), random(1, 2));
      this.pos.add(this.vel);
      if (this.pos.y > height) {
        this.pos.y = 0;
        this.pos.x = random(width);
      }
    } else if (weather === 'stars') {
      this.vel = p5.Vector.random2D();
      this.vel.mult(0.5);
      this.pos.add(this.vel);
      if (this.pos.x < 0 || this.pos.x > width || this.pos.y < 0 || this.pos.y > height) {
        this.pos = createVector(random(width), random(height));
      }
    }
  };

  this.show = function() {
    push();
    translate(this.pos.x, this.pos.y);
    noStroke();
    if (currentWeather === 'rain') {
      stroke(100, 150, 255, 150);
      strokeWeight(2);
      line(0, 0, 0, -10);
    } else if (currentWeather === 'snow') {
      fill(255, 255, 255, 150);
      noStroke();
      ellipse(0, 0, this.size, this.size);
    } else if (currentWeather === 'stars') {
      fill(255, 255, 255, random(100, 255));
      noStroke();
      ellipse(0, 0, this.size, this.size);
    }
    pop();
  };

  this.isDead = function() {
    return this.lifespan <= 0;
  };
}

function Blob(x, y, r, type) {
  this.pos = createVector(x, y);
  this.r = r;
  this.vel = createVector(0, 0);
  this.type = type || 'normal'; // 'normal', 'health', 'multiplier', 'poisonous', 'splitting'

  this.update = function() {
    this.vel.mult(0.95); // Higher friction to slow down faster
    if (keyIsDown(UP_ARROW) || keyIsDown(87)) { // W
      this.vel.y -= 0.2 * speedMultiplier;
    }
    if (keyIsDown(DOWN_ARROW) || keyIsDown(83)) { // S
      this.vel.y += 0.2 * speedMultiplier;
    }
    if (keyIsDown(LEFT_ARROW) || keyIsDown(65)) { // A
      this.vel.x -= 0.2 * speedMultiplier;
    }
    if (keyIsDown(RIGHT_ARROW) || keyIsDown(68)) { // D
      this.vel.x += 0.2 * speedMultiplier;
    }
    this.pos.add(this.vel);
  
    // No bounds constrain to allow full map exploration
  };

  this.eats = function(other) {
    var d = p5.Vector.dist(this.pos, other.pos);
    if (d < this.r + other.r) {
      var sum = PI * this.r * this.r + PI * other.r * other.r;
      this.r = sqrt(sum / PI);
      // Cap maximum size
      if (this.r > 128) {
        this.r = 128;
      }
      return other.type || 'normal'; // Return the type of eaten blob
    } else {
      return false;
    }
  };

  // Special effect for splitting blob
  this.split = function() {
    var newBlobs = [];
    for (var i = 0; i < 3; i++) {
      var angle = (TWO_PI / 3) * i + random(-0.2, 0.2);
      var newPos = p5.Vector.add(this.pos, p5.Vector.fromAngle(angle, this.r + 10));
      var newBlob = new Blob(newPos.x, newPos.y, this.r / 2, 'normal');
      newBlobs.push(newBlob);
    }
    return newBlobs;
  };

  function getSkinColor(skin) {
    switch(skin) {
      case 'green': return color(0, 255, 0);
      case 'purple': return color(128, 0, 128);
      case 'blue': return color(0, 0, 255);
      case 'yellow': return color(255, 255, 0);
      default: return color(0, 255, 0);
    }
  }

  this.show = function() {
    push();
    translate(this.pos.x, this.pos.y);
    var playerColor;
    if (this === blob) {
      playerColor = getSkinColor(selectedSkin);
      fill(playerColor);
      drawingContext.shadowColor = 'rgba(' + red(playerColor) + ',' + green(playerColor) + ',' + blue(playerColor) + ', 0.3)';
      drawingContext.shadowBlur = 8;
    } else if (this === player2 && multiplayerMode) {
      playerColor = color(255, 0, 0); // Red for player2
      fill(playerColor);
      drawingContext.shadowColor = 'rgba(255, 0, 0, 0.3)';
      drawingContext.shadowBlur = 8;
    } else {
      if (this.type === 'normal') {
        fill(255, 0, 0); // Red for normal
      } else if (this.type === 'health') {
        fill(0, 255, 0); // Green for health
      } else if (this.type === 'multiplier') {
        fill(255, 165, 0); // Orange for multiplier
      } else if (this.type === 'poisonous') {
        fill(128, 0, 0); // Dark red for poisonous
      } else if (this.type === 'splitting') {
        fill(255, 192, 203); // Pink for splitting
      }
    }
    noStroke();
    ellipse(0, 0, this.r * 2, this.r * 2);
    drawingContext.shadowBlur = 0;
    pop();
  };
}

// Particle class for effects
function Particle(x, y, col) {
  this.pos = createVector(x, y);
  this.vel = p5.Vector.random2D();
  this.vel.mult(random(2, 5));
  this.lifespan = 255;
  this.decay = random(5, 10);
  this.color = col || color(255, 255, 0); // Default yellow

  this.update = function() {
    this.pos.add(this.vel);
    this.lifespan -= this.decay;
    this.vel.mult(0.95);
  };

  this.show = function() {
    push();
    translate(this.pos.x, this.pos.y);
    noStroke();
    fill(red(this.color), green(this.color), blue(this.color), this.lifespan);
    ellipse(0, 0, 4, 4);
    pop();
  };

  this.isDead = function() {
    return this.lifespan <= 0;
  };
}

// EnemyBlob class for challenge
function EnemyBlob(x, y, r) {
  this.pos = createVector(x, y);
  this.r = r || 24; // Fixed size
  this.vel = p5.Vector.random2D();
  // Level-based speed: base speed + level bonus
  var baseSpeed = random(0.2, 0.8);
  var levelSpeed = currentLevel * 0.1; // +0.1 speed per level
  this.vel.mult(baseSpeed + levelSpeed);

  this.update = function() {
    this.pos.add(this.vel);
    // Random direction change - more frequent at higher levels
    var changeChance = 0.02 + (currentLevel - 1) * 0.005; // +0.005 chance per level
    if (random() < changeChance) {
      var baseSpeed = random(0.2, 0.8);
      var levelSpeed = currentLevel * 0.1;
      this.vel = p5.Vector.random2D().mult(baseSpeed + levelSpeed);
    }
    // No bounds constrain to allow full map exploration
  };

  this.hurts = function(player) {
    var d = p5.Vector.dist(this.pos, player.pos);
    if (d < this.r + player.r) {
      // Shrink player (less damage for balance)
      player.r = max(MIN_SIZE, player.r - 3);
      return true;
    }
    return false;
  };

  this.show = function() {
    push();
    translate(this.pos.x, this.pos.y);
    fill(0, 0, 255); // Blue for enemies
    // Simple danger glow
    drawingContext.shadowColor = 'rgba(255, 0, 0, 0.4)';
    drawingContext.shadowBlur = 10;
    noStroke();
    ellipse(0, 0, this.r * 2, this.r * 2);
    drawingContext.shadowBlur = 0;
    pop();
  };
};

function BossEnemy(x, y) {
  this.pos = createVector(x, y);
  this.r = 50; // Larger size
  this.health = 3; // Multiple hits to defeat
  this.maxHealth = 3;
  this.vel = createVector(0, 0);
  this.size = 50;

  this.update = function() {
    // Aggressive AI: move towards player
    var dir = p5.Vector.sub(blob.pos, this.pos);
    if (dir.mag() > 0) {
      dir.normalize();
      dir.mult(0.15); // Slower but persistent
      this.vel = dir;
    }
    this.pos.add(this.vel);
    this.vel.mult(0.98); // Slight friction

    // Special attack: spawn minions occasionally
    if (random() < 0.005 && this.minions === undefined) {
      this.minions = [];
      for (let i = 0; i < 3; i++) {
        let angle = (TWO_PI / 3) * i;
        let minionPos = p5.Vector.add(this.pos, createVector(cos(angle) * 60, sin(angle) * 60));
        this.minions.push(new EnemyBlob(minionPos.x, minionPos.y, 16));
      }
    }

    // Update minions
    if (this.minions) {
      for (let i = this.minions.length - 1; i >= 0; i--) {
        this.minions[i].update();
        if (p5.Vector.dist(this.minions[i].pos, blob.pos) < blob.r + this.minions[i].r) {
          // Minion damages player
          if (!p1_shieldActive && !p1_invincibilityActive) {
            blob.r = max(MIN_SIZE, blob.r - 2);
          }
          this.minions.splice(i, 1);
        }
      }
      if (this.minions.length === 0) {
        delete this.minions;
      }
    }
  };

  this.hurts = function(player) {
    var d = p5.Vector.dist(this.pos, player.pos);
    if (d < this.r + player.r) {
      var isInvincible = false;
      var hasShield = false;
      
      // Determine protection based on player and mode
      if (player === blob) {
        isInvincible = p1_invincibilityActive;
        hasShield = p1_shieldActive;
      } else if (player === player2 && multiplayerMode) {
        isInvincible = p2_invincibilityActive;
        hasShield = p2_shieldActive;
      } else {
        // Fallback for single player
        isInvincible = p1_invincibilityActive;
        hasShield = p1_shieldActive;
      }
      
      if (!hasShield && !isInvincible) {
        player.r = max(MIN_SIZE, player.r - 5); // More damage
        // Player can "attack" boss by eating if larger
        if (player.r > this.r * 1.5) {
          this.health--;
          // Boss shrink effect
          this.r = max(30, this.r - 5);
          return 'bossHit';
        }
        return true;
      }
    }
    return false;
  };

  this.show = function() {
    push();
    translate(this.pos.x, this.pos.y);
    fill(128, 0, 128); // Purple for boss
    drawingContext.shadowColor = 'rgba(255, 0, 255, 0.8)';
    drawingContext.shadowBlur = 20;
    noStroke();
    ellipse(0, 0, this.r * 2, this.r * 2);
    // Health bar
    let barWidth = this.r * 2;
    let barHeight = 5;
    fill(255, 0, 0);
    rect(-barWidth/2, -this.r - 10, barWidth, barHeight);
    fill(0, 255, 0);
    rect(-barWidth/2, -this.r - 10, (barWidth * this.health / this.maxHealth), barHeight);
    drawingContext.shadowBlur = 0;
    pop();

    // Show minions
    if (this.minions) {
      for (let m of this.minions) {
        m.show();
      }
    }
  };

  this.isDefeated = function() {
    return this.health <= 0;
  };
}

function PowerUp(x, y, type) {
  this.pos = createVector(x, y);
  this.type = type || 'speed'; // 'speed', 'shield', 'invincibility', 'rapidfire', 'sizeboost'
  this.r = 20;
  this.vel = p5.Vector.random2D();
  this.vel.mult(random(0.1, 0.3));
  this.lifespan = 30000; // 30 seconds before despawn

  this.update = function() {
    this.pos.add(this.vel);
    this.lifespan -= deltaTime;
    // Random direction change
    if (random() < 0.01) {
      this.vel = p5.Vector.random2D().mult(random(0.1, 0.3));
    }
  };

  this.show = function() {
    push();
    translate(this.pos.x, this.pos.y);
    if (this.type === 'speed') {
      fill(255, 255, 0); // Yellow
      drawingContext.shadowColor = 'rgba(255, 255, 0, 0.5)';
    } else if (this.type === 'shield') {
      fill(255, 0, 255); // Purple
      drawingContext.shadowColor = 'rgba(255, 0, 255, 0.5)';
    } else if (this.type === 'invincibility') {
      fill(255, 255, 255); // White
      drawingContext.shadowColor = 'rgba(255, 255, 255, 0.5)';
    } else if (this.type === 'rapidfire') {
      fill(0, 255, 255); // Cyan
      drawingContext.shadowColor = 'rgba(0, 255, 255, 0.5)';
    } else if (this.type === 'sizeboost') {
      fill(255, 0, 0); // Red
      drawingContext.shadowColor = 'rgba(255, 0, 0, 0.5)';
    }
    drawingContext.shadowBlur = 12;
    noStroke();
    ellipse(0, 0, this.r * 2, this.r * 2);
    drawingContext.shadowBlur = 0;
    pop();
  };

  this.isDead = function() {
    return this.lifespan <= 0;
  };

  this.collects = function(player) {
    var d = p5.Vector.dist(this.pos, player.pos);
    return d < this.r + player.r;
  };
}