# Patch Notes

---

# v3.1.0, December 25, 2026

> [!IMPORTANT]
> From January 1, 2027, AcoustID only answers if you have your own user key. If you use AcoustID, copy the key from your account page at acoustid.org into **AcoustID user key** in Settings, Metadata.

> [!IMPORTANT]
> This update changes your database. Before it does, Synthseek saves a copy in `/data/backups`. To go back to 3.0.0, put that copy back in place of `/data/db/synthseek.db`.

> [!NOTE]
> After the update, Synthseek goes through your library once in the background. It joins artists that are the same one and corrects which album edition your songs are on, so some counts can change.

### Smart playlists and star ratings in your library, a review before your files are added, Synthseek on Android and more!

- Create a playlist from the library, manual or smart, with a description.
- Preview a smart playlist's rule, see its older versions, bring one back or save it as a manual playlist.

---

### Ratings

- Rate tracks from one to five stars.
- Sync your ratings with Navidrome, Plex or Jellyfin. It is off until you turn it on for each server, and it shows what will change first.
- Smart playlists can leave out tracks you rated low, and you choose which rating keeps a download.

---

### Import files revamped

- Review every file before it is added: change its song, choose which copy to keep, leave it out or undo.
- Admins and trusted members can keep a song the catalog does not have, with their own tags and cover, and match it to a catalog song later.
- A playlist import can keep a song the catalog does not have.
- Large uploads are sent in parts, so they work behind a reverse proxy that limits the size of a request.

---

### Library

- An artist's page lists the albums in your library, and its discography can be filtered, sorted and searched.
- The library opens on the last view you used, with its own sort and order.
- One song can belong to every edition of an album that carries it, and asking for another edition downloads only the songs you are missing.
- Admins can change an album's edition, and see every edition change in Settings, Library, Editions.
- Admins can review pairs of artists that may be the same one in Settings, Maintenance, Duplicates.

---

### Requests

- Open a track to see what happened on each recent try and when it is tried again.
- The Wanted Sweep waits according to why a track failed: a broken download is tried again sooner, and a source that is down uses up no retries.

---

### App and theme

- Install Synthseek on Android from Chrome, over HTTPS.
- Design the installed app's icon in your Custom theme.

---

### Settings

- A Disk tab in Maintenance shows what Synthseek keeps on disk. Covers have a size limit, and files that downloads left behind are listed for you to delete.
- System status warns when a disk is running out of room.
- The logs have a size limit you can set, and can be cleared.
- yt-dlp updates when Synthseek starts and once a day, without a restart, or whenever you run its job.
- The public API and AI Assistants can read and edit a playlist's description.

---

### Changes

- Import files no longer adds songs on its own. Press Add when you are done reviewing.
- Never include now belongs to each widget and smart playlist, instead of one list for your account. Your list was copied to the widgets that make playlists.
- The Recycle bin and Cover art are now in Settings, Maintenance, Disk.
- The library opens on Artists the first time, instead of Tracks.

---

### Fixes

- Tracks no longer stay queued for hours after the database is slow to answer.
- The Queueing card closes once a playlist's tracks are queued, without restarting Synthseek.
- The songs of one folder no longer end up split across several editions of an album.
- The same artist written in two ways, such as with and without an accent, is no longer two artists.
- An album's count no longer includes songs that are not on it.
- A member sees which songs are already in the library, even when someone else requested them.
- Import files no longer refuses the right song because its track number is missing or its artists are joined with another word.
- Import files shows names with accents and other alphabets correctly.
- A server with a long queue no longer keeps restarting.
- An artist without a photo no longer shows a grey silhouette as one.
- Songs from a second disc are requested with the right disc number.
- Security updates for the libraries Synthseek uses.

---

# v3.0.0, December 4, 2026

> [!IMPORTANT]
> This update changes your database. Before it does, Synthseek saves a copy in `/data/backups`. To go back to 2.9.4, put that copy back in place of `/data/db/synthseek.db`.

> [!NOTE]
> After the update, Synthseek downloads its listening models and listens to your whole library once in the background. On a large library this takes hours. Choose how fast it runs in Settings, Library.

### A new look, your own board with widgets, a playlist workshop, custom themes, artists you follow and more!

- Explore is now a board you arrange yourself: add, resize and move widgets, and choose a separate layout for your phone.
- Build your own widgets in the Widget workshop, from presets, charts, your listening, smart playlists, outside feeds and your media server, and share them.
- Overview, listening history, catalog and library widgets are redrawn, and charts and top lists can lead with their top entry.
- Your year and Your month recap what you played.
- Board Customization sets the board's density, text size and background, and saves layouts as templates you can import and export.
- Search everything from the Omnibar at the top of every page.
- Search results and genre pages are redrawn, show what you already have, and can hide it.

---

### Player

- The Stage, the full screen player, is redrawn on desktop.
- On phones the player sits in the masthead, and playing a track opens the full screen player.
- Preview a catalog track for 30 seconds before you request it.
- Listening now shows what others on this server are playing, for those who choose to share it.
- Live radio: add stations from an open directory or by address, and play them from Library or the board.
- The player is see-through, Stop sits on the play button, and the row of the track that is playing pauses and resumes it.

---

### Requests

- Follow artists. A calendar shows what they are putting out, live and remix releases included and reissues marked, and where they play. New releases can be requested for you.
- Save how you like to request as presets, and pick one from the request button.
- Keep requesting takes you back to where you were after a request, so you can request something else.
- Lossless can be Strict, FLAC only, or Flexible, FLAC first and else the best lossy file.
- An album can list the stores that sell it, and the files you bought can be added from there.
- A request lists its tracks in order, and you can act on several at once.
- The request list loads more as you scroll, and can show only Cancelled or Needs review.
- Files waiting for your review are grouped by the request they belong to.
- YouTube downloads look for the recording by its ISRC first, then by its artist and title.

---

### Library

- On phones the library is a shelf, with its options in sheets from the bottom of the screen.
- Sort by recently played, most played by you or most played by everyone, and see a Plays column in Tracks.
- Searching the library ignores accents.
- An album's edition is decided once for the whole folder.
- Synthseek clears folders left without music and fills in missing covers.
- Copies of the same song can wait for your choice. A new server asks, and an updated one settles them on its own until you pick Ask me in Duplicated tracks.
- Synthseek listens to each track to learn its mood, energy and tempo, for mood lists and to find songs that sound alike.
- Large libraries list faster, and covers are sized for the screen that shows them.

---

### Playlists

