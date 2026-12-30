# Planner

A personal planner for 2027 that runs as a plain static site. There is no server and no build step.

## What is saved, and where

Everything you write stays in your browser. Settings has a backup file, and an optional sync through a **private** GitHub repository of yours. Nothing you write goes into this repository.

## Together

Two people can plan next to each other. Each planner stays on its own device. The only things shared are which section is open right now, and messages. Both are encrypted in the browser with a key that travels only in the invite link, after the `#`, so neither GitHub nor Firebase can read them. The security rules for the database are in `js/together.js` (`US_RULES`), and the Together page copies them for you.

Message notifications reach a closed planner with standard Web Push. The sender's browser encrypts and signs each one, and a small Cloudflare Worker of yours passes it on, because push services refuse requests made straight from a web page. The worker stores nothing and cannot read messages. Its code is in `js/push.js` (`RELAY`), and the Together page copies it for you. On iPhone and iPad this works only after adding the planner to the Home Screen.

## Without internet

After the first visit the planner opens offline, with the whole Quran text, the adhkar and their recordings. Recitations are large, so each surah is downloaded only when you ask, from the mushaf or a reciter's page. Files stay in the browser of that device.

## Where the information comes from

| Part | Source |
| --- | --- |
| Weather, city search | Open-Meteo |
| City name from location | BigDataCloud |
| Prayer times, Hijri date | Worked out in the browser |
| Ayah by ayah recitation | EveryAyah |
| Reciters, riwayat, radio | mp3quran.net |
| Rare recitations | Internet Archive |
| Dhikr audio | Hisn al-Muslim, in `audio/` |
| Matches | ESPN, TheSportsDB |
| News | Google News, Hacker News, DEV |
| Videos | YouTube channel feeds |
| Films | Cinemeta |
| Calendar | Google Calendar, with your own client ID |
| Together | A Firebase Realtime Database that belongs to the two of you |
| Message notifications | Your own Cloudflare Worker and the browser's push service |

`.github/workflows/site.yml` publishes the site, and every half hour it refreshes `feeds.json`, for the sources a browser may not read directly.

GitHub pauses scheduled workflows in a public repository after 60 days without a commit. If the news stops updating, open **Actions**, choose **Site** and turn it on again.

## Run it on your computer

```
python3 -m http.server 8000
```

## Credits

Dhikr recordings: Hamad Al-Durayhim, from [Islamic-Pro-azkar-API](https://github.com/YousefAsalya/Islamic-Pro-azkar-API) (MIT). Fonts: Amiri, Amiri Quran, Figtree, Readex Pro, Young Serif (SIL Open Font License).
