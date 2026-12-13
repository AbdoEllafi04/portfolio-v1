# Portfolio v1

The first version of my portfolio site, which ran on abdulrahman.ly until December 2026.
I've made the code public so anyone can read it, learn from it, or use it for their own site.

Live: https://abdulrahman.ly/v1/

Plain HTML, CSS and JavaScript. No framework and no build step.
[GSAP](https://gsap.com) with ScrollTrigger runs the scroll animations and
[Lenis](https://github.com/darkroomengineering/lenis) the smooth scrolling.

## Run it

```sh
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Make it your own

- All the text, projects and links are in `assets/js/content.js`. The page is built from that file,
  so most changes happen there. Wrap words in `**double asterisks**` to make them bold.
- Screenshots go in `assets/img/projects/`: portrait phone shots, about 600px wide, WebP.
  Each project lists three of them under `screens`.
- After adding screenshots, run `python3 tools/make_thumbs.py` (needs Pillow) to make the small
  copies the wheel in the hero uses.
- Put your `cv.pdf` next to `index.html` for the Download CV button.
- Change the name, description and link-preview tags in `index.html`, and replace
  `assets/img/og-image.png` and the icons.

## Files

```
index.html
404.html
assets/css/styles.css
assets/js/content.js     text, projects, experience, skills, contact
assets/js/main.js        builds the page from content.js, theme switch, header
assets/js/wheel.js       the wheel of app screens in the hero
assets/js/motion.js      intro loader and scroll animations
assets/vendor/           GSAP, ScrollTrigger, Lenis
tools/make_thumbs.py     wheel thumbnails
```

## License

The code is MIT, see `LICENSE`. My name, the text, the CV and the app screenshots are not part of
that: please replace them with your own. GSAP and Lenis keep their own licenses, listed in
`assets/vendor/LICENSES.txt`.
