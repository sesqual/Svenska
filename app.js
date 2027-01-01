
const STORAGE_KEY = "svenska-learning-data-v1";

const defaultData = {
    folders: ["Begrüßung", "Familie", "Essen", "Wohnen", "Reisen", "Zeit", "Natur"],
    words: [
        ["hej", "hallo", "Begrüßung"],
        ["god morgon", "guten Morgen", "Begrüßung"],
        ["hej då", "auf Wiedersehen", "Begrüßung"],
        ["tack", "danke", "Begrüßung"],
        ["snälla", "bitte", "Begrüßung"],
        ["ja", "ja", "Begrüßung"],
        ["nej", "nein", "Begrüßung"],
        ["jag", "ich", "Familie"],
        ["du", "du", "Familie"],
        ["familj", "Familie", "Familie"],
        ["mamma", "Mama", "Familie"],
        ["pappa", "Papa", "Familie"],
        ["vän", "Freund / Freundin", "Familie"],
        ["barn", "Kind", "Familie"],
        ["mat", "Essen", "Essen"],
        ["vatten", "Wasser", "Essen"],
        ["kaffe", "Kaffee", "Essen"],
        ["bröd", "Brot", "Essen"],
        ["mjölk", "Milch", "Essen"],
        ["äpple", "Apfel", "Essen"],
        ["hus", "Haus", "Wohnen"],
        ["hem", "Zuhause", "Wohnen"],
        ["rum", "Zimmer", "Wohnen"],
        ["dörr", "Tür", "Wohnen"],
        ["fönster", "Fenster", "Wohnen"],
        ["bil", "Auto", "Reisen"],
        ["tåg", "Zug", "Reisen"],
        ["resa", "Reise", "Reisen"],
        ["station", "Bahnhof", "Reisen"],
        ["idag", "heute", "Zeit"],
        ["imorgon", "morgen", "Zeit"],
        ["igår", "gestern", "Zeit"],
        ["dag", "Tag", "Zeit"],
        ["år", "Jahr", "Zeit"],
        ["hund", "Hund", "Natur"],
        ["katt", "Katze", "Natur"],
        ["träd", "Baum", "Natur"],
        ["blomma", "Blume", "Natur"]
    ].map((item, index) => ({
        id: "word-" + index,
        sv: item[0],
        de: item[1],
        topic: item[2],
        streak: 0,
        unlocked: false,
        flashLevel: 0,
        writingLevel: 0,
        dueFlash: 0,
        dueWriting: 0,
        mastered: false
    }))
};

function loadData() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        return saved ? JSON.parse(saved) : structuredClone(defaultData);
    } catch {
        return structuredClone(defaultData);
    }
}

let data = loadData();
// Ergänzt den Tageszähler auch bei bereits vorhandenen Spielständen.
if (!Array.isArray(data.learningDays)) data.learningDays = [];
let currentMode = "flashcards";
let currentDirection = "sv-de";
let currentWord = null;
let currentQueue = [];
let queuePosition = 0;
let writingChecked = false;
let editingWordId = null;
let touchStartX = 0;
let pendingImportWords = [];

