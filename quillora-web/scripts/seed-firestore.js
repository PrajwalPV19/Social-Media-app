/**
 * Database seeder script for QUILLORA.
 * Seeds Cloud Firestore with 10 curated authors, 12 publications, and comments.
 */
const fs = require('fs');
const path = require('path');
const { initializeApp, cert, getApps } = require('firebase-admin/app');
const { getFirestore, FieldValue } = require('firebase-admin/firestore');

// Load environment variables
const envPath = path.resolve(__dirname, '..', '.env.local');
const envContent = fs.readFileSync(envPath, 'utf8');
const env = {};
envContent.split('\n').forEach(line => {
  const m = line.match(/^([^=]+)=(.*)$/);
  if (m) env[m[1].trim()] = m[2].trim();
});

let privateKey = env['FIREBASE_PRIVATE_KEY'] || '';
if (privateKey.startsWith('"') && privateKey.endsWith('"')) privateKey = privateKey.slice(1, -1);
privateKey = privateKey.replace(/\\n/g, '\n');

const app = getApps().length
  ? getApps()[0]
  : initializeApp({
      credential: cert({
        projectId: env['NEXT_PUBLIC_FIREBASE_PROJECT_ID'],
        clientEmail: env['FIREBASE_CLIENT_EMAIL'],
        privateKey,
      }),
    });

const db = getFirestore(app);

const SAMPLE_WRITERS = [
  {
    uid: "writer-elena-rostova",
    displayName: "Elena Rostova",
    username: "elena_rostova",
    email: "elena.rostova@quillora.sample",
    photoURL: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=256&q=80",
    bio: "Novelist and literary essayist. Exploring quiet human silences, immigrant memory, and the architecture of grief across borders.",
    interests: ["Fiction", "Personal Development", "Poetry"],
    role: "user",
  },
  {
    uid: "writer-marcus-vance",
    displayName: "Marcus Vance",
    username: "marcusvance",
    email: "marcus.vance@quillora.sample",
    photoURL: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=256&q=80",
    bio: "Researcher at the intersection of machine learning, cognitive psychology, and narrative design. Writing on the future of creative thought.",
    interests: ["Technology", "Science", "Education"],
    role: "user",
  },
  {
    uid: "writer-aria-chen",
    displayName: "Aria Chen",
    username: "ariachen_poetry",
    email: "aria.chen@quillora.sample",
    photoURL: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=256&q=80",
    bio: "Poet and translator. Author of 'Paper Lanterns in the Fog'. Recipient of the 2024 Solstice Poetry Fellowship.",
    interests: ["Poetry", "Fiction", "Education"],
    role: "user",
  },
  {
    uid: "writer-dr-thorne",
    displayName: "Dr. Julian Thorne",
    username: "dr_thorne",
    email: "julian.thorne@quillora.sample",
    photoURL: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=256&q=80",
    bio: "Archivist and historian of print culture. Unearthing lost correspondence, forbidden marginalia, and Renaissance printing presses.",
    interests: ["History", "Education", "Book Reviews"],
    role: "user",
  },
  {
    uid: "writer-maya-linwood",
    displayName: "Maya Linwood",
    username: "mayareads",
    email: "maya.linwood@quillora.sample",
    photoURL: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=256&q=80",
    bio: "Literary critic and curator. Obsessed with translated contemporary fiction, slow reading culture, and overlooked modern classics.",
    interests: ["Book Reviews", "Fiction", "History"],
    role: "user",
  },
  {
    uid: "writer-samuel-osei",
    displayName: "Samuel Osei",
    username: "samuelosei",
    email: "samuel.osei@quillora.sample",
    photoURL: "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=256&q=80",
    bio: "Speculative fiction author and mythologist. Weaving African cosmological traditions with deep space exploration and climate futures.",
    interests: ["Fiction", "Science", "Poetry"],
    role: "user",
  },
  {
    uid: "writer-nadia-petrova",
    displayName: "Nadia Petrova",
    username: "nadia_writes",
    email: "nadia.petrova@quillora.sample",
    photoURL: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=256&q=80",
    bio: "Climate journalist and nature essayist. Documenting the slow beauty of vanishing ecosystems from the Arctic tundra to coral atolls.",
    interests: ["Science", "Education", "Personal Development"],
    role: "user",
  },
  {
    uid: "writer-kenji-hayashi",
    displayName: "Kenji Hayashi",
    username: "kenji_lit",
    email: "kenji.hayashi@quillora.sample",
    photoURL: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=256&q=80",
    bio: "Novelist and screenwriter. Exploring intergenerational silence, the weight of unspoken apologies, and the architecture of Tokyo alleyways.",
    interests: ["Fiction", "History", "Book Reviews"],
    role: "user",
  },
  {
    uid: "writer-amara-okafor",
    displayName: "Amara Okafor",
    username: "amara_reads",
    email: "amara.okafor@quillora.sample",
    photoURL: "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=256&q=80",
    bio: "Educator and personal development writer. Helping readers find clarity through journaling, mindful reading, and intentional creative practice.",
    interests: ["Personal Development", "Education", "Book Reviews"],
    role: "user",
  },
  {
    uid: "writer-luca-moretti",
    displayName: "Luca Moretti",
    username: "luca_moretti",
    email: "luca.moretti@quillora.sample",
    photoURL: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=256&q=80",
    bio: "Philosopher and essayist. Writing at the intersection of ancient Stoicism, modern neuroscience, and the ethics of attention in a distracted age.",
    interests: ["Education", "History", "Science"],
    role: "user",
  },
];

