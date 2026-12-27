# Buruh Coding Internasional - Website

This is the source code for [buruhcoding.id](https://buruhcoding.id), the website
of Buruh Coding Internasional, a community for programmers making a living.
Our slogan is "Programmer nyari makan."

Figma: https://www.figma.com/design/w9uPqQa92WXnP3Jmsf5HzX/buruhcoding.id?node-id=0-1&p=f&t=2u3YIuxr1fpoXGaQ-0

## Community projects

The homepage highlights community projects listed in `src/data/projects.ts`.
To suggest a project, share it in Discord or open an issue. When adding a
project, include its name, a short Indonesian description, a working link, tags,
and its creator's preferred credit, with their permission.

## Buruh Toolbox

The toolbox is a collection of community-built developer utilities. Tools run
in the browser; their inputs are not sent to a server. The cron explainer
supports five numeric fields with wildcards, lists, ranges, and steps. Cron
implementations may differ, especially in how they interpret day-of-month and
day-of-week fields. Individual tools describe their input formats and limits.
JSONPath supports RFC 9535 filters without executing JavaScript; the schema
validator does not fetch remote references. Markdown previews omit images and render raw
HTML as text. SVG previews use a sanitized subset without external resources.
The Base64 image tool supports PNG, JPEG, GIF, WebP, and UTF-8 SVG without document types, up to 10 MiB.
SVG previews are sanitized, while downloads preserve the original image bytes.

## 🚀 Project Structure

Inside of this (Astro) project, you'll see the following folders and files:

```text
/
├── public/
├── src/
│   ├── data/ (projects and tools)
│   ├── layouts/
│   ├── pages/
│   │   └── tools/
│   └── styles/
└── package.json
```

Astro looks for `.astro` or `.md` files in the `src/pages/` directory. Each page is exposed as a route based on its file name.

Any static assets, like images, can be placed in the `public/` directory.

## 🧞 Commands

All commands are run from the root of the project, from a terminal:

| Command                   | Action                                           |
| :------------------------ | :----------------------------------------------- |
| `npm install`             | Installs dependencies                            |
| `npm run dev`             | Starts local dev server at `localhost:4321`      |
| `npm run build`           | Build your production site to `./dist/`          |
| `npm run preview`         | Preview your build locally, before deploying     |
| `npm run astro ...`       | Run CLI commands like `astro add`, `astro check` |
| `npm run astro -- --help` | Get help using the Astro CLI                     |

## Contributing Guidelines

- Avoid using frameworks or libraries that are not already included in the project.
- Use plain HTML, CSS, and JavaScript as much as possible.

### Contributing a tool

1. Discuss your idea in [Discord](https://discord.gg/V9aBp2KVZB) or open
   an issue before starting larger changes.
2. Add a page under `src/pages/tools/` and an entry in `src/data/tools.ts` with
   its slug, description, tags, creator credit, and a distinct identifier hue in
   degrees. The slug must match the page URL. The shared utility pages are configured in `src/data/utilities.ts` and
   use `src/scripts/utilities.js` to run their browser-side logic.
3. Keep inputs in the browser where practical, explain any external requests,
   and provide accessible labels, keyboard controls, and clear errors. Link to
   the original project and credit its creator when appropriate.
4. Add focused tests for the tool's behavior and run `npm test` and
   `npm run build` before opening a pull request.