- The playlist workshop: reorder a playlist, get suggestions you can filter by year, and set its cover and files. Its list follows the track that is playing.
- Smart playlists can be grouped into sets.
- Each member gets their own copy of a playlist they request.
- Import a YouTube playlist from its link, and follow the import as it runs.
- Put the songs you just added from files into a playlist, and search for a song a playlist import could not find.

---

### Settings

- Settings is organised by who it applies to, and the download and library settings are on one page.
- Choose for your account who can see your playlists, requests and listening.
- Customization holds a Custom theme for your account.
- Charts each have their own country.
- Charts and top lists can come from other listening sources, not only Last.fm, and Synthseek warns when Last.fm stops accepting its key.
- An Accessibility page, with accessibility mode, calmer motion, more contrast, larger text and button names.
- A new sign-in screen, with single sign-on (OpenID Connect) and Jellyfin accounts as ways to sign in.
- An admin can let someone who signs in with single sign-on or Jellyfin for the first time get an account, which waits for approval before it can sign in.
- Repeated failed sign-ins are slowed down.
- Members & access gathers the members, their privacy and the ways to sign in.
- A public REST API, with API keys you create and limit in Connections, and more tools for agents connected over MCP.
- System status warns when AcoustID will need your own user key, and where to add it.
- Admins see what is new after a major or minor update.

---

### Fixes

- Deleting a playlist or removing tracks from it keeps the songs in your library, with their favourites, plays and lyrics.
- A correct download credited to more than one artist is no longer rejected, and a request with files to review waits for you instead of failing.
- Downloads no longer get stuck when many tracks move to their next source at once.
- Requesting a playlist again retries its missing tracks, and Request missing is offered while other tracks are still downloading.
- Playlists now reach Navidrome and Jellyfin once their tracks finish downloading.
- Importing from Spotify works again with newer Spotify apps. A playlist Spotify does not share says so, with how to import it.
- An album's status follows its tracks after one of them is cancelled or paused, and cancelled tracks are counted apart from failed ones.
- The library scan walks your whole library less often, and a file you import or restore joins the library at once.
- A song you add with Import files shows in your library at once, even one you never requested.
- A smart playlist set that cleans up after itself only removes files its own downloads brought.
- Clearing leftover files no longer takes other files that share their name.
- A member's player no longer shows up on, or pauses, an admin's player.
- Subsonic apps can sync a large library.
- A track resumed from where you left it plays from that point, not from the start.
- Playlist covers kept in a hidden folder show again.
- A track already within your chosen bitrate plays as the original file.
- On Auto, lossless is no longer offered when your sources leave out Soulseek.
- The setup wizard can skip the Soulseek step, and an empty library says it is empty instead of filtered.
- Opening Synthseek over plain HTTP on a local network address no longer crashes the app.
- Waits longer than a day are shown in days.

---

# v2.9.4, November 6, 2026

> [!NOTE]
> After updating, Synthseek listens once, in the background, to the songs that have more than one copy, and checks the files its library scan filed for another version of their song. Copies it can tell are the same recording are settled on their own. The rest wait for you on the duplicates page, and a file that may be linked to the wrong song waits in Review files.

> [!NOTE]
> The duplicates page no longer has the Safe to resolve and Needs review tabs, or the button that resolved every safe track. Copies that sound the same are settled without you, and what is left is listed for you to listen to and choose.

### Duplicates settled by how they sound

- Duplicates are compared by their audio. On the duplicates page you can play the copies side by side, align them, match their loudness, and loop the part where they differ.
- None of them fits recycles every copy of a song, and a later download that sounds like one of them is refused until you restore it.
- Review files now holds a file that may be another version of its song, or another song. Keep the link, or choose Not this song.
- When a file you upload is already in your library, you choose whether to keep the copy there or use yours.
- An album the catalog search misses is now found in the artist's discography.

---

### Fixes

- A copy another song plays is never recycled or renamed.
- A duplicate copy you restore from the recycle bin is kept.
- An import is tagged as the version of the song you asked for, not another cut of it.
- A download whose library path is already taken is settled by its audio, instead of completing with no file.
- Matching a file by hand completes a song that had failed.
- When two copies of a song share a name in one folder, recycling one no longer takes the lyrics and cover art the other still uses.
- Copies that cannot be played are marked as such.
- Dependencies were updated for security advisories.

---

# v2.9.3, November 1, 2026

> [!NOTE]
> After updating, Synthseek checks every file its library scan filed, once, in the background, and moves the ones that sat under the wrong album. Favourites, playlists and play history stay with each song. A song that ends up with two copies on one row is handled by the duplicate check, which keeps the better copy and sends the other to the recycle bin.

### Scanned files land on the album they are on

- Files tagged with MusicBrainz, such as by Picard, are now filed under the album they are on, instead of under another album that happens to hold the same recording.
- An album the catalog does not carry now appears under its own name, as the files describe it, instead of its songs being spread over other albums.
- An album whose edition the catalog lists under a longer name, such as a deluxe or expanded edition, is recognised again.
- A cover band's album, a remix, a live take or a demo no longer takes the place of the original when files are filed.
- Asking to identify a file again no longer waits for the whole background check to finish.
- Albums the catalog does not know no longer fill the log with warnings at start.

---

# v2.9.2, October 23, 2026

### Security updates

- Dependencies with security advisories are updated, including one that could let an oversized request use up the server's memory.

---

# v2.9.1, October 23, 2026

> [!NOTE]
> After updating, Synthseek checks which MusicBrainz artist each artist in your library is, once, in the background. On a large library this takes a few hours, and some artists' bio, tags and release types change to the right artist.

> [!NOTE]
> If your reverse proxy reaches Synthseek from a public address, set TRUSTED_PROXIES to that address, or every visitor will appear to come from the proxy. A proxy on a Docker or home network needs nothing.

### The right artist for shared names, and steadier MusicBrainz lookups

- Searching for a name several artists share, such as Queen or Adele, now opens the well-known one.
- An artist's bio, tags and release types now come from the artist who made their songs, not from the first artist MusicBrainz lists under that name.
- When MusicBrainz is busy, Synthseek now waits and tries again instead of giving up, and artist and album pages stop waiting on it after a few seconds.
- Connections to some online services no longer fail now and then when the server has no IPv6.
- Two downloads retried at the same moment can no longer both get past a quota that has room for only one.
- A visitor from the internet can no longer fake their address to get past rate limits or into the logs under another one.
- Dependencies with security advisories are updated.

---

# v2.9.0, October 16, 2026

### Seven download sources, several library paths, and a simpler Settings

