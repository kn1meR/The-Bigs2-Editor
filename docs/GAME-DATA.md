# The Bigs 2 (BLUS30280): game data notes

This file collects what has been worked out about the game's files while building Bigs 2 Editor. **Confirmed** means checked in the game (RPCS3). Anything else is a best reading of the data. All containers are little-endian. The readers and writers live in `web/core.js` and reproduce every container byte for byte.

Paths are relative to `PS3_GAME/USRDIR/data/`.

## Players: `database/players.bcd` (214-byte records)

- **Pitches.** The 1st pitch is always a fastball. Bytes `0x2d`/`0x2e`/`0x2f` hold the 2nd, 3rd and 4th pitch type: 0 none, 1 fastball, 2 curve, 3 change, 4 slider, 5 sinker, 6 knuckle, 7 2-seam, 8 cutter, 9 splitter, 10 gyro, 11 fuego, 12 screwball. **Confirmed** against the Team Setup screen.
- `0x99`/`0x9a`/`0x9b`/`0x9c` hold the star rating of the 1st (fastball), 2nd, 3rd and 4th pitch. 6 means "Legendary". **Confirmed.**
- `0x94`–`0x98` hold Power, Contact, Arm, Fielding and Speed, each 0–6.
- **Body type** is byte `0xa7`: 0 Bruiser, 1 Athletic, 2 Stocky, 3 Stout, 4 Average (the game's own order). **Confirmed.** Byte `0xd3` is probably face shape.
- Socks: byte `0xc4` (**confirmed**). Tattoos: `0xa4`/`0xa5` (66 = none). Facial hair: `0xb2`–`0xb5` (30 = none). The tattoo and facial-hair values come from the created-player templates in `pregen_cps.txt`.
- **Power-up:** byte `0x8b` = v, which refers to `boost_v` in `datafile/boosts.txt`.
- The record stores no sound number. Name calls attach to the player ID through the speech tables (next section).

## Speech database: `audio/gasp.big` (how name calls attach to players)

- `gasp.big` holds per-voice tables `<voice>_kwd/_bkt/_sg/_smp/_snt.txt`, plus `rules.txt` and `stmts.txt`.
  - Voices: `pa_a` (PA announcer), `comm` (play-by-play), `chts`, `crwd`, `ditt`, `heck`, `mix`, `musi`, `sfx`, `stfx`, `strx`, `umpi`, `vend`, `enva`, `chan`.
  - Entries are raw text, and the container rebuilds byte for byte.
- `<voice>_bkt.txt` holds buckets `{ bid, sgs=[sound groups], ind=<index keyword> }`.
  - Player keywords: `batterID`, `pitcherID`, `catchingFielderID`, `throwingFielderID`, `taggingFielderID`, `focusRunnerID`, `scoringRunnerID`, `manAtFirstID`/`SecondID`/`ThirdID`, `stealingPlayerID`, `playerOfGameID`, `incomingPlayerID`, `gameIntroFocusPlayer`, `gameOutroFocusPlayer`.
  - Team keywords: `homeTeamID`, `awayTeamID`, `teamAtBatID`, …. Also `stadiumID` and `batterJerseyNumber`.
  - Only `pa_a`, `comm` and `chan` use these keywords. The chants in `chan` aren't player-specific: their samples have no lid.
- `<voice>_sg.txt` holds `{ sid, smp=[sample ids] }`.
- `<voice>_smp.txt` holds `{ id=<recording number>, lid=<keyword value> }`. For player buckets, **lid = player ID**. **Confirmed** on every known anchor (for example 20913 → 4288 Randy Johnson, 13429 → 7670 Theriot).
- **Totals:**
  - PA names: 2,230 recordings for 740 player IDs (2–3 each), all in `paname.big`.
  - Play-by-play names: 4,273 recordings for 709 player IDs (4–5 each), in `annoname.big` and `announce.big`. Each take is used in particular situations.
- **Muting a slot:** set its samples' `lid` to the negative player ID (for example -7373) in `pa_a_smp.txt` and `comm_smp.txt`.
  - No player then matches, so the game treats the slot like a created player and plays no name line at all.
  - The negative value keeps the link restorable.
  - Pointing the cues at silence alone left a short blip in game (**confirmed**).

## Audio banks (`audio/*.big`, `audio/cache.big`)

- Bank entries are named `<number>.msf`. Several banks (`pa`, `music`, `paname`) hold **raw ATRAC3** with no MSF header: 192-byte units per channel, each starting `0xA0`–`0xA3`. The low bits of `cache.big`'s format word give the channel count (low 9 = stereo).
- The game's own silent recordings (for example the first entries of `pa.big`) are units of `0xA2` followed by 191 zero bytes. FFmpeg's ATRAC3 decoder outputs exact silence for them. `paname.big` has no such placeholders, so the editor appends one 0.25 s clip of that form, once.
- Bank index entries are 20 bytes: nameOff, size, offset, 2048, 0.
- `cache.big` uses `$GIB` tables (hash, offset, size, format, 0, size) that mirror the offset and size.
- `cache.big` cue hash is a djb2-xor of the file name: `h = 0; for c in "21357.msf": h = (h * 33) ^ c` (32-bit).
- The game reads the bank's own index as well as `cache.big`, so repointing a cue must change both.
- `music.txt` `mid` and `ditty.txt` `did` are sound numbers in `music.big` and `ditties.big`.
- `audio/audiomixer.txt` is laid out as `cAudioMixerLayer <situation> { cAudioMixerParamMap Volume { channel = "dB" } }`.
  - -100 means off. `damon` is the play-by-play commentator.
  - Gameplay layers: Default, RegularSeason, PostSeason, SpringTraining, MexicoStadium, JapanStadium, HouseThatRuthBuilt.
- `system.big` holds `default.msf` and `.sfx` files. `crowdeng.big` holds the crowd intensity tables (`crwd_hi`, `crwd_low`, `crwd_med`, …).

## Photos: `frontend/photos.big`

- 256×256 DXT5 with a transparent background, named by player ID (for example `P05406.bct`). They are head-and-shoulders renders of the 3D models in cap and jersey.
- **Game framing**, measured from P06401:
  - Cap top about 4% from the top edge.
  - Eyes just below the middle (about 51%).
  - Head turned about 25°, so the brim points to the picture's right.
  - Camera slightly below eye level, so the underside of the brim shows.
  - About 22° vertical field of view.
- The cap brim sits right on the eyebrows, often overlapping them, and lower at the temple on the camera side.

## Heads: `heads/head<hex id>.big` / `.tex`

- `.tex` holds `head_cm` (colour) and `head_nm` (normal map, plain RGB, B ≈ 253). The area hidden under the cap is painted dark. It shows as a dark band above the brows when the head is viewed without a cap.
- `.big` holds the head mesh plus `_TRANSFORMS_` (96-byte records: 32-byte name, 3×4 matrix). These place caps, helmets, eyes, glasses and teeth relative to the head bone.
- The face points toward +Z, and the head UV is used directly (v = texture y). The 3D eyeballs (`leye`/`reye`) sit behind eye openings in the head mesh. That is why painted-on photo eye whites look pasted on, and why *Face from photo* keeps the head's own eyelids by default.
- The forehead pokes slightly through the cap's front panel (head z 0.64 against cap 0.58 at the same height). The editor draws caps and helmets 0.12 units toward the camera so they win.

## Stadium models (`models/stadiums/<code>/`)

- Scene nodes (52 bytes) place shapes `meshX` at node `X`.
- Child nodes can be named `Parent.Child` (Nationals Park: `Dirt_WarnTrack.Grass01`). Match on the last segment and apply the parent chain.

## Textures

- Shirt normal maps (`*_shirt_nm`, DXT5) store X in alpha and Y in green (R = 255, B = 0). The editor converts to and from a standard blue normal map without loss.
- Cap and turtleneck normal maps (DXT1) store X and Y in R and G, with B = 0.
- `frontend/teamunis.big` holds `uni<team><a–d>[_l].bct`. `frontend/festads.big` holds `stad_<id>[_n].bct`.

## Cameras: `datafile/camera.txt`

- Units are feet. Home plate is at the origin, +X runs up the third-base line, +Z up the first-base line, and Y is up.
- Heading is measured from +Z toward +X (45 = centre field). Negative pitch looks down. FOV is in degrees (assumed vertical).

## Other data files (`datafile/`, `controls/`)

- `blc_al.txt` / `blc_nl.txt` (and `blc_al_new.txt`): Big League Challenge mode, as `cFEGMCTeam` tasks with games, innings, scenarios and rewards.
- `hrpb33/50/51/52/63/65.txt`: Home Run Pinball levels (camera positions, batter offsets, FOV).
- `race*.txt`: racing minigame tracks (`cMiniGameTrackGate` positions and types).
- `mchrtris.txt`: swing-zone triangles.
- `cinematics.txt`: maps cutscenes to animation names.
- `filters.txt`: camera and map signal filters.
- `controls/padmap.txt`: controller mapping as `COMMAND_X(BUTTON, trigger, …)`.

## Xbox 360 version

The Xbox 360 release uses the same folder layout under `data/` and the same containers: `.big`/`.tex` archives, `.bcd` databases (same record sizes, big-endian, read unchanged), `globstr.bcs`, the text data files and the `gasp.big` speech tables. Recording numbers match too (for example 20913 is Randy Johnson's PA name call on both). The differences are in the payloads.

### Textures

- The 0x30-byte header starts with version **5** instead of 3. Byte 3 holds flags: bit 1 = **tiled**. Byte 0x0b is bits per pixel.
- Format codes (byte 8): 0 ARGB8888, 1 XRGB8888, 3 RGB565, 8 DXT1, 10 DXT5, 19 RGBA16F (HDR self-illumination maps), **27 DXN** (two-channel normal maps: shirts, pants, turtlenecks, umpires), **28 CTX1** (the Xbox 360's 4-bit two-channel normal map format: caps).
  - Normal maps therefore store X and Y in two channels rather than PS3's DXT5 "X in alpha". The editor decodes them into red/green with blue 0, its existing "rg" normal-map layout.
- The data is in the Xenos GPU's layout:
  - 32-, 16- and 64-bit texels are big-endian values. DXT-style blocks (DXT1/5, DXN, CTX1) have their 16-bit words swapped compared with PC/PS3.
  - Tiled textures are stored in 32×32-block tiles (`GetTiledOffset2D` in Xenia). Linear ones have rows padded to 256 bytes.
  - Each level is padded to 32×32 blocks and 4 KB. Mips use power-of-two sizes and follow the base.
  - Levels of 16 texels or smaller (in either direction) share one packed "mip tail". When the whole texture is that small, the tail is the only storage and is laid out at power-of-two size.
  - These rules (from Xenia's `texture_util.cc`) reproduce the data size of every one of the 30,133 textures in the game. Each decoded mip matches a downscale of the level above it.

### Models

- Vertex layouts are `<shape> D3DVertexDesc <n>` entries in `persistent.big`: Direct3D 9 vertex elements of 12 bytes (`u16 stream, u16 offset, u32 type, u8 method, usage, usage index`, ending with stream 0xff). PS3 uses `GCMVertexDesc`.
  - Types: `0x2a23b9` float3, `0x2c23a5` float2, `0x1a23a6` float4, `0x1a2086` ubyte4n (blend weights), `0x1a2286` ubyte4 (blend indices, bone × 4 as on PS3), `0x182886` D3DCOLOR.
  - Usages: 0 position, 1 blend weight, 2 blend indices, 3 normal, 5 texture coordinate, 6 tangent, 10 colour.
- `<shape> VBHeader` holds 56-byte records per vertex buffer `{name[36], -1, vertex count, stride, 0, 0}`.
- Vertex data is big-endian floats and bytes as on PS3. `RenderStrip` and the draw commands in `CommandBuffer` have the same format as on PS3.

### Audio

- Bank entries are named `<number>.xma`. Each holds **XMA2**: one stream of 1 or 2 channels, made of 2048-byte packets, with no header.
- In `cache.big`'s format word, bit 0 marks XMA (ATRAC3 on PS3). Channels (bits 2–4) and the rate (`>> 5`) are packed the same way. The rates are a few Hz off the real ones (23997, 24010, 48029…), so use the nearest of 24000/32000/44100/48000.
- The last two words of each `cache.big` record differ from PS3. They hold the play region in samples:
  - stereo banks: 384, then the recording's decoded length (exactly FFmpeg's output length);
  - mono banks (`announce`, `annoname`, `heckle`, `vendor`): 0 and 0.
  - When a cue is repointed, these must come from the source recording.
- Silent recordings: `pa.big` and `announce.big` keep some (2048 bytes, they decode to zeros). `paname.big` and `annoname.big` have none, so muting adds one 2048-byte packet of frames without coefficients (`XMA.silence`). Its unused end carries the `B2ESILENCE` marker.
- The speech tables in `gasp.big` are the same text format. Negating a `lid` mutes a name call here too.