// --- Tägliche Inhalte: echter Korpussatz + 100 Tierwörter ---
const DAILY_CONTENT_KEY = "svenska-daily-content-v1";
const DAILY_ANIMALS = [
    ["älg", "Elch", "moose"],
    ["björn", "Bär", "brown bear"],
    ["varg", "Wolf", "gray wolf"],
    ["räv", "Fuchs", "red fox"],
    ["hare", "Hase", "European hare"],
    ["kanin", "Kaninchen", "rabbit"],
    ["ekorre", "Eichhörnchen", "red squirrel"],
    ["igelkott", "Igel", "European hedgehog"],
    ["grävling", "Dachs", "European badger"],
    ["utter", "Otter", "European otter"],
    ["bäver", "Biber", "beaver"],
    ["lodjur", "Luchs", "Eurasian lynx"],
    ["ren", "Rentier", "reindeer"],
    ["rådjur", "Reh", "roe deer"],
    ["hjort", "Hirsch", "red deer stag"],
    ["vildsvin", "Wildschwein", "wild boar"],
    ["fladdermus", "Fledermaus", "bat"],
    ["hund", "Hund", "dog"],
    ["katt", "Katze", "cat"],
    ["häst", "Pferd", "horse"],
    ["ko", "Kuh", "cow"],
    ["kalv", "Kalb", "calf"],
    ["får", "Schaf", "sheep"],
    ["lamm", "Lamm", "lamb"],
    ["get", "Ziege", "goat"],
    ["gris", "Schwein", "pig"],
    ["höna", "Huhn", "hen"],
    ["tupp", "Hahn", "rooster"],
    ["kyckling", "Küken", "chick"],
    ["anka", "Ente", "duck"],
    ["gås", "Gans", "goose"],
    ["kalkon", "Truthahn", "turkey"],
    ["papegoja", "Papagei", "parrot"],
    ["duva", "Taube", "pigeon"],
    ["svan", "Schwan", "mute swan"],
    ["örn", "Adler", "eagle"],
    ["uggla", "Eule", "owl"],
    ["falk", "Falke", "falcon"],
    ["hackspett", "Specht", "great spotted woodpecker"],
    ["kråka", "Krähe", "crow"],
    ["skata", "Elster", "magpie"],
    ["mås", "Möwe", "seagull"],
    ["trana", "Kranich", "crane bird"],
    ["svälja", "Schwalbe", "swallow bird"],
    ["sparv", "Spatz", "house sparrow"],
    ["lax", "Lachs", "Atlantic salmon"],
    ["gädda", "Hecht", "northern pike"],
    ["abborre", "Barsch", "European perch"],
    ["torsk", "Kabeljau", "Atlantic cod"],
    ["sill", "Hering", "Atlantic herring"],
    ["öring", "Forelle", "brown trout"],
    ["ål", "Aal", "European eel"],
    ["haj", "Hai", "great white shark"],
    ["rocka", "Rochen", "stingray"],
    ["delfin", "Delfin", "bottlenose dolphin"],
    ["val", "Wal", "humpback whale"],
    ["säl", "Robbe", "harbor seal"],
    ["sköldpadda", "Schildkröte", "tortoise"],
    ["orm", "Schlange", "grass snake"],
    ["huggorm", "Kreuzotter", "European adder"],
    ["ödla", "Eidechse", "common lizard"],
    ["groda", "Frosch", "common frog"],
    ["padda", "Kröte", "common toad"],
    ["salamander", "Salamander", "fire salamander"],
    ["krokodil", "Krokodil", "Nile crocodile"],
    ["fjäril", "Schmetterling", "butterfly"],
    ["bi", "Biene", "honey bee"],
    ["humla", "Hummel", "bumblebee"],
    ["geting", "Wespe", "wasp"],
    ["myra", "Ameise", "ant"],
    ["nyckelpiga", "Marienkäfer", "ladybird"],
    ["trollslända", "Libelle", "dragonfly"],
    ["spindel", "Spinne", "garden spider"],
    ["skalbagge", "Käfer", "beetle"],
    ["mygga", "Mücke", "mosquito"],
    ["fluga", "Fliege", "housefly"],
    ["gräshoppa", "Heuschrecke", "grasshopper"],
    ["snigel", "Schnecke", "garden snail"],
    ["mask", "Wurm", "earthworm"],
    ["kräfta", "Flusskrebs", "crayfish"],
    ["krabba", "Krabbe", "shore crab"],
    ["hummer", "Hummer", "European lobster"],
    ["manet", "Qualle", "jellyfish"],
    ["bläckfisk", "Tintenfisch", "octopus"],
    ["pingvin", "Pinguin", "emperor penguin"],
    ["flamingo", "Flamingo", "greater flamingo"],
    ["struts", "Strauß", "ostrich"],
    ["känguru", "Känguru", "red kangaroo"],
    ["koala", "Koala", "koala"],
    ["lejon", "Löwe", "African lion"],
    ["tiger", "Tiger", "Bengal tiger"],
    ["elefant", "Elefant", "African elephant"],
    ["giraff", "Giraffe", "giraffe"],
    ["zebra", "Zebra", "plains zebra"],
    ["apa", "Affe", "chimpanzee"],
    ["gorilla", "Gorilla", "gorilla"],
    ["panda", "Panda", "giant panda"],
    ["kamel", "Kamel", "dromedary camel"],
    ["flodhäst", "Flusspferd", "hippopotamus"],
    ["noshörning", "Nashorn", "white rhinoceros"]
].map(([sv, de, imageQuery]) => ({ sv, de, imageQuery }));

function getDailyDateKey() {
    return localDateKey();
}

function dailyAnimalForDate(dateKey) {
    const dayNumber = Math.floor(new Date(dateKey + "T12:00:00").getTime() / 86400000);
    return DAILY_ANIMALS[((dayNumber % DAILY_ANIMALS.length) + DAILY_ANIMALS.length) % DAILY_ANIMALS.length];
}

function cleanApiText(value) {
    return String(value || "").replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
}

function sentenceFromKorpHit(hit) {
    if (!hit) return "";
    const tokenWord = token => typeof token === "string" ? token : (token && (token.word || token.text)) || "";
    let words = [];
    if (Array.isArray(hit.tokens) && hit.tokens.length) {
        words = hit.tokens.map(tokenWord).filter(Boolean);
    } else {
        words = [...(hit.left || []), ...(hit.match || []), ...(hit.right || [])].map(tokenWord).filter(Boolean);
    }
    let sentence = words.join(" ");
    sentence = sentence.replace(/\s+([,.;:!?%)\]])/g, "$1").replace(/([(¿¡])\s+/g, "$1");
    return sentence.trim();
}

async function fetchKorpSentence() {
    const params = new URLSearchParams({
        corpus: "SUC3",
        cqp: '[pos="NN"]',
        start: "0",
        end: "0",
        sort: "random",
        default_context: "1 sentence",
        within: "SUC3:sentence"
    });
    const response = await fetch("https://ws.spraakbanken.gu.se/ws/korp/v8/query?" + params.toString());
    if (!response.ok) throw new Error("Korp antwortet gerade nicht.");
    const result = await response.json();
    const hit = result.kwic && result.kwic[0];
    const swedish = sentenceFromKorpHit(hit);
    if (!swedish || swedish.length < 12) throw new Error("Korp hat keinen passenden Satz geliefert.");

    const translationParams = new URLSearchParams({
        q: swedish,
        langpair: "sv|de",
        mt: "1"
    });
    const translationResponse = await fetch("https://api.mymemory.translated.net/get?" + translationParams.toString());
    if (!translationResponse.ok) throw new Error("Die Übersetzung ist gerade nicht erreichbar.");
    const translationData = await translationResponse.json();
    const german = cleanApiText(translationData.responseData && translationData.responseData.translatedText);
    if (!german) throw new Error("Für diesen Satz wurde keine Übersetzung gefunden.");

    return {
        swedish,
        german,
    };
}

