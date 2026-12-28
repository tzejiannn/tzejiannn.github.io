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
    text: "I build data systems in Singapore, and I care a lot about whether they're right.",
    to: '/resume',
    action: 'See my resume',
    photo: null,
  },
  {
    id: 'barbara',
    label: 'My semester in the US',
    title: 'The semester I left home',
    text: 'I spent a semester at UC Santa Barbara. It was my first time living outside Singapore, and I found out I learn fastest when nothing is familiar.',
    more: `The map has everywhere I've been in the States so far, including ${PARKS} national parks.`,
    to: '/travels',
    action: 'Open the map',
  },
  {
    id: 'ultimate',
    label: 'Ultimate Frisbee',
    title: 'Ultimate Frisbee',
    text: "I captained Singapore's Under-24 team at the World Championships, and coached Eusoff Hall to a championship at the 2025 Inter-Hall Games. There's no referee in ultimate, so you make your own calls and have to be honest about them.",
  },
  {
    id: 'travel',
    label: 'Hikes and travels',
    title: 'Hikes and travels',
    text: 'This is my film camera. Stories from my hikes and travels are on their way.',
  },
  {
    id: 'laptop',
    label: 'Projects',
    title: 'What I build',
    text: 'Data systems, mostly, and the checks that catch them when they go wrong.',
    to: '/projects',
    action: 'Open projects',
  },
  {
    id: 'notebook',
    label: 'Writing',
    title: 'What I write down',
    text: 'The longer stories behind the work, including the parts that went wrong.',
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