- Four new places to download from: the Internet Archive, SoundCloud, another Subsonic server such as a friend's Navidrome, and torrent through qBittorrent. They all start off. Turn them on under Settings, Download sources.
- Drag your download sources into the order you want them tried.
- The Internet Archive can also search its community uploads, as a last resort after its curated collections. This starts off too.
- Albums from Usenet and torrent download without holding up other tracks, and each one shows its progress. qBittorrent's own queue settings decide how many albums download at once.
- Albums downloaded by Usenet or torrent are kept for a while, so retrying a track does not download the whole album again. See and delete them under Settings, Maintenance, Downloaded albums.
- The requests page shows which source each track came from, and you can filter by source.

---

### Notifications

- Get notified on Discord, ntfy, Telegram, a webhook or Apprise. Each user picks their own destinations, and which notifications each one receives, under Settings, Notifications.

---

### Library

- Keep your music in more than one library path, such as a second disk. Each path has its own naming format, and rules decide which music goes where, by artist, genre, year, quality, who asked for it and more.
- Move songs and albums to another library path, or delete them to the recycle bin.
- Files the library scan cannot recognise now wait for you to match, search again or ignore, instead of being dropped.
- Quarantine lists a set-aside album once, instead of once for every track.

---

### Settings

- Settings is reorganised into focused pages, in two groups: your own settings and this server's. Search them from the sidebar, or press Ctrl+K (Cmd+K on a Mac).
- Each page has one save bar, and leaving a page with unsaved changes asks first.
- The setup checklist hides once every step is done.
- The Updates page in Settings is now called Changelog.

---

### Player

- AI Assistants connected to Synthseek can now run the player: play, edit the queue, change player settings, start a radio and move playback to another device.
- Crossfade now starts where a song actually goes quiet, so songs that end in silence blend properly.
- Smart fade is gone. If you used it you are now on Crossfade, or pick Gapless to have tracks run straight into each other.
- Lyrics turn up for more songs. A .lrc file next to the song, or lyrics in its tags, are used first, and a song with no lyrics is checked again sooner.
- Press the space bar to pause and resume.
- Shuffle an artist from their card in your library, and a library playlist from its page.
- On phones, the full-screen player's controls fold into a ring, and the player fits a phone held sideways.

---

### Changes

- Retrying a failed track is in its actions menu, and no longer in the status column.
- Turning a download source off stops it at once, and its tracks move on to the next source.
- An empty requests list under a filter says so, instead of looking empty.

---

### Fixes

- Usenet now works with Prowlarr and NZBHydra2, and an indexer address works with or without /api at the end.
- Album downloads search the indexer once per album, instead of once per track.
- While SABnzbd is still unpacking a download, Synthseek waits for it instead of failing it, and a download SABnzbd cannot repair is set aside.
- Cancelling an album also removes it from qBittorrent or SABnzbd.
- An album download whose song titles add a subtitle, such as (Remastered), now matches its tracks.
- Writing tags no longer freezes the server on long tracks.
- A tab that closes or crashes leaves the device list, and a shuffled queue keeps its order after a reload.
- A tab whose session ended goes to the login page.
- Requesting a trending song requests the song you picked.
- Changing a setting through an assistant no longer resets the other settings beside it.
- An account that signs in only with Plex is asked to set a password before unlinking Plex, so it is not locked out.
- The eye button shows a saved password or key again, and a number in Settings can be cleared and typed again.
- Dropped files bigger than 10 MB now import.
- The Undo button on a pop-up message can be pressed while a dialog is open.
- Saved Slskd settings stay filled in during setup, and catalog errors say what went wrong.
- Long labels no longer get cut off in German table headers, on tablets, and in release and maintenance rows.

---

# v2.8.1, October 1, 2026

> [!NOTE]
> After updating, Synthseek recounts the progress of every album once, in the background. An album that showed as unfinished although all of its tracks were there now shows as complete.

### Download quotas, a Stop button, and a server that starts anyway

- Administrators can limit how many tracks each member downloads over a number of days, how much storage each member's music can take, and how big the whole library can grow. Set the limits under Settings, Members, and give any member their own.
- Members see how much of their quota they have used in their Profile, and a request that would go over it is turned down with the reason.
- Administrators and trusted members are not limited by member quotas. The library limit applies to everyone.

---

### Starting up

- Synthseek now starts even when it cannot write to the downloads or music folder, or reach the music catalog. Downloads wait until the problem is fixed, and a System status page under Settings, Maintenance says what is wrong and how to fix it.

---

### Player

- A Stop button, next to Previous. It stops the music and goes back to the start of the track, and keeps your queue.
- Clear the whole queue from the button at the top of the queue, after confirming.
- The queue holds up to 5,000 tracks, so long playlists play whole.
- With repeat on for the whole queue, the queue shows the tracks that will play again after the last one.
- On Android the player now shows on the lock screen and in the notification, and pauses for a phone call.

---

### Changes

- Messages about an integration that is not set up now say where to set it up in Settings.
- Account and password fields say what they expect.

---

### Fixes

- Calm tracks, such as meditation or frequency music, no longer play with a crackle of static on some devices.
- Once a long queue had played out, adding more could say the queue was full. You can now keep adding.
- After the queue ends, pressing play starts what you added since, instead of the last song again.
- With shuffle on, autoplay's songs now play after the ones you picked, as the queue shows, and a song added during shuffle is no longer skipped.
- Autoplay no longer stops on a long queue.
- The player remembers where you paused or stopped, even if you switch to another device right away.
- Pausing a track while it is still loading now keeps it paused.
- Live updates in the app no longer stop after a page has been open for a while.
- Album progress stays correct when the library scan finds a file, or when a track leaves an album.
- A download that finished just as it was retried could stay stuck on importing. That no longer happens.
- A scheduled job no longer tries to start while you are running it by hand.
- Notifications no longer hide behind the navigation bar on phones, and long integration messages no longer spill out of their row.

---

# v2.8.0, September 28, 2026

> [!NOTE]
> After updating, Synthseek measures how loud each track in your library is, in the background, so it can even out the volume between them. On a large library this takes a while, and a track it has not reached yet plays at its own volume. It only reads your files and never changes them.

> [!NOTE]
> Your plays can now be counted in Plex. If you signed in with Plex before this version, link Plex again from the Plex row under Profile to turn this on.

### Play from your media servers, gapless and at an even volume

- Connect Plex, Navidrome or Jellyfin, and a track Synthseek has no file for can play from there, in the web player and in your music apps. Your own copy still plays first.
- When an album or an artist is only partly on your first source, Synthseek asks where you want to play it from.
- The library can be filtered by where a track plays from.
- Each listener can have their plays counted on Plex, Navidrome or Jellyfin, from their Profile.
- A copy your browser cannot play is converted on the fly, and a server that stops answering no longer leaves the player stuck.

