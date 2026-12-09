# portfolio

Personal site of Phan Danh Dat, AI Engineer (LLM, agent, RAG): https://pddczpl.netlify.app/

A static page, no build step: `index.html`, `styles.css`, `script.js`, the CV as a PDF in Vietnamese (`Phan_Danh_Dat_CV.pdf`)
and in English (`Phan_Danh_Dat_CV_EN.pdf`, linked when the page is in English) and one screenshot (`datgold.webp`).
Layout and effects follow the JS Mastery portfolio by Adrian Hajdin (github.com/adrianhajdin/portfolio), rebuilt in plain
HTML, CSS and JavaScript (no code copied; the template has no licence file) and credited in the page footer.
Vietnamese and English text sit side by side in the HTML (`lang="vi"` / `lang="en"`); the VI / EN button shows one of them.
`datgold.webp` is DatGold's own screenshot `design/screenshots/v3/work-panel-changes.png` with the old app name in its
title bar replaced by "DatGold Studio" and the status bar cut off; replace it with a fresh screenshot when there is one.

Preview locally:

```
python -m http.server 8000
```
