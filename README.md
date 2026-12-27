# Peek

1v1 aim duel shooter for the browser, Counter-Strike style. Built 25-12-2026. Side project.

**Play:** https://zaid-hi.github.io/peek/ or double-click `index.html`, in Chrome or Edge. Use a mouse and keyboard on desktop. On phones and tablets, tap **Try it on this phone** and turn the device sideways. Touch controls are experimental and older devices may run out of memory. Needs internet for the font and for online duels.

- Against the computer (Easy, Medium, Hard, Brutal) or one friend with a 5-letter code. Never more than two players.
- Four slots: 1 main gun, 2 pistol, 3 knife, 4 molotov (one a round). Q goes to the last one, the mouse wheel cycles. Every key and mouse button can be changed under **Keys and buttons** (`js/binds.js`).
- 11 guns: AK-47, M4A4, M4A1-S, AWP, SSG 08, MP9, P90, USP-S, Glock-18, P250, Desert Eagle. Pick them on the Loadout page, or press B and a number during a round (counts now if it is the countdown, otherwise next round).
- Modes: own loadout, pistols only (no helmets), snipers, random (same guns for both). Three arenas, same layout for both sides. Optional headshots only.
- Damage, fire rate, accuracy, movement and spray patterns use Counter-Strike: Global Offensive's numbers. Sprays are made by the same random-number method as that game. One AK headshot kills; one M4 headshot does not kill a helmeted player, as in CS:GO.
- Aim rules: the first bullet is accurate only when you stop, and every spray is the same each time.
- Sensitivity uses the Counter-Strike scale. After a duel it shows accuracy, headshots, how far the crosshair was from the head at first sight, and time to first hit.
- Plain knives: nine (butterfly, karambit, bayonet, M9 bayonet, flip, stiletto, skeleton, talon, huntsman), eleven finishes. Plus Twin Karambits (`js/dual.js`), one in each hand: right, left, then both; a stab uses both. Same damage as the others. Aurora's and Pearl's colours slide as the knife turns, Pop is comic-book panels; guns don't have those three. CS:GO damage: the first slash does 40 (34 with armour), quick follow-ups 25 (21), a slash from behind 90 (76), a stab 65 (55), a stab from behind kills. Knives still do damage in "Headshots only".
- Molotov: left click throws far, right click lobs, hold to wait. Burns 7 seconds, a full-health player dies in about 3.9. Both browsers grow the same fire from the same seed; each works out only their own burn. The computer throws one at the last place it saw you, at most once a round.
- Twelve more knives made of light and odd stuff (Monarch, Shardglass, Wyrm, Overclock, Redline, Faultline, Helix, Eclipse, Nebula, Volt, Koi, Twinclaw). Own models, built by `tools/make_knives.py` in Blender and packed in `data/knives.js`; own glow, slash trails and floating pieces in `js/luxe.js`. They borrow the hand animations of a plain knife and do the same damage. Instead of a finish they take one of eight effect colours, which a friend sees too. Overclock's screen counts your knife kills. The other knives can have a small kill counter in the blade (off until you turn it on in the loadout, one number for all knives, `js/kcount.js`); a friend sees it too. Slash trail (`js/trail.js`): the knife's own, clean, smoke, sparks, flame or none, for every knife, in the colours of the knife; a friend sees it on your swings. Engraving (`js/engrave.js`): up to 10 letters on the blade of any knife, typed in the loadout; a friend sees it too. A kill with one sets off its own effect round the body, and each has its own sounds (`js/kfx.js`).
- Inspect (F): two for every gun, two or three for every knife. Pressing again restarts from wherever the hands are, holding freezes the pose, a shot or slash cuts it off at once.
- Bunny hop: the game runs at 128 steps a second. Hold Space to hop and steer in the air to gain speed, up to 360 units a second. "Jumping: Normal" in the settings or rules switches it off.
- Crosshair page: size, gap, thickness, dot, T, circle, square, colours, eight presets, and Counter-Strike share codes in and out.
- Crouch: Ctrl or C, hold or press on and off. Outside full screen Ctrl+W still closes the tab, that belongs to the browser.
- After the last kill you can keep shooting until the result page. Enter skips.
- Movement: running with the knife is faster (6.35 against 5.46 m/s with the rifle). "Camera motion" in settings turns off the lean, kick and landing dip.
- Rounds last 60 seconds. Both positions are revealed for the last 20.