async function fetchAnimalImage(animal) {
    // Nur echte Raster-Fotodateien (JPG/JPEG) suchen; Illustrationen und Vektorgrafiken aussortieren.
    const params = new URLSearchParams({
        action: "query",
        generator: "search",
        gsrsearch: '"' + animal.imageQuery + '" photograph animal',
        gsrnamespace: "6",
        gsrlimit: "12",
        prop: "imageinfo",
        iiprop: "url|mime|mediatype",
        iiurlwidth: "1000",
        format: "json",
        origin: "*"
    });
    const response = await fetch("https://commons.wikimedia.org/w/api.php?" + params.toString());
    if (!response.ok) throw new Error("Das Tierbild konnte nicht geladen werden.");
    const result = await response.json();
    const pages = result.query && result.query.pages ? Object.values(result.query.pages) : [];
    const candidates = pages.filter(page => {
        const info = page.imageinfo && page.imageinfo[0];
        const title = String(page.title || "").toLowerCase();
        return info && info.mediatype === "BITMAP" && info.mime === "image/jpeg" && /\.jpe?g$/i.test(title);
    });
    if (!candidates.length) throw new Error("Kein geeignetes Tierfoto gefunden.");

    // Bevorzuge Dateinamen, die die gesuchte Tierart ausdrücklich enthalten.
    const queryWords = animal.imageQuery.toLowerCase().split(/\s+/).filter(Boolean);
    candidates.sort((a, b) => {
        const score = page => queryWords.reduce((sum, word) => sum + (String(page.title).toLowerCase().includes(word) ? 1 : 0), 0);
        return score(b) - score(a);
    });
    const imageInfo = candidates[0].imageinfo[0];
    return { url: imageInfo.thumburl || imageInfo.url, version: 2 };
}

async function loadDailyContent() {
    const dateKey = getDailyDateKey();
    const animal = dailyAnimalForDate(dateKey);
    const sentenceEl = document.getElementById("daily-sentence-swedish");
    const germanEl = document.getElementById("daily-sentence-german");
    const animalImage = document.getElementById("daily-animal-image");
    const animalPlaceholder = document.getElementById("daily-animal-image-placeholder");

    if (!data.dailyContent) data.dailyContent = {};
    let daily = data.dailyContent;

    document.getElementById("daily-animal-swedish").textContent = animal.sv;
    document.getElementById("daily-animal-german").textContent = animal.de;

    if (daily.date === dateKey && daily.animal && daily.animal.sv === animal.sv && daily.animalImage && daily.animalImage.version === 2) {
        animalImage.src = daily.animalImage.url;
        animalImage.alt = "Tier des Tages: " + animal.de;
        animalImage.hidden = false;
        animalPlaceholder.hidden = true;
    } else {
        animalImage.hidden = true;
        animalPlaceholder.hidden = false;
        fetchAnimalImage(animal).then(imageData => {
            if (getDailyDateKey() !== dateKey) return;
            animalImage.src = imageData.url;
            animalImage.alt = "Tier des Tages: " + animal.de;
            animalImage.hidden = false;
            animalPlaceholder.hidden = true;
            daily.date = dateKey;
            daily.animal = animal;
            daily.animalImage = imageData;
            saveData();
        }).catch(() => {
            animalPlaceholder.textContent = "Das Tierbild ist gerade nicht verfügbar.";
        });
    }

    if (daily.date === dateKey && daily.sentence) {
        renderDailySentence(daily.sentence);
    } else {
        sentenceEl.textContent = "Ein echter schwedischer Satz wird geladen …";
        germanEl.textContent = "";
        try {
            const sentence = await fetchKorpSentence();
            if (getDailyDateKey() !== dateKey) return;
            daily.date = dateKey;
            daily.sentence = sentence;
            saveData();
            renderDailySentence(sentence);
        } catch (error) {
            sentenceEl.textContent = "Der Satz des Tages ist gerade nicht erreichbar.";
            germanEl.textContent = "Bitte prüfe deine Internetverbindung. Ein bereits geladener Satz bleibt auf diesem Gerät gespeichert.";
        }
    }

}

function renderDailySentence(sentence) {
    document.getElementById("daily-sentence-swedish").textContent = sentence.swedish;
    document.getElementById("daily-sentence-german").textContent = sentence.german;
}


function renderDailyAnimal() {
    const animal = dailyAnimalForDate(getDailyDateKey());
    document.getElementById("daily-animal-swedish").textContent = animal.sv;
    document.getElementById("daily-animal-german").textContent = animal.de;
}
function renderTimeGreeting() {
    const hour = new Date().getHours();
    const greeting = hour < 11 ? ["GUTEN MORGEN","God morgon!","Schön, dass du in den Tag startest."]
        : hour < 18 ? ["GUTEN TAG","Hej! Vad roligt att se dig.","Ein paar schwedische Wörter passen immer."]
        : ["GUTEN ABEND","God kväll!","Lass den Tag mit etwas Schwedisch ausklingen."];
    document.getElementById("time-greeting-label").textContent = greeting[0];
    document.getElementById("time-greeting-title").textContent = greeting[1];
    document.getElementById("time-greeting-subtitle").textContent = greeting[2];
    window.dispatchEvent(new Event("svenska-greeting-refresh"));
}
function saveData() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    window.svenskaSync?.schedule();
}
window.svenskaGetData = () => data;
window.svenskaSetData = nextData => {
    if (!nextData || !Array.isArray(nextData.folders) || !Array.isArray(nextData.words)) return;
    data = nextData;
    if (!Array.isArray(data.learningDays)) data.learningDays = [];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    renderVocabulary();
    renderStreak();
    renderProgress();
};

