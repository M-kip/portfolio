# Portfolio

A Frappe app for Moses Kiprono Bett's professional portfolio and online CV. It brings together experience, projects, demos, and writing in a responsive website served by Frappe.

The CV presents a Frappe/ERPNext developer and consultant with experience building healthcare workflows and patient portals, integrating local services, working with legacy databases and APIs, and deploying self-hosted applications.

## Pages

| Route | Page |
| --- | --- |
| `/portfolio` | Portfolio homepage with profile, experience, projects, and writing |
| `/portfolio/demos.html` | Project demos |
| `/cv` | CV with profile, education, core competencies, professional experience, and toolkit |

The CV covers work with Frappe and ERPNext, Marley Healthcare, Vue 3 and TypeScript portals, M-Pesa and KRA integrations, Python and Django REST APIs, Oracle databases, and Docker/Traefik deployments.

## Project structure

```text
portfolio/
├── hooks.py
├── public/
│   ├── builder_assets/       # Styles, scripts, and images used by the CV
│   ├── css/styles.css        # Portfolio site styles
│   ├── data/                 # Project and writing data loaded by the site
│   ├── images/               # Portfolio images and organization logos
│   ├── js/main.js            # Portfolio interactions and data loading
│   └── scripts/              # Optional project and writing data sync scripts
└── www/
    ├── cv/index.html         # CV page, served at /cv
    └── portfolio/
        ├── index.html        # Portfolio homepage
        └── demos.html        # Demos page
```

The portfolio homepage and demos page load project and writing content from JSON files in `portfolio/public/data/`. The CV is a standalone HTML page with its own styles and theme-toggle assets.

## Installation

Install the app on an existing Frappe bench:

```bash
cd /path/to/frappe-bench
bench get-app https://github.com/M-kip/portfolio.git
bench --site your-site install-app portfolio
```

The pages will be available at `http://your-site/portfolio`, `http://your-site/portfolio/demos.html`, and `http://your-site/cv`.

## Updating portfolio data

Project and writing data is stored in `portfolio/public/data/`. The optional sync scripts write their output relative to the current working directory, so run them from `portfolio/public`:

```bash
cd apps/portfolio/portfolio/public
python scripts/sync_medium.py
```

`sync_projects.py` refreshes `data/projects.json` and requires a `GITHUB_TOKEN` environment variable. Before running either script, check its configured GitHub account or feed URL to ensure it points to the intended source.

## Development

This app is installed and served through Frappe/bench. The project declares Python 3.14 or newer in `pyproject.toml`; Frappe itself is managed by bench.

To install the repository's pre-commit hooks:

```bash
cd apps/portfolio
pre-commit install
```

The hooks run Ruff, Prettier, ESLint, and standard file checks. CI also installs the app on a test site and runs the Frappe test suite. Pull requests are checked with pre-commit, Frappe Semgrep rules, and `pip-audit`.

## License

MIT
