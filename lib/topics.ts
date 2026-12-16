/** Things only people can rank. How to begin with each choice is in lib/starts.ts. */
export type Choice = { id: string; name: string; note: string; /** A word shown large instead of a picture. */ word?: string; lang?: string; /** A line drawing on a 24 by 24 grid. */ icon?: string };
export type Topic = { slug: string; thing: string; title: string; heading: string; line: string; description: string; words: string; choices: Choice[] };

export const TOPICS: Topic[] = [
  {
    slug: "skill", thing: "skill", title: "Best skills to learn next, voted by visitors", heading: "Your next best skill", line: "Choose one and see how to start today.",
    description: "16 skills worth learning, from cooking to coding. See what you need, three first steps and the best apps for each, then vote for your favourites.", words: "skill skills learn hobby new what should i learn next best",
    choices: [
      { id: "cooking", name: "Cooking", note: "Eat better and spend less, every day", icon: "M4 10h16v6a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4zM2 10h20M9 3v3M15 3v3M12 2v4" },
      { id: "public-speaking", name: "Public speaking", note: "Explain ideas without freezing", icon: "M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3M8 21h8" },
      { id: "coding", name: "Coding", note: "Build your own apps and websites", icon: "m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16" },
      { id: "drawing", name: "Drawing", note: "All it takes is a pencil and practice", icon: "M4 20l1-5L16 4l4 4L9 19zM13 7l4 4" },
      { id: "video-editing", name: "Video editing", note: "Turn clips into something people finish", icon: "M3 6h18v12H3zM7 6v12M17 6v12M3 12h4M17 12h4" },
      { id: "photography", name: "Photography", note: "Start with the phone you already have", icon: "M3 8h4l2-3h6l2 3h4v11H3zM12 10a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z" },
      { id: "writing", name: "Writing", note: "Useful in every job there is", icon: "M5 3h14v18H5zM9 8h6M9 12h6M9 16h3" },
      { id: "investing", name: "Managing money", note: "Understand saving, debt and interest", icon: "M3 7h18v12H3zM3 11h18M16 15h2M7 7V4h10v3" },
      { id: "guitar", name: "Playing guitar", note: "A few chords cover hundreds of songs", icon: "M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z" },
      { id: "swimming", name: "Swimming", note: "Exercise that could also save your life", icon: "M2 17c2 0 2-1.5 5-1.5s3 1.5 5 1.5 3-1.5 5-1.5 3 1.5 5 1.5M2 21c2 0 2-1.5 5-1.5s3 1.5 5 1.5 3-1.5 5-1.5 3 1.5 5 1.5M5 13l6-5 5 5M18 7a2 2 0 1 0 0-.1" },
      { id: "design", name: "Design", note: "Make things clear and good to look at", icon: "M4 4h7v7H4zM17.5 4a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zM7.5 13l4 7h-8zM14 14h7v6h-7z" },
      { id: "first-aid", name: "First aid", note: "A day of learning you may be glad of", icon: "M9 3h6v6h6v6h-6v6H9v-6H3V9h6z" },
      { id: "chess", name: "Chess", note: "Simple rules, a lifetime of depth", icon: "M12 3a3 3 0 0 0-2 5.2L8 15h8l-2-6.8A3 3 0 0 0 12 3zM7 15h10M6 20h12l-1-5H7z" },
      { id: "driving", name: "Driving", note: "Go where you want, when you want", icon: "M5 12l2-6h10l2 6M3 12h18v6H3zM6 18v2M18 18v2M7 15h1M16 15h1" },
      { id: "gardening", name: "Gardening", note: "Grow something you can eat", icon: "M12 21v-9M12 12C12 7 9 5 4 5c0 5 3 7 8 7zM12 14c0-4 3-6 8-6 0 4-3 6-8 6z" },
      { id: "sewing", name: "Sewing", note: "Fix and change the clothes you own", icon: "M6 3h12M6 21h12M8 3v18M16 3v18M8 8l8-3M8 13l8-3M8 18l8-3" },
    ],
  },
  {
    slug: "language", thing: "language", title: "Best languages to learn next, voted by visitors", heading: "Your next best language", line: "Choose one and see how to start today.",
    description: "16 languages worth learning, from Spanish to Japanese. See your first words, three first steps and the best apps, then vote for your favourites.", words: "language languages learn speak new which should i learn next best",
    choices: [
      { id: "spanish", name: "Spanish", note: "Spain and most of Latin America", word: "Hola", lang: "es" },
      { id: "mandarin", name: "Mandarin Chinese", note: "China, Taiwan and Singapore", word: "你好", lang: "zh" },
      { id: "hindi", name: "Hindi", note: "Northern and central India", word: "नमस्ते", lang: "hi" },
      { id: "french", name: "French", note: "France, Canada and much of Africa", word: "Bonjour", lang: "fr" },
      { id: "arabic", name: "Arabic", note: "The Middle East and North Africa", word: "مرحبا", lang: "ar" },
      { id: "japanese", name: "Japanese", note: "Japan, and a lot of anime and games", word: "こんにちは", lang: "ja" },
      { id: "korean", name: "Korean", note: "Korea, K-dramas and K-pop", word: "안녕", lang: "ko" },
      { id: "english", name: "English", note: "The usual second language of work and travel", word: "Hello", lang: "en" },
      { id: "german", name: "German", note: "Germany, Austria and Switzerland", word: "Hallo", lang: "de" },
      { id: "portuguese", name: "Portuguese", note: "Brazil and Portugal", word: "Olá", lang: "pt" },
      { id: "italian", name: "Italian", note: "Italy, and the words used in music", word: "Ciao", lang: "it" },
      { id: "russian", name: "Russian", note: "Russia and much of Central Asia", word: "Привет", lang: "ru" },
      { id: "turkish", name: "Turkish", note: "Turkey and Northern Cyprus", word: "Merhaba", lang: "tr" },
      { id: "tamil", name: "Tamil", note: "Tamil Nadu, Sri Lanka and Singapore", word: "வணக்கம்", lang: "ta" },
      { id: "bengali", name: "Bengali", note: "Bangladesh and West Bengal", word: "নমস্কার", lang: "bn" },
      { id: "indonesian", name: "Indonesian", note: "Indonesia, written in the Latin alphabet", word: "Halo", lang: "id" },
    ],
  },
];
for (const t of TOPICS) if (new Set(t.choices.map((c) => c.id)).size !== t.choices.length) throw new Error(`lib/topics.ts: ${t.slug} lists something twice`);

export const findTopic = (slug: string) => TOPICS.find((t) => t.slug === slug);

/** Below this many votes the order would be noise, so none is shown. */
export const ENOUGH = 50;
export type Tally = { /** Votes for each choice, left out until there are enough. */ counts: Record<string, number> | null; mine: string[] };

/** Most picked first once there are enough votes, and by name until then. */
export const inOrder = (topic: Topic, counts: Tally["counts"]) =>
  [...topic.choices].sort((a, b) => (counts ? (counts[b.id] ?? 0) - (counts[a.id] ?? 0) : 0) || a.name.localeCompare(b.name));
