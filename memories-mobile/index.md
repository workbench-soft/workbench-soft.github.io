---
title: Memories
last_modified_at: 2026-12-18
---

# Memories: on this day photos from your NAS

Memories is an Android app that shows what happened on this day in earlier years. It reads the photos and videos straight from your QNAP or Synology NAS. It works like Google Photos memories, and your photos stay at home.

**[Download the APK]({{ site.download_url }})** · [Privacy policy](privacy-policy.html)

<p>
  <img src="assets/drone.jpg" width="200" height="390" alt="Today screen with drone photos from 4 years ago in Canberra" loading="lazy">
  <img src="assets/trip.jpg" width="200" height="390" alt="Photos of one day of a trip abroad" loading="lazy">
  <img src="assets/route.jpg" width="200" height="390" alt="Route of a trip on a map, with numbered stops and arrows" loading="lazy">
  <img src="assets/viewer.jpg" width="200" height="390" alt="Full screen photo viewer with a small map" loading="lazy">
  <img src="assets/archive.jpg" width="200" height="390" alt="Archive of years and months with the countries visited" loading="lazy">
  <img src="assets/places.jpg" width="200" height="390" alt="Search of photos by place" loading="lazy">
</p>

## What it does

- **Daily reminder** at the time you pick, such as "3 years ago in Japan".
- **Today** shows the photos of this day in each earlier year, split by place.
- **Trips** open every photo of a trip abroad with its route on a map. Arrows show the way between numbered stops. Tap a stop to see its photos, or pick one day of the trip. Add former homes and their dates under Settings, Home.
- **Archive** opens any year and month, with the countries you visited.
- **People** group photos and videos can appear under several people. Open a person’s card to review uncertain matches and unassign several at once with the updated NAS face engine. Adjust the confidence cutoff with the slider and hold a tile to select a range.
- **Face frames** open a photo from People. A thick blue frame marks the selected person. Dashed frames mark other indexed faces. Labels show known names and ages at capture.
- **Phone backup** uploads the camera folder to dated NAS folders, then frees up the phone.
- **NAS sorting** moves stray photos into the folder of their date and place.

## Guides

- **[On this day photos from your NAS](guides/on-this-day-photos-from-nas.html)** what the app shows each day and how it picks the year.
- **[WebDAV on QNAP](guides/qnap-webdav.html)** and **[WebDAV on Synology](guides/synology-webdav.html)** the NAS setup.
- **[Android photos to the NAS](guides/android-photos-to-nas.html)** the backup into dated folders.
- **[NAS photos away from home](guides/nas-photos-away-from-home.html)** Tailscale on the NAS and the phone.

## Your photos stay home

- **No cloud** the phone reads the NAS over WebDAV. No server sits in between.
- **No account** the app sends no data to the developer. Ads come from Google AdMob, see the [privacy policy](privacy-policy.html).
- **Offline places** a GPS point turns into "Kyoto, Japan" from a database inside the app. No photo location leaves the phone.

## Questions

### Which NAS does it work with?

Any NAS or home server that serves WebDAV, such as QNAP, Synology or TrueNAS. The guides show how to turn WebDAV on for [QNAP](guides/qnap-webdav.html) and [Synology](guides/synology-webdav.html).

### Can I see my photos away from home?

Yes. The app reaches the NAS through Tailscale or a remote address. With Tailscale the NAS stays closed to the internet. See [NAS photos away from home](guides/nas-photos-away-from-home.html).

### How does it handle a big photo library?

The phone reads only the first bytes of each file to get its date and GPS point. A library of tens of thousands of photos indexes on the phone in the background. An optional indexer in a container on the NAS does it faster.

### Is there an iPhone version?

No. Memories runs on Android phones only.

### What does it cost?

It is free. You can support it through [GitHub Sponsors](https://github.com/sponsors/oleg-chibikov).

<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  "name": "Memories",
  "description": "On this day photo memories from your own QNAP or Synology NAS. No cloud, no account.",
  "operatingSystem": "Android",
  "applicationCategory": "MultimediaApplication",
  "url": "https://workbench-soft.com/memories-mobile/",
  "downloadUrl": "{{ site.download_url }}",
  "image": "https://workbench-soft.com/memories-mobile/assets/icon.png",
  "author": { "@type": "Person", "name": "Oleg Chibikov" },
  "offers": { "@type": "Offer", "price": "0", "priceCurrency": "USD" }
}
</script>

<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  "name": "Memories",
  "description": {{ site.description | strip | jsonify }},
  "operatingSystem": "Android",
  "applicationCategory": "MultimediaApplication",
  "offers": { "@type": "Offer", "price": "0", "priceCurrency": "USD" },
  "downloadUrl": {{ site.download_url | jsonify }},
  "image": {{ "/assets/og.png" | absolute_url | jsonify }},
  "url": {{ "/" | absolute_url | jsonify }},
  "author": { "@type": "Person", "name": {{ site.author | jsonify }} }
}
</script>
