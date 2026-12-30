# Abraham Acha, portfolio

My cloud and DevOps portfolio: https://airfluke.github.io/my-portfolio/

Plain HTML, CSS and JavaScript with no build step, hosted on GitHub Pages.

## Run it locally

```bash
python3 -m http.server 8000 -d site
```

Open http://localhost:8000.

## How it ships

Pull requests run the checks in `scripts/check.py` (missing files, broken anchors, duplicate ids) and a JavaScript syntax check. A push to `main` runs the same checks, then deploys `site/`.

## Update the CV

Edit `cv/cv.html`, then print it to `site/Abraham-Acha-CV.pdf` from Chrome (A4, one page, no headers or footers).
