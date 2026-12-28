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
    text: "I enjoy building cool products with reliable data layers that make them work.",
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
    text: "I love playing Ultimate Frisbee, I captained Singapore's Under-24 team at the World Championships, and coached Eusoff Hall to a championship at the 2025 Inter-Hall Games.",
  },
  {
    id: 'travel',
    label: 'Hikes and travels',
    title: 'Hikes and travels',
    text: 'Stories from my hikes and travels are on their way.',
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
    title: 'What I write down',
    text: 'AI-free thoughts that I try to make sense of.',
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
