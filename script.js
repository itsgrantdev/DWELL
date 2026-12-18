// ========================================
// DWELL — SUPABASE CONNECTION
// ========================================

const SUPABASE_URL = "https://yykwsjfpkmjmdqstmgzp.supabase.co";

const SUPABASE_ANON_KEY = "sb_publishable_sZvoznH85rznZXV_Ewo71Q_74cOJIsQ";

const dwellSupabase = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_ANON_KEY
);
// ========================================
// DWELL — DAILY FAITH COMPANION
// ========================================

// These sample daily verses are KJV, not NKJV.
// The Bible reader has book/chapter navigation,
// but full NKJV text still needs a licensed source.

const dailyVerses = [
  {
    text: "Thy word is a lamp unto my feet, and a light unto my path.",
    reference: "PSALM 119:105",
    reflection: "God's Word gives us direction, even when the road ahead is uncertain."
  },
  {
    text: "Be still, and know that I am God.",
    reference: "PSALM 46:10",
    reflection: "Sometimes the most meaningful thing we can do is pause, be still and remember God's presence."
  },
  {
    text: "I can do all things through Christ which strengtheneth me.",
    reference: "PHILIPPIANS 4:13",
    reflection: "Our strength does not depend only on what we can do ourselves. We can find strength through Christ."
  },
  {
    text: "Trust in the LORD with all thine heart; and lean not unto thine own understanding.",
    reference: "PROVERBS 3:5",
    reflection: "Trust means allowing God to guide us, even when we cannot understand everything."
  },
  {
    text: "The LORD is my shepherd; I shall not want.",
    reference: "PSALM 23:1",
    reflection: "God's care reminds us that we are not walking through life alone."
  },
  {
    text: "Fear thou not; for I am with thee: be not dismayed; for I am thy God.",
    reference: "ISAIAH 41:10",
    reflection: "We can face uncertain moments with confidence in God's presence."
  },
  {
    text: "But they that wait upon the LORD shall renew their strength.",
    reference: "ISAIAH 40:31",
    reflection: "Waiting is not wasted time. It can be a season of patience, growth and renewed strength."
  }
];


// ========================================
// BIBLE BOOKS
// ========================================

const bibleBooks = [
  ["Genesis",50],["Exodus",40],["Leviticus",27],["Numbers",36],
  ["Deuteronomy",34],["Joshua",24],["Judges",21],["Ruth",4],
  ["1 Samuel",31],["2 Samuel",24],["1 Kings",22],["2 Kings",25],
  ["1 Chronicles",29],["2 Chronicles",36],["Ezra",10],["Nehemiah",13],
  ["Esther",10],["Job",42],["Psalms",150],["Proverbs",31],
  ["Ecclesiastes",12],["Song of Solomon",8],["Isaiah",66],
  ["Jeremiah",52],["Lamentations",5],["Ezekiel",48],["Daniel",12],
  ["Hosea",14],["Joel",3],["Amos",9],["Obadiah",1],["Jonah",4],
  ["Micah",7],["Nahum",3],["Habakkuk",3],["Zephaniah",3],
  ["Haggai",2],["Zechariah",14],["Malachi",4],
  ["Matthew",28],["Mark",16],["Luke",24],["John",21],["Acts",28],
  ["Romans",16],["1 Corinthians",16],["2 Corinthians",13],
  ["Galatians",6],["Ephesians",6],["Philippians",4],["Colossians",4],
  ["1 Thessalonians",5],["2 Thessalonians",3],["1 Timothy",6],
  ["2 Timothy",4],["Titus",3],["Philemon",1],["Hebrews",13],
  ["James",5],["1 Peter",5],["2 Peter",3],["1 John",5],
  ["2 John",1],["3 John",1],["Jude",1],["Revelation",22]
].map(([name, chapters], index) => ({
  name,
  chapters,
  testament: index < 39 ? "old" : "new"
}));


// ========================================
// STORAGE AND NOTIFICATIONS
// ========================================

function getStored(key, fallback = null) {
  try {
    const value = localStorage.getItem(key);
    return value === null ? fallback : value;
  } catch {
    return fallback;
  }
}

function saveStored(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    showToast("Your browser could not save this preference.");
  }
}

function showToast(message) {
  const toast = document.getElementById("toast");

  if (!toast) return;

  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(window.dwellToastTimer);

  window.dwellToastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2600);
}


// ========================================
// DAILY VERSE
// ========================================

function getDayNumber(date) {
  const start = new Date(date.getFullYear(), 0, 0);
  return Math.floor((date - start) / 86400000);
}

function getTodayVerse() {
  return dailyVerses[
    (getDayNumber(new Date()) - 1) % dailyVerses.length
  ];
}

function displayDailyVerse() {
  const today = new Date();
  const verse = getTodayVerse();

  const dateText = today.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric"
  });

  document.getElementById("currentDate").textContent =
    dateText.toUpperCase();

  document.getElementById("verseDate").textContent =
    dateText.toUpperCase();

  document.getElementById("verseText").textContent = verse.text;

  document.getElementById("verseReference").textContent =
    `${verse.reference} · KJV`;

  document.getElementById("dailyReflection").textContent =
    verse.reflection;
}


// ========================================
// THEME SWITCHER
// ========================================

const themeToggle = document.getElementById("themeToggle");
const themeIcon = document.getElementById("themeIcon");

