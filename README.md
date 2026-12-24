# RESE CUITE SALOON — Gujarati salon game

## Online multiplayer + voice
This build includes a **two-player private room** using Supabase Realtime for player-position sync and WebRTC for live microphone audio.

### Required one-time setup
1. Create a Supabase project.
2. In Supabase → Authentication → Providers, enable **Google** and configure Google OAuth credentials.
3. In Authentication → URL Configuration, add your Vercel URL to Site URL and Redirect URLs.
4. In Project Settings → API, copy the Project URL and public anon/publishable key.
5. Copy `js/config.example.js` to `js/config.js` and fill those two values. Never use the service-role key in browser code.
6. In Supabase → Database → Replication/Realtime, ensure Realtime is enabled for Broadcast and Presence (the app uses private room channels with Presence/Broadcast).
7. Deploy the folder contents to the GitHub repository root and redeploy on Vercel.

### How two people join
1. Both players open the deployed game and choose a name.
2. Both open ☰ → Friend room.
3. Both click Google login (each with their own Google account).
4. Both enter the **same room code**, for example `SURAT2026`, and click “Join / Create room”.
5. Both click “🎙 Mic on” and allow microphone access. Use headphones to avoid echo.

Room is limited to **two players**. Multiplayer positions use Supabase Realtime. Voice uses browser WebRTC with Google's public STUN server; some mobile/carrier/corporate networks require a TURN relay, which must be configured for reliable voice on every network. Mic requires HTTPS and user permission.

## Deploy
Upload the contents of `Rese_Cuite_Saloon` to the root of your GitHub repository (so `index.html` is at root), commit, and redeploy on Vercel. Hard refresh with Ctrl+Shift+R.

## Local run
Run `python -m http.server 8000` in this folder and open `http://localhost:8000`. Do not open index.html directly as a file. Internet is required for Three.js and Supabase CDN.

## Controls
PC: WASD / arrow keys move; E interacts; 1–4 choose tools; click customer during cutting. Phone: on-screen D-pad and E button.
