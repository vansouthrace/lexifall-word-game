// LEXIFALL's word book: the words a tray of caught letters may spell.
// Every entry is a common English word, 3 to 7 letters long, written out
// here so the game needs no dictionary download and no network at all.
// The tray must hold exactly the letters of one of these words, in any order.
export const WORDS = new Set([
  // 3 letters
  "cat", "dog", "sun", "run", "fun", "big", "red", "hot", "box", "egg",
  "pie", "sky", "sea", "air", "ant", "bee", "owl", "fox", "pig", "cow",
  "hen", "bat", "rat", "ice", "mud", "top", "toy", "key", "cup", "hat",
  "map", "bed", "car", "bus", "pen", "ink", "lip", "toe", "arm", "leg",
  "ear", "eye", "jaw", "rib", "gem",
  // 4 letters
  "gold", "star", "moon", "rain", "snow",
  "wind", "fire", "leaf", "tree", "rock", "sand", "wave", "fish", "bird",
  "frog", "bear", "wolf", "lion", "tiger", "horse", "mouse", "snake", "apple",
  "pear", "plum", "kiwi", "lime", "corn", "bean", "rice", "bread", "milk",
  "cake", "soup", "salt", "book", "ball", "game", "song", "dance", "jump",
  "swim", "read", "play", "work", "love", "hope", "joy", "kind", "calm",
  "brave", "quick", "slow", "fast", "high", "low", "deep", "wide", "soft",
  "hard", "warm", "cool", "dark", "light", "bright", "happy", "sad",
  // 4 letters
  "time", "life", "home", "door", "wall", "roof", "floor", "chair", "table",
  "lamp", "shoe", "coat", "dress", "ring", "bell", "drum", "flute", "piano",
  "ship", "boat", "train", "plane", "bike", "road", "town", "city", "farm",
  "park", "lake", "river", "ocean", "beach", "hill", "cliff", "cave", "forest",
  "garden", "flower", "grass", "cloud", "storm", "thunder", "winter", "spring",
  "summer", "autumn", "morning", "evening", "night", "dream", "sleep", "wake",
  "smile", "laugh", "cry", "shout", "whisper", "listen", "speak", "think",
  "learn", "teach", "write", "draw", "paint", "build", "climb", "drive",
  "cook", "bake", "eat", "drink", "walk", "talk", "sing", "dance",
  "king", "queen", "prince", "knight", "wizard", "dragon", "castle", "tower",
  "bridge", "market", "school", "friend", "family", "mother", "father",
  "sister", "brother", "baby", "child", "people", "world", "heart", "mind",
  "magic", "music", "story", "poem", "letter", "word", "name", "place",
  "water", "earth", "metal", "stone", "wood", "glass", "paper", "silk",
  "green", "blue", "black", "white", "yellow", "orange", "purple", "pink",
  "brown", "silver", "golden", "round", "square", "sharp", "sweet", "sour",
  "fresh", "clean", "dirty", "quiet", "loud", "strong", "weak", "rich",
  "poor", "young", "old", "new", "free", "safe", "wild", "tame", "glad",
  "proud", "shy", "bold", "wise", "fool", "hero", "villain", "giant",
  // 5 letters
  "apple", "grape", "lemon", "melon", "peach", "berry", "cherry", "banana",
  "orange", "carrot", "potato", "tomato", "onion", "garlic", "pepper",
  "sugar", "honey", "candy", "cookie", "pizza", "pasta", "salad", "cheese",
  "butter", "cream", "juice", "coffee", "tea", "bread", "flour", "spice",
  "tiger", "eagle", "shark", "whale", "dolphin", "penguin", "monkey", "rabbit",
  "turtle", "spider", "beetle", "ladybug", "firefly", "dragon",
  "unicorn", "phoenix", "mermaid", "pirate", "sailor", "farmer", "doctor",
  "teacher", "singer", "dancer", "writer", "painter", "builder", "driver",
  "rider", "hunter", "fisher", "baker", "cooker", "gardener", "keeper",
  "castle", "palace", "temple", "church", "mosque", "bridge", "tunnel",
  "tower", "fountain", "statue", "museum", "library", "theatre", "cinema",
  "circus", "market", "bazaar", "harbour", "island", "valley", "desert",
  "jungle", "meadow", "prairie", "canyon", "volcano", "glacier", 
  "rainbow", "thunder", "sunshine", 
  "morning", "evening", "midnight", "twilight", "sunrise", "sunset",
  "journey", "treasure", "mystery", "secret", "puzzle", "riddle",
  "answer", "question", "language", "letter", "number", "science", "history",
  "nature", "animal", "planet", "galaxy", "cosmos", "rocket", 
  // 6 letters
  "banana", "cherry", "grapes", "lemon", "orange", "peaches", "melon",
  "carrot", "potato", "tomato", "onion", "garlic", "pepper", "sugar",
  "honey", "candy", "cookie", "pizza", "pasta", "salad", "cheese",
  "butter", "cream", "juice", "coffee", "bread", "flour", "spice",
  "tiger", "eagle", "shark", "whale", "monkey", "rabbit", "turtle",
  "spider", "beetle", "dragon", "unicorn", "pirate", "sailor", "farmer",
  "doctor", "teacher", "singer", "dancer", "writer", "painter", "builder",
  "driver", "hunter", "baker", "castle", "palace", "temple", "bridge",
  "tunnel", "tower", "museum", "library", "circus", "market", "island",
  "valley", "desert", "jungle", "meadow", "canyon", "volcano", "glacier",
  "rainbow", "thunder", "sunshine", "morning", "evening",
  "journey", "treasure", "mystery", "secret", "puzzle", "riddle", "answer",
  "planet", "galaxy", "cosmos", "rocket", "garden", "flower", "forest",
  "river", "ocean", "beach", "mountain", "village", "kingdom", "empire",
  "heroic", "brave", "clever", "gentle", "honest", "happy", "joyful",
  "peaceful", "wonder", "magical", "golden", "silver", "crystal", "diamond",
  "emerald", "ruby", "pearl", "coral", "amber", "ivory", "velvet", "silk",
  // 7 letters
  "banana", "cherries", "grapes", "oranges", "carrots", "potatoes",
  "tomatoes", "cookies", "pancake", "cupcake", "popcorn",
  "vanilla", "coconut", "dolphin", "penguin", "elephant", "giraffe", "kangaroo",
  "firefly", "ladybug", "octopus", "seahorse",
  "starfish", "tortoise", "hamster", "squirrel", "raccoon",
  "pirate", "sailor", "captain", "wizard", "witch", "warrior", "knight",
  "princess", "kingdom", "village", "cottage", "mansion", "fortress",
  "windmill", "fountain", "rainbow",
  "thunder", "sunshine", "twilight",
  "midnight", "morning", "evening", "sunrise", "sunset", "journey",
  "treasure", "mystery", "puzzle", "riddle", "secret",
  "library", "museum", "theatre", "cinema", "circus", "festival", "parade",
  "concert", "symphony", "melody", "harmony", "rhythm",
  "guitar", "violin", "piano", "trumpet", "drums", "flute", "harp",
  "painting", "drawing", "poetry", "novel", "story", "legend",
  "myth", "fable", "ballad", "sonnet", "haiku",
]);

