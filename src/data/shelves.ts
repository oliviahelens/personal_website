// Which shelf of the bookcase things go on. Books from the Goodreads export
// land on "Miscellany" unless their ID is listed here; favorites and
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
  '21348',
];

export const SCIFI = [
  '37562956', '33257757', '8648', '139390', '18966806', '18966819', '15839976', '61755286',
  '44767458', '8909', '13079982', '5129', '61439040', '16793', '77111',
  '19103097', '10079321', '6101718', '10357575', '12936', '41817486', '9532', '57891',
  '59263', '334123', '59264', '27712', '30165203', '5907', '12067', '20518872',
  '44492285', '76778', '18373', '3636', '34454589',
  '28194', '11127',
];

export const NOVELS = [
  '60101521', '10959', '24583', '7624', '2175', '485894', '2956', '9216051',
  '662', '5308', '5246', '890', '18254', '4406', '17690', '157993',
  '58927081', '4900', '3836', '41733839', '397503', '23110080', '1934', '8921',
  '37415', '170448', '56916837', '5043', '11275', '9717', '257845', '15622',
  '19063', '34268', '2998',
];

// These two stand by subject, in this order; the others go by author.
export const PHILOSOPHY = [
  '982310', '97411', '97412', // ancients
  '12651', '44906594', '584637', // enlightenment
  '61550', '61539', '137979', // science and knowledge
  '11987', '11944741', // meaning and dread
  '1923820', '135183421', '1190760', '295621', '25825420', '99944', '991544', // scripture and faith
  '41580312', '6708', '57914457', '5128', // altered minds
];

export const NONFICTION = [
  '470644', '31946402', '12458233', '46227199', '202698', // chemistry and biology
  '30019', '70781', '35167685', '17290683', // physics and mathematics
  '228646231', '225468', '36436059', '223736214', // technology
  '43728764', '97820', '27211017', '39339934', '10534', // money, politics and war
  '36436073', '1586381', '18521', '36436076', '36436103', '24874317', // writers and artists
  '24874350', '74812', '55542037', '9300809', // lives and travels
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
  ['To Kill a Mockingbird (the play)', 'Harper Lee'],
  ['The Miracle Worker', 'William Gibson'],
  ['Annie', 'Charles Strouse, Martin Charnin and Thomas Meehan'],
  ['The Sound of Music', 'Richard Rodgers and Oscar Hammerstein II'],
  ['Oliver!', 'Lionel Bart'],
  ['The Wizard of Oz', 'L. Frank Baum'],
  ['The Music Man', 'Meredith Willson'],
  ['Into the Woods', 'Stephen Sondheim and James Lapine'],
  ['Joseph and the Amazing Technicolor Dreamcoat', 'Andrew Lloyd Webber and Tim Rice'],
  ['Our Town', 'Thornton Wilder'],
  ['A Streetcar Named Desire', 'Tennessee Williams'],
  ['Inherit the Wind', 'Jerome Lawrence and Robert E. Lee'],
  ['Eurydice', 'Sarah Ruhl'],
  ["Krapp's Last Tape", 'Samuel Beckett'],
  ['The Wild Duck', 'Henrik Ibsen'],
  ['Fiddler on the Roof', 'Jerry Bock and Sheldon Harnick'],
  ['Guys and Dolls', 'Frank Loesser'],
  ['Grease', 'Jim Jacobs and Warren Casey'],
  ['The 25th Annual Putnam County Spelling Bee', 'William Finn'],
  ['The Revenge of the Space Pandas', 'David Mamet'],
];

