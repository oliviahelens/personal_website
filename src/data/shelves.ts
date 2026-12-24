// Which shelf of the bookcase things go on. Books from the Goodreads export
// land on "Everything else" unless their ID is listed here; favorites and
// current reads come from Goodreads itself.

export const PLAYS = [
  '9166669', '380609', '59926998', '1625', '12938', '43913694', '1420', '7728',
  '1622', '17716', '1554', '47021', '12996', '37793', '292275', '104837',
];

export const POETRY = [
  '13627214', '24874339', '38727914', '207715211', '915884', '24874364', '24874353', '24874363',
  '76546', '2355014', '52136448', '27494', '42038', '15944480', '133380', '782580', '80410',
  '1375', '1381', '220450463', '1715', '15645', '15997', // epics
];

export const STORIES = [
  '57932409', '55045813', '29864598', '221833155', '24874365', '208438434', '24874358', '25030857',
  '3946814', '24874361', '30141182', '286957', '6219656', '120555', '4808763', '157076',
  '899492', '10176119', '23919', '18386', '11012', '60786194', '30212602',
];

// Favorites that aren't in the Goodreads export: [title, author].
type Extra = [title: string, author: string];

export const MORE_PLAYS: Extra[] = [
  ['The Ghost Sonata', 'August Strindberg'],
  ['A Dream Play', 'August Strindberg'],
  ['Happy Days', 'Samuel Beckett'],
  ['The Cherry Orchard', 'Anton Chekhov'],
  ['Uncle Vanya', 'Anton Chekhov'],
  ['Maybe Happy Ending', 'Hue Park and Will Aronson'],
  ['Marjorie Prime', 'Jordan Harrison'],
];

export const MORE_POETRY: Extra[] = [
  ['Ash Wednesday', 'T.S. Eliot'],
  ['The Love Song of J. Alfred Prufrock', 'T.S. Eliot'],
  ["When Lilacs Last in the Dooryard Bloom'd", 'Walt Whitman'],
  ['Song of Myself', 'Walt Whitman'],
  ['Ode on Melancholy', 'John Keats'],
  ['Ode on a Grecian Urn', 'John Keats'],
  ['A Psalm of Life', 'Henry Wadsworth Longfellow'],
  ['Ulysses', 'Alfred, Lord Tennyson'],
  ['To His Coy Mistress', 'Andrew Marvell'],
  ['The Second Coming', 'W.B. Yeats'],
];

export const MORE_STORIES: Extra[] = [
  ['The Library of Babel', 'Jorge Luis Borges'],
  ['The Book of Sand', 'Jorge Luis Borges'],
  ['Tlön, Uqbar, Orbis Tertius', 'Jorge Luis Borges'],
  ['The Spinner and the Monks', 'D.H. Lawrence'],
  ['The Wall', 'Jean-Paul Sartre'],
  ["The Emperor's New Clothes", 'Hans Christian Andersen'],
  ['The Nine Billion Names of G-d', 'Arthur C. Clarke'],
  ['The Star', 'Arthur C. Clarke'],
  ['The Egg', 'Andy Weir'],
  ['There Will Come Soft Rains', 'Ray Bradbury'],
  ['The Ones Who Walk Away from Omelas', 'Ursula K. Le Guin'],
  ['The Enigma of Amigara Fault', 'Junji Ito'],
  ['The Cask of Amontillado', 'Edgar Allan Poe'],
  ['The Masque of the Red Death', 'Edgar Allan Poe'],
  ['Answer', 'Fredric Brown'],
];

// Different titles for spines that can't hold the full one, or could be taken
// for another book. The full title still shows when the book is pulled out.
// Keyed by full title.
export const SPINE_TITLES: Record<string, string> = {
  Ulysses: "Tennyson's Ulysses", // not Joyce's
  'We Can Remember It for you Wholesale and Other Classic Stories': 'We Can Remember It for You Wholesale',
  'The Declaration of Independence and United States Constitution with Bill of Rights and all Amendments (Annotated)':
    'The Declaration of Independence & U.S. Constitution',
};
