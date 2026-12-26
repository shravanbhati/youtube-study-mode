# YouTube Study Mode

Watch the video you came for without the rest of YouTube pulling you away. This is a free script for Safari on iPad that hides distractions and makes the player easier to use.

![The Study Mode panel in light and dark themes](banner.png)

**[Get the script](youtube-study-mode.user.js)** · [Install](#install) · [Features](#features) · [Problems](#if-something-goes-wrong)

## Features

- Hides the home feed, recommendations, Shorts, comments, live chat, end screens and more
- Press and hold a video to play it at 2x, with the controls out of the way
- Hides the full screen controls after 4 seconds without a touch
- Turns off autoplay
- Light and dark themes, with a switch for each option

## Install

You need an iPad with Safari and the free Userscripts app.

1. Install **[Userscripts from the App Store](https://apps.apple.com/us/app/userscripts/id1463298887)** ([source code](https://github.com/quoid/userscripts)).
2. Open the app and choose a folder for your scripts.
3. On your iPad, open **Settings > Apps > Safari > Extensions > Userscripts**. Turn it on and allow **youtube.com**.
4. Open **[youtube-study-mode.user.js](youtube-study-mode.user.js)**, download it, and save it to the folder from step 2.
5. Open **[YouTube](https://www.youtube.com)** in Safari and reload the page.

## Use

Tap the chick button on YouTube. Drag it to move it. The eye button hides it, and a small edge tab brings it back. The moon changes the theme.

The menu has two tabs that work on their own.

| Tab | What it controls |
| --- | --- |
| Block | Feeds, watch page and video details that you want hidden |
| Player | Auto-hide, 2x hold, Safari player, autoplay, annotations, top bar, bell |

## Update

Download the newest file and save it over the old one. The Userscripts app shows the version number.

## If something goes wrong

- **No chick button:** check that Userscripts is on and allowed for youtube.com, then reload.
- **A switch does nothing:** YouTube changes its pages often, so some rules can stop working.
- **The X and picture-in-picture buttons stay in full screen:** they belong to Safari and the script cannot remove them.

## Good to know

The script is built for iPad. Computers and other browsers have not been tested. It cannot judge whether a video you search for is suitable.
