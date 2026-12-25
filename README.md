# Peek

1v1 aim duel shooter for the browser, Counter-Strike style. Built 25-12-2026. Side project.

**Play:** https://zaid-hi.github.io/peek/ or double-click `index.html`, in Chrome or Edge. Mouse and keyboard only. Needs internet for the font and for online duels.

- Against the computer (Easy, Medium, Hard, Brutal) or one friend with a 5-letter code. Never more than two players.
- Three slots: 1 main gun, 2 pistol, 3 knife. Q goes to the last one, the mouse wheel cycles.
- 11 guns: AK-47, M4A4, M4A1-S, AWP, SSG 08, MP9, P90, USP-S, Glock-18, P250, Desert Eagle. Pick them on the Loadout page, or press B and a number during a round (counts now if it is the countdown, otherwise next round).
- Modes: own loadout, pistols only (no helmets), snipers, random (same guns for both). Three arenas, same layout for both sides. Optional headshots only.
- Damage, fire rate, accuracy, movement and spray patterns use Counter-Strike: Global Offensive's numbers. Sprays are made by the same random-number method as that game. One AK headshot kills; one M4 headshot does not kill a helmeted player, as in CS:GO.
- Aim rules: the first bullet is accurate only when you stop, and every spray is the same each time.
- Sensitivity uses the Counter-Strike scale. After a duel it shows accuracy, headshots, how far the crosshair was from the head at first sight, and time to first hit.
- Knives: butterfly, karambit or bayonet, seven finishes (guns take finishes too). Each has two draws and two inspects. Left click slashes (40, or 90 from behind), three in a row chain together. Right click stabs (65, a kill from behind). F inspects the knife or gun. Knives still do damage in "Headshots only".
- Movement: running with the knife is faster (6.35 against 5.46 m/s with the rifle). Hold Space to keep hopping without losing speed. "Camera motion" in settings turns off the small lean and landing dip.
- Rounds last 60 seconds. Both positions are revealed for the last 20.

## Files
- `js/sim.js` gun table, recoil, movement, damage. `js/bot.js` computer opponent. `js/maps.js` arenas. `js/body.js` soldier, gun holds and materials. `js/view.js` first-person hands, reloads, blur. `js/knife.js` knives, finishes and every knife animation as timed poses. `js/post.js` glow, colour, dust. `js/net.js` online. `js/audio.js` sound (all generated). `js/fx.js` effects. `js/main.js` rounds, controls, menus.
- `data/*.js` packed models, guns, surfaces, skies (16 MB). Rebuild with `tools/convert_models.py` then `tools/pack.py`; guns with `tools/make_guns.py` then `tools/pack_guns.py` (Blender).
- `index.html?t=1` turns on the test hooks (`window.__g`) and skips mouse capture.

Online: the browsers connect directly, PeerJS's free public service only introduces them. Each player's own browser decides its hits, so a modified copy could cheat. Fine for friends.

Live at https://zaid-hi.github.io/peek/ (public repo `zaid-hi/peek`, GitHub Pages). This folder is the main copy: copy its contents into a clone of that repo, commit with the noreply email and push. After changing any file, raise the `?v=` number in `index.html` or players keep the old one.

Credits (keep on the menu): Microsoft Rocketbox (MIT), Poly Haven (CC0), three.js and PeerJS (MIT). Recoil numbers checked against akiver's published CS:GO spray data. The pistol and bolt rifle bases are Poly Haven; the other guns and the knives were modelled for this game.