function applyTheme(theme) {
  document.body.classList.toggle(
    "light-mode",
    theme === "light"
  );

  themeIcon.textContent = theme === "light" ? "☀" : "☾";

  document
    .querySelector('meta[name="theme-color"]')
    .setAttribute(
      "content",
      theme === "light" ? "#f5f3ec" : "#101713"
    );

  saveStored("dwell-theme", theme);
}

applyTheme(getStored("dwell-theme", "dark"));

themeToggle.addEventListener("click", () => {
  const next = document.body.classList.contains("light-mode")
    ? "dark"
    : "light";

  applyTheme(next);

  showToast(
    next === "light"
      ? "Light mode enabled."
      : "Dark mode enabled."
  );
});


// ========================================
// SAVED VERSES
// ========================================

const bookmarkButton = document.getElementById("bookmarkVerse");

function getBookmarks() {
  try {
    return JSON.parse(
      getStored("dwell-bookmarks", "[]")
    );
  } catch {
    return [];
  }
}

function updateBookmarkButton() {
  const verse = getTodayVerse();

  const saved = getBookmarks().some(
    item => item.reference === verse.reference
  );

  bookmarkButton.innerHTML = saved
    ? "♥ <span>Saved</span>"
    : "♡ <span>Save</span>";
}

function updateSavedSection() {
  const bookmarks = getBookmarks();
  const message = document.getElementById("savedMessage");
  const list = document.getElementById("savedVerseList");

  message.textContent = bookmarks.length === 0
    ? "Your favourite scriptures will appear here."
    : `${bookmarks.length} scripture${bookmarks.length === 1 ? "" : "s"} collected`;

  list.replaceChildren();

  bookmarks.forEach((verse, index) => {
    const card = document.createElement("article");
    card.className = "saved-verse-card";

    const top = document.createElement("div");
    top.className = "saved-verse-top";

    const label = document.createElement("span");
    label.textContent = "SAVED PASSAGE";

    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "saved-verse-remove";
    remove.textContent = "Remove";

    remove.addEventListener("click", () => {
      const updated = getBookmarks();
      updated.splice(index, 1);

      saveStored("dwell-bookmarks", JSON.stringify(updated));
      updateSavedSection();
      updateBookmarkButton();

      showToast("Verse removed from your collection.");
    });

    top.append(label, remove);

    const text = document.createElement("p");
    text.className = "saved-verse-text";
    text.textContent = verse.text;

    const footer = document.createElement("div");
    footer.className = "saved-verse-footer";

    const reference = document.createElement("span");
    reference.textContent = verse.reference;

    footer.appendChild(reference);
    card.append(top, text, footer);
    list.appendChild(card);
  });
}

bookmarkButton.addEventListener("click", () => {
  const verse = getTodayVerse();

  let bookmarks = getBookmarks();

  const exists = bookmarks.some(
    item => item.reference === verse.reference
  );

  if (exists) {
    bookmarks = bookmarks.filter(
      item => item.reference !== verse.reference
    );

    showToast("Verse removed from your collection.");
  } else {
    bookmarks.push({
      text: verse.text,
      reference: verse.reference,
      savedAt: new Date().toISOString()
    });

    showToast("Verse added to your collection.");
  }

  saveStored("dwell-bookmarks", JSON.stringify(bookmarks));

  updateBookmarkButton();
  updateSavedSection();
});


// ========================================
// SHARE VERSE
// ========================================

document.getElementById("copyVerse").addEventListener("click", async () => {
  const verse = getTodayVerse();

  const text =
    `"${verse.text}"\n\n${verse.reference} · KJV\n\nShared from DWELL.`;

  if (navigator.share) {
    try {
      await navigator.share({
        title: "Today's Bible Verse",
        text
      });

      return;
    } catch (error) {
      if (error.name === "AbortError") return;
    }
  }

  try {
    await navigator.clipboard.writeText(text);
    showToast("Verse copied successfully.");
  } catch {
    showToast("Sharing is unavailable in this browser.");
  }
});


// ========================================
// READING PROGRESS
// ========================================

