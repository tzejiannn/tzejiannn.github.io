var e=`## Getting Started\r
I think everyone has had the idea of making a website at least once in their life. So I decided to give it a shot. I was also in the rat race of finding an internship or full-time position, so I could kill two birds with one stone by making this website an online, dynamic version of my resume. Showing is a lot better than telling.\r
\r
So I started with a concept on MS Paint (the canvas for any great developer)\r
\r
![Concept](/website/website_concept.png)\r
![Concept](/website/website_concept2.png)\r
\r
*The concept art for what I wanted my website to look like*\r
\r
---\r
\r
## Overview\r
\r
This is a fully custom personal portfolio website built from scratch using\r
React and Vite — without any UI component libraries or templates.\r
It holds my projects, resume and writing.\r
\r
## Tech Stack\r
\r
**React**: Overall architecture, with shared layouts for the lists, projects and posts.\r
\r
**Three.js**: The homepage desk. Every object is modelled in code, with no model files, and it only loads on the homepage.\r
\r
**Vite**: Build tooling and local development server. Handles JSX\r
compilation, hot module replacement, and production bundling.\r
\r
**React Router**: Client-side routing for every section, project and\r
blog post, with pages loading content from dedicated Markdown files\r
via \`react-markdown\`.\r
\r
**CSS**: Custom design system written from scratch. CSS\r
variables control the colours, type and spacing. The blue comes from the pinboard on my desk.\r
\r
**GitHub Pages**: Static hosting via the \`gh-pages\` npm package. One command (\`npm run deploy\`) builds the site and publishes it.\r
\r
---\r
\r
## Features\r
\r
- A desk based on my real one, where the objects are the navigation\r
- Small movements, such as a swaying plant and a laptop that types, with a pause button\r
- An evening mode\r
- A still version for people who prefer less motion\r
- Project and blog pages written in Markdown\r
- KaTeX formula rendering and GitHub Flavored Markdown table support.\r
`;export{e as default};