# DAN Bus Simulator — Northbound
Daniyal Channa • 1.0 • AI-assisted game development project

Drive a coach through five terminals on a condensed, fictional 2.88 km road inspired by Karachi, Sukkur, Multan, Lahore and Islamabad. This is a simulator prototype with lane assistance, simplified passengers and collisions. The cities and distances are stylized.

## Pehli trip
START TRIP dabao, phir DOORS dabao. Jab 18/40 passengers nazar aayen to GAS daba kar rakho. Left lanes mein raho. Har terminal par bus rok kar DOORS phir dabao. Agar stop miss ho jaaye to RESET TO LANE dabao. Slow device par HD ko tap karke ULTRA aur phir ECO select karo.

| Action | Keyboard |
| --- | --- |
| Steer | A / D or left / right |
| Accelerate and brake | W / S or up / down |
| Doors | E |
| View | C |
| Horn | Space |
| Pause or resume | P or Escape |
| Recover | R |

Full trip fare is Rs 13,800. Each passenger pays 120 per leg. Score is fare plus 3,000 minus 5 per second and 500 per impact or recovery, with a minimum of zero. The road automatically follows curves. Left lanes have terminal braking assistance.

## Run
Open public/index.html directly for offline play. Use an up-to-date WebGL 2 browser. Android uses the same controls in an offline, hardware-accelerated WebView. Android 8+ and a current System WebView with WebGL 2 are required.

For the full stack, use Node 24. Run npm start and visit http://127.0.0.1:3000. The prebuilt game and SQLite server need no package installation. Run node test.mjs for API tests. For source changes run npm install, then npm run build. TypeScript is transpiled using esbuild. The prebuilt HTML embeds Three.js and the texture assets.

## Deploy
For the simplest Vercel deployment upload only the contents of public, with index.html at repository root. This mode stores results on the device.

For the full web project upload the extracted source folders and files together to a new GitHub repository. Keep package.json, vercel.json and server.mjs at the root. Import the repository in Vercel, Node 24, preset Other. The build outputs public. Configure TURSO_DATABASE_URL and TURSO_AUTH_TOKEN as server-side environment variables for persistent hosted storage. Never place credentials in public or commit them. The serverless handler uses the Turso HTTP pipeline. Without those credentials on Vercel the API returns 503 and the game still saves locally. The hosted integration needs testing with your own database.

GET /api/trips/{driver} returns totals and the best score. POST accepts an integer run identifier, seconds and damage. Each browser profile gets a random 32-character hex driver ID. Local SQLite defaults to bus.sqlite and accepts DB_PATH. Offline trips stay local. There are no logins or anti-cheat checks. This API is for demo use. Add authentication and rate limits before opening a shared competitive service.

## Graphics keywords and techniques
- Clearcoat flake shader and real-time reflections on the coach, using periodically refreshed cube maps.
- Photoscanned assets, asphalt normal maps and parallax occlusion mapping in HD and Ultra.
- Two cascaded shadow maps, atmospheric fog, volumetric clouds, God rays, procedural foliage and a procedural city.
- Ocean wave spectrum and screen-space water reflections on the coastal stretch.
- Heat haze distortion, per-object motion blur approximation and volumetric tire smoke under heavy braking.
- Ultra adds screen-space ambient occlusion, edge filtering and bloom. Resolution caps are 800, 1280 and 1920 pixels on the long axis. Performance depends on the GPU.

## Android test build
The android folder contains the Java WebView wrapper, XML manifest and icon, and local build script. From android/ run bash build.sh in a clean directory with JDK 21, keytool, Python, OpenSSL, Android SDK aapt2 and android.jar, Eclipse ecj.jar, r8.jar and apksig as sign.jar beside the script. This creates a new local test signature. The distributed test APK has a different private key. Use your own persistent signing key for release builds.

## Credits
Based on graphics routines from Daniyal's DAN Drive project. Three.js r170 under MIT, see THREE-LICENSE.txt. CC0 assets from Poly Haven include Asphalt 04 (https://polyhaven.com/a/asphalt_04) and Rock 07 (https://polyhaven.com/a/rock_07).