## Files
- `js/sim.js` gun table, recoil, movement, damage. `js/bot.js` computer opponent. `js/maps.js` arenas, `js/town.js` the houses and rooftops around them. `js/body.js` soldier, gun holds and materials. `js/view.js` first-person view, reloads, blur. `js/hand.js` gloved hands and sleeves: grips and finger poses. `js/knife.js` knives, finishes and every knife animation as timed poses. `js/post.js` glow, colour, dust. `js/net.js` online. `js/audio.js` sound: recorded shots, reloads, hits and fire from `data/snd.js` (built by `tools/pack_snd.py`), the rest generated. `js/fx.js` effects. `js/gunanim.js` shot, draw, reload and bolt timing for each gun. `js/inspect.js` inspects. `js/fire.js` molotov. `js/juice.js` blood, helmet, damage numbers, kill card and feed. `js/cross.js` crosshair and share codes. `js/main.js` rounds, controls, menus.
- `js/share.js` the Share button on the result page: remembers the best kill, copies one frame after the last kill and makes a 1200x630 picture. Sends it with the device's share window, else copies it, else saves it.
- `phone.html` opens first on phones and tablets. It keeps invite codes and loads no 3D assets. The trial opens `index.html?touch=1` with smaller textures, lower drawing resolution and `js/touch.js` controls.
- Touch controls use a left stick for movement, right drag to aim and buttons to fire, scope, reload, jump or crouch. Tap the weapon list to switch. Aim sensitivity is adjustable. Dragging slows by up to 35% over a visible opponent, with no automatic movement or changes to bullet paths. The game can run silently if the browser has no Web Audio support.
- `js/hand.js` gloves. `DODGE` in there opens each finger just enough for a moving blade or loose handle to pass, and leaves still grips alone.
- `data/*.js` packed models, guns, surfaces, skies (9 MB). `data/pics` weapon pictures for the menus, one sheet per finish, taken from the game's own `PIC.draw`: make them again after changing a weapon, a finish or the light. Rebuild with `tools/convert_models.py` then `tools/pack.py`; guns with `tools/make_guns.py` then `tools/pack_guns.py`, hands with `tools/make_hands.py`, street fittings (air-con, lamps, pots, power boxes, bushes) with `tools/make_kit.py` (all Blender).
- `index.html?t=1` turns on the test hooks (`window.__g`) and skips mouse capture.

Online: the browsers connect directly, PeerJS's free public service only introduces them. Each player's own browser decides its hits, so a modified copy could cheat. Fine for friends.

Live at https://zaid-hi.github.io/peek/ (public repo `zaid-hi/peek`, GitHub Pages). This folder is the main copy: copy its contents into a clone of that repo, commit with the noreply email and push. After changing any file, run `python tools/stamp.py .` or players keep the old one. It gives each file its own version, so they download only what changed.

Credits (keep on the menu): Microsoft Rocketbox (MIT), Poly Haven (CC0), OpenGameArt sounds (all CC0, links at the top of `tools/pack_snd.py`), three.js and PeerJS (MIT). Knife damage and hop rules from the Valve Developer wiki, gun numbers checked against CS:GO's own items_game file, crosshair code layout from akiver/csgo-sharecode (MIT). Recoil numbers checked against akiver's published CS:GO spray data. The pistol, the bolt rifle and the street fittings are Poly Haven; the other guns, the knives and the gloves were modelled for this game.

`listen.html` plays every sound on its own, for checking them by ear.
