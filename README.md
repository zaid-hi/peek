# Peek

1v1 aim duel shooter for the browser, Counter-Strike style. Built 25-12-2026. Side project.

**Play:** https://zaid-hi.github.io/peek/ or double-click `index.html`, in Chrome or Edge. Mouse and keyboard only. Needs internet for the font and for online duels.

- Against the computer (Easy, Medium, Hard, Brutal) or one friend with a 5-letter code. Never more than two players.
- Rifle, pistol, bolt action or a mix. Three arenas, same layout for both sides. Optional headshots only.
- Aim rules: first bullet is accurate only when you stop, the rifle spray is the same every time, one rifle or pistol headshot kills.
- Sensitivity uses the Counter-Strike scale. After a duel it shows accuracy, headshots, how far the crosshair was from the head at first sight, and time to first hit.
- Knife (3, 2, Q or mouse wheel): butterfly or karambit, chosen on the menu. Left click slashes (40, or 90 from behind), three in a row chain together. Right click stabs (65, a kill from behind). F inspects the knife or gun. Knives still do damage in "Headshots only".
- Movement: running with the knife is faster (6.35 against 5.46 m/s with the rifle). Hold Space to keep hopping without losing speed. "Camera motion" in settings turns off the small lean and landing dip.
- Rounds last 60 seconds. Both positions are revealed for the last 20.

## Files
- `js/sim.js` movement, guns, damage. `js/bot.js` computer opponent and its levels. `js/maps.js` arenas. `js/body.js` soldier, guns, first-person arms. `js/knife.js` knives and every knife animation as timed poses. `js/net.js` online. `js/audio.js` sound (all generated). `js/fx.js` effects. `js/main.js` rounds, controls, menus.
- `data/*.js` packed models, surfaces, skies (11 MB). Rebuild with `tools/convert_models.py` (Blender 4.2) then `tools/pack.py`.
- `index.html?t=1` turns on the test hooks (`window.__g`) and skips mouse capture.

Online: the browsers connect directly, PeerJS's free public service only introduces them. Each player's own browser decides its hits, so a modified copy could cheat. Fine for friends.

Live at https://zaid-hi.github.io/peek/ (public repo `zaid-hi/peek`, GitHub Pages). This folder is the main copy: copy its contents into a clone of that repo, commit with the noreply email and push. After changing any file, raise the `?v=` number in `index.html` or players keep the old one.

Credits (keep on the menu): Microsoft Rocketbox (MIT), Poly Haven (CC0), three.js and PeerJS (MIT). The automatic rifle was modelled for this game.
