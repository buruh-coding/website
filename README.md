# Buruh Coding Internasional - Website

This is the source code for [buruhcoding.id](https://buruhcoding.id), the website
of Buruh Coding Internasional, a community for programmers making a living.
Our slogan is "Programmer nyari makan."

Figma: https://www.figma.com/design/w9uPqQa92WXnP3Jmsf5HzX/buruhcoding.id?node-id=0-1&p=f&t=2u3YIuxr1fpoXGaQ-0

## Buruh Toolbox

The toolbox is a collection of community-built developer utilities. The initial
JSON prettifier, UUID generator, and cron explainer run in the browser; their
inputs are not sent to a server. The cron explainer supports five numeric fields
with wildcards, lists, ranges, and steps. Cron implementations may differ,
especially in how they interpret day-of-month and day-of-week fields.

## 🚀 Project Structure

Inside of this (Astro) project, you'll see the following folders and files:

```text
/
├── public/
├── src/
│   ├── data/tools.ts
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

1. Discuss your idea in [Discord](https://discord.com/invite/PbrFrmdPk) or open
   an issue before starting larger changes.
2. Add a page under `src/pages/tools/` and an entry in `src/data/tools.ts` with
   its slug, description, tags, and creator credit. The slug must match the page
   URL.
3. Keep inputs in the browser where practical, explain any external requests,
   and provide accessible labels, keyboard controls, and clear errors. Link to
   the original project and credit its creator when appropriate.
4. Add focused tests for the tool's behavior and run `npm test` and
   `npm run build` before opening a pull request.
