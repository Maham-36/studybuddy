Put your 8 room video files here, named EXACTLY like this:

cozy-cafe.mp4
rainy-window.mp4
quiet-library.mp4
fireplace-room.mp4
forest-cabin.mp4
train-window.mp4
seaside-desk.mp4
night-drive.mp4

That's it — src/data/studyRooms.js already points at /videos/<name>.mp4
for each room, so as soon as a file with the matching name shows up here,
that room's video will play automatically. No code changes needed.

If a file is missing or misnamed, the app falls back to that room's
still photo and shows a small badge telling you which filename it
expected, so it's easy to spot a typo.

Tips:
- Format: MP4 (H.264) works everywhere.
- Keep each file reasonably small (under ~15-20MB) since it autoplays
  full-screen — 1080p or 720p is plenty.
- This README is harmless to leave here, or delete it once you're done.
