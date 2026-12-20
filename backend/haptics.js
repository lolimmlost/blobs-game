// Haptic feedback via @capacitor/haptics when running inside the Capacitor
// iOS app. In a plain browser (no window.Capacitor) every call is a no-op.
var Haptic = (function () {
  var plugin = null;
  try {
    var cap = window.Capacitor;
    if (cap && typeof cap.isNativePlatform === 'function' && cap.isNativePlatform()) {
      plugin = (cap.Plugins && cap.Plugins.Haptics) ||
        (typeof cap.registerPlugin === 'function' ? cap.registerPlugin('Haptics') : null);
    }
  } catch (e) {
    plugin = null;
  }

  var last = {};
  // Collisions are checked every frame, so throttle per channel.
  function throttled(channel, ms) {
    var now = Date.now();
    if (last[channel] && now - last[channel] < ms) return true;
    last[channel] = now;
    return false;
  }
  function call(fn) {
    if (!plugin) return;
    try {
      var p = fn(plugin);
      if (p && typeof p.catch === 'function') p.catch(function () {});
    } catch (e) { /* ignore */ }
  }

  return {
    available: function () { return !!plugin; },
    // Light tap when eating food / collecting power-ups
    eat: function () {
      if (throttled('eat', 60)) return;
      call(function (h) { return h.impact({ style: 'LIGHT' }); });
    },
    // Heavier thump when the player loses size
    damage: function () {
      if (throttled('damage', 250)) return;
      call(function (h) { return h.impact({ style: 'HEAVY' }); });
    },
    // Boss appears / is hit / is defeated
    boss: function () {
      if (throttled('boss', 400)) return;
      call(function (h) { return h.notification({ type: 'WARNING' }); });
    },
    bossDefeated: function () {
      call(function (h) { return h.notification({ type: 'SUCCESS' }); });
    }
  };
})();