---

### Playlists across your servers

- Playlists can be imported from Plex, Navidrome and Jellyfin as well as Spotify. Import now lives on the library page, with one window per source.
- Playlists can be synced to Navidrome and Jellyfin as well as Plex, once you turn it on for that server, each into the account its owner linked.
- An imported playlist can be kept in sync whatever it came from, and one from your server can skip downloading the tracks Synthseek does not have yet, which then play from that server.
- Each playlist says where it came from.

---

### A better sounding player

- Volume is evened out between tracks. Turn it off, or add a little on top, from the player's settings.
- Tracks run straight into each other with no gap, or blend into each other if you prefer, on every change or only when you skip.
- An equalizer with presets, a preamp and curves you can save, plus a compressor, all in the player's settings.
- Autoplay keeps the music going with similar songs from your library once the queue runs out. It is off until you turn it on, and you can also start a radio from a track, an album or an artist.
- On a slow connection you can ask for a smaller stream.
- Music apps can ask for a radio or a mix from your library, and receive the lyrics and the volume measurements too, if they use them.

---

### Elsewhere

- Artist pages show the artist's top tracks, which you can request in one go, and set compilations apart from albums.
- A long job, such as measuring volume, can be stopped from Settings, then Jobs, and keeps what it had already done.
- Table headers stay in view as you scroll.

---

### Changes

- Play next is gone. Add tracks to the queue instead, and drag them where you want them.

---

### Fixes

- Albums you saved on Spotify while a library sync was failing could be skipped for good once it worked again. That no longer happens.
- Sorting requests by Playlist now puts playlists first, as sorting by Album does for albums.
- Notifications no longer cover the player's buttons.
- A cancelled track can be removed from a playlist.
- Music apps that run in a browser, such as the web version of Feishin, now show cover art.

---

# v2.7.1, September 18, 2026

> [!NOTE]
> If you asked for only some of the songs on an album, Synthseek kept calling it unfinished even after every one of them had arrived, and offered a Retry that had nothing left to download. It now calls it done, and shows how many songs you asked for out of the whole album. The first time you start this version it tidies up the requests you already have. Nothing is downloaded again and none of your music is touched.

### Pick tracks faster, and say what plays next

- Picking several tracks at once is much quicker. Tick one, hold shift, tick another, and everything in between comes with it. The same thing unticks a run you already picked, and you can do it all from the keyboard.
- A track, or a whole selection, can now be played next instead of going to the end of the queue.
- The tick beside a track now tells you it really is in the queue, and clears once it has played, instead of flashing for a second after you add it.
- Searching and filtering no longer cares about accents. You can also type the words in any order.
- Filtering the library tells you it is working instead of sitting still, and a long list of requests now loads as you scroll rather than all at once.

---

### Fixes

- The library search boxes were swallowing letters when you typed quickly, and the filter list would open up to everything for a moment before settling.
- A track you have already heard can be added to the queue again.
- Dragging a track around the queue landed it in the wrong place once the list had been scrolled.
- A file you approve from the review page now says it is queued rather than claiming it is already done, stays put on the page while it is working, and is followed in the progress dock.
- A file whose name uses an underscore before the version is now read correctly when working out which version of a song it is.

---

# v2.7.0, September 14, 2026

> [!WARNING]
> This release brings a way to move the files already in your library into a naming format you choose, so set up the recycle bin of anything else that manages the same folder before you use it. An app that scans that folder on its own schedule can read the moved files as deleted and clean up what is left, and Lidarr in particular deletes permanently while its Recycle Bin setting is empty. Give it a path in its media management settings, which it may keep behind an advanced toggle. This is worth doing whether or not you reorganise, since it turns anything that app removes into something you can get back.

> [!IMPORTANT]
> This release brings a naming format you can edit under Settings, then Library, and it decides the folders and filename every track gets. Reorganising the files you already have is something you start yourself and never happens on its own. You edit the format, look at a preview of every single change, and only then apply it. Nothing is moved until you press the button, a file is never written over, and anything Synthseek is unsure about is left where it is and reported to you.

> [!NOTE]
> This release brings album release dates and genres taken from the catalogue rather than from whatever asked for the track, so the first start after updating repairs the dates earlier versions invented and fills in the genres that were missing. It only touches the placeholder dates, never a real one, and it finishes in seconds. Nothing on disk is moved or rewritten.

### Listen in the app, and decide how your files are named

- There is now a player in the web app. Press a track, an album, an artist or a playlist and it plays, with a queue you can open, reorder and add to.
- The queue lives on the server, so it follows you between tabs and devices instead of starting over. Music plays in one place at a time and your other screens mirror it, so you never end up with two of them playing at once.
- The player has a full, a compact and a mini mode, and it reshapes itself for a phone.
- Lyrics appear alongside the song when they are available.
- What you listen to can be sent on to Last.fm and ListenBrainz, if you connect them.

---

### Decide how your files are named

- Synthseek now files your downloads into your library itself, instead of handing them to beets.
- A new Library page under Settings lets you write the naming format, with a picker for the pieces you can use and worked examples as you type.
- Before anything moves you get a preview of every change, split into files moving to another folder, files only being respelled, and files moving to a different album, and you can search it.
- Albums that are not really multi-disc no longer get a needless Disc 01 folder. Genuine multi-disc albums keep theirs.

---

### Clearer housekeeping

- A new check finds lyrics and artwork left on disk after the music they belonged to was removed, and offers to move them to the recycle bin. It reads your whole library, so you run it when you want it rather than it running on its own.
- The recycle bin listing can be searched, and a track that goes there now takes its lyrics and artwork with it.
- The duplicates page now says when a group is really a track whose file has gone, instead of calling it a duplicate with one copy.
- Downloads now carry their recording identity inside the audio file, so the match survives being moved or renamed.

---

### Fixes

- Album release dates and genres now come from the catalogue rather than from whatever asked for the track, so an album no longer shows a date nobody chose.
- Artist and album names are asked for in English where the catalogue has them, which is what ends up in your folder names.
- A move is refused rather than attempted when the destination is already taken, when the file changed since the preview was made, or when two files would end up with the same name differing only in case.
- Renaming a folder now renames the folder image with it.
- The leftover-file sweep no longer touches booklet scans, artwork that belongs to a whole album, or anything inside a folder it could not read.
- The tag writer and the reorganiser no longer fight over the same file.
- A failed download is no longer counted as one that might work next time when it cannot.
- Dates in the recycle bin now show the day they actually name.

