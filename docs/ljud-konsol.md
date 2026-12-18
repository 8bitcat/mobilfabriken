# Console Empires ljudeffekter (0.19.0, 18 dec 2026)

Carl via Kontrolltornet: «Gör om ALLA ljudeffekter med vår lokala AI för Console Empire». Stable Audio Open 1.0 lokalt
(`D:\GamesProjects\ai-ljud\gen_cek_sfx.py`, grafikkortets kö gpu:70), 3 tagningar per ljud. Bästa tagningen valdes av
`cek_valj.py`: 6 × CLAP-likhet med beskrivningen − 4 × AST-sannolikhet för tal + längd/tystnad. Avtal valdes för hand
(tagning 3:s andra slag). Nivåerna (VOL_K i js/core/ljud.js) ger samma högsta ljudstyrka i spelet: stora −26,9 LUFS,
mynt/fel −30,9, tickljuden −38,3. Smartphone Empire behåller audio/sfx. Musiken är orörd.

| Ljud | Tagning | CLAP | Längd | VOL_K | Beskrivning |
|---|---|---|---|---|---|
| arkad | 2 | 0.14 | 1.60 s | 0.382 | Arcade cabinet coin insert, metal coin dropping into the slot followed by a short bright 8-bit start jingle |
| avtal | 3 | 0.18 | 0.31 s | 0.672 | Firm handshake clap followed by a quick pen signature on paper and a bright positive chime, business deal closed, short |
| banner | 2 | 0.30 | 0.93 s | 0.124 | Short two note news alert chime, bright synth ding dong, retro television news flash |
| bugg | 1 | 0.65 | 0.07 s | 0.189 | Short glitchy 8-bit electronic zap, a buzzing circuit board glitch, low sawtooth blip, very short, isolated |
| butik | 1 | 0.32 | 1.20 s | 0.163 | Shop door bell ding with a soft bright chime, entering a retro video game store, short |
| eld | 1 | 0.29 | 1.57 s | 0.205 | Quick whoosh of a flame igniting followed by a fast rising 8-bit arpeggio, power up, energetic, short |
| fanfar | 3 | 0.54 | 2.60 s | 0.217 | Short triumphant retro synth brass fanfare for a video game console launch on stage, 1980s, ends on a major chord |
| fel | 3 | 0.51 | 0.21 s | 0.115 | Short 8-bit video game console error buzz, two low descending square wave blips, action denied, dry, isolated |
| flytt | 3 | 0.39 | 1.57 s | 0.158 | Celebratory rising chiptune fanfare arpeggio with a cheerful small crowd ahh, moving into a new office, short |
| forskning | 1 | 0.41 | 0.71 s | 0.22 | Short bright electronic discovery chime, rising FM synthesizer arpeggio with a soft sparkle, 1980s computer, new technology invented |
| gala | 1 | 0.41 | 1.87 s | 0.189 | Award ceremony winner announcement, short bright brass hit followed by audience applause, glamorous, short |
| jingel | 1 | 0.47 | 1.65 s | 0.208 | Short catchy upbeat 1980s video game TV commercial jingle, chiptune melody with bells, cheerful sting |
| jubel | 2 | 0.46 | 2.60 s | 0.179 | Excited crowd cheering and clapping at a video game console launch event, whistles, short burst |
| kaching | 2 | 0.24 | 1.20 s | 0.62 | Retro cash register cha-ching with a bright bell and coins dropping in the drawer, close up, short, dry |
| klar | 1 | 0.51 | 1.20 s | 0.122 | Short happy chiptune task complete jingle, three rising square wave notes, 8-bit game console, clean |
| klick | 3 | 0.64 | 0.15 s | 0.27 | Single short chunky plastic button press of a 1980s video game console controller, crisp tactile click, close up, dry, isolated |
| knack | 2 | 0.59 | 0.76 s | 0.46 | Three knocks on a wooden office door, knock knock knock, close up, dry, short |
| mal | 1 | 0.50 | 2.20 s | 0.23 | Short triumphant 8-bit video game victory jingle, fast rising chiptune arpeggio ending on a bright major chord |
| massa | 2 | 0.42 | 2.40 s | 0.144 | Busy video game trade show hall, crowd chatter and arcade machine beeps, bright announcement chime, short |
| mynt | 1 | 0.59 | 0.50 s | 0.061 | Single bright 8-bit arcade coin pickup sound, two quick rising square wave notes, short, dry |
| nat | 1 | 0.57 | 2.30 s | 0.096 | Retro dial-up modem connecting, short handshake screech and beeps, 1990s internet, close up |
| nyar | 2 | 0.54 | 3.05 s | 1.0 | New year fireworks, rockets whistling up and popping with crackling sparkles, a few bursts, outdoor |
| nytt | 3 | 0.33 | 1.16 s | 0.205 | Magical sparkling 8-bit shimmer with ascending bell chimes, something new unlocked, short |
| pip | 3 | 0.53 | 0.20 s | 0.043 | Single short clean 8-bit square wave confirm beep, retro home video game console menu, dry, isolated |
| prick | 1 | 0.63 | 0.07 s | 0.064 | Tiny soft high 8-bit tick, one very short pulse wave blip, subtle game console feedback, dry, isolated |
| retro | 2 | 0.18 | 0.37 s | 0.29 | Game cartridge clicking into a retro video game console, power switch, then a short 8-bit boot chime |
| rival | 2 | 0.27 | 1.53 s | 0.183 | Short ominous descending synth brass sting, a rival console company makes a move, dramatic 8-bit villain sting |
| slim | 1 | 0.34 | 0.68 s | 0.173 | Sleek new product reveal, smooth airy whoosh with a soft shiny synth sparkle, short, clean |
| tomat | 3 | 0.24 | 1.40 s | 0.434 | Comedic cartoon tomato splat on a stage followed by a short sad descending trombone wah wah |
| trumvirvel | 2 | 0.45 | 2.16 s | 0.345 | Snare drum roll building tension before a big reveal on stage, two seconds crescendo, no ending hit, dry |
