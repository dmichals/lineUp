# LineUp — GPS Race Start Timer

A sailboat race start timer that runs in any modern browser — no install,
no account. Mark the PIN and RC ends of the start line with GPS and LineUp
shows your distance to the line, burn time, target speed, true wind
direction, and which end is favored.

**Live app:** https://dmichals.github.io/lineUp/
**Instructions:** https://dmichals.github.io/lineUp/instructions.html

## Features

- 5- and 3-minute countdown sequences with SYNC / RESYNC and a full beep
  schedule (free forever, with SOG/COG display)
- GPS start-line geometry: signed distance to the PIN–RC segment (with OCS
  and beyond-the-end indication), favored end and bias
- Burn time and target speed from closing velocity toward the line
- True wind direction by head-to-wind capture or manual entry
- Accuracy-weighted averaged PIN/RC marks with a poor-fix warning
- Race state (marks, wind, mode, running timer) survives a refresh
- Installable offline PWA: after one online visit it reloads with no signal
- Free trial: 10 start sequences using Pro features, then a one-time
  $14.99 unlock (countdown timer and beeps stay free)

## Running locally

No build step. Serve the folder with any static server, e.g.:

```sh
python3 -m http.server 8000
# then open http://localhost:8000/app.html
```

GPS requires a secure context (HTTPS or localhost) and location permission.
On iOS, use Safari — Chrome on iOS does not expose the Geolocation API.

## Tests

Pure geometry, trial/state, and GPS-averaging logic lives in marked sections
of `app.html` and is covered by dependency-free Node tests:

```sh
node --test
```

## Layout

| File | Purpose |
| --- | --- |
| `index.html` | Landing page |
| `app.html` | The timer app (single file) |
| `instructions.html` | User instructions and FAQ |
| `manifest.webmanifest`, `icon.svg`, `sw.js` | Offline PWA support |
| `tests/` | `node:test` suites |
| `admin.html` | Owner-only unlock-code generator (see issue #2) |

## License

No license has been granted yet — all rights reserved. Open an issue if
you'd like to reuse part of this.
