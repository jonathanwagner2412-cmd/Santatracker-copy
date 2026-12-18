# Santa Tracker

Run `python3 -m http.server 8000` from this folder and open http://localhost:8000.
Choose **Track Santa** and then **Preview trip** and drag the slider to inspect the simulated journey.
Run `node --test` with Node 20 or later. No dependencies are required.

The fictional trip leaves the North Pole on December 24 at 10:00 UTC
and returns 26 hours later. Each of 15 cities receives one million gifts
over ten minutes. Totals reset on January 1 UTC.

Import `track(epochMilliseconds)` from `tracker.mjs` for a snapshot.
It defaults to the device clock. During flight, current is the last stop.
Remaining time is in milliseconds until launch, arrival or departure.
Coordinates are decimal degrees. Edit the itinerary in ascending hour order,
leaving more than ten minutes between arrivals.

## Game room

- Arcade includes Gift Catch, Penguin Dash, Sleigh Hop and Star Tap.
- Puzzle includes Tree Lights, Snow Shuffle, Candy Sort and Frosty Three.
- Memory includes Cookie Pairs, Bell Echo, Lost Gifts and Santa Says.

Select a card for controls. Scores are saved in local browser storage.
The music note toggles sound effects. Closing a game ends the current round.

With the local server running, use `python3 tests/browser.py` for the
optional browser checks. These require Python Playwright and Chromium.
The site itself needs no build step.

## Credits

The numbered SVG icons are [Twemoji 14.0.2](https://github.com/twitter/twemoji)
by Twitter and other contributors, licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
Fredoka is distributed under the [SIL Open Font License](art/OFL.txt).
