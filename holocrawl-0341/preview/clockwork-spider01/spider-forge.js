// Shared Pure-1x Astra Sprite Loader for Clockwork Circus 1-3F
// (Cecilia Immergreen x Omaru Polka · DCSS 0.34.1 Spider Nest equivalent)
(() => {
  const ASSET_BASE = (() => {
    const s = document.currentScript && document.currentScript.src;
    return s ? new URL('assets/forge/', s).href : 'assets/forge/';
  })();

  const PARAMS = new URLSearchParams(location.search);
  const ENABLED = PARAMS.get('art') !== 'code';

  const NAMES = [
    // Wave 1: CC (3 Poses!) & Polka Landmarks and Official Mascots (12)
    'cw_rune_altar',
    'cw_cc_automaton',
    'cw_cc_ballet',
    'cw_cc_curtsy',
    'cw_polka_tent_arch',
    'cw_zain_statue',
    'cw_otomo_statue',
    'cw_otomo_stack',
    'cw_giant_gear_wheel',
    'cw_marionette_stage',
    'cw_ringmaster_podium',
    'cw_clockwork_violin_stand',
    // Wave 2: Polka Circus Props & Stage Equipment (7)
    'cw_circus_cannon',
    'cw_marquee_lamp',
    'cw_juggling_rack',
    'cw_striped_drum',
    'cw_jack_in_box',
    'cw_circus_banner',
    'cw_ticket_booth',
    // Wave 3: CC Automaton Workshop, Wire Anchors & Hazard Props (7)
    'cw_wire_winch',
    'cw_gear_workbench',
    'cw_pendulum_pillar',
    'cw_doll_crate',
    'cw_brass_brazier',
    'cw_broken_automaton',
    'cw_circus_barrier',
  ];

  const CACHE = Object.create(null);
  let loadPromise = null;

  function loadOne(name) {
    return new Promise(resolve => {
      const im = new Image();
      im.onload = () => { CACHE[name] = im; resolve(im); };
      im.onerror = () => resolve(null);
      im.src = `${ASSET_BASE}${name}.png?v=sd50`;
    });
  }

  function loadClockworkForgeSprites() {
    if (!ENABLED) return Promise.resolve(CACHE);
    if (!loadPromise) {
      loadPromise = Promise.all(NAMES.map(loadOne)).then(() => CACHE);
    }
    return loadPromise;
  }

  function clockworkForgeActive() {
    return ENABLED;
  }

  function getClockworkForge(name) {
    return ENABLED ? (CACHE[name] || null) : null;
  }

  // Pure 1:1 integer pixel draw — ZERO non-integer scaling (supports clean horizontal flip)
  function drawClockworkForgeGrounded(ctx, name, cx, bottomY, flipX = false) {
    const im = getClockworkForge(name);
    if (!im) return false;
    const dx = Math.round(cx - im.naturalWidth / 2);
    const dy = Math.round(bottomY - im.naturalHeight);
    ctx.imageSmoothingEnabled = false;
    if (flipX) {
      ctx.save();
      ctx.translate(dx + im.naturalWidth, dy);
      ctx.scale(-1, 1);
      ctx.drawImage(im, 0, 0);
      ctx.restore();
    } else {
      ctx.drawImage(im, dx, dy);
    }
    return true;
  }

  window.CLOCKWORK_FORGE_ENABLED = ENABLED;
  window.CLOCKWORK_FORGE_NAMES = NAMES;
  window.CLOCKWORK_FORGE_LOADED_MAP = CACHE;
  window.loadClockworkForgeSprites = loadClockworkForgeSprites;
  window.clockworkForgeActive = clockworkForgeActive;
  window.getClockworkForge = getClockworkForge;
  window.drawClockworkForgeGrounded = drawClockworkForgeGrounded;
})();
