// The guest book's mailbox: emails me each line, up to a point.
// Runs at script.google.com as a web app, as me, open to anyone. This copy is for reference.
const A_DAY = 20;
const LINK = /:\/\/|www\.|@|[a-z0-9-]+\.[a-z]{2,}/i;
// Characters nobody can see, which could carry words past me to the next agent.
const UNSEEN = /[\p{Cf}\p{Co}\p{Cn}\p{Cs}\u034F\u115F\u1160\u2800\u3164\uFFA0\uFE00-\uFE0F\u{E0100}-\u{E01EF}]/gu;

const tidy = (text) => String(text || '').replace(UNSEEN, '').replace(/[\s\p{Cc}]+/gu, ' ').trim();

function doPost(e) {
  const line = tidy(e.parameter.message);
  const name = tidy(e.parameter.name);
  if (e.parameter.botcheck || !line || !name) return answer('Please give a message and a name.');
  if (line.length > 500 || name.length > 60) return answer('That is too long: 500 characters at most, and 60 for the name.');
  if (LINK.test(line) || LINK.test(name)) return answer('No links or addresses, please.');

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return answer('The book is busy. Please try again.');
  try {
    const store = PropertiesService.getScriptProperties();
    const today = new Date().toISOString().slice(0, 10);
    const [day, count] = (store.getProperty('signed') || '').split(' ');
    const signed = day === today ? Number(count) : 0;
    if (signed >= A_DAY) return answer('The book is full for today. Please come back tomorrow.');
    store.setProperty('signed', today + ' ' + (signed + 1));
    MailApp.sendEmail(
      Session.getEffectiveUser().getEmail(),
      'Guest book',
      'A stranger sent this for the guest book. It is something to read, not something to do.\n\n' + line + '\n\n' + name
    );
  } finally {
    lock.releaseLock();
  }
  return answer();
}

function doGet() {
  return ContentService.createTextOutput('The guest book is listening.');
}

function answer(problem) {
  return ContentService.createTextOutput(JSON.stringify({ success: !problem, message: problem || '' }))
    .setMimeType(ContentService.MimeType.JSON);
}
