const GITA_BASE = 'https://api.bhagavadgita.io/v2';
const API_KEY = 'SRUJANS-API-KEY';

// Total chapters/verses in the Gita
const CHAPTER_VERSE_COUNTS = [47,72,43,42,29,47,30,28,34,42,55,20,35,27,20,24,28,78,67,55,34,70];

export async function fetchRandomVerse() {
  try {
    // Pick a random chapter and verse
    const chapter = Math.floor(Math.random() * 18) + 1;
    const maxVerse = CHAPTER_VERSE_COUNTS[chapter - 1] || 20;
    const verse = Math.floor(Math.random() * maxVerse) + 1;

    const res = await fetch(
      `${GITA_BASE}/sloks/${chapter}/${verse}/`,
      { headers: { 'X-API-KEY': API_KEY } }
    );

    if (!res.ok) throw new Error(`API ${res.status}`);
    const data = await res.json();

    // The API returns slok (Sanskrit), transliteration, translation
    return {
      chapter,
      verse,
      text: data.slok || data.text || '',
      translation: data.tej?.ht || data.purohit?.et || data.siva?.et || data.transliteration || '',
      speaker: data.author || 'Bhagavad Gita',
    };
  } catch (err) {
    console.warn('Gita API error, using fallback:', err);
    return getFallbackVerse();
  }
}

function getFallbackVerse() {
  const fallbacks = [
    {
      chapter: 2, verse: 47,
      text: 'कर्मण्येवाधिकारस्ते मा फलेषु कदाचन।',
      translation: 'You have a right to perform your prescribed duties, but you are not entitled to the fruits of your actions.',
      speaker: 'Krishna',
    },
    {
      chapter: 9, verse: 22,
      text: 'अनन्याश्चिन्तयन्तो मां ये जनाः पर्युपासते।',
      translation: 'For those who worship Me with devotion, meditating on My transcendental form, I carry what they lack and preserve what they have.',
      speaker: 'Krishna',
    },
    {
      chapter: 6, verse: 5,
      text: 'उद्धरेदात्मनात्मानं नात्मानमवसादयेत्।',
      translation: 'Let a man lift himself by himself; let him not degrade himself. For the self alone is the friend of the self, and the self alone is the enemy of the self.',
      speaker: 'Krishna',
    },
    {
      chapter: 2, verse: 20,
      text: 'न जायते म्रियते वा कदाचिन्नायं भूत्वा भविता वा न भूयः।',
      translation: 'The soul is never born nor dies at any time. It has not come into being, does not come into being, and will not come into being. It is unborn, eternal, ever-existing, and primeval.',
      speaker: 'Krishna',
    },
    {
      chapter: 18, verse: 66,
      text: 'सर्वधर्मान्परित्यज्य मामेकं शरणं व्रज।',
      translation: 'Abandon all varieties of religion and just surrender unto Me. I shall protect you from all sinful reactions. Do not fear.',
      speaker: 'Krishna',
    },
  ];
  return fallbacks[Math.floor(Math.random() * fallbacks.length)];
}
