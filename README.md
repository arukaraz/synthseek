# Synthseek

![License](https://img.shields.io/github/license/arukaraz/synthseek)
![GitHub last commit](https://img.shields.io/github/last-commit/arukaraz/synthseek)
![GitHub stars](https://img.shields.io/github/stars/arukaraz/synthseek)
![GitHub Sponsors](https://img.shields.io/github/sponsors/arukaraz)
![Codecov](https://img.shields.io/codecov/c/github/arukaraz/synthseek)

Self-hosted, multi-user music library automation.

Synthseek searches across music providers, downloads through the sources you enable, checks that what arrived is what you asked for, and keeps your library organized afterwards.

**[Website](https://synthseek.dev) · [Documentation](https://docs.synthseek.dev) · [Patch notes](https://docs.synthseek.dev/patch-notes/)**

<p align="center"><img src=".github/assets/discover.webp" alt="The Discover board, opening on what is trending" /></p>

## Why Synthseek

- **No API keys to get started.** The catalog is provider-agnostic and runs on Deezer by default, so a first run needs nothing you have to register for.
- **Seven download sources, and you decide the order.** Peer-to-peer, Usenet, torrent, another Subsonic server, and fallbacks to YouTube, SoundCloud and the Internet Archive, set in a request preset and, for trusted members and administrators, per request.
- **It treats your library as something to keep honest.** Files are checked before they are imported, Synthseek recycles a duplicate on its own only if you turn that on, and only when it sounds like the same recording, and nothing in your library is ever deleted outright.

## Quick start

Requires [Docker](https://docs.docker.com/get-docker/) with [Compose](https://docs.docker.com/compose/install/). First-run setup asks for a running [slskd](https://github.com/slskd/slskd), the peer-to-peer source, and lets you skip that question if you use other sources.

Use the provided [docker-compose.yml](docker-compose.yml) as a starting point:

```bash
docker compose up -d
```

Open the web interface and answer the first-run questions: an admin account, which needs a setup token printed in the container log, then optionally a media server, slskd and a MusicBrainz contact email. Your music folder is the `/music` volume in the compose file. The full walkthrough is in [Getting Started](https://docs.synthseek.dev/getting-started/).

## A tour, screen by screen

<details open>
<summary><b>Discover</b>, widgets in a board each member arranges</summary>

https://github.com/user-attachments/assets/320c841f-a92c-4336-955d-9e25c609b92d

https://github.com/user-attachments/assets/e1df3328-4767-4f1c-bfd7-7ddd82dc9ef6

- Add, resize and move widgets, and keep a separate layout for your phone
- Build widgets from a recipe over your library and your listening, or from a feed, and share them
- Your year and Your month recap what you played
- Save a board as a template, and import or export one

[The board](https://docs.synthseek.dev/features/#the-board)

</details>

<details>
<summary><b>Search and request</b>, from the top of every page</summary>

https://github.com/user-attachments/assets/772120f5-8c6c-4fc0-b6dc-d3dc8bce8ea6

- Search tracks, albums, artists and playlists across a provider-agnostic catalog
- Hear a 30 second sample before you request, when the catalog has one
- Request with one click on a saved preset, or, as a trusted member or administrator, choose Strict or Flexible lossless per request while slskd is one of the sources
- An album can list the stores that sell it, and the files you buy can be added from there

[Features](https://docs.synthseek.dev/features/) · [Download sources](https://docs.synthseek.dev/download-sources/)

</details>

<details>
<summary><b>Artists you follow</b>, releases and shows on a calendar</summary>

<img src=".github/assets/follow-calendar.webp" alt="The Calendar page in Settings: October with releases from followed artists, and one release open to request it" />

- Their releases on a calendar, live and remix releases included
- Their shows once an admin adds a Ticketmaster key, with the ones near your city marked
- New releases can be requested for you

[Follow artists](https://docs.synthseek.dev/features/#follow-artists)

</details>

<details>
<summary><b>The player</b>, in the browser and in your apps</summary>

https://github.com/user-attachments/assets/6a188b77-5585-4487-82b5-393b90ba1149

- The Stage, a full screen view with the lyrics or the queue beside the cover
- Live radio, an equalizer, and a queue kept on the server for your phone to pick up
- Listening now shows what others on this server are playing, for those who choose to share it
- Subsonic and OpenSubsonic apps such as Feishin and Symfonium, once you turn it on

[Play it in the web app](https://docs.synthseek.dev/features/#play-it-in-the-web-app)

</details>

<details>
<summary><b>Playlists</b>, built by hand or by a recipe</summary>

https://github.com/user-attachments/assets/c7f971cb-1875-4956-8b6e-2a67461fab14

- The playlist workshop: reorder by dragging, get suggestions you can filter by year, set the cover and who sees it
- Smart playlists that refresh on the day and hour you choose, grouped into sets
- Import from Spotify, YouTube, Plex, Navidrome, Jellyfin or a playlist file, and sync back to your media server

[Playlists](https://docs.synthseek.dev/features/#playlists)

</details>

<details>
<summary><b>Your library, kept honest</b>, checked before it is filed</summary>

https://github.com/user-attachments/assets/6ac65f30-d294-4fc7-9cb9-9619b04de9b7

- Tags are checked against your request, and with a free AcoustID key the audio is identified too
- A file that contradicts your request waits in a review queue for you
- Library paths with rules, and a preview of every folder and filename change
- Nothing in your library is deleted outright: replaced files go to a recycle bin, with a restore for as long as the retention window keeps them

[The download engine](https://docs.synthseek.dev/download-engine/) · [Operations](https://docs.synthseek.dev/operations/)

</details>

<details>
<summary><b>You and this server</b>, colors, privacy and access</summary>

<img src="sites/changelog-media/3.0.0/custom-theme-poster.webp" alt="Customization with a custom theme" />

- A custom theme of your own colors, kept with your account on every device
- An accessibility mode for motion, contrast, text size and button names
- A Privacy page that decides where your plays go, with a private session from the player
- Sign-in by password, Plex, Jellyfin or OpenID Connect, with optional request approval and quotas

[Custom themes](https://docs.synthseek.dev/custom-themes/) · [Users and permissions](https://docs.synthseek.dev/users-permissions/)

</details>

<details>
<summary><b>Automation</b>, for AI assistants and scripts</summary>

https://github.com/user-attachments/assets/67ec0de5-ea74-4aa0-a7d1-78df47b7ca93

- A built-in MCP server, so assistants can search, request, manage your library, create custom playlists and run the player or ask the assistant to customize Synthseek's theme for you
- A REST API with keys limited to the access you choose
- Lidarr delegation, and notifications on Discord, ntfy or Telegram, plus a webhook or Apprise for administrators

[AI assistants](https://docs.synthseek.dev/ai-assistants/) · [Public API](https://docs.synthseek.dev/public-api/)

</details>

## Documentation

|                                                                        |                                                   |
| ---------------------------------------------------------------------- | ------------------------------------------------- |
| [Overview](https://docs.synthseek.dev/)                                | What Synthseek is and how the pieces fit          |
| [Getting Started](https://docs.synthseek.dev/getting-started/)         | Install, first run, and pointing it at your music |
| [Features](https://docs.synthseek.dev/features/)                       | Everything the app does, in detail                |
| [Download engine](https://docs.synthseek.dev/download-engine/)         | How a request becomes a file in your library      |
| [Download sources](https://docs.synthseek.dev/download-sources/)       | All seven sources, and the order they run in      |
| [Configuration](https://docs.synthseek.dev/configuration/)             | Environment variables and in-app settings         |
| [Users and permissions](https://docs.synthseek.dev/users-permissions/) | Accounts, roles, and what members can see         |
| [Integrations](https://docs.synthseek.dev/integrations/)               | Plex, Navidrome, Jellyfin, Lidarr, and more       |
| [AI assistants](https://docs.synthseek.dev/ai-assistants/)             | The MCP server and its tools                      |
| [Public API](https://docs.synthseek.dev/public-api/)                   | A REST API for your own scripts                   |
| [Custom themes](https://docs.synthseek.dev/custom-themes/)             | Your own colors, and the fields a theme accepts   |
| [Widget templates](https://docs.synthseek.dev/widget-templates/)       | The fields of a widget and a board template       |
| [Operations](https://docs.synthseek.dev/operations/)                   | Jobs, logs, health, backups, and updates          |
| [FAQ](https://docs.synthseek.dev/faq/)                                 | Common questions and troubleshooting              |

## Help

For bugs or questions, [open an issue](https://github.com/arukaraz/synthseek/issues).

## Support

<a href="https://github.com/sponsors/arukaraz"><img src="https://img.shields.io/badge/Sponsor_❤-EA4AAA?style=for-the-badge&logo=GitHub-Sponsors&logoColor=white" alt="Sponsor on GitHub" /></a>&nbsp;&nbsp;&nbsp;&nbsp;<a href="https://ko-fi.com/arukaraz"><img src="https://ko-fi.com/img/githubbutton_sm.svg" alt="Support on Ko-fi" /></a>

## License

This project is licensed under the [MIT License](LICENSE).
