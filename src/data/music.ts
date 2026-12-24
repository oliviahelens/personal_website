// Olivia's favorite albums and compositions, in order.
//
// `spotify` is the ID from an open.spotify.com/album/<id> or /track/<id> link,
// and `cover` is that release's art. An entry without a `spotify` ID still
// shows on the page, it just can't be played.

export interface MusicItem {
  title: string;
  artist: string;
  spotify?: string;
  cover?: string;
}

export const albums: MusicItem[] = [
  { title: 'Ceremonials', artist: 'Florence + the Machine' },
  { title: 'Depression Cherry', artist: 'Beach House' },
  { title: '151a', artist: 'Kishi Bashi' },
  { title: 'channel ORANGE', artist: 'Frank Ocean' },
  { title: 'Trilogy', artist: 'The Weeknd' },
  { title: 'The Earth Is Not a Cold Dead Place', artist: 'Explosions in the Sky' },
  { title: 'El Camino', artist: 'The Black Keys' },
  { title: 'Back in Black', artist: 'AC/DC' },
  { title: 'Sounds of Summer', artist: 'The Beach Boys' },
  { title: 'In Rainbows', artist: 'Radiohead' },
  { title: 'My Beautiful Dark Twisted Fantasy', artist: 'Kanye West' },
  { title: 'The Dark Side of the Moon', artist: 'Pink Floyd' },
  { title: 'Cigarettes After Sex', artist: 'Cigarettes After Sex' },
  { title: 'Is This It', artist: 'The Strokes' },
  { title: 'Kind of Blue', artist: 'Miles Davis' },
  { title: 'Oracular Spectacular', artist: 'MGMT' },
  { title: 'Hot Fuss', artist: 'The Killers' },
  { title: 'LONG.LIVE.A$AP', artist: 'A$AP Rocky' },
  { title: 'Veckatimest', artist: 'Grizzly Bear' },
  { title: 'Greatest Hits', artist: 'Queen' },
];

export const compositions: MusicItem[] = [
  { title: 'Jupiter, the Bringer of Jollity', artist: 'Gustav Holst' },
  { title: 'Air on the G String', artist: 'J.S. Bach' },
  { title: 'Fugue in G Minor', artist: 'J.S. Bach' },
  { title: 'Moonlight Sonata', artist: 'Ludwig van Beethoven' },
  { title: 'Piano Concerto No. 2', artist: 'Sergei Rachmaninoff' },
  { title: 'Symphony No. 9', artist: 'Ludwig van Beethoven' },
  { title: 'Ride of the Valkyries', artist: 'Richard Wagner' },
  { title: 'First Breath After Coma', artist: 'Explosions in the Sky' },
  { title: 'Nuages', artist: 'Django Reinhardt' },
  { title: 'In Motion', artist: 'Trent Reznor and Atticus Ross' },
];
