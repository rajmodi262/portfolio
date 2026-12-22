<h1 align="center">raj-modi portfolio</h1>
<p align="center"><b>My personal site. Plain HTML, CSS and JavaScript, with no build step.</b></p>
<p align="center"><a href="https://raj-modi-iota.vercel.app/"><b>Open the live site</b></a></p>

![Home page](docs/images/01-home.jpg)

Besides the usual projects and experience, it has a small game, **Catch the planted error**, and a working terminal.

![Catch the planted error](docs/images/02-projects.jpg)

```mermaid
flowchart LR
  H["index.html"] --> C["style.css"] & J["main.js"]
  J --> G["Planted-error game"] & T["Terminal"] & M["Motion, with a pause button"]
  H --> V["Vercel"]
```

| File | Purpose |
|---|---|
| `index.html` | All the content |
| `style.css` | Look and layout |
| `main.js` | Game, terminal and motion |
| `shots/` | Project pictures |
| `vercel.json` | Hosting settings |

## Run it

```bash
python -m http.server 8090     # http://localhost:8090
```

There is no server code and no database.
