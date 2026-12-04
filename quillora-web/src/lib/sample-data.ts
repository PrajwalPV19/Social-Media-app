/**
 * Curated literary sample data for QUILLORA.
 * High-quality authors, editorial publications, collections, and platform stats.
 */
import { Post, PostCategory, PostType, UserProfile } from "@/types";
import { Timestamp } from "firebase/firestore";

// Helper to create mock timestamps
const createMockTimestamp = (daysAgo: number): Timestamp => {
  const date = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000);
  return {
    seconds: Math.floor(date.getTime() / 1000),
    nanoseconds: 0,
    toDate: () => date,
    toMillis: () => date.getTime(),
    isEqual: () => false,
    valueOf: () => date.toISOString(),
  } as unknown as Timestamp;
};

// ─── Platform Stats (for landing page & dashboards) ───────────────────────────

export const PLATFORM_STATS = {
  totalWriters: 12_400,
  totalPublications: 84_300,
  totalReaders: 156_000,
  countriesRepresented: 72,
  weeklyNewPosts: 1_240,
  averageReadingTime: "7 min",
};

// ─── Curated Sample Authors ───────────────────────────────────────────────────

export interface SampleWriter {
  uid: string;
  displayName: string;
  username: string;
  avatarUrl: string;
  bio: string;
  tagline: string;
  genre: string;
  followerCount: number;
  publicationCount: number;
  featuredQuote: string;
}

export const SAMPLE_WRITERS: SampleWriter[] = [
  {
    uid: "writer-elena-rostova",
    displayName: "Elena Rostova",
    username: "elena_rostova",
    avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=256&q=80",
    bio: "Novelist and literary essayist. Exploring quiet human silences, immigrant memory, and the architecture of grief across borders.",
    tagline: "Novelist & Essayist",
    genre: "Fiction & Essays",
    followerCount: 2480,
    publicationCount: 18,
    featuredQuote: "A sentence is never just syntax; it is an act of hospitality.",
  },
  {
    uid: "writer-marcus-vance",
    displayName: "Marcus Vance",
    username: "marcusvance",
    avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=256&q=80",
    bio: "Researcher at the intersection of machine learning, cognitive psychology, and narrative design. Writing on the future of creative thought.",
    tagline: "AI & Cognitive Philosophy",
    genre: "Technology",
    followerCount: 3820,
    publicationCount: 24,
    featuredQuote: "When machines learn our metaphors, who is dreaming whom?",
  },
  {
    uid: "writer-aria-chen",
    displayName: "Aria Chen",
    username: "ariachen_poetry",
    avatarUrl: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=256&q=80",
    bio: "Poet and translator. Author of 'Paper Lanterns in the Fog'. Recipient of the 2024 Solstice Poetry Fellowship.",
    tagline: "Poet & Translator",
    genre: "Poetry",
    followerCount: 4190,
    publicationCount: 32,
    featuredQuote: "The poem is the place where language stops explaining itself.",
  },
  {
    uid: "writer-dr-thorne",
    displayName: "Dr. Julian Thorne",
    username: "dr_thorne",
    avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=256&q=80",
    bio: "Archivist and historian of print culture. Unearthing lost correspondence, forbidden marginalia, and Renaissance printing presses.",
    tagline: "Historian of Print",
    genre: "History & Education",
    followerCount: 1940,
    publicationCount: 15,
    featuredQuote: "Every forgotten book is a conversation waiting for a third party.",
  },
  {
    uid: "writer-maya-linwood",
    displayName: "Maya Linwood",
    username: "mayareads",
    avatarUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=256&q=80",
    bio: "Literary critic and curator. Obsessed with translated contemporary fiction, slow reading culture, and overlooked modern classics.",
    tagline: "Literary Critic",
    genre: "Book Reviews",
    followerCount: 5210,
    publicationCount: 42,
    featuredQuote: "To read a translated novel is to borrow someone else's eyes.",
  },
  {
    uid: "writer-samuel-osei",
    displayName: "Samuel Osei",
    username: "samuelosei",
    avatarUrl: "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=256&q=80",
    bio: "Speculative fiction author and mythologist. Weaving African cosmological traditions with deep space exploration and climate futures.",
    tagline: "Speculative Author",
    genre: "Fiction & Science",
    followerCount: 2970,
    publicationCount: 21,
    featuredQuote: "The stars have always been our oldest libraries.",
  },
  {
    uid: "writer-nadia-petrova",
    displayName: "Nadia Petrova",
    username: "nadia_writes",
    avatarUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=256&q=80",
    bio: "Climate journalist and nature essayist. Documenting the slow beauty of vanishing ecosystems from the Arctic tundra to coral atolls.",
    tagline: "Climate & Nature Writer",
    genre: "Science & Environment",
    followerCount: 3140,
    publicationCount: 27,
    featuredQuote: "Every species lost is a sentence deleted from the autobiography of Earth.",
  },
  {
    uid: "writer-kenji-hayashi",
    displayName: "Kenji Hayashi",
    username: "kenji_lit",
    avatarUrl: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=256&q=80",
    bio: "Novelist and screenwriter. Exploring intergenerational silence, the weight of unspoken apologies, and the architecture of Tokyo alleyways.",
    tagline: "Novelist & Screenwriter",
    genre: "Fiction",
    followerCount: 4580,
    publicationCount: 19,
    featuredQuote: "Silence between family members has its own grammar.",
  },
  {
    uid: "writer-amara-okafor",
    displayName: "Amara Okafor",
    username: "amara_reads",
    avatarUrl: "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=256&q=80",
    bio: "Educator and personal development writer. Helping readers find clarity through journaling, mindful reading, and intentional creative practice.",
    tagline: "Educator & Essayist",
    genre: "Personal Development",
    followerCount: 6720,
    publicationCount: 38,
    featuredQuote: "The first draft of your life is written in pencil; revise boldly.",
  },
  {
    uid: "writer-luca-moretti",
    displayName: "Luca Moretti",
    username: "luca_moretti",
    avatarUrl: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=256&q=80",
    bio: "Philosopher and essayist. Writing at the intersection of ancient Stoicism, modern neuroscience, and the ethics of attention in a distracted age.",
    tagline: "Philosopher & Essayist",
    genre: "Philosophy & Education",
    followerCount: 2310,
    publicationCount: 14,
    featuredQuote: "Attention is the most generous form of love the mind can offer.",
  },
];

