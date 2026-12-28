## Getting Started
I think everyone has had the idea of making a website at least once in their life. So I decided to give it a shot. I was also in the rat race of finding an internship or full-time position, so I could kill two birds with one stone by making this website an online, dynamic version of my resume. Showing is a lot better than telling.

So I started with a concept on MS Paint (the canvas for any great developer)

![Concept](/website/website_concept.png)
![Concept](/website/website_concept2.png)

*The concept art for what I wanted my website to look like*

---

## Overview

This is a fully custom personal portfolio website built from scratch using
React and Vite — without any UI component libraries or templates.
It holds my projects, resume and writing.

## Tech Stack

**React**: Overall architecture, with shared layouts for the lists, projects and posts.

**Three.js**: The homepage desk. Every object is modelled in code, with no model files, and it only loads on the homepage.

**Vite**: Build tooling and local development server. Handles JSX
compilation, hot module replacement, and production bundling.

**React Router**: Client-side routing for every section, project and
blog post, with pages loading content from dedicated Markdown files
via `react-markdown`.

**CSS**: Custom design system written from scratch. CSS
variables control the colours, type and spacing. The blue comes from the pinboard on my desk.

**GitHub Pages**: Static hosting via the `gh-pages` npm package. One command (`npm run deploy`) builds the site and publishes it.

---

## Features

- A desk based on my real one, where the objects are the navigation
- Small movements, such as a swaying plant and a laptop that types, with a pause button
- An evening mode
- A still version for people who prefer less motion
- Project and blog pages written in Markdown
- KaTeX formula rendering and GitHub Flavored Markdown table support.
