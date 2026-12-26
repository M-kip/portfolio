# Portfolio

A [Frappe](https://frappeframework.com) app that serves as my personal portfolio — hosting my CV and project showcase as static pages.

Built by designing pages in [Frappe Builder](https://frappe.io/builder) and exporting them into this app, so the site runs on a plain Frappe/bench install with no Builder instance needed.

## Pages

| Route | Description |
|-------|-------------|
| `/cv` | My online CV — profile, engagements, core competencies, professional experience, education and contact details |

The CV page includes:

- **Profile** — Moses Kiprono Bett, Bachelor in Computer Science (Moi University, Eldoret; University of Dar es Salaam)
- **Core competencies** — Python, MariaDB, Redis, PostgreSQL, containerization, orchestration, hosting, DevOps, ERP migrations
- **Professional experience** — including work with Marley Healthcare (Dar es Salaam, Tanzania)
- **Toolkit, Contact and Engagement** sections

## Project structure

```
portfolio/
├── export_builder.py              # Exports Frappe Builder pages into this app
├── portfolio/
│   ├── hooks.py                   # App hooks
│   ├── www/
│   │   └── cv/
│   │       └── index.html         # CV page, served at /cv
│   ├── public/
│   │   └── builder_assets/         # Exported images, styles and scripts
│   │       ├── page_styles/
│   │       ├── page_scripts/
│   │       └── *.jpg / *.webp      # Favicon and page images
│   └── templates/
```

Pages are plain HTML with a small built-in event helper (`window.events` with `dispatch`/`listen` callbacks) — no external JavaScript libraries are required.

## How pages are exported

`export_builder.py` converts published Builder pages into static HTML:

1. Fetches each route (e.g. `/cv`) from the running site.
2. Copies referenced images, styles and scripts from `sites/<site>/public/files` into `portfolio/public/builder_assets/` and rewrites asset paths to `/assets/portfolio/builder_assets/`.
3. Strips Builder analytics/preview scripts (so the page never calls missing Builder APIs).
4. Writes the result under `portfolio/www/`.

Before running it, edit the constants at the top of the script to match your setup:

```python
SITE_URL = "http://localhost:8000"   # Your bench URL
SITE_NAME = "site1.localhost"        # Your site folder name
APP_NAME = "portfolio"               # This app
ROUTES = ["/cv"]                     # Published Builder routes to export
```

Then run it from the bench root:

```bash
cd $PATH_TO_YOUR_BENCH
python apps/portfolio/export_builder.py
```

## Installation

You can install this app using the [bench](https://github.com/frappe/bench) CLI:

```bash
cd $PATH_TO_YOUR_BENCH
bench get-app $URL_OF_THIS_REPO --branch develop
bench install-app portfolio
```

Once installed, the CV is available at `http://<your-site>/cv`.

## Contributing

This app uses `pre-commit` for code formatting and linting. Please [install pre-commit](https://pre-commit.com/#installation) and enable it for this repository:

```bash
cd apps/portfolio
pre-commit install
```

Pre-commit is configured to use the following tools for checking and formatting your code:

- ruff
- eslint
- prettier
- pyupgrade

## CI

This app can use GitHub Actions for CI. The following workflows are configured:

- CI: Installs this app and runs unit tests on every push to `develop` branch.
- Linters: Runs [Frappe Semgrep Rules](https://github.com/frappe/semgrep-rules) and [pip-audit](https://pypi.org/project/pip-audit/) on every pull request.

## License

MIT