const SAMPLE_POSTS = [
  {
    id: "sample-post-1",
    authorId: "writer-elena-rostova",
    authorName: "Elena Rostova",
    authorUsername: "elena_rostova",
    authorPhotoURL: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=256&q=80",
    title: "The Architecture of Unfinished Sentences",
    subtitle: "Why our most defining thoughts are the ones we never say out loud.",
    excerpt: "In my grandmother’s dacha outside St. Petersburg, there was a walnut desk with three locked drawers. When we finally found the rusted skeleton key decades later, the drawers contained no jewels or deeds—only hundreds of notebooks filled with sentences that ended abruptly in dashes...",
    content: "In my grandmother’s dacha outside St. Petersburg, there was a walnut desk with three locked drawers. When we finally found the rusted skeleton key decades later, the drawers contained no jewels or deeds—only hundreds of notebooks filled with sentences that ended abruptly in dashes.\n\nNot question marks. Not ellipses. Em-dashes. Long, deliberate strokes of cobalt ink, as if the writer had stepped into the hallway for a cup of chicory and simply never returned to the predicate.\n\nFor years, I believed these were abandoned thoughts. Now, after twenty years of writing my own fiction, I understand them differently: the dash was not an admission of defeat; it was a sanctuary.\n\nWe live in a culture obsessed with closure. Every thesis must defend its conclusion, every character arc must resolve in catharsis, every essay must tie itself into a neat parcel of insight. But human consciousness rarely behaves like a syllogism. Our most authentic griefs, our most fierce devotions, and our most terrifying revelations exist precisely at the threshold where grammar surrenders.\n\nTo write with an awareness of the unfinishable is to treat the reader as a collaborator in silence. A good sentence does not trap an idea in amber; it opens a window in an airless room and lets the wind blow the pages across the floor.",
    type: "article",
    category: "Personal Development",
    tags: ["Writing", "Memory", "Essays", "Silence", "Literature"],
    coverImageUrl: "https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1200&q=80",
    status: "published",
    likeCount: 247,
    commentCount: 3,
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
    content: "Every panic over creative automation assumes that writing is a problem of output. If an algorithm can generate a competent sonnet in two seconds, the logic goes, the human poet has been made redundant.\n\nBut this fundamentally misunderstands why humans arrange words in the first place.\n\nWe do not read Emily Dickinson because she solved an optimization problem in meter. We read Dickinson because she sat in an upstairs room in Amherst, Massachusetts, and registered the tremors of mortal loneliness with such surgical exactness that, a century and a half later, a reader in Tokyo or Nairobi feels less alone at three in the morning.\n\nThe transformer architecture is an astonishing technological mirror. It reflects the statistical average of everything we have ever poured onto the internet: our cliches, our idioms, our tropes, our symmetries. It is extraordinarily good at sounding like literature.\n\nAnd that is precisely why it is the greatest gift human literature has received in a century. By automating the mechanical, predictable surface of writing, AI forces human creators to abandon formula. If a machine can write your novel’s plot twist with three prompts, then that plot twist was never art—it was a blueprint.\n\nThe future of writing belongs to the idiosyncratic, the unoptimized, the vulnerable, and the wildly specific. When the mirror learns to rhyme, the only interesting thing left to do is to show what the mirror cannot reflect: the living, bleeding, mortal self behind the glass.",
    type: "article",
    category: "Technology",
    tags: ["AI", "Creativity", "FutureOfWriting", "Ethics", "Philosophy"],
    coverImageUrl: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1200&q=80",
    status: "published",
    likeCount: 389,
    commentCount: 4,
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
    content: "I.\nThe water does not freeze\nso much as it considers solidness,\nthe way an old question\nsits beneath the breakfast conversation.\n\nII.\nYou can hold your breath\nlong enough to hear a barge\nthree miles upstream turn its engine toward dawn.\nThe iron rope groans. The herons do not leave.\n\nIII.\nA lantern in a window\nis not an invitation;\nit is simply evidence\nthat someone else survived the dark.\n\nIV.\nHow many syllables does a stone weigh\nwhen dropped into the canal?\nOne when it falls.\nNone when it reaches the bottom.\n\nV.\nWe said we would write every week.\nThe postal clerk in November\nstamped the envelope so hard\nthe wax cracked like dry leaves.\n\nVI.\nThe mist is not an absence of scenery;\nit is scenery\nchoosing privacy.\n\nVII.\nDrink your tea while it is hot.\nEven the river knows\nhow to keep moving\nthrough what it cannot see.",
    type: "poem",
    category: "Poetry",
    tags: ["Poetry", "Winter", "Solitude", "Landscape", "Verse"],
    coverImageUrl: "https://images.unsplash.com/photo-1486718448742-163732cd1544?auto=format&fit=crop&w=1200&q=80",
    status: "published",
    likeCount: 412,
    commentCount: 2,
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
    content: "In the summer of 1514, the Venetian printer Aldus Manutius wrote a frantic postscript in a letter to Erasmus. A damp cellar in the sestiere of San Polo had flooded overnight, threatening sixty bundles of newly printed octavo editions of Horace.\n\nWhat survived was not merely the classical text, but something far more intimate: the marginal notes of the apprentices who had set the lead type by candlelight.\n\nIn the margins of Ode 1.9, an unknown eighteen-year-old typesetter had scrawled in dialect: 'Fa freddo stasera, ma il vino sa di miele'—'It is cold tonight, but the wine tastes like honey.'\n\nThis is what makes the history of books magical. Modern digital editions are clean, frictionless, and utterly sterile. But early printed codices were ecosystems. They carried thumbprints stained with walnut-gall ink, drops of melted tallow, pressed rosemary blossoms, and furious arguments between successive owners spanning four centuries.\n\nWhen we study historical books, we are not merely studying words; we are studying the tangible residue of human attention. Every crease in the rag-paper is proof that someone, somewhere, paused their life to listen to a voice across the chasm of time.",
    type: "article",
    category: "History",
    tags: ["History", "Manuscripts", "Venice", "BookHistory", "PrintCulture"],
    coverImageUrl: "https://images.unsplash.com/photo-1507842229452-7e793a38a7c6?auto=format&fit=crop&w=1200&q=80",
    status: "published",
    likeCount: 198,
    commentCount: 2,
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
    content: "Long before generative algorithms and hyper-speed social feeds, Yoko Ogawa imagined an unnamed island where objects are systematically disappeared. One morning it is ribbons. Next it is perfume. Then emeralds. Then birds.\n\nWhen an object is disappeared on the island, the residents do not merely throw it away; they lose the cognitive capacity to remember what it was. To hold a dead sparrow in your palm is to feel only meaningless feathers and bone.\n\nWhat makes Ogawa’s masterpiece so piercing today is its restraint. Where Western dystopian fiction tends toward explosive rebellion and grand speeches, The Memory Police unfolds in whisper-soft domestic scenes. A novelist hides her editor beneath the floorboards; they drink barley tea; she writes her final manuscript even as the words for her own characters begin to evaporate from her mind.\n\nOgawa’s quiet thesis is devastating: fascism does not arrive primarily through violent conquest. It arrives when people agree that remembering is too exhausting, and surrender their collective vocabulary piece by piece.\n\nIf you have felt yourself skimming articles lately, forgetting what you read ten minutes ago, or losing touch with the books that shaped your youth, read this novel. It will not comfort you, but it will remind you that language is our last defendable homeland.",
    type: "review",
    category: "Book Reviews",
    tags: ["BookReview", "JapaneseFiction", "Dystopia", "Memory", "YokoOgawa"],
    coverImageUrl: "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=1200&q=80",
    status: "published",
    likeCount: 312,
    commentCount: 3,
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
    content: "Kofi was six billion kilometers from the nearest avocado. He thought about this often while re-calibrating the gravimetric sensors on Array 4.\n\nThe avocado was not a metaphor; it was simply a matter of factual distance. Between the station and the fruit markets of Accra lay thirty-two astronomical units of absolute vacuum, three derelict communications relays, and the icy debris of the outer rim.\n\nHis contract with the Pan-African Deep Space Cartography Guild was five years long. His job was to chart the micro-orbits of Oort cloud precursors—frozen stones that hadn’t caught the sun's warmth since the Cretaceous period.\n\nOn day 841, Array 4 picked up a thermal resonance that defied the equations. It wasn't an asteroid. It had an internal heat signature of 294 Kelvin—room temperature. And it was emitting a rhythmic pulse every sixteen seconds.\n\nKofi floated to the viewport, wiped the condensation with his woolen sleeve, and peered into the endless pitch of space. Out there in the dark, something was humming in the key of D minor.",
    type: "story",
    category: "Fiction",
    tags: ["SciFi", "Fiction", "ShortStory", "Space", "Worldbuilding"],
    coverImageUrl: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80",
    status: "published",
    likeCount: 520,
    commentCount: 5,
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
    content: "Every writer has a drawer of pristine, gilt-edged notebooks they are too terrified to touch. We buy them in Florence or Tokyo, run our palms over the 120-gram handmade paper, and swear that this one will house our masterpiece.\n\nThree years later, they remain immaculate. Empty as a tomb.\n\nThe terror of the beautiful notebook is the terror of expectation. We convince ourselves that our first drafts should match the pedigree of the calfskin binding. But real writing is messy, stuttering, and humiliating. Real writing belongs on cheap yellow legal pads, the backs of utility bills, and five-dollar composition books with ink-splattered edges.\n\nThe moment you give yourself permission to write terribly is the moment the true story begins. Write with a ballpoint pen that skips every fourth word. Cross out entire pages with thick black slashes. Treat the paper not as a museum exhibit, but as a carpenter’s workbench covered in sawdust and shavings.\n\nPerfection is the enemy of the creative spark; momentum is its only faithful friend.",
    type: "article",
    category: "Education",
    tags: ["WritingAdvice", "Creativity", "Productivity", "Habits", "Craft"],
    coverImageUrl: "https://images.unsplash.com/photo-1585776245991-cf89dd7fc73a?auto=format&fit=crop&w=1200&q=80",
    status: "published",
    likeCount: 285,
    commentCount: 2,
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
    content: "When you read a physical novel, your brain constructs a three-dimensional cognitive map. You remember that a crucial revelation occurred in the lower-left corner of a right-hand page roughly one-third through the book's physical weight in your hands.\n\nThis is not nostalgia; it is neurological reality.\n\nNeuroscientists at the University of Stavanger discovered that readers who consumed a 28-page narrative on paper scored significantly higher on chronological reconstruction and emotional recall than those who read the exact same text on a Kindle.\n\nWhy? Because the screen flattens topography. On a screen, every paragraph occupies the same ephemeral pixels. Scrolling destroys spatial landmarks. Without weight, margins, and physical topography, the brain processes narrative as transient data rather than experienced terrain.\n\nThis doesn't mean digital reading is worthless—for searchability, accessibility, and community it is unmatched. But for deep, contemplative immersion, the paper page remains the most sophisticated cognitive interface humans have ever engineered.",
    type: "article",
    category: "Science",
    tags: ["Neuroscience", "Reading", "CognitiveScience", "Books", "DigitalCulture"],
    coverImageUrl: "https://images.unsplash.com/photo-1516962215378-7fa2e137ae93?auto=format&fit=crop&w=1200&q=80",
    status: "published",
    likeCount: 340,
    commentCount: 4,
  },
  {
    id: "sample-post-9",
    authorId: "writer-nadia-petrova",
    authorName: "Nadia Petrova",
    authorUsername: "nadia_writes",
    authorPhotoURL: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=256&q=80",
    title: "The Last Glacier I Will Ever See",
    subtitle: "A dispatch from Svalbard, where the ice remembers what we have chosen to forget.",
    excerpt: "The Nordenskiöld glacier speaks in a language older than any human alphabet. It creaks. It groans. It fires rifle-shot cracks across the fjord at three in the morning, waking the Arctic terns and the few remaining scientists...",
    content: "The Nordenskiöld glacier speaks in a language older than any human alphabet. It creaks. It groans. It fires rifle-shot cracks across the fjord at three in the morning, waking the Arctic terns and the few remaining scientists who still believe in bearing witness.\n\nI arrived in Longyearbyen on a Tuesday in July. The temperature was 14°C — warm enough for a light jacket, obscene enough for a place that should be locked in permafrost. The taxi driver, a second-generation Norwegian with sun-cracked hands, said he'd seen more rain this summer than his grandmother saw in a decade.\n\nThe ice core samples tell the story with forensic precision. Each layer is a year, each year a chapter in Earth's atmospheric autobiography. The bubbles trapped in the 800-year-old ice contain air that Dante breathed. The bubbles from 1950 onward contain a chemical signature that reads like a confession.\n\nWhat does it mean to stand at the terminus of a glacier that is retreating six meters per day? It means watching a library burn in ultra-slow motion. Every calving event — every apartment-sized block of ancient ice that tumbles into the warming ocean — is an erasure of climate data that took millennia to accumulate.\n\nI pressed my palm against the blue ice and felt it weep. The meltwater ran between my fingers like a whispered apology from the deep past to the anxious future.",
    type: "article",
    category: "Science",
    tags: ["Climate", "Arctic", "Environment", "Nature", "Reportage"],
    coverImageUrl: "https://images.unsplash.com/photo-1468276311594-df7cb65d8df6?auto=format&fit=crop&w=1200&q=80",
    status: "published",
    likeCount: 478,
    commentCount: 3,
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
    content: "Takeshi found the stack of unsent letters in the bottom drawer of his father's writing desk three days after the funeral. They were addressed to him — every single one of them — in the careful, deliberate hand of a man who once taught calligraphy at the Bunka Gakuen school in Shinjuku.\n\nForty-seven letters. One for every year of Takeshi's life.\n\nThe earliest was dated March 14, 1977 — four days after his birth. His father had written: \"Your hands are so small they fit inside the bowl of a teaspoon. I am terrified I will break you.\"\n\nThe most recent was dated two weeks before the stroke: \"I saw a documentary about octopuses last night. They have three hearts. I think you and I could have used a spare.\"\n\nBetween these bookends lay an entire autobiography of paternal love that had never found the courage to walk to the post office. Apologies for missed school plays. Quiet pride in exam results gleaned from Takeshi's mother's phone calls. A confession that he had cried in a Tokyo bathroom after Takeshi's wedding, not from sadness but from the overwhelming realization that his son had become a man without his help.\n\nTakeshi sat on the tatami floor of the empty apartment, surrounded by forty-seven envelopes, and understood for the first time that silence is not always the absence of love. Sometimes it is love so enormous that it cannot fit through the narrow doorway of speech.",
    type: "story",
    category: "Fiction",
    tags: ["Fiction", "Family", "Japan", "ShortStory", "Grief"],
    coverImageUrl: "https://images.unsplash.com/photo-1480796927426-f609979314bd?auto=format&fit=crop&w=1200&q=80",
    status: "published",
    likeCount: 601,
    commentCount: 4,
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
    content: "Every bestselling productivity book begins the same way: wake up before the world does. Meditate. Journal. Cold plunge. Write 2,000 words before your inbox wakes up. The implication is clear — if you are not producing art at dawn, you are failing at the practice.\n\nI tried this for three years. I set alarms at 4:45 AM, bought a sunrise lamp, and arranged my notebooks on my desk the night before with the devotion of a shrine keeper. And for three years, I produced the most lifeless, mechanical writing of my career.\n\nHere is what the productivity industry does not want you to know: creative rhythm is as individual as a fingerprint. Franz Kafka wrote from 11 PM to 3 AM. Toni Morrison wrote before her children woke, not because she believed in morning magic, but because it was the only quiet hour available to a single mother. Honoré de Balzac drank fifty cups of coffee a day and wrote through the night in a monk's robe.\n\nThe point is not when you write. The point is that the writing emerges from a state of genuine internal permission — a feeling of safety, curiosity, and willingness to fail. If that state arrives at 10 PM in your pajamas with a bowl of cereal, then that is your creative hour. Guard it fiercely. Do not let anyone else's morning routine shame you into abandoning it.\n\nYour practice is yours. Build it from the inside out.",
    type: "article",
    category: "Personal Development",
    tags: ["Creativity", "Productivity", "WritingLife", "Habits", "Mindfulness"],
    coverImageUrl: "https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=1200&q=80",
    status: "published",
    likeCount: 892,
    commentCount: 6,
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
    content: "In the second century AD, Marcus Aurelius — the most powerful man in the Western world — sat in a military tent on the Danube frontier and wrote private reminders to himself. Not tweets. Not content. Not thought leadership. Just honest, unvarnished notes from a man trying not to lose his mind.\n\n\"You have power over your mind — not outside events. Realize this, and you will find strength.\"\n\nWhat makes the Meditations so startlingly modern is that Marcus was battling the same enemy we face: distraction dressed as duty. His court was an endless stream of petitions, emergencies, flattery, and crises. The Roman Empire was, in its own analog way, a never-ending notification feed.\n\nHis solution was radical in its simplicity: every evening, before sleep, he would sit with his wax tablet and examine the day. Not to optimize it. Not to extract productivity metrics. But to ask a single question: Did I give my attention to what truly matters, or did I let the urgent devour the important?\n\nTwo thousand years later, we carry devices designed by the most sophisticated attention engineers in human history. Every notification is a tiny theft of consciousness. Every infinite scroll is a pickpocket of presence.\n\nThe Stoic answer is not to smash your phone or retreat to a monastery. It is to practice the ancient discipline of prosoche — watchful attention. Before you open an app, pause for three seconds and ask: Am I choosing this, or is it choosing me?\n\nThat three-second pause is the entire philosophy of Stoicism compressed into a single breath.",
    type: "article",
    category: "Education",
    tags: ["Philosophy", "Stoicism", "DigitalWellness", "Attention", "MarcusAurelius"],
    coverImageUrl: "https://images.unsplash.com/photo-1461360370896-922624d12a74?auto=format&fit=crop&w=1200&q=80",
    status: "published",
    likeCount: 567,
    commentCount: 4,
  },
];

