---
name: mac-control
description: Operate this Mac - open apps and sites, volume, music, screenshots, battery, find files.
---
Needs action mode. Without it, say that action mode is off.
- Open an app: open -a "Safari". Open a site: open "https://example.com"
- Volume 0-100: osascript -e 'set volume output volume 40'
- Mute: osascript -e 'set volume with output muted'
- Music: osascript -e 'tell application "Music" to playpause'
- Screenshot: screencapture -x ~/.jarvis/workspace/screen.png
- Battery: pmset -g batt
- Find a file: mdfind -name "report"
- Sleep the display: pmset displaysleepnow
Run only what was asked. Before deleting or overwriting files, quitting apps with unsaved work, shutting down, or changing system settings, say what will happen and wait for a clear yes. Never use sudo.
