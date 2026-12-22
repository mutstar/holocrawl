# HoloCrawl Official 6.3 SD Character Statue Standard (Permanent Height-Lock Spec)

> **LOCKED RULE (2026-12-16, Approved by User)**  
> All Hololive talent & CEO character statues across every existing and future HoloCrawl zone **MUST** follow this unified **2-Head SD Chibi Statue Standard** with strict height locking so no statue ever varies in scale from another across zones.

## 1. Canonical Scale Ruler (Single Source of Truth)
- **Master Ruler PNG**: `scripts/templates/sd_statue_ruler_50px.png` (`38×50px`, pure 1×, 32 colors, `semi=0`, canonical 2-head SD Hakui Koyori statue).
- **Mandatory Forging Command**: Always pass `--master scripts/templates/sd_statue_ruler_50px.png --cell 12 --key green` to `scripts/sprite-forge/pixel_look.py ask-cast` when generating any new talent/CEO statue.
- **Do NOT** use an old `60–86px` full-body statue or an arbitrary furniture sprite as the ruler for character statues.

## 2. Locked Pixel Proportions (`32×32` Tile Grid)
| Component | Locked Pixel Budget | Notes |
| --- | --- | --- |
| **Total Height (`H`)** | **`49–50px` target** (hard audit gate: **`48 ≤ H ≤ 51px`**) | ~`1.5` tiles tall on `32×32` DCSS grid; clears north walls cleanly and stays visually subordinate to `70–95px` focal Rune Shrines / Altars. |
| **Width (`W`)** | **`32–42px`** (`~34–40px` typical; up to `44px` only for wide ballet/weapon poses) | Centers cleanly on a single `32×32` floor tile. |
| **Pedestal (`base`)** | **`8–9px` tall** | Compact themed display plinth matching the zone's architectural palette & trim. |
| **Body & Legs** | **`16–18px` tall** | Compact 2-head chibi torso, iconic outfit/coat/weapon/prop silhouette clearly readable at 1×. |
| **Head & Headgear** | **`23–25px` tall** | Expressive oversized chibi face (`~18–22px` wide), crisp sparkling anime eyes, unmistakable ears/hats/ribbons/keys kept level with the `50px` ceiling. |

## 3. Style & Technical Audit Gates
1. **Material**: Full-color painted collectible 2-head SD figure style (`gpt-6.3-astra`, `service_tier: "priority"`, strict front orthographic view, crisp `1px` dark outline, zero anti-aliasing, zero drop shadow or glow baked into the PNG).
   - *Intentional material exception*: **YAGOO (`portal-trove01`)** retains his iconic solid-gold CEO suit (with Hololive sky-cyan tie) & white HoloGra marble bust finish while still obeying the exact `48–51px` height lock.
2. **Chroma Safety**: Zero `#00FF00` pixels inside any subject. For green-themed talents (Cecilia Immergreen, Juufuutei Raden, Kiara mint tips, etc.), always use muted deep forest-emerald/jade/aqua tones (`#174a38`, `#286e4c`, `#4b9662`, `#38b8b0`).
3. **Pure-1× Cast Audit (Mandatory Before Install)**:
   - `semi == 0` (zero semi-transparent edge pixels)
   - `cols <= 32` (indexed 16-bit palette)
   - `48 <= img.height <= 51` (hard height-lock gate — reroll any outlier outside `[48, 51]`!)
   - Visual side-by-side 3× inspection along a shared `50px` horizontal laser guide line.
4. **In-Zone Integration**:
   - After installing or updating any SD statue PNG, re-measure its pixel foot contact segment (`foot`) and update the zone's grounded shadow/glow anchor (`glowY ~ -26..-30` instead of old `-44..-60`) and `?v=` cache buster.

## 4. Rollout Coverage
- **23 Completed 6.3 Zones (52 Statues — 100% of 10/10 Expansion Branches & 11/11 Special Portals Covered!)**: `forbidden-goods01` (Koyori), `hosho-shoals01` (Marine), `miko-swamp01` (Miko), `pekoland-snake01` (Pekora ×2), `clockwork-spider01` (CC ×3), `portal-ossuary01` (Raden ×2), `portal-bailey01` (Noel ×2), `portal-necropolis01` (Shiori ×2), `portal-gauntlet01` (Korone ×3), `portal-icecave01` (Lamy ×2), `portal-trove01` (YAGOO ×2), `portal-volcano01` (Kiara ×2), `portal-desolation01` (Calli ×2), `portal-wizlab01` (Sopia ×2), `hyakki-vaults01` (Ayame ×2), `mio-tomb01` (Mio ×2), `ina-abyss01` (Ina'nis ×2), `id-hell-area15` (Moona, Risu, Iofi ×3), `id-hell-holoro` (Ollie, Anya, Reine ×3), `id-hell-h3ro` (Kaela, Kobo, Zeta ×3 — ID Hell 3/3 complete!), `en-pan-promise` (IRyS `37×51`, Kronii `29×50`, Baelz `40×51` ×3 — EN Pandemonium 1/3 complete!), `en-pan-advent` (Bijou `40×50`, Nerissa `36×51`, Fuwawa `36×50`, Mococo `31×50` ×4 + canonical Shiori `34×50` reuse — EN Pandemonium 2/3 complete!), `en-pan-justice` (Elizabeth `39×50`, Gigi `36×50`, Raora `38×51` ×3 + canonical Cecilia `27×51` reuse — EN Pandemonium 3/3 & 10/10 Expansion Grand Finale COMPLETE!).
- **Upcoming 6.3 Upgrades & Future Branches**: Every future Hololive branch/portal character statue MUST forge directly against `scripts/templates/sd_statue_ruler_50px.png`.