function getLocalDateKey() {
  const d = new Date();

  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

const completeReading = document.getElementById("completeReading");

function updateProgress() {
  const completed =
    getStored("dwell-completed-date") === getLocalDateKey();

  document.getElementById("progressCircle").style.background =
    completed
      ? "conic-gradient(var(--accent) 360deg, var(--surface-2) 0deg)"
      : "conic-gradient(var(--accent) 0deg, var(--surface-2) 0deg)";

  document.getElementById("progressNumber").textContent =
    completed ? "100%" : "0%";

  document.getElementById("progressTitle").textContent =
    completed
      ? "Today's reading completed."
      : "A fresh start awaits.";

  document.getElementById("progressDescription").textContent =
    completed
      ? "You've marked today's reading as complete. Keep making room for the Word."
      : "Take a few moments to spend time in Scripture.";

  completeReading.textContent =
    completed
      ? "Reading completed ✓"
      : "Mark today's reading complete";

  completeReading.disabled = completed;
}

completeReading.addEventListener("click", () => {
  saveStored("dwell-completed-date", getLocalDateKey());

  updateProgress();

  showToast("Today's reading marked complete.");
});


// ========================================
// NAVIGATION
// ========================================

document.querySelectorAll(".nav-item").forEach(item => {
  item.addEventListener("click", () => {
    document.querySelectorAll(".nav-item").forEach(nav => {
      nav.classList.remove("active");
    });

    item.classList.add("active");
  });
});


// ========================================
// ========================================
// DWELL — BIBLE READER
// ========================================

const bookList = document.getElementById("bibleBookList");
const bookSelect = document.getElementById("bibleBookSelect");
const chapterSelect = document.getElementById("bibleChapterSelect");
const verseSelect = document.getElementById("bibleVerseSelect");
const searchInput = document.getElementById("bibleSearchInput");
const passage = document.getElementById("biblePassage");
const status = document.getElementById("bibleStatus");
const translationSelect = document.getElementById("bibleTranslationSelect");
const versionName = document.getElementById("bibleVersionName");
const versionBadge = document.getElementById("bibleVersionBadge");

const translations = {
  kjv: { name: "King James Version", abbreviation: "KJV" },
  web: { name: "World English Bible", abbreviation: "WEB" }
};

let activeTestament = "old";
let selectedBook = null;
let selectedChapter = null;
let chapterRequestId = 0;
const chapterCache = new Map();

function updateTranslationDisplay() {
  const translation = translations[translationSelect.value];
  if (!translation) return;
  versionName.textContent = translation.name;
  versionBadge.textContent = translation.abbreviation;
}

function renderBookList() {
  const query = searchInput.value.trim().toLowerCase();
  const visible = bibleBooks.filter(book => {
    if (query) return book.name.toLowerCase().includes(query);
    return book.testament === activeTestament;
  });

  bookList.replaceChildren();
  if (!visible.length) {
    const message = document.createElement("p");
    message.className = "bible-loading";
    message.textContent = "No matching books found.";
    bookList.appendChild(message);
    return;
  }

  visible.forEach(book => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "bible-book-button";
    if (selectedBook?.name === book.name) button.classList.add("selected");

    const name = document.createElement("span");
    name.textContent = book.name;
    const details = document.createElement("small");
    details.textContent = `${book.chapters} chapters`;
    button.append(name, details);
    button.addEventListener("click", () => selectBook(book.name));
    bookList.appendChild(button);
  });
}

function populateBookSelect() {
  bookSelect.replaceChildren();
  const placeholder = document.createElement("option");
  placeholder.value = "";
  placeholder.textContent = "Choose a book";
  bookSelect.appendChild(placeholder);

  bibleBooks.forEach(book => {
    const option = document.createElement("option");
    option.value = book.name;
    option.textContent = book.name;
    bookSelect.appendChild(option);
  });
}

function showReaderMessage(title, message) {
  passage.replaceChildren();
  const wrapper = document.createElement("div");
  wrapper.className = "bible-empty-state";
  const heading = document.createElement("h3");
  heading.textContent = title;
  const paragraph = document.createElement("p");
  paragraph.textContent = message;
  wrapper.append(heading, paragraph);
  passage.appendChild(wrapper);
}

function selectBook(name) {
  selectedBook = bibleBooks.find(book => book.name === name);
  if (!selectedBook) return;

  selectedChapter = null;
  chapterRequestId++;
  bookSelect.value = name;
  chapterSelect.disabled = false;
  chapterSelect.replaceChildren();

  const placeholder = document.createElement("option");
  placeholder.value = "";
  placeholder.textContent = "Choose a chapter";
  chapterSelect.appendChild(placeholder);

  for (let i = 1; i <= selectedBook.chapters; i++) {
    const option = document.createElement("option");
    option.value = String(i);
    option.textContent = `Chapter ${i}`;
    chapterSelect.appendChild(option);
  }

  activeTestament = selectedBook.testament;
  document.getElementById("oldTestamentTab").classList.toggle("active", activeTestament === "old");
  document.getElementById("newTestamentTab").classList.toggle("active", activeTestament === "new");
  renderBookList();
  showReaderMessage(selectedBook.name, `${selectedBook.chapters} chapters available. Choose a chapter to begin reading.`);
  status.textContent = `${name} selected. Choose a chapter.`;
}

