# LeadPredictor

LeadPredictor is a browser-based campaign funnel calculator. Enter campaign revenue, average order value, and response rates to estimate customers, leads, and prospects, then view an illustrative monthly breakdown for a selected campaign date range.

## Overview

The calculator derives campaign funnel totals from the entered values:

1. **Customers** = `ceil(total revenue / average order value)`
2. **Leads** = `ceil(customers × 100 / lead response rate)`
3. **Prospects** = `ceil(leads × 100 / prospect response rate)`

Results update as inputs change. The monthly chart distributes these calculated campaign totals evenly across the selected months, assigning any remainder to the earliest months. It is an estimate based on that distribution, not historical monthly data.

## Features

- Live Prospects, Leads, and Customers totals, with category percentages and progress bars.
- Revenue and average order value inputs with validation.
- Lead and prospect response-rate sliders that support hundredth-percent increments and display two decimal places.
- Currency display options for USD, EUR, and GBP. Selecting a currency changes the displayed currency labels; it does not convert amounts using exchange rates.
- Campaign start and end dates, including date ranges across multiple years.
- Responsive monthly horizontal stacked chart with prospects, leads, and customers, a dynamic People axis, and month-level tooltips.
- Dark dashboard interface and inline SVG branding, icons, and language flags.
- English and Bulgarian language options, with interface text, validation messages, chart labels, accessible labels, dates, and number formatting updated when the language changes.

## Technologies

- HTML5
- CSS3
- Vanilla JavaScript (ES6+)
- Browser APIs: DOM, `Intl`, and `Date`

The project has no framework, external runtime libraries, package manager, or build step.

## Installation and setup

You need a modern web browser. Git is only needed if you want to clone the repository.

```bash
git clone https://github.com/TodorovskaJ/LeadPredictor.git
cd LeadPredictor
```

No dependency installation or compilation is required.

## Run locally

The simplest option is to open `index.html` in a browser.

Alternatively, run a local static server from the project root (requires Python):

```bash
python -m http.server 8000
```

Then visit [http://localhost:8000](http://localhost:8000). Stop the server with `Ctrl+C`.

## Project structure

```text
LeadPredictor/
├── index.html   # Dashboard structure and form controls
├── script.js    # Validation, funnel calculations, and chart behavior
├── style.css    # Dashboard layout, visual design, and responsive styles
└── README.md    # Project documentation
```

## Git and GitHub workflow

Use a feature branch for each focused change, write descriptive commit messages, and open a pull request for review:

```bash
git switch main
git pull origin main
git switch -c feature/short-description
# Make and verify your changes
git add <files>
git commit -m "Describe the change"
git push -u origin feature/short-description
```

Open a pull request from the feature branch to `main`. Summarize the change and include relevant verification notes.

To undo a change that has already been committed, use `git revert` on a branch and submit the resulting commit for review. Revert creates a new commit rather than rewriting shared history:

```bash
git switch -c revert/short-description
git revert <commit-sha>
git push -u origin revert/short-description
```

This repository's history includes a Clear All calculator change (`440a890`), which was later reverted by `a2d5d54` and merged through [pull request #7](https://github.com/TodorovskaJ/LeadPredictor/pull/7). That feature is not present in the current application.

## Netlify deployment

This is a static site and does not require a build command:

1. Import the GitHub repository into Netlify.
2. Select the production branch (usually `main`).
3. Leave the build command empty and set the publish directory to `.` (the repository root).
4. Deploy the site.

**Live site:** `https://your-site-name.netlify.app` *(replace with the deployed site URL)*

## Author

[Jovana Todorovska](https://github.com/TodorovskaJ)