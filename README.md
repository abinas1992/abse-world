# Happy Anniversary ❤️

A surprise anniversary website: envelope intro, falling petals, live "together for" counter,
story timeline, polaroid photo wall, rotating quotes, flip cards, a typed love letter and a final question.

## 1. Personalise
Edit **only `config.js`**:
- `weddingDate` – your real wedding date/time (drives the counter and "Nth Anniversary")
- `timeline`, `gallery` – captions + photo file names
- `quotes`, `reasons`, `letter` – your words
- `music` – an mp3 in `/music` (or `""` for none)

Put photos in `/photos` using the names in `config.js` (e.g. `photos/1.jpg`).
Any missing photo shows a pretty placeholder, so nothing breaks.
Tip: resize photos to ~1600px wide (under ~500 KB each) so it loads fast on her phone.

## 2. Test locally
Just double-click `index.html`, or run `python3 -m http.server` in this folder and open http://localhost:8000

## 3. Host on GitHub Pages
```bash
git init
git add .
git commit -m "Happy anniversary"
git branch -M main
git remote add origin https://github.com/<your-username>/<repo-name>.git
git push -u origin main
```
Then on GitHub: **Settings → Pages → Build and deployment → Source: Deploy from a branch → Branch: `main` / `(root)` → Save.**
After a minute it's live at `https://<your-username>.github.io/<repo-name>/`.

### Keep the surprise
- A public repo means anyone can see the photos. Use a random-ish repo name (e.g. `our-little-world-1112`).
- Private repos can only use Pages on paid GitHub plans.
- File names are case-sensitive on GitHub Pages: `Photo1.JPG` ≠ `photo1.jpg`.
