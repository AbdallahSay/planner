# Planner

A personal planner for 2027 that runs as a plain static site. There is no server and no build step.

## What is saved, and where

Everything you write stays in your browser. Settings has a backup file, and an optional sync through a **private** GitHub repository of yours. Nothing you write goes into this repository.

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

`.github/workflows/site.yml` publishes the site, and every half hour it refreshes `feeds.json`, for the sources a browser may not read directly.

GitHub pauses scheduled workflows in a public repository after 60 days without a commit. If the news stops updating, open **Actions**, choose **Site** and turn it on again.

## Run it on your computer

```
python3 -m http.server 8000
```

## Credits

Dhikr recordings: Hamad Al-Durayhim, from [Islamic-Pro-azkar-API](https://github.com/YousefAsalya/Islamic-Pro-azkar-API) (MIT). Fonts: Amiri, Amiri Quran, Figtree, Readex Pro, Young Serif (SIL Open Font License).