function renderChapter(data, book, chapter, translation) {
  passage.replaceChildren();

  const heading = document.createElement("div");
  heading.className = "bible-passage-heading";
  const title = document.createElement("h3");
  title.textContent = `${book.name} ${chapter}`;
  const version = document.createElement("span");
  version.textContent = translation.toUpperCase();
  heading.append(title, version);
  passage.appendChild(heading);

  const versesContainer = document.createElement("div");
  versesContainer.className = "bible-verses";
  verseSelect.replaceChildren();

const versePlaceholder = document.createElement("option");
versePlaceholder.value = "";
versePlaceholder.textContent = "Choose a verse";
verseSelect.appendChild(versePlaceholder);

data.verses.forEach(verse => {
  const option = document.createElement("option");
  option.value = String(verse.verse);
  option.textContent = `Verse ${verse.verse}`;
  verseSelect.appendChild(option);
});

verseSelect.disabled = false;
  data.verses.forEach(verse => {
    const paragraph = document.createElement("p");
    paragraph.className = "bible-verse bible-verse-row";
    paragraph.id = `bible-verse-${verse.verse}`;
    const number = document.createElement("sup");
    number.className = "bible-verse-number";
    number.textContent = verse.verse;
    const text = document.createElement("span");
    text.textContent = ` ${verse.text.trim()}`;
    const reference = `${book.name} ${chapter}:${verse.verse}`;

const saveButton = document.createElement("button");
saveButton.type = "button";
saveButton.className = "bible-verse-save";

function refreshSaveButton() {
  const saved = getBookmarks().some(item => item.reference === reference);
  saveButton.textContent = saved ? "♥ Saved" : "♡ Save";
}

refreshSaveButton();

saveButton.addEventListener("click", () => {
  const bookmarks = getBookmarks();
  const index = bookmarks.findIndex(item => item.reference === reference);

  if (index >= 0) {
    bookmarks.splice(index, 1);
  } else {
    bookmarks.unshift({
      reference,
      text: verse.text.trim()
    });
  }

  saveStored("dwell-bookmarks", JSON.stringify(bookmarks));
  refreshSaveButton();
  updateSavedSection();
  updateBookmarkButton();
});

paragraph.append(number, text);

paragraph.addEventListener("click", () => {
  const wasSelected = paragraph.classList.contains("selected");

  document.querySelectorAll(".bible-verse-row.selected")
    .forEach(item => {
      item.classList.remove("selected");
item.querySelectorAll(".verse-actions").forEach(actions => {
  actions.remove();
});
    });

  if (!wasSelected) {
    paragraph.classList.add("selected");
    const actions = document.createElement("div");
actions.className = "verse-actions";

actions.append(saveButton);

const copyButton = document.createElement("button");
copyButton.type = "button";
copyButton.textContent = "Copy";

copyButton.addEventListener("click", async (event) => {
  event.stopPropagation();

  try {
    await navigator.clipboard.writeText(
      `${verse.text.trim()} — ${reference}`
    );
    showToast("Verse copied.");
  } catch {
    showToast("Couldn't copy this verse.");
  }
});

const shareButton = document.createElement("button");
shareButton.type = "button";
shareButton.textContent = "Share";

shareButton.addEventListener("click", async (event) => {
  event.stopPropagation();

  const shareText = `${verse.text.trim()} — ${reference}`;

  if (navigator.share) {
    try {
      await navigator.share({ text: shareText });
    } catch (error) {
      if (error.name !== "AbortError") {
        showToast("Couldn't share this verse.");
      }
    }
  } else {
    try {
      await navigator.clipboard.writeText(shareText);
      showToast("Sharing unavailable. Verse copied instead.");
    } catch {
      showToast("Couldn't share this verse.");
    }
  }
});

actions.append(copyButton, shareButton);

paragraph.append(actions);
  }
});
    versesContainer.appendChild(paragraph);
  });
  passage.appendChild(versesContainer);

  const navigation = document.createElement("div");
  navigation.className = "bible-chapter-navigation";
  const previous = document.createElement("button");
  previous.type = "button";
  previous.textContent = "← Previous chapter";
  previous.disabled = chapter <= 1;
  previous.addEventListener("click", () => {
    chapterSelect.value = String(chapter - 1);
    loadChapter(chapter - 1);
  });

  const next = document.createElement("button");
  next.type = "button";
  next.textContent = "Next chapter →";
  next.disabled = chapter >= book.chapters;
  next.addEventListener("click", () => {
    chapterSelect.value = String(chapter + 1);
    loadChapter(chapter + 1);
  });
  navigation.append(previous, next);
  passage.appendChild(navigation);

  const attribution = document.createElement("p");
  attribution.className = "bible-attribution";
  attribution.textContent = "Scripture text supplied by Bible API. An internet connection is required.";
  passage.appendChild(attribution);
}

async function loadChapter(chapter) {
  if (!selectedBook || !chapter) return;
  const translation = translationSelect.value;
  if (!translations[translation]) {
    status.textContent = "That translation is not available yet.";
    return;
  }

  selectedChapter = chapter;
  const requestId = ++chapterRequestId;
  const bookAtRequest = selectedBook.name;
  const cacheKey = `${translation}|${bookAtRequest}|${chapter}`;
  chapterSelect.value = String(chapter);
  showReaderMessage("Preparing your reading...", `Loading ${bookAtRequest} ${chapter}.`);
  status.textContent = "Loading Scripture...";

  try {
    let data = chapterCache.get(cacheKey);
    if (!data) {
      const reference = encodeURIComponent(`${bookAtRequest} ${chapter}`);
      const url = `https://bible-api.com/${reference}?translation=${translation}`;
      const response = await fetch(url);
      if (!response.ok) throw new Error("The Bible service could not load this chapter.");
      data = await response.json();
      if (!Array.isArray(data.verses) || data.verses.length === 0) {
        throw new Error("No verses were returned for this chapter.");
      }
      chapterCache.set(cacheKey, data);
    }

    if (requestId !== chapterRequestId || selectedBook?.name !== bookAtRequest || selectedChapter !== chapter || translationSelect.value !== translation) return;
    renderChapter(data, selectedBook, chapter, translation);
    status.textContent = `${bookAtRequest} ${chapter} · ${translations[translation].name}`;
  } catch (error) {
    if (requestId !== chapterRequestId) return;
    showReaderMessage("Unable to load this chapter.", "Check your internet connection, then try again.");
    const retry = document.createElement("button");
    retry.type = "button";
    retry.className = "bible-retry-button";
    retry.textContent = "Try again";
    retry.addEventListener("click", () => loadChapter(chapter));
    passage.appendChild(retry);
    status.textContent = error.message || "Something went wrong while loading Scripture.";
  }
}