// Shows Olivia was in, by spine title: the line on the card when the book is
// pulled out. These books carry a ribbon.
export const PLAYED: Record<string, string> = {
  Middletown: 'I originated the role of Sweetheart.',
  'To Kill a Mockingbird (the play)': 'I played Scout.',
  Macbeth: 'I played Fleance, Hecate, Donalbain and the Gentlewoman.',
  Annie: 'I played Annie.',
  'Into the Woods': 'I played Little Red Riding Hood.',
  'Fiddler on the Roof': 'I played Fruma-Sarah.',
  'Guys and Dolls': 'I played Miss Adelaide.',
  'The 25th Annual Putnam County Spelling Bee': 'I played Logainne.',
  'The Revenge of the Space Pandas': 'I was in this one.',
};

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
  ['The Road Not Taken', 'Robert Frost'],
  ['Stopping by Woods on a Snowy Evening', 'Robert Frost'],
  ['Nothing Gold Can Stay', 'Robert Frost'],
  ['Fire and Ice', 'Robert Frost'],
  ['The Raven', 'Edgar Allan Poe'],
  ['Annabel Lee', 'Edgar Allan Poe'],
  ['Because I could not stop for Death', 'Emily Dickinson'],
  ['"Hope" is the thing with feathers', 'Emily Dickinson'],
  ["I'm Nobody! Who are you?", 'Emily Dickinson'],
  ['O Captain! My Captain!', 'Walt Whitman'],
  ['I Hear America Singing', 'Walt Whitman'],
  ['Harlem', 'Langston Hughes'],
  ['Still I Rise', 'Maya Angelou'],
  ['Do Not Go Gentle into That Good Night', 'Dylan Thomas'],
  ['If', 'Rudyard Kipling'],
  ["Paul Revere's Ride", 'Henry Wadsworth Longfellow'],
  ['Jabberwocky', 'Lewis Carroll'],
  ['Where the Sidewalk Ends', 'Shel Silverstein'],
  ['The Tyger', 'William Blake'],
  ['The Lamb', 'William Blake'],
  ['I Wandered Lonely as a Cloud', 'William Wordsworth'],
  ['Tintern Abbey', 'William Wordsworth'],
  ['Kubla Khan', 'Samuel Taylor Coleridge'],
  ['Ode to a Nightingale', 'John Keats'],
  ['To Autumn', 'John Keats'],
  ['She Walks in Beauty', 'Lord Byron'],
  ["Porphyria's Lover", 'Robert Browning'],
  ['How Do I Love Thee?', 'Elizabeth Barrett Browning'],
  ['Death, Be Not Proud', 'John Donne'],
  ['The Rape of the Lock', 'Alexander Pope'],
  ['There Will Come Soft Rains', 'Sara Teasdale'],
  ['Preludes', 'T.S. Eliot'],
  ['Sailing to Byzantium', 'W.B. Yeats'],
  ['When You Are Old', 'W.B. Yeats'],
  ['Leda and the Swan', 'W.B. Yeats'],
  ['First Fig', 'Edna St. Vincent Millay'],
  ['Daddy', 'Sylvia Plath'],
  ['Twinkle, Twinkle, Little Star', 'Jane Taylor'],
  ['A Visit from St. Nicholas', 'Clement Clarke Moore'],
  ['The Owl and the Pussy-Cat', 'Edward Lear'],
  ['Wynken, Blynken, and Nod', 'Eugene Field'],
  ['The Duel', 'Eugene Field'],
  ['My Shadow', 'Robert Louis Stevenson'],
  ['Father William', 'Lewis Carroll'],
  ['The Star-Spangled Banner', 'Francis Scott Key'],
  ['America', 'Samuel Francis Smith'],
  ['The Charge of the Light Brigade', 'Alfred, Lord Tennyson'],
  ["Hiawatha's Childhood", 'Henry Wadsworth Longfellow'],
  ['The Arrow and the Song', 'Henry Wadsworth Longfellow'],
  ['Little Things', 'Ebenezer Cobham Brewer'],
  ['Let Dogs Delight to Bark and Bite', 'Isaac Watts'],
  ["Pippa's Song", 'Robert Browning'],
  ['Playing Robinson Crusoe', 'Rudyard Kipling'],
  ['Little White Lily', 'George MacDonald'],
  ['How the Leaves Came Down', 'Susan Coolidge'],
  ['Willie Winkie', 'William Miller'],
  ['The Boy Who Never Told a Lie', 'Anonymous'],
  ["The Captain's Daughter", 'James T. Fields'],
  ['Sweet and Low', 'Alfred, Lord Tennyson'],
  ['The Violet', 'Jane Taylor'],
  ['The Rainbow', 'William Wordsworth'],
  ['The Frost', 'Hannah Flagg Gould'],
  ['The Owl', 'Alfred, Lord Tennyson'],
  ['The Wind and the Moon', 'George MacDonald'],
  ['I Remember, I Remember', 'Thomas Hood'],
  ['The Wreck of the Hesperus', 'Henry Wadsworth Longfellow'],
  ['The Eve of Waterloo', 'Lord Byron'],
  ['Sir Galahad', 'Alfred, Lord Tennyson'],
  ['The Skeleton in Armor', 'Henry Wadsworth Longfellow'],
  ['To a Skylark', 'Percy Bysshe Shelley'],
  ['Ode to the West Wind', 'Percy Bysshe Shelley'],
  ['The Skylark', 'James Hogg'],
  ['The Brook', 'Alfred, Lord Tennyson'],
  ['She Was a Phantom of Delight', 'William Wordsworth'],
  ['A Life on the Ocean Wave', 'Epes Sargent'],
  ['On His Blindness', 'John Milton'],
  ['The Body Ballad', 'C. Park'], // whole, in poems.ts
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
  ['The Ugly Duckling', 'Hans Christian Andersen'],
  ['Rikki-Tikki-Tavi', 'Rudyard Kipling'],
  ['Rumpelstiltskin', 'Brothers Grimm'],
  ['The Legend of Sleepy Hollow', 'Washington Irving'],
  ['The Velveteen Rabbit', 'Margery Williams'],
  ['Young Goodman Brown', 'Nathaniel Hawthorne'],
  ["Ender's Game (short story)", 'Orson Scott Card'],
];

