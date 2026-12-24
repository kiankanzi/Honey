# Honey

A single-page, full-screen product story for **HIVEN**, a fictional raw-honey brand. One jar stays on screen while four scenes change around it: a misty lake, the ingredients, the benefits, and a dark kitchen.

## Run it

Everything is in `index.html`. There is no build step and nothing to install. Open the file in a browser, or serve the folder:

```bash
python3 -m http.server 8000
```

Then go to <http://localhost:8000>. The page needs an internet connection, because its images, video and fonts load from their original URLs.

## Controls

- **Wheel, trackpad or swipe:** one gesture moves one scene.
- **Down, Page Down, Space:** next scene. **Up, Page Up, Shift+Space:** previous scene. **Home, End:** first and last scene.
- **Nav links** jump straight to a scene.

With reduced motion turned on, scenes change instantly and the water stays still.

For testing, `hiven.go(n)` moves to scene 0–3, `hiven.go(n, true)` skips the animation, and `hiven.state` is the current scene.