bookSelect.addEventListener("change", () => {
  if (bookSelect.value) selectBook(bookSelect.value);
});

chapterSelect.addEventListener("change", () => {
  if (chapterSelect.value) loadChapter(Number(chapterSelect.value));
});
verseSelect.addEventListener("change", () => {
  if (!verseSelect.value) return;

  const verse = document.getElementById(
    `bible-verse-${verseSelect.value}`
  );

  if (!verse) return;

  document.querySelectorAll(".bible-verse-row.selected").forEach(item => {
    item.classList.remove("selected");
    item.querySelectorAll(".verse-actions").forEach(actions => actions.remove());
  });

 
  verse.scrollIntoView({
    behavior: "smooth",
    block: "center"
  });

  verse.click();
});
function changeTestament(testament) {
  activeTestament = testament;
  selectedBook = null;
  selectedChapter = null;
  chapterRequestId++;
  bookSelect.value = "";
  chapterSelect.disabled = true;
  chapterSelect.innerHTML = '<option value="">Choose a chapter</option>';
  document.getElementById("oldTestamentTab").classList.toggle("active", testament === "old");
  document.getElementById("newTestamentTab").classList.toggle("active", testament === "new");
  renderBookList();
  showReaderMessage("Your reading begins here.", "Select a book and chapter to begin.");
  status.textContent = testament === "old" ? "Browse the Old Testament." : "Browse the New Testament.";
}

document.getElementById("oldTestamentTab").addEventListener("click", () => changeTestament("old"));
document.getElementById("newTestamentTab").addEventListener("click", () => changeTestament("new"));
searchInput.addEventListener("input", renderBookList);

translationSelect.addEventListener("change", () => {
  updateTranslationDisplay();
  if (selectedBook && selectedChapter) loadChapter(selectedChapter);
  else status.textContent = `${translations[translationSelect.value].name} selected. Choose a chapter.`;
});

function initializeBibleReader() {
  populateBookSelect();
  updateTranslationDisplay();
  renderBookList();
}
// DWELL — READING JOURNEYS


const readingJourneys = [
  {
    id: "foundations",
    title: "Foundations of Faith",
    description: "Explore faith, grace, trust and God's promises.",
    category: "faith",
    duration: 7,
    level: "Beginner",
    readings: ["Hebrews 11:1", "Proverbs 3:5-6", "Ephesians 2:8-9", "Romans 8:38-39", "Philippians 4:6-7", "Psalm 23:1-4", "Jeremiah 29:11"]
  },
  {
    id: "prayer-life",
    title: "A Deeper Prayer Life",
    description: "Discover the purpose and beauty of prayer.",
    category: "prayer",
    duration: 7,
    level: "Beginner",
    readings: ["Matthew 6:5-13", "1 Thessalonians 5:16-18", "Philippians 4:6-7", "Jeremiah 33:3", "James 5:13-16", "Psalm 145:18", "Luke 11:1-13"]
  },
  {
    id: "peace",
    title: "Finding Peace in God",
    description: "Learn to rest in God's presence through life's uncertainties.",
    category: "peace",
    duration: 7,
    level: "Beginner",
    readings: ["John 14:27", "Isaiah 26:3", "Psalm 46:1-10", "Matthew 11:28-30", "Romans 8:28", "Psalm 34:17-18", "Colossians 3:15"]
  },
  {
    id: "spiritual-growth",
    title: "Growing Spiritually",
    description: "Develop spiritual maturity and a stronger walk with God.",
    category: "growth",
    duration: 14,
    level: "Intermediate",
    readings: ["2 Peter 3:18", "Galatians 5:22-23", "Romans 12:1-2", "Colossians 2:6-7", "John 15:1-8", "James 1:2-4", "1 Peter 2:2", "Ephesians 4:14-16", "Philippians 1:6", "Hebrews 5:12-14", "1 Timothy 4:7-8", "Psalm 1:1-3", "2 Corinthians 3:18", "Ephesians 3:16-19"]
  },
  {
    id: "deeper-faith",
    title: "Building Unshakable Faith",
    description: "Explore what it means to trust God through every season.",
    category: "faith",
    duration: 21,
    level: "Intermediate",
    readings: ["Hebrews 11:6", "Mark 11:22-24", "Romans 10:17", "James 1:5-6", "Matthew 17:20", "Psalm 37:3-5", "2 Corinthians 5:7", "Isaiah 41:10", "Romans 4:18-21", "Luke 17:5-6", "Psalm 56:3-4", "1 Peter 1:6-9", "Habakkuk 3:17-19", "Matthew 21:21-22", "John 20:29", "Proverbs 16:3", "Psalm 62:5-8", "Hebrews 10:23", "Romans 15:13", "1 Corinthians 16:13", "Jude 1:20-21"]
  },
  {
    id: "life-of-prayer",
    title: "30 Days of Prayer",
    description: "Build a consistent habit of communicating with God.",
    category: "prayer",
    duration: 30,
    level: "All levels",
    readings: ["Matthew 6:9-13", "Psalm 5:1-3", "Luke 18:1-8", "1 Thessalonians 5:17", "James 5:16", "Psalm 17:6", "Jeremiah 29:12", "Matthew 7:7-11", "Colossians 4:2", "Ephesians 6:18", "Psalm 63:1-4", "Mark 1:35", "Romans 12:12", "1 John 5:14-15", "Psalm 143:1", "Philippians 4:6-7", "Daniel 6:10", "Psalm 55:16-17", "Luke 6:12", "Matthew 26:40-41", "Psalm 141:1-2", "John 15:7", "1 Timothy 2:1-4", "Psalm 86:6-7", "Acts 1:14", "Romans 8:26-27", "Matthew 18:19-20", "Jude 1:20", "Psalm 102:1-2", "Luke 11:9-10"]
  }
];