// ─── Curated Collections ──────────────────────────────────────────────────────

export interface CuratedCollection {
  id: string;
  title: string;
  description: string;
  emoji: string;
  coverColor: string; // Tailwind gradient
  postCount: number;
  curatorName: string;
}

export const CURATED_COLLECTIONS: CuratedCollection[] = [
  {
    id: "col-midnight-fiction",
    title: "Midnight Fiction",
    description: "Stories that keep you reading past the last page — speculative worlds, quiet revelations, and characters you can't forget.",
    emoji: "🌙",
    coverColor: "from-indigo-500 to-violet-600",
    postCount: 24,
    curatorName: "Samuel Osei",
  },
  {
    id: "col-the-examined-life",
    title: "The Examined Life",
    description: "Essays on creativity, habit, and the art of paying attention. For writers, thinkers, and anyone building a practice.",
    emoji: "🔍",
    coverColor: "from-amber-400 to-orange-500",
    postCount: 31,
    curatorName: "Amara Okafor",
  },
  {
    id: "col-verse-and-silence",
    title: "Verse & Silence",
    description: "Poetry from emerging and established voices — exploring solitude, seasons, migration, and the spaces between words.",
    emoji: "✨",
    coverColor: "from-rose-400 to-pink-500",
    postCount: 42,
    curatorName: "Aria Chen",
  },
  {
    id: "col-the-future-mind",
    title: "The Future Mind",
    description: "Where technology meets human experience. AI, neuroscience, digital culture, and what it means to think in the age of algorithms.",
    emoji: "🧠",
    coverColor: "from-cyan-500 to-blue-600",
    postCount: 18,
    curatorName: "Marcus Vance",
  },
  {
    id: "col-forgotten-shelves",
    title: "Forgotten Shelves",
    description: "Rediscovering overlooked masterpieces, lost manuscripts, and the stories behind the books that shaped literary history.",
    emoji: "📜",
    coverColor: "from-emerald-500 to-teal-600",
    postCount: 15,
    curatorName: "Dr. Julian Thorne",
  },
  {
    id: "col-climate-dispatches",
    title: "Climate Dispatches",
    description: "Reportage and reflection from the frontlines of environmental change — glaciers, forests, oceans, and the communities between them.",
    emoji: "🌍",
    coverColor: "from-green-500 to-emerald-600",
    postCount: 20,
    curatorName: "Nadia Petrova",
  },
];

// ─── Staff Picks / Editor's Recommendations ──────────────────────────────────

export interface EditorPick {
  postId: string;
  editorNote: string;
  editorName: string;
}

export const EDITOR_PICKS: EditorPick[] = [
  {
    postId: "sample-post-6",
    editorNote: "Samuel Osei's opening chapter has the vivid specificity of Ursula K. Le Guin and the emotional warmth of Octavia Butler. A new voice to watch.",
    editorName: "QUILLORA Editors",
  },
  {
    postId: "sample-post-3",
    editorNote: "Aria Chen writes poems that make you want to hold your breath. This suite is a masterclass in restraint and surprise.",
    editorName: "QUILLORA Editors",
  },
  {
    postId: "sample-post-1",
    editorNote: "Elena Rostova transforms the em-dash into a philosophical manifesto. One of the most original essays we've published this season.",
    editorName: "QUILLORA Editors",
  },
];

// ─── Trending Tags ────────────────────────────────────────────────────────────