function makeId() {
    return "word-" + Date.now() + "-" + Math.random().toString(36).slice(2, 7);
}

function showPage(page) {
    document.getElementById("home-view").hidden = page !== "home";
    document.getElementById("learning-view").hidden = page !== "learning";
    document.getElementById("vocabulary-view").hidden = page !== "vocabulary";
    document.getElementById("progress-view").hidden = page !== "progress";
    const syncView = document.getElementById("sync-view");
    if (syncView) syncView.hidden = page !== "sync";

    if (page === "home") { renderStreak(); renderTimeGreeting(); renderDailyAnimal(); }
    if (page === "vocabulary") renderVocabulary();
    if (page === "progress") renderProgress();

    window.scrollTo({ top: 0, behavior: "smooth" });
}

function openLearning(mode) {
    currentMode = mode;
    currentDirection = "sv-de";

    document.getElementById("learning-title").textContent =
        mode === "flashcards" ? "Karteikarten" : "Schreibmodus";

    document.getElementById("learning-description").textContent =
        mode === "flashcards"
            ? "Drehe die Karte um und bewerte, wie sicher du das Wort kennst."
            : "Übersetze das angezeigte Wort selbstständig.";

    document.getElementById("flashcard-area").hidden = mode !== "flashcards";
    document.getElementById("writing-area").hidden = mode !== "writing";
    document.getElementById("empty-learning").hidden = true;

    updateDirectionButton();
    populateTopicSelect();
    showPage("learning");
    startSession();
}

function populateTopicSelect() {
    const select = document.getElementById("topic-select");
    const previous = select.value;

    select.innerHTML = '<option value="all">Alle Vokabeln</option>';

    data.folders.forEach(folder => {
        const option = document.createElement("option");
        option.value = folder;
        option.textContent = folder;
        select.appendChild(option);
    });

    if ([...select.options].some(option => option.value === previous)) {
        select.value = previous;
    }

    select.onchange = startSession;
}

function toggleDirection() {
    currentDirection = currentDirection === "sv-de" ? "de-sv" : "sv-de";
    updateDirectionButton();
    startSession();
}

function updateDirectionButton() {
    document.getElementById("direction-button").textContent =
        currentDirection === "sv-de"
            ? "Sprachrichtung: Schwedisch → Deutsch"
            : "Sprachrichtung: Deutsch → Schwedisch";
}

function startSession() {
    const topic = document.getElementById("topic-select").value;

    currentQueue = data.words.filter(word => {
        const matchesTopic = topic === "all" || word.topic === topic;

        if (!matchesTopic) return false;

        if (currentMode === "flashcards") {
            return word.dueFlash <= Date.now() || word.streak < 3;
        }

        return word.unlocked && word.dueWriting <= Date.now();
    });

    currentQueue.sort((a, b) => {
        const dueA = currentMode === "flashcards" ? a.dueFlash : a.dueWriting;
        const dueB = currentMode === "flashcards" ? b.dueFlash : b.dueWriting;
        return dueA - dueB;
    });

    queuePosition = 0;
    currentWord = null;
    showCurrentWord();
}


function showCurrentWord() {
    const empty = document.getElementById("empty-learning");
    const cardArea = document.getElementById("flashcard-area");
    const writingArea = document.getElementById("writing-area");

    if (currentMode === "flashcards") {
        cardArea.hidden = false;
        writingArea.hidden = true;
    } else {
        cardArea.hidden = true;
        writingArea.hidden = false;
    }

    if (currentQueue.length === 0) {
        currentWord = null;
        cardArea.hidden = true;
        writingArea.hidden = true;
        empty.hidden = false;

        empty.textContent = currentMode === "writing"
            ? "Hier gibt es gerade keine fälligen Schreibübungen. Lerne zunächst weitere Wörter mit den Karteikarten oder schau später wieder vorbei."
            : "Alle aktuell verfügbaren Karteikarten sind erledigt. Neue Wörter kannst du im Bereich Vokabeln hinzufügen.";

        document.getElementById("next-card").hidden = true;
        return;
    }

    empty.hidden = true;
    currentWord = currentQueue[queuePosition % currentQueue.length];

    const question = currentDirection === "sv-de"
        ? currentWord.sv
        : currentWord.de;

    const answer = currentDirection === "sv-de"
        ? currentWord.de
        : currentWord.sv;

    if (currentMode === "flashcards") {
        const card = document.getElementById("swipe-card");
        const nextCard = document.getElementById("next-card");

        card.classList.remove(
            "flipped",
            "fly-left",
            "fly-right",
            "is-dragging"
        );

        card.style.removeProperty("--drag-x");
        card.style.removeProperty("--drag-rotation");

        document.getElementById("card-front-label").textContent =
            currentDirection === "sv-de" ? "SVENSKA" : "DEUTSCH";

        document.getElementById("card-back-label").textContent =
            currentDirection === "sv-de" ? "DEUTSCH" : "SVENSKA";

        document.getElementById("card-front-word").textContent = question;
        document.getElementById("card-back-word").textContent = answer;

        document.getElementById("word-counter").textContent =
            `Karte ${queuePosition + 1} von ${currentQueue.length}`;

        const nextWord = currentQueue[1];

        if (nextWord) {
            document.getElementById("next-card-label").textContent =
                currentDirection === "sv-de" ? "SVENSKA" : "DEUTSCH";

            document.getElementById("next-card-word").textContent =
                currentDirection === "sv-de" ? nextWord.sv : nextWord.de;
            document.getElementById("next-card-back-label").textContent =
                currentDirection === "sv-de" ? "DEUTSCH" : "SVENSKA";

            document.getElementById("next-card-back-word").textContent =
                currentDirection === "sv-de" ? nextWord.de : nextWord.sv;

            nextCard.hidden = false;
        } else {
            nextCard.hidden = true;
        }
    } else {
        document.getElementById("writing-label").textContent =
            currentDirection === "sv-de" ? "SVENSKA" : "DEUTSCH";

        document.getElementById("writing-question").textContent = question;

        document.getElementById("writing-counter").textContent =
            `Aufgabe ${queuePosition + 1} von ${currentQueue.length}`;

        document.getElementById("writing-answer").value = "";
        document.getElementById("writing-feedback").textContent = "";
        document.getElementById("writing-next").hidden = true;
        document.getElementById("writing-answer").disabled = false;

        writingChecked = false;
    }
}