function getJourneyProgress() {
  try {
    return JSON.parse(localStorage.getItem("dwell-journey-progress") || "{}");
  } catch {
    return {};
  }
}

function saveJourneyProgress(progress) {
  localStorage.setItem("dwell-journey-progress", JSON.stringify(progress));
}


function renderJourneyLibrary() {
  const list = document.getElementById("journeyList");
  const search = document.getElementById("journeySearch").value.toLowerCase();
  const category = document.getElementById("journeyCategory").value;
  const duration = document.getElementById("journeyDuration").value;

  const allProgress = getJourneyProgress();
  list.replaceChildren();

  // CONTINUE JOURNEY
  const activeJourney = readingJourneys.find(journey => {
    const completed = allProgress[journey.id] || [];
    return completed.length > 0 && completed.length < journey.duration;
  });

  if (activeJourney && search === "" && category === "all" && duration === "all") {
    const completed = allProgress[activeJourney.id] || [];

    const continueCard = document.createElement("article");
    continueCard.className = "journey-continue-card";

    const eyebrow = document.createElement("span");
    eyebrow.textContent = "PICK UP WHERE YOU LEFT OFF";

    const heading = document.createElement("h3");
    heading.textContent = activeJourney.title;

    const progressText = document.createElement("p");
    progressText.textContent = `${completed.length} of ${activeJourney.duration} days completed`;

    const continueButton = document.createElement("button");
    continueButton.type = "button";
    continueButton.textContent = "Continue journey";
    continueButton.addEventListener("click", () => openJourney(activeJourney.id));

    continueCard.append(eyebrow, heading, progressText, continueButton);
    list.appendChild(continueCard);
  }

  const filtered = readingJourneys.filter(journey =>
    journey.title.toLowerCase().includes(search) &&
    (category === "all" || journey.category === category) &&
    (duration === "all" || String(journey.duration) === duration)
  );

  if (!filtered.length) {
    const empty = document.createElement("p");
    empty.textContent = "No journeys found.";
    list.appendChild(empty);
    return;
  }

  filtered.forEach(journey => {
    const progress = allProgress[journey.id] || [];

    const card = document.createElement("article");
    card.className = "journey-card";

    const title = document.createElement("h3");
    title.textContent = journey.title;

    const description = document.createElement("p");
    description.textContent = journey.description;

    const meta = document.createElement("span");
    meta.textContent = `${journey.duration} DAYS · ${journey.level}`;

    const completion = document.createElement("p");
    completion.textContent = `${progress.length} of ${journey.duration} days completed`;

    const button = document.createElement("button");
    button.type = "button";
    button.textContent = progress.length === journey.duration ? "Review journey" : "View journey";
    button.addEventListener("click", () => openJourney(journey.id));

    card.append(title, description, meta, completion, button);
    list.appendChild(card);
  });
}


function openJourney(journeyId) {
  const journey = readingJourneys.find(item => item.id === journeyId);
  if (!journey) return;

  const details = document.getElementById("journeyDetails");
  const progress = getJourneyProgress()[journeyId] || [];
  const percentage = Math.round((progress.length / journey.duration) * 100);

  details.hidden = false;
  details.replaceChildren();

  const back = document.createElement("button");
  back.type = "button";
  back.className = "journey-back";
  back.textContent = "← All journeys";
  back.addEventListener("click", () => {
    details.hidden = true;
  });

  const header = document.createElement("div");
  header.className = "journey-detail-header";

  const category = document.createElement("span");
  category.textContent = `${journey.category.toUpperCase()} JOURNEY`;

  const heading = document.createElement("h3");
  heading.textContent = journey.title;

  const description = document.createElement("p");
  description.textContent = journey.description;

  const meta = document.createElement("span");
  meta.textContent = `${journey.duration} DAYS · ${journey.level}`;

  header.append(category, heading, description, meta);

  const progressSection = document.createElement("div");
  progressSection.className = "journey-progress";

  const progressText = document.createElement("p");
  progressText.textContent = `${progress.length} of ${journey.duration} days completed`;

  const progressTrack = document.createElement("div");
  progressTrack.className = "journey-progress-track";

  const progressFill = document.createElement("div");
  progressFill.className = "journey-progress-fill";
  progressFill.style.width = `${percentage}%`;

  progressTrack.appendChild(progressFill);
  progressSection.append(progressText, progressTrack);

  const daysHeading = document.createElement("h4");
  daysHeading.className = "journey-days-heading";
  daysHeading.textContent = "Your daily readings";

  details.append(back, header, progressSection, daysHeading);

  journey.readings.forEach((reading, index) => {
    const completed = progress.includes(index);

    const day = document.createElement("article");
    day.className = `journey-day${completed ? " is-complete" : ""}`;

    const number = document.createElement("span");
    number.className = "journey-day-number";
    number.textContent = String(index + 1).padStart(2, "0");

    const content = document.createElement("div");
    content.className = "journey-day-content";

    const title = document.createElement("h4");
    title.textContent = `Day ${index + 1}`;

    const reference = document.createElement("p");
    reference.textContent = reading;
reference.classList.add("journey-scripture-link");
reference.title = "Open this passage in the Bible reader";
reference.addEventListener("click", () => openJourneyReading(reading));

    content.append(title, reference);

    const complete = document.createElement("button");
    complete.type = "button";
    complete.className = "journey-complete-button";
    complete.textContent = completed ? "Completed ✓" : "Mark complete";

    complete.addEventListener("click", () => {
      const allProgress = getJourneyProgress();
      const completedDays = allProgress[journeyId] || [];

      allProgress[journeyId] = completed
        ? completedDays.filter(dayIndex => dayIndex !== index)
        : [...completedDays, index];

      saveJourneyProgress(allProgress);
      openJourney(journeyId);
      renderJourneyLibrary();
    });
day.append(number, content, complete);
details.appendChild(day);
});

details.scrollIntoView({
  behavior: "smooth",
  block: "start"
});
}



