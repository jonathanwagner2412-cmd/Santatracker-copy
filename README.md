# Santa Tracker

Run `python3 -m http.server 8000` from this folder and open http://localhost:8000.
Choose **Preview trip** and drag the slider to inspect the simulated journey.
Run `node --test` with Node 20 or later. No dependencies are required.

The fictional trip leaves the North Pole on December 24 at 10:00 UTC
and returns 26 hours later. Each of 15 cities receives one million gifts
over ten minutes. Totals reset on January 1 UTC.

Import `track(epochMilliseconds)` from `tracker.mjs` for a snapshot.
It defaults to the device clock. During flight, current is the last stop.
Remaining time is in milliseconds until launch, arrival or departure.
Coordinates are decimal degrees. Edit the itinerary in ascending hour order,
leaving more than ten minutes between arrivals.