---

# v2.6.1, September 3, 2026

- Soulseek searches were being given up on just before the results arrived, so a download could fail as though nothing was found. That should be much rarer now.
- A song with a short title should no longer be turned down just because the file name mentions something extra in brackets, like a guest singer or the format it was ripped at.
- Requesting a single song from an artist's top tracks or from a playlist should work again.
- A step that runs out of time now says so, instead of reporting that nothing was found.

---

# v2.6.0, September 2, 2026

> [!IMPORTANT]
> This release changes the database. The schema changes run on first start, fourteen of them coming from 2.5.0 and more if you are further back, and before touching anything Synthseek writes a snapshot of your database to /data/backups. Your tracks, playlists, members and settings come across unchanged. The start itself is quick, seconds rather than minutes.

> [!WARNING]
> Do not go back to 2.5.0 or older once you have started 2.6.0. Track identity moves into its own tables and a column the older version still reads is gone. The old version will start and report itself healthy, but it can no longer recover an interrupted download queue. If you need to go back, restore the snapshot from /data/backups rather than only changing the image tag, and pin the new version in your compose file so a redeploy cannot quietly move you back.

> [!IMPORTANT]
> The first start after updating scans your whole music folder, because Synthseek now keeps its own index of what is on disk. Nothing is moved or written while it does. Until that first scan finishes the new duplicates page is empty and the counts on the also new library scan card are still climbing, which is expected rather than a sign it found nothing.

> [!NOTE]
> Checking that a download really is the song you asked for has not been working. It was sending a fractional length to AcoustID, which rejects it outright, and the rejection read like an honest no-match, so almost nothing was ever checked. That is fixed, so the check now runs for real. Expect downloads to start arriving in the review queue under Settings, then Maintenance, then Review, where you approve or discard them. That queue being busy after the update is the check working, not a new fault.

- Synthseek can now speak the Subsonic API, so apps like Feishin and Symfonium can browse and play your library directly, on the desktop or the phone, without going through the web interface.
- It is off until you turn it on. Under Settings, then Integrations, the Connect apps card switches it on and creates the credentials each app needs, and revokes them one at a time when you want an app to lose access.
- Apps can change things, not only play them: starring a track, making and editing playlists, scrobbling what you played, and picking up a saved queue on another device.
- When an app asks for a lower quality than the file on disk, the stream is converted on the fly so it still plays, and you can switch that off if you would rather it never re-encoded anything.
- Only tracks whose file location Synthseek has on record can be offered, which is what the new library scan is working out. The Connect apps card shows how many tracks are ready and how many are not.

---

### Usenet as a third place to get music

- Alongside Soulseek and the YouTube downloader, Synthseek can now search a Usenet indexer and hand the download to SABnzbd. It is off by default and needs your indexer address and key plus your SABnzbd address and key, under Settings, then Integrations, then Download sources.
- A release downloaded for one track is kept for a short while and reused for its siblings on the same album, rather than pulled again per track, and what is still sitting on disk is listed so you can clear it.
- You can choose which sources a request may use and in what order, per request, rather than accepting the same chain every time.

---

### Your library, and the copies you did not know you had

- The library scan indexes the audio files on your disk and works out which track each one holds, so files you copied in by hand stop being invisible to Synthseek. It has its own card on the Jobs page showing what it can and cannot see, and it follows a file that merely moved instead of counting it as one loss and one arrival.
- Tracks with more than one copy on disk get their own page under Settings, then Maintenance. Copies it can prove are the same recording are settled on their own, keeping the best file and pointing your library at it. Proof means the copies agree on both their title and their length, because a remix, a live take or a truncated download can carry the title of the track it was filed against while being a different recording.
- What it cannot prove waits for you, showing how many clearly different lengths the copies come in, and letting you play any copy before choosing the one to keep.
- Nothing is deleted outright. A copy it sets aside goes to a recycle bin under Settings, then Maintenance, with a Restore that puts the file back where it came from, for as long as the retention window keeps it.
- Review, duplicates, the recycle bin and quarantine now sit together under Maintenance, with a count on each so you can see what is waiting without opening them.

---

### Artists that stay the same artist

- Artists now have an identity of their own rather than being matched by name each time, so the same artist spelled two ways stops being two artists. Existing artists are filled in during the update, and their MusicBrainz identifiers are looked up gradually in the background afterwards, slowly on purpose so the service is not hammered.

---

### Smaller things

- Pressing run on a background job no longer shows an error for a job that is simply taking a while. A long job now reports itself as in progress until it finishes, and a run that ended badly is flagged on its row.
- The YouTube downloader is listed under Soulseek in the download sources, matching the order they are actually tried in.
- A bitrate recorded as an implausible value is cleared during the update rather than left to be shown as fact, and an existing library's bitrates are measured so a quality cap can be judged against them.

---

# v2.5.0, August 19, 2026

> [!NOTE]
> The bundled YouTube downloader now updates itself when the container starts, and again if downloads start being refused while it is running. This needs outbound internet access. Without it Synthseek keeps the version it shipped with and says so in the startup log.

- YouTube had changed in a way the bundled downloader could not keep up with, and every download through it was being refused. It now keeps itself up to date instead of staying frozen at the version it was built with, so a change on their side stops being something you have to wait out.
- This is not a promise that it can never break again. When YouTube changes and no fix has been published yet, downloads can still fail for a while, and the log now says which of the two is happening.

---

### It tells you what went wrong

- When nothing matched what you asked for, you now see why the candidates were turned down, instead of only being told that none were good enough.
- A full disk or a drive that is not reachable is no longer counted against the track that happened to be downloading. It is shown for what it is, a storage problem on your machine, with a retry that covers just the tracks it stopped.
- When an outside service Synthseek relies on is down, you can see how long it has been that way rather than guessing.
- If the app cannot start, the reason now reaches you instead of the startup ending in silence.
- Every failed track now keeps the reason it failed, so it is still there later instead of only in the log at the moment it happened.

---

### Less waiting

- The requests list loads much faster. It was carrying every track of every request just to draw the list, and now it fetches the tracks only when you open one.
- When several parts of the app ask for the same track or the same artwork at once, that is now a single lookup instead of one each.
- A network drive that stops responding no longer freezes every other file operation behind it.

- Artwork fetched from outside is re-checked at every redirect, not just once at the address it started from.

---

# v2.4.0, August 12, 2026

> [!IMPORTANT]
> Back up your data folder before updating. Nothing is deleted and your files are not touched, but the database changes and a few entries are repaired automatically.