export const TRENDING_TAGS = [
  { tag: "AIWriting", postCount: 847 },
  { tag: "ShortFiction", postCount: 1240 },
  { tag: "Poetry", postCount: 2130 },
  { tag: "BookReview", postCount: 690 },
  { tag: "ClimateWriting", postCount: 435 },
  { tag: "Neuroscience", postCount: 312 },
  { tag: "Memoir", postCount: 928 },
  { tag: "WorldBuilding", postCount: 567 },
  { tag: "SlowReading", postCount: 389 },
  { tag: "PrintCulture", postCount: 201 },
  { tag: "CreativeProcess", postCount: 1580 },
  { tag: "TranslatedFiction", postCount: 478 },
];

// ─── Testimonials ─────────────────────────────────────────────────────────────

export interface Testimonial {
  quote: string;
  authorName: string;
  authorRole: string;
  avatarUrl: string;
}

export const TESTIMONIALS: Testimonial[] = [
  {
    quote: "QUILLORA gave my writing a home when social media felt like shouting into a void. The AI assistant helped me find my voice again.",
    authorName: "Priya Chandrasekaran",
    authorRole: "Poet & Teacher, Bengaluru",
    avatarUrl: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=128&q=80",
  },
  {
    quote: "I've tried every writing platform. This is the first one that feels like a literary magazine, not a content farm.",
    authorName: "Thomas Eriksen",
    authorRole: "Essayist, Oslo",
    avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=128&q=80",
  },
  {
    quote: "The curated collections and the quality of writing here remind me why I fell in love with reading in the first place.",
    authorName: "Aisha Rahman",
    authorRole: "Bookshop Owner, London",
    avatarUrl: "https://images.unsplash.com/photo-1489424731084-a5d8b219a5bb?auto=format&fit=crop&w=128&q=80",
  },
];

// ─── Curated Sample Publications ──────────────────────────────────────────────

