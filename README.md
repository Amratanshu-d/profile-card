# Amratanshu Dwivedi | Software Engineer

A responsive personal portfolio featuring my work in Python automation, voice assistants, and language model security. The site is built with HTML, CSS, and vanilla JavaScript.

## Features

- Light and dark themes with a saved preference
- Scroll-driven project showcase with a reduced-motion layout
- Internship experience, technical skills, education, and published research
- Profile sharing, a downloadable PDF résumé, and a digital contact card

## Run locally

Open `index.html` in a modern browser. The site requires no build step or external packages.

To preview the hosted behavior with Python 3, run this command from the project directory and open [localhost:8000](http://localhost:8000/).

```sh
python -m http.server 8000 --bind 127.0.0.1
```

## Project files

| File | Purpose |
| --- | --- |
| `index.html` | Profile content, navigation, and links |
| `styles.css` | Responsive layouts, themes, and animations |
| `script.js` | Scroll interactions, theme preferences, and sharing |
| `portrait.jpg` | Profile photo and browser icon |
| `Amratanshu_Dwivedi_Resume.pdf` | Downloadable résumé |
| `amratanshu-dwivedi.vcf` | Contact details for address book apps |
| `offline-downloads.js` | Embedded copies of both downloads for direct local file access |

Keep these files together when publishing. When replacing the PDF or vCard, also update its Base64 data in `offline-downloads.js` so local and hosted downloads match.