// Scrabble-style letter values: rare letters are worth more, so catching
// a Q or a Z and spelling with it pays off.
export const LETTER_VALUES = {
  a: 1, b: 3, c: 3, d: 2, e: 1, f: 4, g: 2, h: 4, i: 1, j: 8, k: 5, l: 1,
  m: 3, n: 1, o: 1, p: 3, q: 10, r: 1, s: 1, t: 1, u: 1, v: 4, w: 4, x: 8,
  y: 4, z: 10,
};

// How often each letter rains down, weighted so vowels and common
// consonants show up most (a word game starved of vowels is no fun).
const LETTER_BAG =
  "aaaaaaaaabbccddeeeeeeeeeeffggghhiiiiiiiiijkllllmmnnnnnnooooooooppqrrssssssttttttuuuuvvwwxyyz";
export function randomLetter(rng) {
  return LETTER_BAG[Math.floor(rng() * LETTER_BAG.length)];
}

/** Pick a random word from the book, 3 to 6 letters, for a word shower. */
export function randomWord(rng) {
  const short = [...WORDS].filter((word) => word.length >= 3 && word.length <= 6);
  return short[Math.floor(rng() * short.length)];
}

/** The letters of a word, sorted, so two spellings of the same letters match. */
export function sortedLetters(word) {
  return [...word].sort().join("");
}

/**
 * True when `letters` (any order) spell exactly one word from the book.
 * Returns that word, or null. Longer words win: a 5-letter tray that holds
 * a 5-letter word never settles for a 3-letter one inside it.
 */
export function findWord(letters) {
  if (letters.length < 3) return null;
  const key = sortedLetters(letters.join(""));
  for (const word of WORDS) {
    if (word.length === letters.length && sortedLetters(word) === key) return word;
  }
  return null;
}

/** True when the tray could still grow into a word (a prefix of some word). */
export function couldBecomeWord(letters) {
  if (letters.length === 0) return false;
  const key = sortedLetters(letters.join(""));
  for (const word of WORDS) {
    if (word.length <= letters.length) continue;
    const sorted = sortedLetters(word);
    let i = 0;
    let j = 0;
    let matched = 0;
    while (i < sorted.length && j < key.length) {
      if (sorted[i] === key[j]) { matched++; i++; j++; }
      else if (sorted[i] < key[j]) i++;
      else break;
    }
    if (matched === key.length) return true;
  }
  return false;
}