> [!WARNING]
> Checking that a download really is the song you asked for needs a free AcoustID key. Without one nothing is checked. Register at acoustid.org/api-key and set ACOUSTID_API_KEY.

> [!NOTE]
> Three new settings start off, so nothing changes until you want it to: retrying failed tracks on its own, approving what members request, and preferring lossless over a higher bitrate. Quality upgrades and the review queue are already on.

> [!NOTE]
> Duplicate artists in your library fix themselves when you update. The same flattened names are also inside your file tags, which only matters if a media server reads them. Synthseek will not rewrite your files unless you ask: set RUN_LIBRARY_TAG_REPAIR environment variable to see what would change, then LIBRARY_TAG_REPAIR_APPLY to let it write.

> [!NOTE]
> If an old bug left a pile of tracks on one empty album, set RUN_PHANTOM_ALBUM_BACKFILL to move them to their real albums. It stays off because it looks up every affected track and most libraries never had the problem.

### Decide what enters your library, and bring in music you already have

- Synthseek can now check that a downloaded file really is the song you asked for, by listening to it rather than trusting its name. A file that turns out to be something else is blocked instead of landing in your library.
- A blocked file is no longer thrown away. It waits in a review queue where you can see exactly why it was rejected, listen to it, and either approve it or discard it. Approving imports it straight away, with no second download.
- Sources that keep sending you the wrong thing can be quarantined, and you can see which uploaders have been set aside and why.
- If you want to approve what other members request before anything downloads, you can turn that on, with a trusted role for the people you would rather not review.

---

### Music you already have

- Drag your own files in, even zipped. Synthseek identifies each track, and if it matches something you had already asked for, it closes that request for you.
- Already have a song in poor quality? Ask for a better copy and Synthseek replaces it in place. The old file goes to a recycle bin rather than being deleted, and empties itself after a while.
- You can now ask for better copies of several tracks at once from your library, and Synthseek tells you honestly what it did with each one.

---

### It keeps trying for you

- Anything that could not be found is retried on its own, spacing the attempts out when a track stays missing, so you are not left checking by hand.
- Under a failed track you can see when the next attempt is due, how many there have been, and start one right away.

---

### Getting around

- Click the artwork or the name of a request to open the album or playlist behind it, the same way you already could from your library.
- When a source of information is unavailable, Synthseek says so instead of quietly showing you an incomplete page.

---

### Fixes

- Artists no longer show up twice in your library. A past bug saved names in a simplified form, so one artist could appear as two cards. Updating merges them for you.
- Dialogs on a phone had no solid background and the content behind them showed through.
- The progress panel could freeze mid-sync, showing a list of grey dots with no names that never advanced. On a phone its collapse button did nothing at all.
- A field with the wrong details on the sign-in screen now turns red instead of giving no sign at all.
- Several things that were meant to stand out did not: selection marks, the active item in the settings menu, and badges that showed grey instead of their colour.
- A song that is in your library is no longer recorded as cancelled after a failed attempt to upgrade it.
- Search results no longer store a simplified version of a song's details in your library.

---

# v2.3.3, July 9, 2026

- Rename a playlist at request time: the request window now has an optional name field, so it lands in your library with the name you want.
- Playlist renames now sync both ways with Plex: rename in Synthseek and Plex follows in seconds, rename in Plex and Synthseek picks it up automatically.
- A new Media Server Sync job keeps your Plex playlists named right and topped up with any tracks they are missing, with its own Run now button in Settings, Jobs. The Jobs screen now only shows jobs relevant to your setup.
- Requesting a big playlist no longer blocks you: it is accepted instantly, tracks fill in the background, and a progress dock keeps you posted.

---

### Fixes

- Typing spaces while renaming a playlist from its card menu works again.
- Synthseek now starts with a clear error message when a Docker folder is mounted read-only, instead of failing without explanation.

---

# v2.3.2, June 22, 2026

- Polished the content detail and settings screens, with a better request detail layout on mobile.

---

# v2.3.1, June 21, 2026

### Sync library playlists to Plex, plus AI playlist building from Last.fm