// Books with a page of their own in the Playground, or a site elsewhere, linked
// from the card when the book is pulled out. Keyed by full title.
export const PAGES: Record<string, [href: string, label: string]> = {
  'Flatland: A Romance of Many Dimensions': ['/flatland', 'Walk around Flatland'],
  'The Book of Sand': ['/book-of-sand', 'Open the Book of Sand'],
  'The Library of Babel': ['https://libraryofbabel.info/', 'Wander the Library of Babel'],
};

// Different titles for spines that can't hold the full one, or could be taken
// for another book. The full title still shows when the book is pulled out.
// Keyed by full title.
export const SPINE_TITLES: Record<string, string> = {
  'The Doors of Perception & Heaven and Hell': 'Heaven and Hell', // The Doors stands beside it
  Ulysses: "Tennyson's Ulysses", // not Joyce's
  "Ender's Game (short story)": "Ender's Game (short story)", // the novel is under Favorites
  'To Kill a Mockingbird (the play)': 'To Kill a Mockingbird (the play)', // the novel is under Novels
  'We Can Remember It for you Wholesale and Other Classic Stories': 'We Can Remember It for You Wholesale',
  'The Declaration of Independence and United States Constitution with Bill of Rights and all Amendments (Annotated)':
    'The Declaration of Independence & U.S. Constitution',
};

// Bindings picked by hand, where the automatic one sits beside its twin.
export const SPINE_COLOURS: Record<string, string> = {
  'Marjorie Prime': '#93b0b8', // by request; it used to match The Death of Ivan Ilych
  Daddy: '#457365', // these two as they were before The Body Ballad came to stand by them
  'The Raven': '#3f4b38',
  'Where the Sidewalk Ends': '#4f7480', // and these two as before Ode to the West Wind
  America: '#9b7f93',
  'Collected Poems': '#ad4537', // The Odyssey, also pale, stands right above
  'The Doors of Perception': '#e2a653',
  'The Doors of Perception & Heaven and Hell': '#2f4c4f',
};

// One book standing in for its whole series: Goodreads ID to title. The rest of
// the series is in hidden-books.json.
export const RETITLED: Record<string, string> = {
  '28194': 'Inkheart Trilogy',
};

// Authors whose last word isn't the name they're filed under.
export const FILED_UNDER: Record<string, string> = {
  'Miguel de Cervantes Saavedra': 'Cervantes',
  'Brothers Grimm': 'Grimm',
  'Dante Alighieri': 'Dante',
  'Hue Park and Will Aronson': 'Park',
  'Kurt Vonnegut Jr.': 'Vonnegut',
  'Charles Strouse, Martin Charnin and Thomas Meehan': 'Strouse',
  'Richard Rodgers and Oscar Hammerstein II': 'Rodgers',
  'Stephen Sondheim and James Lapine': 'Sondheim',
  'Andrew Lloyd Webber and Tim Rice': 'Lloyd Webber',
  'Jerome Lawrence and Robert E. Lee': 'Lawrence',
  'Jerry Bock and Sheldon Harnick': 'Bock',
  'Jim Jacobs and Warren Casey': 'Jacobs',
  'Liu Cixin': 'Liu',
  'Ursula K. Le Guin': 'Le Guin',
};