async function openJourneyReading(reading) {
  const match = reading.match(/^(.+?)\s+(\d+):(\d+)/);

  if (!match) return;

  const bookName = match[1];
  const chapter = Number(match[2]);
  const verse = Number(match[3]);

  selectBook(bookName);

  chapterSelect.value = String(chapter);

  await loadChapter(chapter);

  verseSelect.value = String(verse);
  verseSelect.dispatchEvent(new Event("change"));
}

document.getElementById("journeySearch").addEventListener("input", renderJourneyLibrary);
document.getElementById("journeyCategory").addEventListener("change", renderJourneyLibrary);
document.getElementById("journeyDuration").addEventListener("change", renderJourneyLibrary);

document.getElementById("featuredJourneyButton").addEventListener("click", () => {
  openJourney("foundations");
});

renderJourneyLibrary();
// INITIALIZE DWELL
// ========================================

function initializeDwell() {
  displayDailyVerse();
  updateBookmarkButton();
  updateSavedSection();
  updateProgress();

  initializeBibleReader();
}
// ========================================
// DWELL — USER AUTHENTICATION
// ========================================

let dwellAuthMode = "signup";
const authScreen = document.getElementById("authScreen");
const authForm = document.getElementById("authForm");
const authTitle = document.getElementById("authTitle");
const authDescription = document.getElementById("authDescription");
const authSubmit = document.getElementById("authSubmit");
const authSwitch = document.getElementById("authSwitch");
const authMessage = document.getElementById("authMessage");
const guestAccess = document.getElementById("guestAccess");
const profileButton = document.querySelector(".profile-button");

function showAuthScreen() {
  authScreen.hidden = false;
}

function hideAuthScreen() {
  authScreen.hidden = true;
}
function updateAuthMode() {
  if (dwellAuthMode === "signup") {
    authTitle.textContent = "Welcome to DWELL.";
    authDescription.textContent = "Create your account and make room for God's Word.";
    authSubmit.textContent = "Create account";
    authSwitch.textContent = "Already have an account? Sign in";
  } else {
    authTitle.textContent = "Welcome back.";
    authDescription.textContent = "Continue your journey in God's Word.";
    authSubmit.textContent = "Sign in";
    authSwitch.textContent = "New to DWELL? Create an account";
  }

  authMessage.textContent = "";
}

authSwitch.addEventListener("click", () => {
  dwellAuthMode = dwellAuthMode === "signup" ? "login" : "signup";
  updateAuthMode();
});

guestAccess.addEventListener("click", hideAuthScreen);


authForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const email = document.getElementById("authEmail").value.trim();
  const password = document.getElementById("authPassword").value;

  authSubmit.disabled = true;
  authSubmit.textContent = "Please wait...";
  authMessage.textContent = "";

  try {
    let result;

    if (dwellAuthMode === "signup") {
      result = await dwellSupabase.auth.signUp({
  email,
  password
});
    } else {
      result = await dwellSupabase.auth.signInWithPassword({
        email,
        password
      });
    }

    if (result.error) {
      throw result.error;
    }

    if (dwellAuthMode === "signup" && !result.data.session) {
      authMessage.textContent = "Account created. Check your email to confirm your address.";
    } else {
      authMessage.textContent = "You're signed in!";
      hideAuthScreen();
    }

  } catch (error) {
    authMessage.textContent = error.message || "Something went wrong. Please try again.";
  } finally {
    authSubmit.disabled = false;
    authSubmit.textContent =
      dwellAuthMode === "signup" ? "Create account" : "Sign in";
  }
});

// Restore an existing session when DWELL is reopened.
async function restoreDwellSession() {
  const { data, error } = await dwellSupabase.auth.getSession();

  if (error) {
    console.error("Session error:", error.message);
    showAuthScreen();
    return;
  }

  if (data.session) {
    hideAuthScreen();
  } else {
    showAuthScreen();
  }
}

dwellSupabase.auth.onAuthStateChange((event, session) => {
  if (session) {
    hideAuthScreen();
  }
});