export const SAMPLE_POSTS: Post[] = [
  {
    id: "sample-post-1",
    authorId: "writer-elena-rostova",
    authorName: "Elena Rostova",
    authorUsername: "elena_rostova",
    authorPhotoURL: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=256&q=80",
    title: "The Architecture of Unfinished Sentences",
    subtitle: "Why our most defining thoughts are the ones we never say out loud.",
    excerpt: "In my grandmother's dacha outside St. Petersburg, there was a walnut desk with three locked drawers. When we finally found the rusted skeleton key decades later, the drawers contained no jewels or deeds—only hundreds of notebooks filled with sentences that ended abruptly in dashes...",
    content: `In my grandmother's dacha outside St. Petersburg, there was a walnut desk with three locked drawers. When we finally found the rusted skeleton key decades later, the drawers contained no jewels or deeds—only hundreds of notebooks filled with sentences that ended abruptly in dashes.

Not question marks. Not ellipses. Em-dashes. Long, deliberate strokes of cobalt ink, as if the writer had stepped into the hallway for a cup of chicory and simply never returned to the predicate.

For years, I believed these were abandoned thoughts. Now, after twenty years of writing my own fiction, I understand them differently: the dash was not an admission of defeat; it was a sanctuary.

We live in a culture obsessed with closure. Every thesis must defend its conclusion, every character arc must resolve in catharsis, every essay must tie itself into a neat parcel of insight. But human consciousness rarely behaves like a syllogism. Our most authentic griefs, our most fierce devotions, and our most terrifying revelations exist precisely at the threshold where grammar surrenders.

To write with an awareness of the unfinishable is to treat the reader as a collaborator in silence. A good sentence does not trap an idea in amber; it opens a window in an airless room and lets the wind blow the pages across the floor.`,
    type: "article",
    category: "Personal Development",
    tags: ["Writing", "Memory", "Essays", "Silence", "Literature"],
    coverImageUrl: "https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1200&q=80",
    status: "published",
    likeCount: 247,
    commentCount: 28,
    createdAt: createMockTimestamp(3),
    updatedAt: createMockTimestamp(3),
    publishedAt: createMockTimestamp(3),
  },
  {
    id: "sample-post-2",
    authorId: "writer-marcus-vance",
    authorName: "Marcus Vance",
    authorUsername: "marcusvance",
    authorPhotoURL: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=256&q=80",
    title: "When the Mirror Learns to Rhyme: Large Language Models and the Human Muse",
    subtitle: "AI isn't replacing the author—it is forcing us to confront why we write at all.",
    excerpt: "Every panic over creative automation assumes that writing is a problem of output. If an algorithm can generate a competent sonnet in two seconds, the logic goes, the human poet has been made redundant. But this fundamentally misunderstands poetry...",
    content: `Every panic over creative automation assumes that writing is a problem of output. If an algorithm can generate a competent sonnet in two seconds, the logic goes, the human poet has been made redundant.

But this fundamentally misunderstands why humans arrange words in the first place.

We do not read Emily Dickinson because she solved an optimization problem in meter. We read Dickinson because she sat in an upstairs room in Amherst, Massachusetts, and registered the tremors of mortal loneliness with such surgical exactness that, a century and a half later, a reader in Tokyo or Nairobi feels less alone at three in the morning.

The transformer architecture is an astonishing technological mirror. It reflects the statistical average of everything we have ever poured onto the internet: our cliches, our idioms, our tropes, our symmetries. It is extraordinarily good at sounding like literature.

And that is precisely why it is the greatest gift human literature has received in a century. By automating the mechanical, predictable surface of writing, AI forces human creators to abandon formula. If a machine can write your novel's plot twist with three prompts, then that plot twist was never art—it was a blueprint.

The future of writing belongs to the idiosyncratic, the unoptimized, the vulnerable, and the wildly specific. When the mirror learns to rhyme, the only interesting thing left to do is to show what the mirror cannot reflect: the living, bleeding, mortal self behind the glass.`,
    type: "article",
    category: "Technology",
    tags: ["AI", "Creativity", "FutureOfWriting", "Ethics", "Philosophy"],
    coverImageUrl: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1200&q=80",
    status: "published",
    likeCount: 389,
    commentCount: 46,
    createdAt: createMockTimestamp(5),
    updatedAt: createMockTimestamp(5),
    publishedAt: createMockTimestamp(5),
  },
  {
    id: "sample-post-3",
    authorId: "writer-aria-chen",
    authorName: "Aria Chen",
    authorUsername: "ariachen_poetry",
    authorPhotoURL: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=256&q=80",
    title: "Seven Ways to Measure a Winter Fog",
    subtitle: "A short suite of poems composed along the canal banks.",
    excerpt: "I. The water does not freeze so much as it considers solidness. II. You can hold your breath long enough to hear a barge three miles upstream turn its engine toward dawn...",
    content: `I.
The water does not freeze
so much as it considers solidness,
the way an old question
sits beneath the breakfast conversation.

II.
You can hold your breath
long enough to hear a barge
three miles upstream turn its engine toward dawn.
The iron rope groans. The herons do not leave.

III.
A lantern in a window
is not an invitation;
it is simply evidence
that someone else survived the dark.

IV.
How many syllables does a stone weigh
when dropped into the canal?
One when it falls.
None when it reaches the bottom.

V.
We said we would write every week.
The postal clerk in November
stamped the envelope so hard
the wax cracked like dry leaves.

VI.
The mist is not an absence of scenery;
it is scenery
choosing privacy.

VII.
Drink your tea while it is hot.
Even the river knows
how to keep moving
through what it cannot see.`,
    type: "poem",
    category: "Poetry",
    tags: ["Poetry", "Winter", "Solitude", "Landscape", "Verse"],
    coverImageUrl: "https://images.unsplash.com/photo-1486718448742-163732cd1544?auto=format&fit=crop&w=1200&q=80",
    status: "published",
    likeCount: 412,
    commentCount: 34,
    createdAt: createMockTimestamp(2),
    updatedAt: createMockTimestamp(2),
    publishedAt: createMockTimestamp(2),
  },
  {
    id: "sample-post-4",
    authorId: "writer-dr-thorne",
    authorName: "Dr. Julian Thorne",
    authorUsername: "dr_thorne",
    authorPhotoURL: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=256&q=80",
    title: "The Ghost Libraries of Venice: Reading What Fire Left Behind",
    subtitle: "How handwritten marginalia survived the damp and the bookbinders.",
    excerpt: "In the summer of 1514, the Venetian printer Aldus Manutius wrote a frantic postscript in a letter to Erasmus. A damp cellar in the sestiere of San Polo had flooded overnight, threatening sixty bundles of newly printed octavo editions of Horace...",
    content: `In the summer of 1514, the Venetian printer Aldus Manutius wrote a frantic postscript in a letter to Erasmus. A damp cellar in the sestiere of San Polo had flooded overnight, threatening sixty bundles of newly printed octavo editions of Horace.

What survived was not merely the classical text, but something far more intimate: the marginal notes of the apprentices who had set the lead type by candlelight.

In the margins of Ode 1.9, an unknown eighteen-year-old typesetter had scrawled in dialect: *'Fa freddo stasera, ma il vino sa di miele'*—'It is cold tonight, but the wine tastes like honey.'

This is what makes the history of books magical. Modern digital editions are clean, frictionless, and utterly sterile. But early printed codices were ecosystems. They carried thumbprints stained with walnut-gall ink, drops of melted tallow, pressed rosemary blossoms, and furious arguments between successive owners spanning four centuries.

When we study historical books, we are not merely studying words; we are studying the tangible residue of human attention. Every crease in the rag-paper is proof that someone, somewhere, paused their life to listen to a voice across the chasm of time.`,
    type: "article",
    category: "History",
    tags: ["History", "Manuscripts", "Venice", "BookHistory", "PrintCulture"],
    coverImageUrl: "https://images.unsplash.com/photo-1507842229452-7e793a38a7c6?auto=format&fit=crop&w=1200&q=80",
    status: "published",
    likeCount: 198,
    commentCount: 19,
    createdAt: createMockTimestamp(6),
    updatedAt: createMockTimestamp(6),
    publishedAt: createMockTimestamp(6),
  },
  {
    id: "sample-post-5",
    authorId: "writer-maya-linwood",
    authorName: "Maya Linwood",
    authorUsername: "mayareads",
    authorPhotoURL: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=256&q=80",
    title: "Review: The Radical Patience of 'The Memory Police' by Yoko Ogawa",
    subtitle: "A fable about what remains when words, seasons, and birds are quietly banned.",
    excerpt: "Long before generative algorithms and hyper-speed social feeds, Yoko Ogawa imagined an unnamed island where objects are systematically disappeared. One morning it is ribbons. Next it is perfume. Then emeralds. Then birds...",
    content: `Long before generative algorithms and hyper-speed social feeds, Yoko Ogawa imagined an unnamed island where objects are systematically disappeared. One morning it is ribbons. Next it is perfume. Then emeralds. Then birds.

When an object is disappeared on the island, the residents do not merely throw it away; they lose the cognitive capacity to remember what it was. To hold a dead sparrow in your palm is to feel only meaningless feathers and bone.

What makes Ogawa's masterpiece so piercing today is its restraint. Where Western dystopian fiction tends toward explosive rebellion and grand speeches, *The Memory Police* unfolds in whisper-soft domestic scenes. A novelist hides her editor beneath the floorboards; they drink barley tea; she writes her final manuscript even as the words for her own characters begin to evaporate from her mind.

Ogawa's quiet thesis is devastating: fascism does not arrive primarily through violent conquest. It arrives when people agree that remembering is too exhausting, and surrender their collective vocabulary piece by piece.

If you have felt yourself skimming articles lately, forgetting what you read ten minutes ago, or losing touch with the books that shaped your youth, read this novel. It will not comfort you, but it will remind you that language is our last defendable homeland.`,
    type: "review",
    category: "Book Reviews",
    tags: ["BookReview", "JapaneseFiction", "Dystopia", "Memory", "YokoOgawa"],
    coverImageUrl: "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=1200&q=80",
    status: "published",
    likeCount: 312,
    commentCount: 27,
    createdAt: createMockTimestamp(4),
    updatedAt: createMockTimestamp(4),
    publishedAt: createMockTimestamp(4),
  },
  {
    id: "sample-post-6",
    authorId: "writer-samuel-osei",
    authorName: "Samuel Osei",
    authorUsername: "samuelosei",
    authorPhotoURL: "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=256&q=80",
    title: "The Cartographer of Kuiper: Chapter One",
    subtitle: "A short story of loneliness and celestial cartography at the solar edge.",
    excerpt: "Kofi was six billion kilometers from the nearest avocado. He thought about this often while re-calibrating the gravimetric sensors on Array 4. The avocado was not a metaphor; it was simply a matter of factual distance...",
    content: `Kofi was six billion kilometers from the nearest avocado. He thought about this often while re-calibrating the gravimetric sensors on Array 4.

The avocado was not a metaphor; it was simply a matter of factual distance. Between the station and the fruit markets of Accra lay thirty-two astronomical units of absolute vacuum, three derelict communications relays, and the icy debris of the outer rim.

His contract with the Pan-African Deep Space Cartography Guild was five years long. His job was to chart the micro-orbits of Oort cloud precursors—frozen stones that hadn't caught the sun's warmth since the Cretaceous period.

On day 841, Array 4 picked up a thermal resonance that defied the equations. It wasn't an asteroid. It had an internal heat signature of 294 Kelvin—room temperature. And it was emitting a rhythmic pulse every sixteen seconds.

Kofi floated to the viewport, wiped the condensation with his woolen sleeve, and peered into the endless pitch of space. Out there in the dark, something was humming in the key of D minor.`,
    type: "story",
    category: "Fiction",
    tags: ["SciFi", "Fiction", "ShortStory", "Space", "Worldbuilding"],
    coverImageUrl: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80",
    status: "published",
    likeCount: 520,
    commentCount: 58,
    createdAt: createMockTimestamp(1),
    updatedAt: createMockTimestamp(1),
    publishedAt: createMockTimestamp(1),
  },
  {
    id: "sample-post-7",
    authorId: "writer-elena-rostova",
    authorName: "Elena Rostova",
    authorUsername: "elena_rostova",
    authorPhotoURL: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=256&q=80",
    title: "The Discipline of the Blank Notebook",
    subtitle: "On why expensive stationery cannot save you from your own honesty.",
    excerpt: "Every writer has a drawer of pristine, gilt-edged notebooks they are too terrified to touch. We buy them in Florence or Tokyo, run our palms over the 120-gram handmade paper, and swear that this one will house our masterpiece...",
    content: `Every writer has a drawer of pristine, gilt-edged notebooks they are too terrified to touch. We buy them in Florence or Tokyo, run our palms over the 120-gram handmade paper, and swear that this one will house our masterpiece.

Three years later, they remain immaculate. Empty as a tomb.

The terror of the beautiful notebook is the terror of expectation. We convince ourselves that our first drafts should match the pedigree of the calfskin binding. But real writing is messy, stuttering, and humiliating. Real writing belongs on cheap yellow legal pads, the backs of utility bills, and five-dollar composition books with ink-splattered edges.

The moment you give yourself permission to write terribly is the moment the true story begins. Write with a ballpoint pen that skips every fourth word. Cross out entire pages with thick black slashes. Treat the paper not as a museum exhibit, but as a carpenter's workbench covered in sawdust and shavings.

Perfection is the enemy of the creative spark; momentum is its only faithful friend.`,
    type: "article",
    category: "Education",
    tags: ["WritingAdvice", "Creativity", "Productivity", "Habits", "Craft"],
    coverImageUrl: "https://images.unsplash.com/photo-1585776245991-cf89dd7fc73a?auto=format&fit=crop&w=1200&q=80",
    status: "published",
    likeCount: 285,
    commentCount: 22,
    createdAt: createMockTimestamp(7),
    updatedAt: createMockTimestamp(7),
    publishedAt: createMockTimestamp(7),
  },
  {
    id: "sample-post-8",
    authorId: "writer-marcus-vance",
    authorName: "Marcus Vance",
    authorUsername: "marcusvance",
    authorPhotoURL: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=256&q=80",
    title: "The Neurobiology of Reading on Paper vs. Screen",
    subtitle: "What cognitive science reveals about the loss of spatial memory in digital texts.",
    excerpt: "When you read a physical novel, your brain constructs a three-dimensional cognitive map. You remember that a crucial revelation occurred in the lower-left corner of a right-hand page roughly one-third through the book's weight in your left hand...",
    content: `When you read a physical novel, your brain constructs a three-dimensional cognitive map. You remember that a crucial revelation occurred in the lower-left corner of a right-hand page roughly one-third through the book's physical weight in your hands.

This is not nostalgia; it is neurological reality.

Neuroscientists at the University of Stavanger discovered that readers who consumed a 28-page narrative on paper scored significantly higher on chronological reconstruction and emotional recall than those who read the exact same text on a Kindle.

Why? Because the screen flattens topography. On a screen, every paragraph occupies the same ephemeral pixels. Scrolling destroys spatial landmarks. Without weight, margins, and physical topography, the brain processes narrative as transient data rather than experienced terrain.

This doesn't mean digital reading is worthless—for searchability, accessibility, and community it is unmatched. But for deep, contemplative immersion, the paper page remains the most sophisticated cognitive interface humans have ever engineered.`,
    type: "article",
    category: "Science",
    tags: ["Neuroscience", "Reading", "CognitiveScience", "Books", "DigitalCulture"],
    coverImageUrl: "https://images.unsplash.com/photo-1516962215378-7fa2e137ae93?auto=format&fit=crop&w=1200&q=80",
    status: "published",
    likeCount: 340,
    commentCount: 31,
    createdAt: createMockTimestamp(8),
    updatedAt: createMockTimestamp(8),
    publishedAt: createMockTimestamp(8),
  },
  // ── New posts for additional writers ─────────────────────────────────────────
  {
    id: "sample-post-9",
    authorId: "writer-nadia-petrova",
    authorName: "Nadia Petrova",
    authorUsername: "nadia_writes",
    authorPhotoURL: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=256&q=80",
    title: "The Last Glacier I Will Ever See",
    subtitle: "A dispatch from Svalbard, where the ice remembers what we have chosen to forget.",
    excerpt: "The Nordenskiöld glacier speaks in a language older than any human alphabet. It creaks. It groans. It fires rifle-shot cracks across the fjord at three in the morning, waking the Arctic terns and the few remaining scientists...",
    content: `The Nordenskiöld glacier speaks in a language older than any human alphabet. It creaks. It groans. It fires rifle-shot cracks across the fjord at three in the morning, waking the Arctic terns and the few remaining scientists who still believe in bearing witness.

I arrived in Longyearbyen on a Tuesday in July. The temperature was 14°C — warm enough for a light jacket, obscene enough for a place that should be locked in permafrost. The taxi driver, a second-generation Norwegian with sun-cracked hands, said he'd seen more rain this summer than his grandmother saw in a decade.

The ice core samples tell the story with forensic precision. Each layer is a year, each year a chapter in Earth's atmospheric autobiography. The bubbles trapped in the 800-year-old ice contain air that Dante breathed. The bubbles from 1950 onward contain a chemical signature that reads like a confession.

What does it mean to stand at the terminus of a glacier that is retreating six meters per day? It means watching a library burn in ultra-slow motion. Every calving event — every apartment-sized block of ancient ice that tumbles into the warming ocean — is an erasure of climate data that took millennia to accumulate.

I pressed my palm against the blue ice and felt it weep. The meltwater ran between my fingers like a whispered apology from the deep past to the anxious future.`,
    type: "article",
    category: "Science",
    tags: ["Climate", "Arctic", "Environment", "Nature", "Reportage"],
    coverImageUrl: "https://images.unsplash.com/photo-1468276311594-df7cb65d8df6?auto=format&fit=crop&w=1200&q=80",
    status: "published",
    likeCount: 478,
    commentCount: 52,
    createdAt: createMockTimestamp(2),
    updatedAt: createMockTimestamp(2),
    publishedAt: createMockTimestamp(2),
  },
  {
    id: "sample-post-10",
    authorId: "writer-kenji-hayashi",
    authorName: "Kenji Hayashi",
    authorUsername: "kenji_lit",
    authorPhotoURL: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=256&q=80",
    title: "The Weight of Unwritten Letters",
    subtitle: "A short story about a son, a father, and the Tokyo post office that connects them across decades of silence.",
    excerpt: "Takeshi found the stack of unsent letters in the bottom drawer of his father's writing desk three days after the funeral. They were addressed to him — every single one of them — in the careful, deliberate hand of a man who once taught calligraphy...",
    content: `Takeshi found the stack of unsent letters in the bottom drawer of his father's writing desk three days after the funeral. They were addressed to him — every single one of them — in the careful, deliberate hand of a man who once taught calligraphy at the Bunka Gakuen school in Shinjuku.

Forty-seven letters. One for every year of Takeshi's life.

The earliest was dated March 14, 1977 — four days after his birth. His father had written: "Your hands are so small they fit inside the bowl of a teaspoon. I am terrified I will break you."

The most recent was dated two weeks before the stroke: "I saw a documentary about octopuses last night. They have three hearts. I think you and I could have used a spare."

Between these bookends lay an entire autobiography of paternal love that had never found the courage to walk to the post office. Apologies for missed school plays. Quiet pride in exam results gleaned from Takeshi's mother's phone calls. A confession that he had cried in a Tokyo bathroom after Takeshi's wedding, not from sadness but from the overwhelming realization that his son had become a man without his help.

Takeshi sat on the tatami floor of the empty apartment, surrounded by forty-seven envelopes, and understood for the first time that silence is not always the absence of love. Sometimes it is love so enormous that it cannot fit through the narrow doorway of speech.`,
    type: "story",
    category: "Fiction",
    tags: ["Fiction", "Family", "Japan", "ShortStory", "Grief"],
    coverImageUrl: "https://images.unsplash.com/photo-1480796927426-f609979314bd?auto=format&fit=crop&w=1200&q=80",
    status: "published",
    likeCount: 601,
    commentCount: 73,
    createdAt: createMockTimestamp(1),
    updatedAt: createMockTimestamp(1),
    publishedAt: createMockTimestamp(1),
  },
  {
    id: "sample-post-11",
    authorId: "writer-amara-okafor",
    authorName: "Amara Okafor",
    authorUsername: "amara_reads",
    authorPhotoURL: "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=256&q=80",
    title: "The 5 AM Myth: Why Morning Routines Won't Save Your Creative Life",
    subtitle: "On finding your own rhythm instead of borrowing someone else's discipline.",
    excerpt: "Every bestselling productivity book begins the same way: wake up before the world does. Meditate. Journal. Cold plunge. Write 2,000 words before your inbox wakes up. The implication is clear — if you are not producing art at dawn, you are failing at the practice...",
    content: `Every bestselling productivity book begins the same way: wake up before the world does. Meditate. Journal. Cold plunge. Write 2,000 words before your inbox wakes up. The implication is clear — if you are not producing art at dawn, you are failing at the practice.

I tried this for three years. I set alarms at 4:45 AM, bought a sunrise lamp, and arranged my notebooks on my desk the night before with the devotion of a shrine keeper. And for three years, I produced the most lifeless, mechanical writing of my career.

Here is what the productivity industry does not want you to know: creative rhythm is as individual as a fingerprint. Franz Kafka wrote from 11 PM to 3 AM. Toni Morrison wrote before her children woke, not because she believed in morning magic, but because it was the only quiet hour available to a single mother. Honoré de Balzac drank fifty cups of coffee a day and wrote through the night in a monk's robe.

The point is not when you write. The point is that the writing emerges from a state of genuine internal permission — a feeling of safety, curiosity, and willingness to fail. If that state arrives at 10 PM in your pajamas with a bowl of cereal, then that is your creative hour. Guard it fiercely. Do not let anyone else's morning routine shame you into abandoning it.

Your practice is yours. Build it from the inside out.`,
    type: "article",
    category: "Personal Development",
    tags: ["Creativity", "Productivity", "WritingLife", "Habits", "Mindfulness"],
    coverImageUrl: "https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=1200&q=80",
    status: "published",
    likeCount: 892,
    commentCount: 104,
    createdAt: createMockTimestamp(1),
    updatedAt: createMockTimestamp(1),
    publishedAt: createMockTimestamp(1),
  },
  {
    id: "sample-post-12",
    authorId: "writer-luca-moretti",
    authorName: "Luca Moretti",
    authorUsername: "luca_moretti",
    authorPhotoURL: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=256&q=80",
    title: "Marcus Aurelius and the Art of Digital Detox",
    subtitle: "What a Roman emperor's private journal teaches us about surviving the attention economy.",
    excerpt: "In the second century AD, Marcus Aurelius — the most powerful man in the Western world — sat in a military tent on the Danube frontier and wrote private reminders to himself. Not tweets. Not content. Not thought leadership. Just honest, unvarnished notes from a man trying not to lose his mind...",
    content: `In the second century AD, Marcus Aurelius — the most powerful man in the Western world — sat in a military tent on the Danube frontier and wrote private reminders to himself. Not tweets. Not content. Not thought leadership. Just honest, unvarnished notes from a man trying not to lose his mind.

"You have power over your mind — not outside events. Realize this, and you will find strength."

What makes the *Meditations* so startlingly modern is that Marcus was battling the same enemy we face: distraction dressed as duty. His court was an endless stream of petitions, emergencies, flattery, and crises. The Roman Empire was, in its own analog way, a never-ending notification feed.

His solution was radical in its simplicity: every evening, before sleep, he would sit with his wax tablet and examine the day. Not to optimize it. Not to extract productivity metrics. But to ask a single question: *Did I give my attention to what truly matters, or did I let the urgent devour the important?*

Two thousand years later, we carry devices designed by the most sophisticated attention engineers in human history. Every notification is a tiny theft of consciousness. Every infinite scroll is a pickpocket of presence.

The Stoic answer is not to smash your phone or retreat to a monastery. It is to practice the ancient discipline of *prosoche* — watchful attention. Before you open an app, pause for three seconds and ask: Am I choosing this, or is it choosing me?

That three-second pause is the entire philosophy of Stoicism compressed into a single breath.`,
    type: "article",
    category: "Education",
    tags: ["Philosophy", "Stoicism", "DigitalWellness", "Attention", "MarcusAurelius"],
    coverImageUrl: "https://images.unsplash.com/photo-1461360370896-922624d12a74?auto=format&fit=crop&w=1200&q=80",
    status: "published",
    likeCount: 567,
    commentCount: 41,
    createdAt: createMockTimestamp(3),
    updatedAt: createMockTimestamp(3),
    publishedAt: createMockTimestamp(3),
  },
];

