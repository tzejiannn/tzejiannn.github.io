// desk.js
// The things on the Home page desk that can be picked up, in tab order.
// `id` matches the object in components/desk/scene.js. `to` adds a button that opens another page.
// `photo` (me only): put the picture in public/photos/ and add its path, e.g. '/photos/joel.jpg'.
//   While it is null, the wall shows a handwritten note instead.

import { PARKS } from './places'

export const THINGS = [
  {
    id: 'me',
    label: 'Me',
    title: "Hi, I'm Joel",
    layout: 'split',
    text: "Just graduated and figuring life out.",
    more: "Building some cool stuff while I'm at it.",
    // Middle section (one string per line/paragraph):
    summary: [
      "Bachelors in Data Science & Analytics at NUS with a minor in Quantitative Finance.",
      "Currently at Workato, learning about how to integrate AI reliably into our systems",
      "Outside of work, I play and coach Ultimate Frisbee, hike, and drink a little too much coffee.",
    ],
    // Drop photos into public/photos/me/ and list them here (opens wide split card with a big photo on the right):
    photos: [
      { src: '/photos/me/IMG_0288.JPG' },
    ],
    to: '/resume',
    action: 'See my resume',
    photo: null,
  },
  {
    id: 'barbara',
    label: 'My semester in the US',
    title: 'The semester I left home',
    text: 'I spent the Winter Quarter at UC Santa Barbara. Best 6 months of my life.',
    more: `The map is a collection of all the places I visited during my time in the States, including ${PARKS} national parks.`,
    to: '/travels',
    action: 'Open the map',
  },
  {
    id: 'ultimate',
    label: 'Ultimate Frisbee',
    title: 'Ultimate Frisbee',
    text: "I love playing Ultimate Frisbee, here are some of my favourite moments.",
    // Drop photos into public/photos/ultimate/ and list them here:
    // photos: [
    //   { src: '/photos/ultimate/u24.jpg', caption: 'Singapore U24 at Worlds' },
    //   { src: '/photos/ultimate/eusoff.jpg', caption: 'Eusoff Hall — 2025 IHG Champs' },
    // ],
    photos: [
      {src: '/photos/ultimate/u24.jpg', caption: 'Singapore U24 Mens Team'},
      {src: '/photos/ultimate/nus.jpg', caption: 'Varsity CHAMPIONS with NUS!'},
      {src: '/photos/ultimate/eusoff.jpg', caption: 'My last IHG with Eusoff'}
    ],
  },
  {
    id: 'travel',
    label: 'Hikes and travels',
    title: 'Hikes and travels',
    text: 'Stories from my hikes and travels are on their way.',
  },
  {
    id: 'coffee',
    label: 'Kopi O Kosong Peng',
    title: 'Kopi O Kosong Peng',
    text: 'My life blood.',
    more: 'Fun Fact: my record was 8 cups and no sleep during my finals period.',
  },
  {
    id: 'tiles',
    label: 'Pile On',
    title: 'Pile On',
    text: "Developed a Bananagrams-inspired game to play with friends.",
    href: 'https://pile-on.tzejiannn.workers.dev/',
    action: 'Play Pile On',
  },
  {
    id: 'laptop',
    label: 'Projects',
    title: 'What I build',
    text: 'Cool things I worked on recently.',
    to: '/projects',
    action: 'Open projects',
  },
  {
    id: 'notebook',
    label: 'Writing',
    title: 'I write sometimes',
    text: 'A place where I try and verbalise my ideas.',
    to: '/blog',
    action: 'Read my writing',
  },
  {
    id: 'phone',
    label: 'Say hi',
    title: 'Say hi',
    text: "I'm looking for a full-time role from 2027, on a team that builds things people depend on.",
    to: '/contact',
    action: 'Contact me',
  },
]
