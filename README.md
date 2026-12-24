# RESE CUITE SALOON — Gujarati 3D web game

A playable browser-game prototype for Daksh & Krupal's desi Surat salon. Includes a procedural 3D salon, customer queue, Gujarati dialogue with browser speech synthesis, hair-service selection, keyboard/mouse/touch controls, money/ratings, snacks/tea/phone/home actions, local autosave, and optional Supabase Google sign-in + friend-room signaling/voice-chat foundation.

## Run it

This uses ES modules and Three.js, so open it through a local web server (not by double-clicking `index.html`).

1. Unzip the folder.
2. In the folder, run `python -m http.server 8000` (or use VS Code Live Server).
3. Open `http://localhost:8000`.
4. Select PC or phone controls, choose Barber or Customer, and enter the salon.

Internet is needed for the Three.js CDN and Google Fonts. Gujarati voice availability depends on the browser/OS; when no Gujarati voice exists, the browser may use Hindi or its default voice.

## Controls

- PC: WASD / arrow keys to move; E to talk/interact; mouse click a customer/head during a haircut; keys 1–4 select scissors, clipper, comb and razor; Esc closes menus.
- Phone: on-screen D-pad and E button. Rotate/inspect with touch/mouse; tap a customer during haircut.
- Choose a service, select a tool, then click/tap the customer several times or press E to finish.

## Supabase setup (optional)

1. Create a project at https://supabase.com/.
2. In Authentication → Providers, enable Google. Add your local and deployed site URLs to Authentication → URL Configuration and Google OAuth redirect settings.
3. Open SQL Editor and run `supabase-schema.sql`.
4. Copy `js/config.example.js` to `js/config.js`, then fill `SUPABASE_URL` and the anon/publishable key from Project Settings → API.
5. Deploy the folder to Vercel/Netlify. Add your deployed domain to Supabase redirect URLs.
6. In Realtime settings, make sure Broadcast is enabled. Sign in with Google, enter your friend's user UID, and invite them.

**Security:** only put the Supabase project URL and public anon/publishable key in the browser. Never put a service-role key in this project. Review RLS policies before production.

## Important prototype notes

This is a playable vertical-slice/prototype, not a finished commercial multiplayer title. The salon and characters are built from procedural 3D shapes rather than scanned realistic human models. Local progress is saved in the browser. The SQL creates profile/friendship tables, while this prototype's realtime invite/voice signaling is a foundation: both players must join compatible room sessions, and production-grade friend search, invitation acceptance, reconnect handling, TURN relay, synchronized world state, and cloud profile persistence still need implementation/testing. WebRTC microphone access requires HTTPS (localhost is allowed). A reliable public voice service should configure TURN servers; Google STUN alone is not sufficient for every network.

## Project structure

- `index.html` — UI and game screens
- `style.css` — responsive dark green glass-inspired styling
- `js/game.js` — Three.js world, interactions, Gujarati dialogue, local save and optional Supabase/WebRTC hooks
- `js/config.example.js` — Supabase config template
- `supabase-schema.sql` — database tables and RLS policies
