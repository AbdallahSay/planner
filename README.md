# Planner

A personal planner for 2027 that runs as a plain static site. There is no server and no build step.

## What is saved, and where

Everything you write stays in your browser. Settings has a backup file, and an optional sync through a **private** GitHub repository of yours. Nothing you write goes into this repository.

## Together

Two people can plan next to each other. Each planner stays on its own device. The only things shared are which section is open right now, and messages. Both are encrypted in the browser with a key that travels only in the invite link, after the `#`, so neither GitHub nor Firebase can read them. The security rules for the database are in `js/together.js` (`US_RULES`), and the Together page copies them for you.

## Notifications

Message notifications and prayer reminders reach a closed planner with standard Web Push, through one small Cloudflare Worker of yours (`worker/`). [Set it up](https://deploy.workers.cloudflare.com/?url=https://github.com/AbdallahSay/planner/tree/main/worker) once, then paste its address in the planner.

- **Messages:** the sender's browser encrypts and signs each one, and the worker passes it on, because push services refuse requests made straight from a web page.
- **Prayer reminders:** each device leaves the next 90 days of prayer times with the worker, with a ready-encrypted note for each prayer. The worker checks the list every minute. The planner renews it whenever it opens, or when the place changes. A calendar file with a year of times is there too, for alerts with no internet.

On iPhone and iPad this works only after adding the planner to the Home Screen. If your site has another address, change `SITE` in `worker/wrangler.jsonc`.

## The adhan

The adhan plays by itself at prayer time while the planner is open. Browsers do not let a closed site play its own sound, so a reminder arrives with the phone's notification sound, and pressing it opens the planner and starts the adhan.

`audio/adhan.mp3` and `audio/adhan-fajr.mp3` are recited by Mishary Rashid Alafasy and come from [AlAdhan / Islamic Network](https://aladhan.com/download-adhans), through [OpenAthan](https://github.com/OpenAthan-Project/athan-audio/blob/HEAD/CREDITS.md), under the provider's [permission](https://community.islamic.network/d/255-permission-to-bundle-an-adhan-audio-file-in-our-android-app-nurafiq) for free apps without ads or purchases. Copyright stays with its holders. The other muezzins are played from [Kiwifu/adhan-mp3](https://github.com/Kiwifu/adhan-mp3) and are not copied here.

## The adhkar aloud

The morning and evening adhkar play from start to end, recited by Muhammad Jibril, Mishary Alafasy, Faris Abbad or Salman Al-Otaibi. The recordings are played from [archive.org](https://archive.org/details/adkar-Morning-Evening) and are not copied here. The one you play is then kept on your device, about 10 MB for a full recording.

The sleep adhkar are recited by [Maher Al-Muaiqly](https://archive.org/details/Moath_a4_hotmail_20131010_2225), [Saad Al-Ghamdi](https://archive.org/details/soso_376) or Mishary Alafasy, in the same way. The adhkar after prayer play from `audio/`, then the verses by the reciter chosen in the mushaf.

## Without internet

After the first visit the planner opens offline, with the whole Quran text, the adhkar and their recordings. Recitations are large, so each surah is downloaded only when you ask, from the mushaf or a reciter's page. Files stay in the browser of that device. News, films, scores and weather show the last copy they had.

The planner only plays recordings. It has no computer voice, so a hadith or dhikr without a recording has no listen button.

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
| Message notifications and prayer reminders | Your own Cloudflare Worker and the browser's push service |

`.github/workflows/site.yml` publishes the site, and every half hour it refreshes `feeds.json`, for the sources a browser may not read directly.

GitHub pauses scheduled workflows in a public repository after 60 days without a commit. If the news stops updating, open **Actions**, choose **Site** and turn it on again.

## Run it on your computer

```
python3 -m http.server 8000
```

## Credits

Dhikr recordings: Hamad Al-Durayhim, from [Islamic-Pro-azkar-API](https://github.com/YousefAsalya/Islamic-Pro-azkar-API) (MIT). Fonts: Amiri, Amiri Quran, Figtree, Readex Pro, Young Serif (SIL Open Font License).