function flipCard() {
    if (!currentWord) return;
    document.getElementById("swipe-card").classList.toggle("flipped");
}


function rateCard(sure) {
    if (!currentWord) return;

    const card = document.getElementById("swipe-card");

    if (!card.classList.contains("flipped")) {
        flipCard();
        return;
    }

    if (card.classList.contains("fly-left") ||
        card.classList.contains("fly-right")) return;

    card.classList.remove("is-dragging");
    card.classList.add(sure ? "fly-right" : "fly-left");

    setTimeout(() => {
        if (sure) {
            currentWord.streak += 1;
            currentWord.flashLevel += 1;

            const intervals = [1, 3, 7, 14, 30, 60];
            currentWord.dueFlash = Date.now() +
                days(intervals[Math.min(currentWord.flashLevel - 1, intervals.length - 1)]);

            if (currentWord.streak >= 3) {
                currentWord.unlocked = true;
                if (!currentWord.dueWriting) currentWord.dueWriting = Date.now();
            }
        } else {
            currentWord.streak = 0;
            currentWord.flashLevel = 0;
            currentWord.unlocked = false;
            currentWord.mastered = false;
            currentWord.dueFlash = Date.now();
            currentWord.dueWriting = 0;
        }

        recordLearningDay();
        saveData();
        moveToNext();
    }, 300);
}


function days(number) {
    return number * 24 * 60 * 60 * 1000;
}


function moveToNext() {
    const oldCard = document.getElementById("swipe-card");
    const nextCard = document.getElementById("next-card");

    currentQueue = currentQueue.filter(
        word => word.id !== currentWord.id
    );

    queuePosition = 0;

    // Wenn keine Karte mehr übrig ist, beenden.
    if (currentQueue.length === 0) {
        showCurrentWord();
        renderProgress();
        return;
    }

    // Die IDs der beiden Karten tauschen.
    oldCard.id = "svenska-card-temp";
    nextCard.id = "swipe-card";
    oldCard.id = "next-card";

    // Auch die IDs der Textfelder tauschen.
    function swapIds(firstId, secondId) {
        const first = document.getElementById(firstId);
        const second = document.getElementById(secondId);

        if (!first || !second) return;

        first.id = "svenska-temp-id";
        second.id = firstId;
        first.id = secondId;
    }

    swapIds("card-front-label", "next-card-label");
    swapIds("card-front-word", "next-card-word");
    swapIds("card-back-label", "next-card-back-label");
    swapIds("card-back-word", "next-card-back-word");

    // Alte Karte während des Zurücksetzens ausblenden.
    oldCard.style.visibility = "hidden";

    oldCard.classList.remove(
        "current-card",
        "fly-left",
        "fly-right",
        "flipped",
        "is-dragging"
    );

    oldCard.classList.add("next-card");

    oldCard.style.removeProperty("--drag-x");
    oldCard.style.removeProperty("--drag-rotation");

    // Die Vorschau rückt nach vorne.
    nextCard.classList.remove("next-card");
    nextCard.classList.add("current-card", "promoting-current");

    // Neue Wörter einsetzen.
    showCurrentWord();
    renderProgress();

    // Alte Karte erst im nächsten Frame wieder einblenden.
    requestAnimationFrame(() => {
        oldCard.style.visibility = "";
        nextCard.classList.remove("promoting-current");
    });
}




function checkWritingAnswer() {
    if (!currentWord || writingChecked) return;

    const input = document.getElementById("writing-answer");
    const feedback = document.getElementById("writing-feedback");
    const nextButton = document.getElementById("writing-next");

    const expected = currentDirection === "sv-de" ? currentWord.de : currentWord.sv;
    const answer = normalize(input.value);

    if (!answer) {
        feedback.textContent = "Bitte gib zuerst eine Antwort ein.";
        return;
    }

    writingChecked = true;
    recordLearningDay();
    input.disabled = true;
    nextButton.hidden = false;

    if (answer === normalize(expected)) {
        currentWord.writingLevel += 1;
        currentWord.mastered = currentWord.writingLevel >= 3;

        const intervals = [2, 5, 10, 21, 45, 90];
        const interval = intervals[Math.min(currentWord.writingLevel - 1, intervals.length - 1)];

        currentWord.dueWriting = Date.now() + days(interval);
        feedback.textContent = "Richtig! Sehr gut. Das Wort wird später wiederholt.";
    } else {
        currentWord.streak = 0;
        currentWord.flashLevel = 0;
        currentWord.unlocked = false;
        currentWord.mastered = false;
        currentWord.writingLevel = 0;
        currentWord.dueFlash = Date.now();
        currentWord.dueWriting = 0;

        feedback.textContent = `Noch nicht richtig. Die richtige Antwort lautet: ${expected}. Das Wort kommt zurück zu den Karteikarten.`;
    }

    saveData();
    renderProgress();
}

