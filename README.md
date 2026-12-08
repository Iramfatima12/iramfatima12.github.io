# Iram Fatima’s portfolio

Open `index.html` to preview the page. To deploy on GitHub Pages, put the contents of this folder in the publishing root of `iramfatima12.github.io`. Keep the filenames and the `assets/` folder together.

## Included media

All twelve projects have silent, illustrated walkthroughs built from their documented workflows. Each MP4 has a matching WebP cover in `assets/`. The AI Receptionist and HVAC Voice Agent also include full-size JPEG posters. The sharing image is `assets/og.png` (1200 × 630).

Each project has an inline player. Select **Play walkthrough** on the cover or **Watch demo** below the project description to watch it in place. Expand **Explore applied ML projects** to see those five previews. The receptionist walkthrough also appears in the hero. On phones or with reduced motion enabled, the hero waits for a click. With JavaScript disabled, the covers link directly to their MP4s.

## Replace a walkthrough

1. Export a browser-compatible H.264 MP4 under 10 MB and a matching WebP cover under 100 KB. Replacing the existing files with the same names updates every placement.
2. If a filename changes, update the figure’s `data-video`, the cover image’s `src` and the `noscript` link’s `href` in `index.html`. For the receptionist, update both the hero and its project card.
3. Open the page and test the player from the relevant card or applied ML entry. Update the descriptive labels when replacing an illustration with a screen recording.

## Remaining content

- **Project links.** Confirm the RAG Document Q&A repository. Supply a public demo or code link for Brain Tumor Detection, Pneumonia Detection, and Medical AI Assistant. Replace their TODO labels in `index.html` with working links. When the Google Sheets MCP Server repository is ready, add its link beside the walkthrough button.
- **Portrait.** Optionally add `assets/photo.jpg` or a WebP portrait, then set `portfolioMedia.photo` in `site.js` to its relative path.
- **Future projects.** The Selected Work section includes two commented MCP card slots and two commented n8n card slots. Add the verified title, problem, behavior, proof, stack and project URL before enabling a slot. Edit only the comment delimiters around that card.

If you change the public hostname, update the absolute URLs in `index.html`, `robots.txt`, and `sitemap.xml` together.