async function seed() {
  console.log("Seeding Cloud Firestore with 10 sample writers and 12 publications...");

  // 1. Seed users
  for (const writer of SAMPLE_WRITERS) {
    await db.collection("users").doc(writer.uid).set({
      ...writer,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    }, { merge: true });
    console.log(`✓ Seeded author: ${writer.displayName} (@${writer.username})`);
  }

  // 2. Seed posts
  for (const post of SAMPLE_POSTS) {
    const postRef = db.collection("posts").doc(post.id);
    await postRef.set({
      ...post,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
      publishedAt: FieldValue.serverTimestamp(),
    }, { merge: true });

    // Seed sample comments for this post
    const commentsCol = postRef.collection("comments");
    await commentsCol.doc("comment-1").set({
      authorId: "writer-elena-rostova",
      authorName: "Elena Rostova",
      authorUsername: "elena_rostova",
      authorPhotoURL: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=256&q=80",
      content: "This resonated deeply with me. The phrasing here captured something I have felt for years without being able to articulate it.",
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    }, { merge: true });

    await commentsCol.doc("comment-2").set({
      authorId: "writer-marcus-vance",
      authorName: "Marcus Vance",
      authorUsername: "marcusvance",
      authorPhotoURL: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=256&q=80",
      content: "Fascinating perspective! Bookmarking this to re-read alongside my students this semester.",
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    }, { merge: true });

    console.log(`✓ Seeded post: "${post.title}" (${post.category})`);
  }

  console.log("\n>>> FIRESTORE SEEDING COMPLETE! All 10 authors and 12 publications are live in the database.");
  process.exit(0);
}

seed().catch(err => {
  console.error("Seeding failed:", err);
  process.exit(1);
});