function normalize(value) {
    return value.trim().toLocaleLowerCase("sv-SE").replace(/\s+/g, " ");
}

function nextWritingWord() {
    if (!writingChecked) return;
    moveToNext();
}

function addFolder() {
    const input = document.getElementById("new-folder-name");
    const name = input.value.trim();

    if (!name) return;

    if (data.folders.some(folder => folder.toLowerCase() === name.toLowerCase())) {
        alert("Dieser Ordner existiert bereits.");
        return;
    }

    data.folders.push(name);
    input.value = "";
    saveData();
    renderVocabulary();
}

function addWord() {
    const sv = document.getElementById("new-swedish").value.trim();
    const de = document.getElementById("new-german").value.trim();
    const topic = document.getElementById("new-topic").value;
    const feedback = document.getElementById("vocabulary-feedback");

    if (!sv || !de) {
        feedback.textContent = "Bitte fülle beide Wortfelder aus.";
        return;
    }

    if (!topic) {
        feedback.textContent = "Bitte wähle einen Ordner aus.";
        return;
    }

    if (editingWordId) {
        const word = data.words.find(item => item.id === editingWordId);
        if (word) {
            word.sv = sv;
            word.de = de;
            word.topic = topic;
        }
        editingWordId = null;
        document.querySelector("#vocabulary-view .manage-section:nth-of-type(2) h3").textContent = "Vokabel hinzufügen";
    } else {
        data.words.push({
            id: makeId(),
            sv,
            de,
            topic,
            streak: 0,
            unlocked: false,
            flashLevel: 0,
            writingLevel: 0,
            dueFlash: 0,
            dueWriting: 0,
            mastered: false
        });
    }

    document.getElementById("new-swedish").value = "";
    document.getElementById("new-german").value = "";
    feedback.textContent = "Vokabel gespeichert.";
    saveData();
    renderVocabulary();
}



// TXT-Datei einlesen und eine Vorschau der Vokabeln anzeigen.
document.getElementById("vocabulary-file").addEventListener("change", event => {
    const file = event.target.files[0];
    const preview = document.getElementById("import-preview");
    const button = document.getElementById("import-button");
    const feedback = document.getElementById("import-feedback");

    pendingImportWords = [];
    button.disabled = true;
    feedback.textContent = "";

    if (!file) {
        preview.textContent = "Nach der Dateiauswahl erscheint hier eine Vorschau.";
        return;
    }

    if (!file.name.toLowerCase().endsWith(".txt")) {
        preview.textContent = "Bitte wähle eine Textdatei mit der Endung .txt aus.";
        return;
    }

    const reader = new FileReader();

    reader.onload = () => {
        const lines = String(reader.result || "").split(/\r?\n/);
        const parsedWords = [];
        const invalidLines = [];

        lines.forEach((line, index) => {
            const value = line.trim();
            if (!value || value.startsWith("#")) return;

            const separatorIndex = value.indexOf("=");
            if (separatorIndex === -1) {
                invalidLines.push(index + 1);
                return;
            }

            const sv = value.slice(0, separatorIndex).trim();
            const de = value.slice(separatorIndex + 1).trim();

            if (!sv || !de) {
                invalidLines.push(index + 1);
                return;
            }

            parsedWords.push({ sv, de });
        });

        const seen = new Set();
        pendingImportWords = parsedWords.filter(word => {
            const key = normalize(word.sv) + "|" + normalize(word.de);
            if (seen.has(key)) return false;
            seen.add(key);
            return true;
        });

        preview.innerHTML = "";

        if (!pendingImportWords.length) {
            preview.textContent = "Keine gültigen Vokabelpaare gefunden. Format: hej = hallo";
            return;
        }

        const heading = document.createElement("strong");
        heading.textContent = "Vorschau (" + pendingImportWords.length + " Vokabeln)";
        preview.appendChild(heading);

        const list = document.createElement("ul");
        pendingImportWords.slice(0, 12).forEach(word => {
            const item = document.createElement("li");
            item.textContent = word.sv + " – " + word.de;
            list.appendChild(item);
        });
        preview.appendChild(list);

        if (pendingImportWords.length > 12) {
            const more = document.createElement("p");
            more.textContent = "… und " + (pendingImportWords.length - 12) + " weitere.";
            preview.appendChild(more);
        }

        if (invalidLines.length) {
            const warning = document.createElement("p");
            warning.className = "import-warning";
            warning.textContent = "Ungültige Zeilen übersprungen: " + invalidLines.join(", ");
            preview.appendChild(warning);
        }

        button.disabled = false;
    };

    reader.onerror = () => {
        preview.textContent = "Die Datei konnte nicht gelesen werden. Bitte versuche es erneut.";
    };

    reader.readAsText(file, "UTF-8");
});

