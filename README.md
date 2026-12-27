# Bengaluru 2027–2057
Needs Node 20.19+ or 22.12+.

    npm install
    npm run dev      # local
    npm run build    # output in dist/

Netlify: import the GitHub repo; netlify.toml sets build and routing. No environment variables yet.

Done: Phase 1 (3D city). Next: Phase 2 (street view, WASD, collision, plot selection, construction).
src/city.ts holds the deterministic layout; give its lots stable IDs for plots.