- Sync a playlist to Plex straight from your library: the three-dot menu on any library playlist now has a Sync to Plex action, the same one already on the requests page.
- MCP tools extended to read your Last.fm listening history (top tracks, recent tracks, top artists) and to build or refresh a playlist from a set of songs in one step, so a connected AI assistant can curate playlists for you. [See the full list of MCP tools and examples](https://docs.synthseek.dev/ai-assistants/).
- The interface is now available in German and French, in addition to English and Spanish.

---

### Fixes

- Refreshed playlists now show the correct status based on how their tracks downloaded.

---

# v2.3.0, June 19, 2026

### Content detail, playlist management, and a smarter requests view

- A rich detail view for artists, albums, and playlists with artwork, bios, related content, and live per-track status, opening in place so you can dig in without losing your spot.
- Full playlist management: create, rename, and delete your own playlists, add or remove tracks, and pick several at once. Imported Spotify playlists get a Keep in sync switch that guards them while they sync.
- A mobile bottom navigation bar for easier use on phones.
- A redesigned Spotify import with clearer selection and optional auto-import.
- Retry several failed tracks at once from the library.

---

### Improvements

- The Requests page now orders by most recent activity, so anything you just requested or re-requested jumps to the top, and each row shows when it was requested and last updated.
- Library views now refresh on their own as downloads finish, no manual reload needed.
- Sorting library tracks by status now follows the real download pipeline order.
- The queue bar shows a clear Paused state when you pause downloads.
- Faster, steadier metadata thanks to consolidated caching and per-source search timeouts.

---

### Fixes

- Discovery mix refreshes (Weekly Jams, Weekly Exploration, and friends) are now atomic, so a mix is never left empty in the middle of a refresh.
- Requesting a playlist or album no longer errors or leaves an empty playlist when several tracks share the same album.
- Fixed an interactivity glitch when opening the app over a plain local HTTP address.
- ListenBrainz discovery playlists stay as one playlist across refreshes instead of duplicating.
- Quieter startup logs and a smoother first run.

---

# v2.2.0, June 13, 2026

### A new Library to browse your whole collection

- A new Library section to browse everything you have, tracks, albums, artists, and playlists, with filters, search, sorting, and smooth scrolling. Exploring Artists and Albums metadata is a WIP.
- A floating progress panel that shows live progress while syncing to Plex or importing playlists.
- ListenBrainz can now optionally keep one playlist updated with fresh recommendations on every refresh, instead of creating a new dated playlist each time.
- Requesting an album now shows it even when you already have its songs from a playlist, reusing what you already have.
- Redesigned notifications with a cleaner, more readable look.

---

### Improvements

- Better Plex matching, so more of your tracks are found and fewer are dropped from playlists (try resyncing your existing playlists to plex).
- Duplicate songs in an imported playlist are now collapsed, with a count of how many were skipped.
- Downloads are more resilient to temporary YouTube failures.

---

### Fixes

- Empty album leftovers are no longer kept when a playlist or track is deleted.
- You are now prompted to reconnect when a Spotify connection expires.
- Imports no longer fail on songs you already have, and failures now show a clear, accurate reason.
- Various visual fixes to the loading spinner, the notification icon, and more.

---

# v2.1.2, June 10, 2026

- Tracks that were wrongly skipped as not found now download correctly.
- Searches that come up empty are retried automatically, so more songs are found.
- More results are checked for each track, so the right match is less likely to be missed.

---

# v2.1.1, June 8, 2026

### Sync all playlists to Plex, plus detail-table and changelog fixes

A small follow-up to 2.1: send every eligible playlist to Plex in one action, and fix a couple of UI rough edges.

---

### Improvements

- Sync all playlists to Plex at once from the toolbar menu, alongside the existing per-playlist sync.

---

### Fixes

- Fixed stale rows and empty gaps in the request detail table when switching between playlists or albums.
- The changelog fix badge now renders in red.

---

# v2.1.0, June 8, 2026

### Queue controls: priority, pause and resume, a queue stability fix, and Plex matching improvements

Version 2.1 gives you direct control over the download queue. Downloads now run one album or playlist at a time in order, you can jump any track or group to the front, and you can pause and resume individual albums and playlists or the whole queue. It also fixes a queue stability bug that could stall downloads and sharpens Plex matching.

---

### Queue controls

- Downloads are ordered by album and playlist: every track in a group finishes before the next group starts.
- Jump the queue: move any track, album, or playlist to the front from its actions menu, with a Prioritized badge so you can see it took effect. Retried tracks are prioritized automatically.
- Pause and resume individual albums and playlists, or Pause all and Resume all for the whole queue, from the toolbar.

---

### Fixes

- Fixed a queue stability issue where finished jobs were never cleared from memory, which could fill the queue and stall all new downloads. The queue now drains completed work and resumes pending downloads automatically after a restart.
- Hardened Plex track matching for missed library tracks, with album-position hydration, corrected playlist membership, parenthesized featuring-suffix handling, and tolerant fuzzy matching.
- Excluded live event-stream connections from the API rate limiter so the UI stays connected under load.
- Collapsed duplicate tracks within a playlist import so a song that appears twice no longer fails the import.
- Hid the Artist Spotlight song count when an artist's track total is unknown.

---

# v2.0.0, June 5, 2026

> [!IMPORTANT]
> Synthseek is now multi-user. On first launch you create an admin account through a new setup wizard, and existing single-user installs run a one-time reclaim flow to take ownership of the instance. From there you can add members with local accounts or import them from Plex, and admin-only settings stay hidden from regular members.

> [!IMPORTANT]
> Runtime configuration has moved out of config.yml and into the database, managed from a new Settings page. After upgrading, open Settings and review your configuration.

> [!IMPORTANT]
> Upgrading from v1.x? Keep your existing integration values (SLSKD_API_URL, SLSKD_API_KEY, PLEX_URL, PLEX_TOKEN, LASTFM_API_KEY, FANART_API_KEY, ACOUSTID_API_KEY, MUSICBRAINZ_CONTACT_EMAIL) in docker-compose.yml for the first boot. Synthseek will migrate them into the Settings database automatically. If you have existing data, you must also set ADMIN_MIGRATION_EMAIL, ADMIN_MIGRATION_USERNAME, and ADMIN_MIGRATION_PASSWORD on the first boot so your existing library gets an owner. The container refuses to start with a clear message if data exists and these are missing. Once the instance is up you can remove all of these from the compose file and manage everything from Settings. Fresh installs can ignore all of this and configure from the UI. Check docker-composer.yml file for an example.

> [!WARNING]
> Back up db/ before upgrading. This release ships twelve schema migrations. They run automatically on first boot, so snapshot your SQLite file in case you need to roll back.

### Synthseek 2.0: multi-user, MCP-ready, and provider-independent, with Lidarr delegation, Spotify library import, and file-based playlist import and export

Version 2.0 turns Synthseek from a single-user downloader into a self-managed, multi-user music service. It adds first-class accounts and member management, a built-in MCP server so assistants can drive your library, end-to-end localization, and a Settings UI that replaces hand-edited config files. The catalog and download layers are now fully provider-agnostic, and discovery, playlist import and export, and the Soulseek engine all grew substantially.

---

### Multi-user and accounts

- Multi-user authentication with local accounts and Plex OAuth, replacing the single-user model.
- A first-run setup wizard to create the admin account, with a one-time reclaim flow for existing installs.
- Member management: add local users or import them from Plex, with admin-only sections hidden from members.
- Per-user Plex account linking and a Connected Accounts area, with hardened Plex login.
- Members can connect and import their own Spotify library.
- A self-service profile page to update your profile and change your password.
- Requests are scoped to their owner and show who made them.

---

### MCP server and API access

- A built-in MCP server so assistants like Claude can search, request downloads, inspect your library, tune up settings and read Synthseek logs.
- API keys and a public URL setting, managed from a new MCP settings section.
- An OAuth 2.1 authorization server with a consent screen and connection guidance for MCP clients.

---

### Provider-agnostic library and downloads

- Per-request download-source selection, with an automatic yt-dlp fallback when Soulseek peers cannot deliver.
- Spotify library integration: browse, import, and sync your Spotify library from a new power-table with bulk actions.
- More library providers are on the way.
- Cover art from the active provider is embedded into downloads and Plex playlists.

---

### Discovery

- ListenBrainz and Last.fm discovery integrations that surface recent scrobbles, top tracks, and discovery mixes on the Discover page.
- Optional auto-request of playlists from your ListenBrainz discovery feeds.
- A revamped Discover page with a hero, a library leaderboard, and recent requests.

---

### Playlist import and export

- Import playlists from JSPF, XSPF, and CSV, and export to JSPF, from search and a dedicated import UI.

---

### Localization

- The interface is now available in English and Spanish, with a localized error contract end-to-end and localized relative dates.
- More languages are on the way

---

### Soulseek and the download engine

- A Soulseek user banlist with manual and automatic banning.
- Per-request minimum upload speed and free-slot filters, plus quality and peer options in the download modal.
- Per-job peer dedupe across bitrate fallback tiers and match-accuracy scoring improvements.
- Configurable search timeouts and a more resilient slskd startup.

---

### Lidarr

- Delegate artist additions to Lidarr with tag selection and progressive monitor scopes, selectable per request.

---

### Library, metadata, and operations

- Album genres and a library leaderboard.
- A managed jobs section with manual triggers.
- A logs viewer with export, level filtering, and auto-refresh, backed by a server logs API with a runtime log level.
- A warning when the AcoustID identity differs from the requested track.
- In-app updates: a new Updates section in Settings shows this patch-notes timeline and flags when a newer version is available.

---

### Fixes and hardening

- arm64 images now ship native binaries for the server bundle and the Prisma engine.
- Tolerant Plex track matching for playlist sync.
- The queue engine emits a searching status for every source.
- Malformed ISRC tags are ignored during post-download validation.
- A batch of UI and behavior fixes across search, discover, settings, requests, and theme.
- Next.js and test tooling updated for security advisories.

---

# v1.2.1, May 4, 2026

### Track failures now tell you why

When a track fails, the request card surfaces a typed failure reason
with an icon and tooltip instead of a generic error. Reasons are
classified into:

- **Not found**, no source matched the requested track.
- **Import rejected**, Beets / Plex declined the file (metadata,
  format, or duplicate).
- **P2P failed**, Soulseek peers errored out or never delivered.
- **Other**, fallback for unclassified failures.

The retry path bifurcates accordingly so retries do the right thing
for each kind of failure instead of blindly repeating the same
attempt. Each `TrackRequest` also stores the resolved `downloaded_file`
path for cleaner import diagnostics.

---

### Fixes and improvements

- Container no longer crashes at boot with `chown: /music: Operation
not permitted` when the music library lives on a USB / exFAT / NTFS
  drive. The recursive `chown` on user volumes is replaced by a
  runtime access probe that emits a clear diagnostic instead of
  crashing. Boot is also instant on multi-TB libraries since there's
  no inode traversal, and the host's file ownership is no longer
  mutated by the container
  ([#2](https://github.com/arukaraz/synthseek/issues/2)).
- Malformed ISRC tags no longer break post-download metadata
  validation, they're ignored instead.
- Music cache warmup runs every 6 hours instead of every 25 minutes,
  reducing background load.
- Track count is hidden in the artist album list when unavailable
  instead of showing a placeholder.
- The sort filter is dropped from playlist navigation after submitting
  a request so you land on the freshly-added item.
- Date sort is inverted so the newest items appear first.

---

# v1.2.0, April 19, 2026

> [!IMPORTANT]
> Two files are worth re-checking when you upgrade.
>
> **`config.yml`** has new sections in this release. After deploying,
> check the refreshed `config.example.yml` sitting next to your
> `config.yml`, diff them side-by-side and copy over the new flags
> you want. Your existing `config.yml` is left untouched on upgrade.
>
> **`docker-compose.yml`** no longer needs the `SPOTIFY_CLIENT_ID` /
> `SPOTIFY_CLIENT_SECRET` env vars (Deezer needs no auth) and adds
> optional enrichment knobs (`LASTFM_API_KEY`, `FANART_API_KEY`,
> `MUSICBRAINZ_CONTACT_EMAIL`). Stale Spotify vars are harmless but
> can be removed. The enrichment keys are strongly encouraged even
> though they're optional, they unlock higher-quality artist images,
> album art, discovery, and metadata throughout the app, and the APIs
> are free to register.

> [!WARNING]
> **Back up `db/`** before upgrading. This release ships a schema
> change and it's good hygiene to snapshot your SQLite file in case
> you need to roll back.

### Provider agnostic update (and more)

Completed the migration off Spotify's restricted API and rebuilt the
music metadata layer around a provider-agnostic facade. Deezer is the
default adapter today, no authentication required, no rate-limit
surprises, no Premium gatekeeping. The facade exposes the same shape
(tracks / albums / artists / playlists / genres) regardless of the
underlying provider, so future providers can be added without touching
the UI or the download pipeline.

Content search now runs a smart multi-layer intent classifier (genre rules →
learned patterns → post-search heuristics) to route ambiguous queries
like "workout energy" or "chill sunday" to genre or mood endpoints
instead of plain text search, surfacing better results for natural-
language queries.
This can be disabled in the `config.yml` file to fall back to legacy search.

A support to integrate an LLM-assisted classifier is also in the works as a final fallback for
queries the rule-based layers can't resolve on their own, with adapters
for Ollama (local), OpenAI, Anthropic, and Groq already scaffolded in
the codebase. The feature is parked as **Work in progress**.

---

### Playlist Downloads End-to-End - Plex

You can now request a full playlist from search or discover, Synthseek
will download every track individually, preserve the original ordering,
and reconstruct the playlist inside Plex when the download finishes. If
some tracks resolve late (retries, slow peers), the Plex playlist is
synced incrementally as each new track arrives instead of waiting for
all of them.

A new playlist status badge shows where each playlist is in its life
cycle, **Syncing to Plex…** while the reconstruction is in flight,
then **In Plex ✓** or **Not in Plex** with a retry button if the Plex
side failed. The status is a first-class value in the canonical request
state, so the card visuals (border, gradient, description) transition
naturally without a flash of "partially complete" before the sync
finishes.

I am also working on a workflow to import existing playlists from
multiple music providers directly into Synthseek so you can mirror your current
libraries without having to rebuild them by hand. Parked as **Work in
progress**.

---

### Plex Integration Update

Plex actions are now each individually controllable from `config.yml`:
`library_scan` (toggles the post-import library refresh) and
`playlist_sync` (toggles playlist creation and incremental sync). Both
default to on. After metadata enforcement, the Plex library is now
rescanned with `force=1` so newly tagged files show up immediately.

---

### Minor fixes and improvements

Various small bug fixes, UX polish, and performance tweaks across
search, the request list, and the download pipeline.

---

# v1.1.0, March 26, 2026

### Spotify API Migration (Feb 2026 Breaking Changes)

Adapted to Spotify's February 2026 API restrictions that require Premium
accounts for API access and impose stricter rate limits. Search and album
track limits reduced to 10, trending tracks rewritten to use direct search
instead of playlist endpoints (now requiring user OAuth), and browse
categories replaced with a static genre list.

Currently working on a more reliable metadata provider integration

Reference: https://developer.spotify.com/blog/2026-02-06-update-on-developer-access-and-platform-security

---

### Version Update Notifications

Added automatic detection of new releases published to GitHub Container Registry.
A dismissable ribbon banner appears at the top of the page when a newer version is available.