function importVocabularyFile() {
    const topic = document.getElementById("import-topic").value;
    const feedback = document.getElementById("import-feedback");

    if (!pendingImportWords.length) {
        feedback.textContent = "Bitte wähle zuerst eine gültige Textdatei aus.";
        return;
    }

    if (!topic) {
        feedback.textContent = "Bitte wähle einen Zielordner aus.";
        return;
    }

    let added = 0;
    let skipped = 0;

    pendingImportWords.forEach(importWord => {
        const exists = data.words.some(word =>
            normalize(word.sv) === normalize(importWord.sv) &&
            normalize(word.de) === normalize(importWord.de)
        );

        if (exists) {
            skipped++;
            return;
        }

        data.words.push({
            id: makeId(),
            sv: importWord.sv,
            de: importWord.de,
            topic,
            streak: 0,
            unlocked: false,
            flashLevel: 0,
            writingLevel: 0,
            dueFlash: 0,
            dueWriting: 0,
            mastered: false
        });
        added++;
    });

    saveData();
    renderVocabulary();

    feedback.textContent = added + " Vokabel(n) importiert." +
        (skipped ? " " + skipped + " bereits vorhandene Vokabel(n) übersprungen." : "");

    pendingImportWords = [];
    document.getElementById("vocabulary-file").value = "";
    document.getElementById("import-preview").textContent =
        "Nach der Dateiauswahl erscheint hier eine Vorschau.";
    document.getElementById("import-button").disabled = true;
}

function renderVocabulary() {
    const folderList = document.getElementById("folder-list");
    const wordList = document.getElementById("word-list");
    const topicSelect = document.getElementById("new-topic");

    folderList.innerHTML = "";
    wordList.innerHTML = "";
    topicSelect.innerHTML = "";
    const importTopicSelect = document.getElementById("import-topic");
    importTopicSelect.innerHTML = "";

    data.folders.forEach(folder => {
        const option = document.createElement("option");
        option.value = folder;
        option.textContent = folder;
        topicSelect.appendChild(option);

        const importOption = document.createElement("option");
        importOption.value = folder;
        importOption.textContent = folder;
        importTopicSelect.appendChild(importOption);

        const wordsInFolder = data.words.filter(word => word.topic === folder);

        const group = document.createElement("details");
        group.className = "folder-group";

        const summary = document.createElement("summary");
        summary.textContent = `${folder} (${wordsInFolder.length})`;

        const content = document.createElement("div");
        content.className = "folder-content";

        const removeFolder = document.createElement("button");
        removeFolder.type = "button";
        removeFolder.className = "small-button";
        removeFolder.textContent = "Ordner löschen";
        removeFolder.onclick = event => {
            event.preventDefault();
            event.stopPropagation();
            deleteFolder(folder);
        };
        content.appendChild(removeFolder);

        if (wordsInFolder.length === 0) {
            const empty = document.createElement("p");
            empty.className = "folder-empty";
            empty.textContent = "Dieser Ordner ist noch leer.";
            content.appendChild(empty);
        }

        wordsInFolder.forEach(word => {
            const row = document.createElement("div");
            row.className = "word-row";

            const info = document.createElement("div");
            const title = document.createElement("strong");
            title.textContent = `${word.sv} – ${word.de}`;

            const subtitle = document.createElement("small");
            subtitle.textContent = word.unlocked
                ? "Schreibmodus freigeschaltet"
                : "Karteikartenmodus";

            info.append(title, subtitle);

            const actions = document.createElement("div");
            actions.className = "word-actions";

            const edit = document.createElement("button");
            edit.textContent = "Bearbeiten";
            edit.onclick = () => editWord(word.id);

            const remove = document.createElement("button");
            remove.textContent = "Löschen";
            remove.onclick = () => deleteWord(word.id);

            actions.append(edit, remove);
            row.append(info, actions);
            content.appendChild(row);
        });

        group.append(summary, content);
        wordList.appendChild(group);
    });

    if (data.folders.length === 0) {
        folderList.textContent = "Noch keine Ordner vorhanden.";
    }

    if (data.words.length === 0) {
        wordList.textContent = "Du hast noch keine Vokabeln gespeichert.";
    }
}


function editWord(id) {
    const word = data.words.find(item => item.id === id);
    if (!word) return;

    editingWordId = id;
    document.getElementById("new-swedish").value = word.sv;
    document.getElementById("new-german").value = word.de;
    document.getElementById("new-topic").value = word.topic;
    document.querySelector("#vocabulary-view .manage-section:nth-of-type(2) h3").textContent = "Vokabel bearbeiten";
    document.getElementById("new-swedish").scrollIntoView({ behavior: "smooth", block: "center" });
}

function deleteFolder(folder) {
    const wordsInFolder = data.words.filter(word => word.topic === folder);
    const message = wordsInFolder.length
        ? 'Möchtest du den Ordner „' + folder + '“ und alle ' + wordsInFolder.length + ' darin enthaltenen Vokabeln wirklich löschen?'
        : 'Möchtest du den leeren Ordner „' + folder + '“ wirklich löschen?';
    if (!confirm(message)) return;

    data.folders = data.folders.filter(item => item !== folder);
    data.words = data.words.filter(word => word.topic !== folder);
    saveData();
    renderVocabulary();
    populateTopicSelect();
}

function deleteWord(id) {
    if (!confirm("Möchtest du diese Vokabel wirklich löschen?")) return;

    data.words = data.words.filter(word => word.id !== id);
    saveData();
    renderVocabulary();
}

