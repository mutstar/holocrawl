// Ookami Mio's Yomi Ancient Tomb 1-3F (DCSS 0.34.1 Crypt + Tomb Combined Equivalent · 1 Rune · Golden Rune)
// Pure-1x gpt-6.3-astra Asset Registry (40/40: 22 seamless crypt/tomb/seal walls & doors + 4 statues/shrine + 8 burial + 6 ritual)
const MIO_TOMB_ASSET_BASE = (() => {
  const s = document.currentScript && document.currentScript.src;
  return s ? s.replace(/[^/]*$/, '') + 'assets/forge/' : 'assets/forge/';
})();

const MIO_TOMB_FORGE_ENABLED = new URLSearchParams(location.search).get('art') !== 'code';

const MIO_TOMB_FORGE_GROUPS = {
  arch: [
    'wall_crypt_0',
    'wall_crypt_1',
    'wall_crypt_2',
    'wall_crypt_vert_0',
    'wall_crypt_vert_1',
    'wall_crypt_vert_2',
    'wall_tomb_0',
    'wall_tomb_1',
    'wall_tomb_2',
    'wall_tomb_vert_0',
    'wall_tomb_vert_1',
    'wall_tomb_vert_2',
    'wall_seal_0',
    'wall_seal_1',
    'wall_seal_2',
    'wall_seal_vert_0',
    'wall_seal_vert_1',
    'wall_seal_vert_2',
    'crypt_door_closed',
    'crypt_door_open',
    'tomb_door_closed',
    'tomb_door_open',
  ],
  statues: [
    'mio_statue_default',
    'mio_statue_miko',
    'hatotaurus_sphinx',
    'miofa_spirit_statue',
    'mio_golden_rune_shrine',
  ],
  burial: [
    'yomi_sarcophagus',
    'yomi_sarcophagus_open',
    'yomi_gold_coffer',
    'ofuda_talisman_pillar',
    'magatama_pedestal',
    'yomi_wall_talisman',
    'curse_seal_trap',
  ],
  ritual: [
    'mio_tarot_altar',
    'mio_tarot_floor_crest',
    'ancient_torii_marker',
    'withered_shrine_tree',
    'spirit_brazier_jade',
    'spirit_brazier_amber',
  ],
};

const MIO_TOMB_FORGE_NAMES = [
  ...MIO_TOMB_FORGE_GROUPS.arch,
  ...MIO_TOMB_FORGE_GROUPS.statues,
  ...MIO_TOMB_FORGE_GROUPS.burial,
  ...MIO_TOMB_FORGE_GROUPS.ritual,
];

window.MIO_TOMB_FORGE_GROUPS = MIO_TOMB_FORGE_GROUPS;
window.MIO_TOMB_FORGE_NAMES = MIO_TOMB_FORGE_NAMES;
window.MIO_TOMB_FORGE_ENABLED = MIO_TOMB_FORGE_ENABLED;

async function loadMioTombForgeSprites() {
  if (!MIO_TOMB_FORGE_ENABLED) {
    window.MIO_TOMB_FORGE_MAP = {};
    return {};
  }
  const entries = await Promise.all(MIO_TOMB_FORGE_NAMES.map(name => new Promise(resolve => {
    const img = new Image();
    img.onload = () => resolve([name, img.naturalWidth > 0 ? img : null]);
    img.onerror = () => resolve([name, null]);
    img.src = `${MIO_TOMB_ASSET_BASE}${name}.png?v=mio63v5`;
  })));
  const map = {};
  for (const [k, v] of entries) if (v) map[k] = v;
  window.MIO_TOMB_FORGE_MAP = map;
  return map;
}