// ─── Sample Comments (for static post previews) ───────────────────────────────

export interface SampleComment {
  id: string;
  postId: string;
  authorName: string;
  authorUsername: string;
  authorPhotoURL: string;
  content: string;
  daysAgo: number;
}

export const SAMPLE_COMMENTS: SampleComment[] = [
  {
    id: "comment-1",
    postId: "sample-post-6",
    authorName: "Maya Linwood",
    authorUsername: "mayareads",
    authorPhotoURL: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=256&q=80",
    content: "The avocado detail is everything. That's the kind of specific, grounding detail that separates literary sci-fi from genre formula. More chapters, please.",
    daysAgo: 1,
  },
  {
    id: "comment-2",
    postId: "sample-post-6",
    authorName: "Aria Chen",
    authorUsername: "ariachen_poetry",
    authorPhotoURL: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=256&q=80",
    content: "\"Something was humming in the key of D minor.\" — I read this line three times. It's a poem disguised as a short story ending.",
    daysAgo: 1,
  },
  {
    id: "comment-3",
    postId: "sample-post-1",
    authorName: "Dr. Julian Thorne",
    authorUsername: "dr_thorne",
    authorPhotoURL: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=256&q=80",
    content: "Your grandmother's notebooks remind me of the marginalia I study in Renaissance codices — the em-dash as sanctuary is a beautiful reframing. Unfinished thoughts are not failures; they are invitations.",
    daysAgo: 2,
  },
  {
    id: "comment-4",
    postId: "sample-post-11",
    authorName: "Elena Rostova",
    authorUsername: "elena_rostova",
    authorPhotoURL: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=256&q=80",
    content: "Thank you for writing this. I spent years feeling guilty about being a night writer. My best sentences arrive after midnight, and I've stopped apologizing for it.",
    daysAgo: 1,
  },
  {
    id: "comment-5",
    postId: "sample-post-10",
    authorName: "Amara Okafor",
    authorUsername: "amara_reads",
    authorPhotoURL: "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=256&q=80",
    content: "I couldn't finish this without crying. Forty-seven letters. Sometimes the people who love us most are the ones least equipped to say it.",
    daysAgo: 1,
  },
];