restoreDwellSession();
// ========================================
// DWELL — PROFILE & SIGN OUT
// ========================================

const profileScreen = document.getElementById("profileScreen");
const profileEmail = document.getElementById("profileEmail");
const closeProfile = document.getElementById("closeProfile");
const signOutButton = document.getElementById("signOutButton");

profileButton.addEventListener("click", async () => {
  const { data, error } = await dwellSupabase.auth.getUser();

  if (error) {
    console.error("Profile error:", error.message);
    return;
  }

  if (data.user) {
    const { data: profile, error: profileError } = await dwellSupabase
      .from("profiles")
      .select("display_name")
      .eq("id", data.user.id)
      .single();

    if (profileError) {
      console.error("Could not load profile:", profileError.message);
    }

    const displayName = profile?.display_name || data.user.email;

    profileEmail.textContent = displayName;

    document.querySelector(".profile-avatar").textContent =
      displayName.charAt(0).toUpperCase();

    profileScreen.hidden = false;
  } else {
    showAuthScreen();
  }
});
closeProfile.addEventListener("click", () => {
  profileScreen.hidden = true;
});

signOutButton.addEventListener("click", async () => {
  signOutButton.disabled = true;
  signOutButton.textContent = "Signing out...";

  const { error } = await dwellSupabase.auth.signOut();

  if (error) {
    alert(error.message);
    signOutButton.disabled = false;
    signOutButton.textContent = "Sign out";
    return;
  }

  profileScreen.hidden = true;
  showAuthScreen();

  signOutButton.disabled = false;
  signOutButton.textContent = "Sign out";
});
// DWELL PRAYER JOURNAL

function getPrayers() {
  try {
    return JSON.parse(
      localStorage.getItem("dwell-prayers") || "[]"
    );
  } catch {
    return [];
  }
}

function savePrayers(prayers) {
  localStorage.setItem("dwell-prayers", JSON.stringify(prayers));
}

function updatePrayerList() {
  const list = document.getElementById("prayerList");
  if (!list) return;

  list.replaceChildren();

  const prayers = getPrayers();

  if (prayers.length === 0) {
    const empty = document.createElement("p");
    empty.textContent = "Your saved prayers will appear here.";
    list.appendChild(empty);
    return;
  }

  prayers.forEach((prayer, index) => {
    const card = document.createElement("article");
    card.className = "prayer-entry";

    const title = document.createElement("h3");
    title.textContent = prayer.title;

    const date = document.createElement("small");
    date.textContent = prayer.date;

    const content = document.createElement("p");
    content.textContent = prayer.text;

    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = "Delete";

    remove.addEventListener("click", () => {
      const updated = getPrayers();
      updated.splice(index, 1);
      savePrayers(updated);
      updatePrayerList();
      showToast("Prayer deleted.");
    });

    card.append(title, date, content, remove);
    list.appendChild(card);
  });
}

document.getElementById("savePrayer").addEventListener("click", () => {
  const titleInput = document.getElementById("prayerTitle");
  const textInput = document.getElementById("prayerText");

  const title = titleInput.value.trim();
  const prayerText = textInput.value.trim();

  if (!prayerText) {
    showToast("Write your prayer before saving.");
    return;
  }

  const prayers = getPrayers();

  prayers.unshift({
    title: title || "My prayer",
    text: prayerText,
    date: new Date().toLocaleDateString()
  });

  savePrayers(prayers);

  titleInput.value = "";
  textInput.value = "";

  updatePrayerList();
  showToast("Your prayer has been saved.");
});

updatePrayerList();
initializeDwell();
// ========================================
// DWELL — INSTALLABLE WEB APP
// ========================================

let deferredInstallPrompt = null;

const installStrip = document.getElementById("installStrip");
const installButton = document.getElementById("installButton");

function isDwellStandalone() {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    window.matchMedia("(display-mode: fullscreen)").matches ||
    window.navigator.standalone === true ||
    document.referrer.startsWith("android-app://")
  );
}

function updateInstallUI() {
  if (!installStrip || !installButton) return;

  if (isDwellStandalone()) {
    installStrip.hidden = true;
    return;
  }

  installStrip.hidden = false;

  installButton.textContent = deferredInstallPrompt
    ? "Install DWELL"
    : "How to install";
}

window.addEventListener("beforeinstallprompt", event => {
  event.preventDefault();
  deferredInstallPrompt = event;
  updateInstallUI();
});

if (installButton) {
  installButton.addEventListener("click", async () => {
    if (deferredInstallPrompt) {
      deferredInstallPrompt.prompt();

      await deferredInstallPrompt.userChoice;

      deferredInstallPrompt = null;
      updateInstallUI();
      return;
    }

    const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);

    alert(
      isIOS
        ? "To install DWELL:\n1. Open this website in Safari.\n2. Tap Share.\n3. Choose Add to Home Screen.\n4. Tap Add."
        : "Open your browser menu and look for Install app or Add to Home Screen. DWELL must be hosted on HTTPS."
    );
  });
}

window.addEventListener("appinstalled", () => {
  deferredInstallPrompt = null;
  updateInstallUI();
});

if (
  "serviceWorker" in navigator &&
  (location.protocol === "https:" || location.hostname === "localhost")
) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./service-worker.js")
      .catch(error => console.error("DWELL service worker:", error));
  });
}

updateInstallUI();
