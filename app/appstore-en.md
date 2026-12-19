# Smartphone Empire – the English App Store page (en-US, primary language)

Read by `node app/tools/asc-app.mjs` (the code blocks under each bold heading). The Swedish page is
`app/appstore.md` (name Mobilfabriken). Carl 2026-11-24: English name **Smartphone Empire** – "smartphone"
in the name and "tycoon" in the subtitle, so a search for "smartphone tycoon" finds the app without copying
the name of the existing Smartphone Tycoon series. Carl 2026-11-25: two apps with a clean split – this app is
the phone game only (from 2007); the console game becomes its own app, Console Empire, later.

**Name** (max 30)
```
Smartphone Empire: Tycoon
```

**Subtitle** (max 30)
```
Phone Business Simulator
```

**Promotional Text** (max 170)
```
New: a daily challenge with rewards every day and Game Center leaderboards. Start a phone company in a garage in 2007 and grow it into a tech empire by 2035.
```

**Description** (max 4,000)
```
Start a phone company in a garage on January 1, 2007 – with $200,000 and two people – and grow it into a tech empire.

DESIGN YOUR PHONES
Thirteen steps: screen, cameras, chip, memory, battery, network, software, materials, colors, finish and logo. Your phone is shown in real 3D, updates as you change it, and can be spun around with your finger.

BUILD AND LAUNCH
Your team builds the phone – blue dots of quality, red bugs to fix. Pick an ad campaign, order the first batch and launch it at a show where the critics give their scores.

SELL WEEK BY WEEK
Watch sales, cut the price, go viral, release update 1.1 – and keep an eye on the rivals who launch new models every year. The holiday rush, the financial crisis and the chip shortage all hit.

RESEARCH 2007–2035
A technology tree with 189 inventions, year by year: touch screens, apps, selfie cameras, 5G, foldables – and then invented future tech like rollable screens, 6G, quantum chips and graphene batteries. New devices too – tablets, laptops, smartwatches and earbuds.

GROW THE COMPANY
Hire researchers and bug fixers, keep morale up and furnish the office with sixty pieces of furniture. Move from the garage to a small office, an office floor, a studio and a headquarters. Conquer Europe, America and Asia.

NEW EVERY DAY
The daily challenge pays out money and research points. Climb the Game Center leaderboards for best review score, phones sold and fastest to headquarters. Open your own stores in nine cities – a mall, a high street or a flagship store – and watch the queue on launch day. Pick a cheap, good or premium supplier, and meet rival CEOs who challenge you to a duel when you launch in the same week.

Play in 15 languages: English, Swedish, Spanish, German, French, Polish, Italian, Portuguese, Dutch, Norwegian, Danish, Indonesian, Turkish, Vietnamese and Arabic.

Pixel art, a guide named Mio who shows you the ropes, 38 goals, daily gifts and a museum of every phone you have made. No accounts and no ads. The game saves on your device and works offline. Optional purchases in the shop: investors, research packs, the Gold Pack, Supporter and the Starter Pack.
```

**Keywords** (max 100, commas without spaces – words already in the name and subtitle are indexed anyway)
```
mobile,cell,startup,company,ceo,entrepreneur,inventor,tech,pixel,retro,strategy,manager,leaderboard
```

**What's New** (max 500)
```
THE FUTURE – CHAPTER 2
• Ten new future goals after headquarters, 2027–2035
• Three new rivals: NOVA AI, ORBITA and ZENITH
• Six future finishes to collect – and a secret one
• Office pets: cat, dog, aquarium, robot dog and holo cat
• New world events, tools and features in research
• Achievements in Game Center
• New purchase: Future Pack
```

**Support URL**
```
https://8bitcat.github.io/mobilfabriken/support.html
```

**Marketing URL**
```
https://8bitcat.github.io/mobilfabriken/
```

**Notes** (App Review, English)
```
Smartphone Empire (Mobilfabriken in Swedish) is a single-player pixel-art tycoon game available in 15 languages. You start a phone company in a garage in 2007, design smartphones (shown in real-time 3D), build and launch them, research new technology year by year and grow from a garage to a headquarters.

How to play: tap NEW COMPANY, type a company name and follow the in-game guide Mio (13 steps). Landscape only. The language follows the device; MENU → LANGUAGE switches between the 15 languages.

In-app purchases: MENU (top right) → SHOP. Investor, Big Investor and Research Pack are consumables that add in-game cash or research points to the open company; the exact amount is shown before purchase. Gold Pack unlocks six cosmetic finishes; Supporter unlocks 16× game speed. RESTORE restores the non-consumables. Nothing is random.

Earlier versions: MORE GAMES (start screen) opens our other apps' App Store pages; the rating prompt uses SKStoreReviewController after a successful launch show, at most once every 120 days. Deep links: smartphoneempire://julhandel (design studio), smartphoneempire://flerspel (MORE GAMES).

Notifications are optional: after the first launch the game asks in its own dialog, and only a YES shows the iOS prompt. Local reminders are scheduled on the device; push is used only when a friend launches a product or a game update arrives, never for ads. Friends: COMPANY → FRIENDS shows a six-character code; INVITE A FRIEND shares https://empire.8bitcat.io/k/CODE; smartphoneempire://kompis opens the screen.

New in 1.4: Game Center leaderboards (best review score, phones sold, fastest to headquarters). The game asks to sign in to Game Center only after the first product launch; MENU → LEADERBOARDS then opens Game Center. Scores are sent with GameKit only; nothing else is shared. A new consumable, Starter Pack, is shown once as an offer card after the first launch show (tap TO THE OFFICE after the show) and for 48 hours as the top row in MENU → SHOP; the contents (cash, research points, the gold finish) are shown before purchase. Also new: a daily challenge (button above the office panel), own stores (COMPANY → STORES), a supplier choice on launch day, rival CEO duels and research up to 2035. The app does not use Game Center for multiplayer or chat.

New in 1.5 (The Future – Chapter 2): after the headquarters the game continues 2027–2035 with ten future goals, three new rivals, new world events, office pets and six cosmetic future finishes. Nine Game Center achievements are reported with GameKit (GKAchievement) when the player reaches them; nothing else is shared. A new non-consumable, Future Pack, unlocks the six future finishes in every company: open GIFTS (gift button in the top bar) and tap the row FUTURE FINISHES 0 OF 6 – the shop opens with FUTURE PACK as the top row. The contents are shown before purchase. RESTORE restores it. Nothing is random. Deep link for the in-app event The Future: Chapter 2: smartphoneempire://kontor opens the newest company's office.

The app has no accounts of its own (Game Center is optional) and no ads. It sends anonymous usage statistics (a random app-generated ID, days used, game version and named game steps such as tutorial finished) to our own server stats.8bitcat.io (declared as Product Interaction and Device ID for Analytics, not linked to the user, no tracking). The game saves to local storage on the device and runs offline (three.js is bundled). Network use: StoreKit, an optional check for new game content on GitHub Pages, and our small server empire.8bitcat.io (Cloudflare) for the optional friends feature and push tokens. It stores only the in-game company name, a random code and in-game numbers; no names, e-mail, accounts or locations (declared as Gameplay Content, not linked to the user). All rival companies and products are invented names; no real logos or artwork are used.

Contact: hello@8bitcat.io
```
