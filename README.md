# World Clock 🌍

Live time in cities around the world, updating every second.

## Features

- 11 default cities from Ho Chi Minh City to Los Angeles, plus UTC
- Each city shows the time, date, UTC offset and how far ahead/behind your own clock it is
- Day/night styling per city (☀️ / 🌙) and a count of cities currently in daytime
- Search/filter, add any IANA time zone, remove cities, reset the list — saved in localStorage
- 12-hour / 24-hour toggle and a copy-all-times button
- Daylight-saving handled by the browser's built-in time-zone data; nothing is uploaded

## Run it

Open `index.html` in any browser, or serve the folder:

```bash
python3 -m http.server 8000
```

Then visit http://localhost:8000 — no build step, no account.
