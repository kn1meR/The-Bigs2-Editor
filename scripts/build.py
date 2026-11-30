#!/usr/bin/env python3
"""Build: single-file browser page + Windows exe + release zip, all written to build/.

usage: python3 scripts/build.py
"""
import subprocess, zipfile, os, re, sys
# Run from anywhere: work from the repository root.
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
os.makedirs('build',exist_ok=True)
VERSION=re.search(r'appVersion = "([^"]+)"',open('main.go').read()).group(1)
W='web/'
# Bundle the interface libraries (Web Awesome, Lucide, Fuse.js, CodeMirror, tinykeys, TanStack Virtual,
# SortableJS, face-api) into web/ui.js + web/ui.css. Needs `npm ci` in ui/ once.
if not os.path.isdir('ui/node_modules'):
    sys.exit('ui/node_modules is missing: run "npm ci" in the ui folder first')
subprocess.run(['node','build.mjs'],cwd='ui',check=True)
uicss=open(W+'ui.css').read(); uijs=open(W+'ui.js').read()
css=open(W+'style.css').read(); core=open(W+'core.js').read(); ie=open(W+'imged.js').read(); f3=open(W+'face3d.js').read(); at3=open(W+'atrac3.js').read(); xma=open(W+'xma.js').read(); p3=open(W+'player3d.js').read(); app=open(W+'app.js').read()
html=open(W+'index.html').read()
html=html.replace('<link rel="stylesheet" href="ui.css">','<style>\n'+uicss.replace('</style','<\\/style')+'\n</style>')
html=html.replace('<script src="ui.js"></script>','<script>\n'+uijs.replace('</script','<\\/script')+'\n</script>')
html=html.replace('<link rel="stylesheet" href="style.css">','<style>\n'+css+'\n</style>')
html=html.replace('<script src="core.js" id="corejs"></script>','<script id="core">\n'+core.replace('</script','<\\/script')+'\n</script>')
html=html.replace('<script src="imged.js"></script>','<script>\n'+ie+'\n</script>')
html=html.replace('<script src="face3d.js"></script>','<script>\n'+f3+'\n</script>')
html=html.replace('<script src="atrac3.js"></script>','<script>\n'+at3+'\n</script>')
html=html.replace('<script src="xma.js"></script>','<script>\n'+xma+'\n</script>')
html=html.replace('<script src="player3d.js"></script>','<script>\n'+p3+'\n</script>')
html=html.replace('<script src="app.js"></script>','<script>\n'+app+'\n</script>')
open('build/bigs2-editor-browser.html','w').write(html)
env=dict(os.environ,GOOS='windows',GOARCH='amd64')
subprocess.run(['go','build','-trimpath','-ldflags','-H windowsgui -s -w','-o','build/Bigs2Editor.exe','.'],check=True,env=env)
readme='''Bigs 2 Editor '''+VERSION+'''
=================
An editor for The Bigs 2 (PS3) game files: rosters, lineups, players, ratings,
power-ups, teams, stadiums, uniforms, faces, logos, uniform art, menu art,
game text and data files, with a built-in painter for textures.

New in 1.1: 3D face preview, profile photos (frontend/photos.big), look & gear
editing (skin/face template, body, glasses, wristbands, sleeves, helmet, bat...)
with "copy look from another player", announcer name-call lookup, and lists
that remember where you were scrolled.

New in 1.3: 3D player preview in the Players screen, built from the game's
own models (body types, uniform, face, cap/helmet, gloves, gear), updating
live as you edit. 1.3.1: jersey numbers and names in each team's own font,
and generic faces for players without their own head.

New in 2.2.2: the texture painter opens with the brush's settings showing (before, the
settings panel stayed empty until you picked another tool).

New in 2.2.1: Face from photo – the "His head" side now zooms and pans like the photo
(scroll, drag an empty spot, double-click to fit, or use Zoom to face / Whole texture).
Every one of the 68 small points can now be dragged on its own on either side, with a
label showing which point it is. The photo side has a Find again button.

New in 2.2: Face from photo does the fitting for you.
- His face is found automatically, in the photo and on the 3D head you are
  overwriting (68 points each, by face-api, built in and offline). No more
  clicking eyes or dragging dots onto every head; the dots can still be
  fine-tuned and nearby points follow.
- The photo is fitted piece by piece, so eyes, nose, mouth and jaw each land
  on the head's own features instead of one overall stretch.
- Seamless blending: the whole head (ears, neck) takes the photo's skin tone
  and the face blends into it with no visible patch. Darker or lighter
  players than the head being replaced come out in one consistent tone.
- The head's own eyelids are kept so the game's 3D eyeballs fit (Advanced:
  Use the photo's eyes to switch back).
- The cap brim is found automatically (colour-aware, and followed across
  the forehead) so brims and their shadows stay out.
- Photo checks: too small, turned to the side, tilted, hard to read.
- Three presets (Natural, Photo-accurate, Game-like) replace the sliders,
  which move to Advanced; settings are remembered per player. The preview
  shows a cap, which can be switched off.

New in 2.1:
- Fast lists: Players, Game text and the audio banks only draw the rows on
  screen, so all 736 players, all 3,666 strings and every recording are
  listed and scroll instantly. Game text search no longer redraws the page.
- Drag and drop on Rosters & lineups: drag the handle to swap roster slots,
  starters, relievers or batters; drag a roster player onto a rotation,
  bullpen or lineup slot; sign anyone from the new Player pool by dragging
  him onto a roster slot.
- Change history (top bar): every unsaved edit, described in words, with
  Undo to here to step back to any point.
- Crash recovery: unsaved edits are kept as you work (in your user settings
  folder, not the game folder). If the editor or PC closes before you save,
  the next start offers to put them back.

New in 2.0: a new look and layout.
- Dark theme taken from The Bigs 2 cover: night-sky navy, steel blue, chrome
  lettering, red Save button, the coral streak for "you are here".
- The menu is grouped into League, Looks & ballparks, Gameplay, Sound and
  Files & tools. Help is the ? button at the top right.
- Search everything: press Ctrl+K (or /) and type a player, team, ballpark,
  data file or screen name to jump straight there.
- Players has six tabs: Profile, Ratings, Appearance (photo, face, look),
  Voice (name calls), 3D and Advanced (raw bytes). Pitch cards only show in
  full for pitchers.
- Data files open in a code editor with line numbers, colouring and find &
  replace (Ctrl+F).
- Review opens as a panel on the right; messages stack in the corner.
- Built on Web Awesome, Lucide icons, Fuse.js, CodeMirror and tinykeys,
  all bundled inside the exe (no internet needed).

New in 1.13: Photos from the 3D model are framed like the game's own photos
(tighter on the head, turned the same way, camera just below eye level),
with a "Game's framing" button to go back to it. Caps and helmets no longer
show a dark patch where the forehead poked through the front of the cap
(also in the 3D player view). Batting & fielding ratings are star cards
like the pitches. Face from photo also updates the head's bump (normal)
map: the old face's wrinkles and stubble are swapped for detail from the
photo, keeping the nose, eyes, lips and ears.

New in 1.12.1: Face from photo copes with any framing. After loading a
photo you click his two eyes and every dot and both lines are placed for
you at the right size and angle, then the photo zooms to his face. Scroll
to zoom, drag an empty spot to move, double-click (or Whole photo) to fit.

New in 1.12: Face from photo (Face, body & gear, or Textures & faces): load a
front-facing photo, drag 8 dots onto his eyes, nose, mouth and chin, set the
cap and chin lines, and the editor projects the photo onto his 3D head and
writes it into the head_cm layout, matching skin tone and lighting to the
existing texture and fading at the edges. 3D preview before applying; players
with a generic head first copy a similar player's head.

New in 1.11: Make player photos from the 3D model (head and shoulders in his
uniform and cap, transparent background, 256x256 like the game's own renders),
one at a time or for every player without a photo. Mute all now also takes the
slot out of the game's speech tables, so the game treats it like a created
player and plays no name line at all (no more short blip); the recordings are
still silenced as a backup and Back to his own recordings undoes both.

New in 1.10.1: muting works on banks that have no silent recordings of their
own (such as paname.big): the editor adds one short clip of silence in exactly
the form the game uses for its own silent recordings, once, and points the
muted calls at it.

New in 1.10: name calls come straight from the game's speech tables
(data/audio/gasp.big): every player's PA announcer and play-by-play recordings
are listed on Player info with play buttons and the situations they're used in.
"Mute all" silences a reused slot in one click; "make them say" points a slot's
calls at another player's recordings, matched by situation. Announcer & audio
labels every name recording with the player it says.

New in 1.9: Sound mix screen edits data/audio/audiomixer.txt: quick switches
to turn the commentator, PA announcer, hecklers, umpire, organ, music or chants
off in every gameplay situation, and per-situation volume sliders (dB) for
every channel. Muting now points the call at one of the game's own silent
recordings when the bank has them (nothing is added to the file). Organ
ditties are labelled from ditty.txt.

New in 1.8.2: Nationals Park (and any park whose placement nodes are named
"Parent.Child") renders correctly; the field no longer stands on its edge.

New in 1.8.1: Player info has a Play-by-play name line: annoname recordings
labelled with the player's name (or, for a reused slot, the original player's
name) with play and Mute buttons. Known so far: 13429 Ryan Theriot, 13441 Willy
Aybar, 13471 Aramis Ramirez, 13570 Curtis Granderson, 13623 Adam Jones.
These are not numbered in player-ID order, so label others as you find them.

New in 1.8: audio banks are read as the .msf files they are, so annoname and
announce (play-by-play) play properly instead of white noise. Mute now writes
both the bank's own index and cache.big, pointing the call at a short silent
.msf clip added once to the end of the bank (only its index and that clip are
written; a header-only backup lets Restore undo it exactly). Normal maps
(*_nm, e.g. jersey stitching) are shown and edited as standard blue normal
maps and converted back losslessly; before, editing one damaged the whole map.
Cameras: Presets page with camera packs (Classic high, Broadcast, Close,
Wide, TV centre field, No blur). Textures & faces shows faces in 3D, unlit and
still. Ballpark pieces without placement data no longer stand on their edge.

New in 1.7.2: Body type now edits the right byte (0xa7). Earlier versions
changed a face-shape byte instead, so the game kept the old player's build.
Mute a player's PA name call: on Player info (or any cue on Announcer & audio)
press "Mute" and the cue plays a moment of silence taken from the audio bank
itself; only cache.big changes and Unmute puts it back. When a player slot was
renamed, Player info shows who the slot originally belonged to, since that is
the name its call says.

New in 1.7.1: pitchers show all four pitches like the game's Team Setup
screen: the fastball (always first) plus three more, each with its own star
rating (6 = Legendary). The old "Velocity / Control / Movement / Stamina"
fields were really these four star ratings. Fastball can no longer be picked as
an extra pitch by mistake, and a pitch picked twice is flagged.

New in 1.7: Cameras screen edits camera.txt, every camera in the game, with
a live preview from the camera's own position in a 3D ballpark (batter,
catcher, umpire and pitcher stand-ins). "Batting view" moves all four batting
cameras together with presets (higher, broadcast, close-up...) and sliders,
keeping left-handed cameras mirrored. Drag the preview to aim a camera and
scroll to zoom. Stadiums: "Ballpark textures" lists every texture in the park
by kind (ads and signs, field, stands, buildings, sky...); click anything in
the 3D view to find its texture, then edit it, replace it with an image or copy
one from another ballpark, for day and night at once. Cleaner layout and
spacing throughout.

New in 1.6: Power-ups screen edits boosts.txt, what every power-up actually
does (when it applies, who it affects, the effect and its size, once per game)
plus its menu text, and shows how many players use each one; the player's
Power-up group says what his does. 3D ballpark on the Stadiums screen (day and
night, home/centre field/overhead views, PNG). Uniform cards on Teams are
labelled by slot (home, away, alternates; facing left) and stadium pictures by
day/night. New Look & gear fields: left/right arm tattoo and four facial-hair
slots (from the created-player templates in pregen_cps.txt).

New in 1.5: "Review" (also shown when you press Save all) lists every pending
change with a Revert button for each, and warns about problems your edits add
(two teammates with one number, lineups or rotations using players who aren't
on the roster, missing head files...). Player list shows faces, sorts by any
rating and filters by position, bats and throws. 3D player: practice swings
and a browser for every animation in the game. 3D uniform preview on the
Uniforms and Teams screens. Player info finds and plays each player's PA name
call, and music.txt names the songs in the music bank. 1.5.1: profile photos in
the player list and header, MLB teams listed first everywhere, uniform cards
on Teams and stadium pictures on Stadiums.

New in 1.4: watch batting stances and pitching motions on the 3D player (played
from the game's own animations in data/anim/default.big, with the bat), named
dropdowns for stance and motion, a face picker with pictures and a 3D preview
(every player's own face plus the 16 generic faces), picture strips for body
type, helmet, shades and skin template, and "Pin to corner" to keep the 3D
player on screen while you edit. 1.4.1: smoother playback, bat fixes, and the
Players screen split into tabs (Player info / Face, body & gear / 3D player).
1.4.2: fingers grip the bat (from anim/default.big hand tracks) and the bat runs
through both fists. 1.4.3: the bat sits on the left hand's prop exactly as
the game attaches it.

New in 1.2: Announcer & audio. Listen to the announcer's recordings (PA names,
play-by-play, umpire, hecklers...), label them, export WAV, and make a cue play a
different recording (only audio/cache.big changes).

The ATRAC3 and XMA audio decoders (atrac3.js and xma.js inside the app) are ports
of FFmpeg's decoders and are licensed under the GNU LGPL 2.1 or later.
The interface uses Web Awesome (MIT), Lucide icons (ISC), Fuse.js (Apache 2.0),
CodeMirror (MIT), tinykeys (MIT), TanStack Virtual (MIT), SortableJS (MIT)
and face-api with TensorFlow.js (MIT / Apache 2.0); their license notices are kept at the
end of the bundled ui.js.

Install
-------
1. Copy Bigs2Editor.exe into your game folder, for example:
   ...\\rpcs3\\games\\The Bigs 2 BLUS30280\\PS3_GAME\\USRDIR
   (anywhere inside the game folder works; it searches for data\\database\\players.bcd)
2. Double-click it. It opens in its own window (it uses Microsoft Edge, built into Windows 10/11).
   The first time, Windows SmartScreen may say "Windows protected your PC" because the app
   isn't code-signed: click "More info" > "Run anyway".
3. Edit, then press Save all (Ctrl+S). Close the window to quit.
   Restart the game in RPCS3 to see changes.

Safety
------
- Before a game file is overwritten the first time, the original is copied to
  Bigs2Editor_Backups next to the data folder. Restore any file (or everything)
  from "Backups & mods".
- "Backups & mods" can also pack all your changes into a .zip mod to share or
  reinstall later, and install mods made by others.

Files the app creates next to itself: Bigs2Editor.log (diagnostics) and
Bigs2Editor.json (only if you picked the game folder by hand).
'''
with zipfile.ZipFile('build/Bigs2Editor-'+VERSION+'.zip','w',zipfile.ZIP_DEFLATED) as z:
    z.write('build/Bigs2Editor.exe','Bigs2Editor/Bigs2Editor.exe'); z.writestr('Bigs2Editor/README.txt',readme.replace('\n','\r\n'))
print('built', os.path.getsize('build/Bigs2Editor-'+VERSION+'.zip'))
