// Poems kept here whole, by title: pulling the book out shows all of it. They have
// no page on Goodreads, so /reading/#the-body-ballad is the way straight to one.
export const POEMS: Record<string, { verses: string; memoriam?: string }> = {
  // C. Park
  'The Body Ballad': {
    memoriam: 'In memoriam, March 22, 2025',
    verses: `
The lion’s shoulders, broad with pride,
Bear the weight of lives denied.

The soft-fleeced lamb, torn asunder,
Cries not of pain but quiet wonder.

The veldt still roars, the meadow sings,
Beneath the sun that tholes all things.

So cast the weight, bury lament!
And bear the scars of time’s consent.

Your voices sing—the endless tale,
Melodies carved on skins so frail!
`.trim(),
  },
};

export const anchorOf = (title: string) => title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
