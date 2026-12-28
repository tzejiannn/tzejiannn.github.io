// places.js
// Every stop on the map (the wall on the Home page, and /travels), in the order the arrows go through them.
//
// To add a photo: put it in public/photos/travels/ and set photo: '/photos/travels/arches.jpg'.
// `note` is one line in your own words, shown under the photo.
//
// `icon` is a name from components/map/icons.js. `at` is where it sits, in the map's own 975 x 610 units:
// the real spot, moved slightly where several stops are close together.

export const PLACES = [
  { id: 'santa-barbara', name: 'Santa Barbara', icon: 'home', at: [49, 348], home: true, photo: null, note: 'School and home for a semester, at UCSB.' },
  { id: 'los-angeles', name: 'Los Angeles', icon: 'sign', at: [85, 375], photo: null, note: '' },
  { id: 'san-diego', name: 'San Diego', icon: 'sail', at: [103, 403], photo: null, note: '' },
  { id: 'mt-baldy', name: 'Mt Baldy', icon: 'snowboard', at: [108, 351], photo: null, note: '' },
  { id: 'joshua-tree', name: 'Joshua Tree', icon: 'joshua', at: [129, 377], park: true, photo: null, note: '' },
  { id: 'las-vegas', name: 'Las Vegas', icon: 'dice', at: [153, 328], photo: null, note: '' },
  { id: 'sequoia', name: 'Sequoia', icon: 'sequoia', at: [86, 317], park: true, photo: null, note: '' },
  { id: 'kings-canyon', name: 'Kings Canyon', icon: 'bear', at: [108, 292], park: true, photo: null, note: '' },
  { id: 'pinnacles', name: 'Pinnacles', icon: 'spires', at: [59, 297], park: true, photo: null, note: '' },
  { id: 'monterey', name: 'Monterey', icon: 'jelly', at: [26, 294], photo: null, note: '' },
  { id: 'san-francisco', name: 'San Francisco', icon: 'bridge', at: [28, 261], photo: null, note: '' },
  { id: 'sacramento', name: 'Sacramento', icon: 'capitol', at: [57, 245], photo: null, note: '' },
  { id: 'lake-tahoe', name: 'Lake Tahoe', icon: 'lake', at: [90, 240], photo: null, note: '' },
  { id: 'yosemite', name: 'Yosemite', icon: 'dome', at: [81, 272], park: true, photo: null, note: '' },
  { id: 'great-basin', name: 'Great Basin', icon: 'basin', at: [180, 268], park: true, photo: null, note: '' },
  { id: 'arches', name: 'Arches', icon: 'arch', at: [265, 278], park: true, photo: null, note: '' },
  { id: 'canyonlands', name: 'Canyonlands', icon: 'mesa', at: [251, 307], park: true, photo: null, note: '' },
  { id: 'capitol-reef', name: 'Capitol Reef', icon: 'reef', at: [230, 281], park: true, photo: null, note: '' },
  { id: 'bryce-canyon', name: 'Bryce Canyon', icon: 'hoodoo', at: [218, 312], park: true, photo: null, note: '' },
  { id: 'mesa-verde', name: 'Mesa Verde', icon: 'dwelling', at: [277, 327], park: true, photo: null, note: '' },
  { id: 'zion', name: 'Zion', icon: 'zion', at: [185, 309], park: true, photo: null, note: '' },
  { id: 'grand-canyon', name: 'Grand Canyon', icon: 'canyon', at: [206, 343], park: true, photo: null, note: '' },
  { id: 'new-york', name: 'New York', icon: 'city', at: [870, 216], photo: null, note: '' },
  { id: 'boston', name: 'Boston', icon: 'tea', at: [909, 167], photo: null, note: '' },
  { id: 'new-england', name: 'New England', icon: 'leaf', at: [890, 133], photo: null, note: '' },
  // Further south than the map goes
  { id: 'chichen-itza', name: 'Chichen Itza, Mexico', icon: 'pyramid', at: [600, 640], beyond: true, photo: null, note: '' },
  { id: 'medellin', name: 'Medellin, Colombia', icon: 'cable', at: [724, 652], beyond: true, photo: null, note: '' },
]
export const PARKS = PLACES.filter(p => p.park).length