function localDateKey(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

function getStreakStats() {
    const dates = [...new Set(data.learningDays)].filter(Boolean).sort();
    const dateSet = new Set(dates);
    const today = localDateKey();
    const yesterdayDate = new Date();
    yesterdayDate.setDate(yesterdayDate.getDate() - 1);
    const yesterday = localDateKey(yesterdayDate);

    // Die Serie bleibt bis zum Ende des Folgetages bestehen.
    let current = 0;
    let cursor = dateSet.has(today) ? today : (dateSet.has(yesterday) ? yesterday : null);
    while (cursor && dateSet.has(cursor)) {
        current += 1;
        const previous = new Date(`${cursor}T12:00:00`);
        previous.setDate(previous.getDate() - 1);
        cursor = localDateKey(previous);
    }

    let best = 0;
    let run = 0;
    let previousDate = null;
    for (const date of dates) {
        if (previousDate) {
            const previous = new Date(`${previousDate}T12:00:00`);
            previous.setDate(previous.getDate() + 1);
            run = localDateKey(previous) === date ? run + 1 : 1;
        } else {
            run = 1;
        }
        best = Math.max(best, run);
        previousDate = date;
    }
    return { current, best, total: dates.length, learnedToday: dateSet.has(today) };
}

function recordLearningDay() {
    const today = localDateKey();
    if (!data.learningDays.includes(today)) data.learningDays.push(today);
    renderStreak();
}

function renderStreak() {
    const stats = getStreakStats();
    const home = document.getElementById("home-current-streak");
    if (home) home.textContent = stats.current;

    const current = document.getElementById("stat-current-streak");
    const best = document.getElementById("stat-best-streak");
    const total = document.getElementById("stat-learning-days");
    const message = document.getElementById("streak-message");
    if (current) current.textContent = stats.current;
    if (best) best.textContent = stats.best;
    if (total) total.textContent = stats.total;
    if (message) {
        message.textContent = stats.learnedToday
            ? "Sehr gut – dein heutiger Lerntag ist bereits gezählt."
            : stats.current > 0
                ? "Lerne heute noch ein wenig, um deine Serie fortzusetzen."
                : "Lerne heute und starte eine neue Lernserie.";
    }
}

function renderProgress() {
    renderStreak();
    document.getElementById("stat-total").textContent = data.words.length;
    document.getElementById("stat-learning").textContent =
        data.words.filter(word => !word.unlocked).length;
    document.getElementById("stat-unlocked").textContent =
        data.words.filter(word => word.unlocked).length;
    document.getElementById("stat-mastered").textContent =
        data.words.filter(word => word.mastered).length;
}


const flashcardStack = document.querySelector(".flashcard-stack");

let pointerStartX = 0;
let pointerStartY = 0;
let pointerMoved = false;
let activePointer = null;
let activeCard = null;
let suppressNextCardClick = false;

flashcardStack.addEventListener("pointerdown", event => {
    const card = event.target.closest(".flashcard");

    if (!card || card.id !== "swipe-card") return;
    if (!currentWord) return;

    activeCard = card;
    activePointer = event.pointerId;
    pointerStartX = event.clientX;
    pointerStartY = event.clientY;
    pointerMoved = false;

    card.setPointerCapture(event.pointerId);
    if (card.classList.contains("flipped")) {
        card.classList.add("is-dragging");
    }
});

flashcardStack.addEventListener("pointermove", event => {
    if (activePointer !== event.pointerId || !activeCard) return;

    const differenceX = event.clientX - pointerStartX;

    if (Math.abs(differenceX) > 5) pointerMoved = true;

    if (pointerMoved) {
        activeCard.style.setProperty("--drag-x", differenceX + "px");
        activeCard.style.setProperty(
            "--drag-rotation",
            Math.max(-18, Math.min(18, differenceX / 15)) + "deg"
        );
    }
});

flashcardStack.addEventListener("pointerup", event => {
    if (activePointer !== event.pointerId || !activeCard) return;

    const differenceX = event.clientX - pointerStartX;
    const card = activeCard;

    card.classList.remove("is-dragging");

    activePointer = null;
    activeCard = null;

    if (pointerMoved && Math.abs(differenceX) >= 70 && card.classList.contains("flipped")) {
        rateCard(differenceX > 0);
    } else {
        card.style.removeProperty("--drag-x");
        card.style.removeProperty("--drag-rotation");

        // Flip on the first completed touch. Prevent the synthetic click
        // generated by iOS Safari from immediately flipping it back.
        if (!pointerMoved && event.pointerType === "touch" && !card.classList.contains("flipped")) {
            flipCard();
            suppressNextCardClick = true;
        }
    }
});

flashcardStack.addEventListener("pointercancel", () => {
    if (activeCard) {
        activeCard.classList.remove("is-dragging");
        activeCard.style.removeProperty("--drag-x");
        activeCard.style.removeProperty("--drag-rotation");
    }

    activePointer = null;
    activeCard = null;
});

flashcardStack.addEventListener("click", event => {
    if (suppressNextCardClick) {
        suppressNextCardClick = false;
        event.preventDefault();
        return;
    }

    if (pointerMoved) {
        pointerMoved = false;
        event.preventDefault();
        return;
    }

    const card = event.target.closest(".flashcard");

    if (card && card.id === "swipe-card") {
        flipCard();
    }
});


// Enter im Schreibmodus prüft die eingegebene Übersetzung direkt.
const writingAnswerInput = document.getElementById("writing-answer");
if (writingAnswerInput) {
    writingAnswerInput.addEventListener("keydown", event => {
        if (event.key === "Enter") {
            event.preventDefault();
            checkWritingAnswer();
        }
    });
}

saveData();
showPage("home");


// Zeigt den gespeicherten Lernstand direkt beim Öffnen der App an.
renderStreak();

// App-Oberfläche und die sechs ausgewählten Offlinebilder für spätere Offline-Nutzung sichern.
if ('serviceWorker' in navigator && window.isSecureContext) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').catch(error => {
            console.warn('Offline-Speicherung konnte nicht aktiviert werden:', error);
        });
    });
}
