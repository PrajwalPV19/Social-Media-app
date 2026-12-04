import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Feather,
  Heart,
  PenLine,
  Sparkles,
  Clock,
  Users,
  Globe,
  TrendingUp,
  Quote,
  Star,
} from "lucide-react";
import {
  SAMPLE_POSTS,
  SAMPLE_WRITERS,
  CURATED_COLLECTIONS,
  TESTIMONIALS,
  PLATFORM_STATS,
  EDITOR_PICKS,
} from "@/lib/sample-data";

const highlights = [
  {
    icon: PenLine,
    title: "Make room for your words",
    description:
      "A quiet, focused studio for essays, poems, stories, and the ideas still finding their shape.",
  },
  {
    icon: BookOpen,
    title: "Find your next favorite",
    description:
      "Explore thoughtful writing across fiction, science, history, and everything in between.",
  },
  {
    icon: Heart,
    title: "Grow in good company",
    description:
      "Meet curious readers and generous writers who make a creative practice feel less solitary.",
  },
];

export default function LandingPage() {
  // Find the editor pick posts
  const editorPickPosts = EDITOR_PICKS.map((pick) => ({
    ...pick,
    post: SAMPLE_POSTS.find((p) => p.id === pick.postId)!,
  })).filter((p) => p.post);

  return (
    <main>
      {/* ── Hero ── */}
      <section className="relative isolate overflow-hidden bg-[#17152a] text-white">
        <div className="absolute -left-36 -top-40 -z-10 h-[34rem] w-[34rem] rounded-full bg-violet-500/20 blur-3xl" />
        <div className="absolute -bottom-64 right-0 -z-10 h-[38rem] w-[38rem] rounded-full bg-fuchsia-500/15 blur-3xl" />

        <div className="mx-auto grid min-h-[660px] max-w-7xl items-center gap-14 px-6 py-20 lg:grid-cols-[1.05fr_0.95fr] lg:px-10">
          <div className="max-w-2xl">
            <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm text-violet-100">
              <Sparkles className="h-4 w-4 text-amber-300" />
              A home for curious minds and brave drafts
            </p>
            <h1 className="text-5xl font-semibold leading-[1.08] tracking-tight sm:text-6xl lg:text-7xl">
              Where every word finds{" "}
              <span className="italic text-violet-300">its world.</span>
            </h1>
            <p className="mt-6 max-w-lg text-base leading-7 text-slate-300">
              QUILLORA is a literary social network for sharing essays, fiction,
              poetry, and ideas. Write with an AI-powered studio. Read what
              moves you. Join the conversation.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href="/signup"
                className="inline-flex items-center gap-2 rounded-full bg-violet-600 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-violet-500"
              >
                Start writing — it&apos;s free
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/explore"
                className="rounded-full border border-white/15 px-6 py-3.5 text-sm font-medium text-violet-100 transition hover:border-white/30 hover:text-white"
              >
                Explore the library
              </Link>
            </div>

            {/* Social proof stats */}
            <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-3 text-sm text-slate-400">
              <span className="flex items-center gap-1.5">
                <Users className="h-4 w-4 text-violet-400" />
                {PLATFORM_STATS.totalWriters.toLocaleString()} writers
              </span>
              <span className="flex items-center gap-1.5">
                <BookOpen className="h-4 w-4 text-violet-400" />
                {PLATFORM_STATS.totalPublications.toLocaleString()} publications
              </span>
              <span className="flex items-center gap-1.5">
                <Globe className="h-4 w-4 text-violet-400" />
                {PLATFORM_STATS.countriesRepresented} countries
              </span>
            </div>
          </div>

          <div className="relative hidden lg:block">
            <div className="overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-b from-[#1e1b36] to-[#2a2646] p-6 shadow-2xl">
              <div className="mb-4 flex items-center gap-2">
                <Feather className="h-5 w-5 text-violet-400" />
                <span className="text-sm font-medium text-violet-200">
                  Writing Studio
                </span>
                <span className="ml-auto rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                  AI POWERED
                </span>
              </div>
              <div className="space-y-3 rounded-xl bg-[#15132a]/70 p-5 font-serif text-sm leading-7 text-slate-200">
                <p className="text-slate-200">
                  The autumn rain had its own vocabulary —{" "}
                  <span className="border-b border-violet-400/50 text-violet-300">
                    not the sharp syllables of a downpour
                  </span>
                  , but the murmured consonants of a drizzle that had been
                  falling since the previous century.
                </p>
                <p className="text-slate-400">
                  She folded the letter into thirds, as her mother had taught
                  her, and placed it between the pages of a book she knew he
                  would never finish reading.
                </p>
              </div>
              <div className="mt-4 flex items-center gap-2">
                <span className="rounded-full bg-violet-500/20 px-3 py-1 text-[11px] font-medium text-violet-300">
                  ✨ AI: Vivid sensory detail — consider adding scent
                </span>
              </div>
            </div>
            <div className="absolute -bottom-7 -left-7 hidden rounded-2xl border border-white/10 bg-[#2b2744] p-4 shadow-xl sm:block">
              <p className="text-xs uppercase tracking-widest text-slate-400">
                Today&apos;s intention
              </p>
              <p className="mt-1 font-serif text-lg text-white">
                Write what moves you.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── Featured Works from the Community ── */}
      <section className="mx-auto max-w-7xl px-6 pb-24 pt-20 lg:px-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-12 gap-4 border-b border-gray-100 pb-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-violet-600 mb-2">
              From The Stacks
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold font-serif text-[#1a1a2e]">
              Featured Stories &amp; Essays
            </h2>
          </div>
          <Link
            href="/explore"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-violet-700 hover:text-violet-900 group"
          >
            Explore all publications <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        <div className="grid gap-8 md:grid-cols-3">
          {SAMPLE_POSTS.slice(0, 3).map((post) => (
            <article
              key={post.id}
              className="group flex flex-col rounded-2xl border border-gray-100 bg-white overflow-hidden shadow-sm hover:border-violet-200 hover:shadow-md transition-all"
            >
              {post.coverImageUrl && (
                <div className="relative h-48 w-full overflow-hidden bg-gray-100">
                  <img
                    src={post.coverImageUrl}
                    alt={post.title}
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <span className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm text-violet-700 text-[11px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
                    {post.category}
                  </span>
                </div>
              )}
              <div className="p-6 flex flex-col flex-1 justify-between">
                <div>
                  <h3 className="text-xl font-bold font-serif text-[#1a1a2e] group-hover:text-violet-700 transition line-clamp-2 leading-snug mb-2">
                    {post.title}
                  </h3>
                  <p className="text-sm text-gray-600 line-clamp-3 leading-relaxed mb-4">
                    {post.excerpt}
                  </p>
                </div>
                <div className="pt-4 border-t border-gray-50 flex items-center justify-between">
                  <div className="flex items-center gap-2 min-w-0">
                    {post.authorPhotoURL && (
                      <img
                        src={post.authorPhotoURL}
                        alt={post.authorName}
                        className="w-7 h-7 rounded-full object-cover shrink-0"
                      />
                    )}
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#1a1a2e] truncate">{post.authorName}</p>
                      <p className="text-[10px] text-gray-400">@{post.authorUsername}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-gray-400 shrink-0">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" /> 4m
                    </span>
                    <span className="flex items-center gap-1 text-rose-500 font-medium">
                      <Heart className="w-3 h-3 fill-rose-500" /> {post.likeCount}
                    </span>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* ── Editor's Picks ── */}
      <section className="bg-[#17152a] py-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="flex items-center gap-2 mb-10">
            <Star className="h-5 w-5 text-amber-400" />
            <h2 className="text-2xl font-bold text-white font-serif">
              Editor&apos;s Picks
            </h2>
            <span className="ml-2 rounded-full bg-amber-500/20 px-3 py-0.5 text-[11px] font-bold text-amber-300 uppercase tracking-wider">
              Staff Selection
            </span>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {editorPickPosts.map(({ post, editorNote }) => (
              <div
                key={post.id}
                className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm hover:bg-white/10 transition-colors"
              >
                <div className="flex items-center gap-3 mb-4">
                  {post.authorPhotoURL && (
                    <img
                      src={post.authorPhotoURL}
                      alt={post.authorName}
                      className="w-10 h-10 rounded-full object-cover ring-2 ring-violet-500/30"
                    />
                  )}
                  <div>
                    <p className="text-sm font-semibold text-white">{post.authorName}</p>
                    <p className="text-xs text-slate-400">@{post.authorUsername}</p>
                  </div>
                </div>
                <h3 className="text-lg font-bold text-white font-serif leading-snug mb-3 line-clamp-2">
                  {post.title}
                </h3>
                <div className="flex items-start gap-2 mb-4">
                  <Quote className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                  <p className="text-sm text-slate-300 italic leading-relaxed line-clamp-3">
                    {editorNote}
                  </p>
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-white/10">
                  <div className="flex items-center gap-3 text-xs text-slate-400">
                    <span className="flex items-center gap-1">
                      <Heart className="w-3 h-3" /> {post.likeCount}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" /> 5 min
                    </span>
                  </div>
                  <span className="text-xs font-semibold text-violet-400">
                    Read →
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Meet the Writers ── */}
      <section className="mx-auto max-w-7xl px-6 py-24 lg:px-10">
        <div className="text-center mb-14">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-violet-600 mb-3">
            The Voices Behind The Words
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold font-serif text-[#1a1a2e] mb-4">
            Meet Our Writers
          </h2>
          <p className="text-gray-500 text-base max-w-lg mx-auto">
            A community of novelists, poets, scientists, historians, and thinkers sharing their best work.
          </p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {SAMPLE_WRITERS.slice(0, 10).map((writer) => (
            <div
              key={writer.uid}
              className="group rounded-2xl border border-gray-100 bg-white p-5 text-center shadow-sm hover:border-violet-200 hover:shadow-md transition-all"
            >
              <img
                src={writer.avatarUrl}
                alt={writer.displayName}
                className="w-16 h-16 rounded-full mx-auto object-cover ring-3 ring-violet-50 group-hover:ring-violet-200 transition mb-3"
              />
              <h3 className="text-sm font-bold text-[#1a1a2e] group-hover:text-violet-700 transition truncate">
                {writer.displayName}
              </h3>
              <p className="text-[11px] text-gray-400 mb-1.5">@{writer.username}</p>
              <span className="inline-block text-[10px] font-medium text-violet-700 bg-violet-50 px-2.5 py-0.5 rounded-full mb-3">
                {writer.genre}
              </span>
              <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed mb-3">
                {writer.bio}
              </p>
              <div className="flex items-center justify-center gap-3 text-[10px] text-gray-400 pt-2 border-t border-gray-50">
                <span>{writer.followerCount.toLocaleString()} readers</span>
                <span>·</span>
                <span>{writer.publicationCount} works</span>
              </div>
            </div>
          ))}
        </div>
        <div className="text-center mt-10">
          <Link
            href="/explore"
            className="inline-flex items-center gap-2 text-sm font-semibold text-violet-700 hover:text-violet-900 group"
          >
            Discover all writers <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </section>

      {/* ── Curated Collections ── */}
      <section className="bg-gradient-to-b from-[#FAFAF8] to-violet-50/40 py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="text-center mb-14">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-violet-600 mb-3">
              Curated For You
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold font-serif text-[#1a1a2e] mb-4">
              Reading Collections
            </h2>
            <p className="text-gray-500 text-base max-w-lg mx-auto">
              Handpicked anthologies of the best writing on QUILLORA, organized by theme and mood.
            </p>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {CURATED_COLLECTIONS.map((col) => (
              <div
                key={col.id}
                className="group rounded-2xl overflow-hidden bg-white border border-gray-100 shadow-sm hover:shadow-lg transition-all cursor-pointer"
              >
                <div className={`bg-gradient-to-r ${col.coverColor} px-6 py-8 text-white`}>
                  <span className="text-3xl mb-3 block">{col.emoji}</span>
                  <h3 className="text-xl font-bold font-serif leading-snug">
                    {col.title}
                  </h3>
                  <p className="text-sm text-white/80 mt-1">
                    {col.postCount} publications · Curated by {col.curatorName}
                  </p>
                </div>
                <div className="p-5">
                  <p className="text-sm text-gray-600 leading-relaxed line-clamp-2">
                    {col.description}
                  </p>
                  <span className="inline-flex items-center gap-1 mt-3 text-xs font-semibold text-violet-700 group-hover:underline">
                    Browse collection <ArrowRight className="h-3 w-3" />
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Why QUILLORA ── */}
      <section className="mx-auto max-w-7xl px-6 py-24 lg:px-10">
        <div className="mx-auto mb-14 max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-violet-600">
            Read. Write. Belong.
          </p>
          <h2 className="mt-4 text-4xl font-semibold leading-tight text-[#1a1a2e] sm:text-5xl">
            Your ideas deserve a place to land.
          </h2>
          <p className="mt-5 text-base leading-7 text-gray-600">
            A thoughtful corner of the internet for sharing what you&apos;re
            reading, making, and wondering about.
          </p>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {highlights.map(({ icon: Icon, title, description }, index) => (
            <article
              key={title}
              className="rounded-2xl border border-gray-100 bg-white p-7 shadow-sm"
            >
              <span
                className={`inline-flex h-12 w-12 items-center justify-center rounded-xl ${
                  index === 1
                    ? "bg-amber-50 text-amber-700"
                    : index === 2
                      ? "bg-rose-50 text-rose-700"
                      : "bg-violet-50 text-violet-700"
                }`}
              >
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="mt-5 text-xl font-semibold text-[#1a1a2e]">
                {title}
              </h3>
              <p className="mt-3 text-sm leading-6 text-gray-600">
                {description}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* ── Testimonials ── */}
      <section className="bg-white py-20 border-y border-gray-100">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="text-center mb-12">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-violet-600 mb-3">
              What Writers Say
            </p>
            <h2 className="text-3xl font-bold font-serif text-[#1a1a2e]">
              Loved by readers &amp; writers alike
            </h2>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {TESTIMONIALS.map((t) => (
              <div
                key={t.authorName}
                className="rounded-2xl border border-gray-100 p-6 shadow-sm"
              >
                <Quote className="h-6 w-6 text-violet-200 mb-4" />
                <p className="text-sm text-gray-700 leading-relaxed mb-5 italic">
                  &ldquo;{t.quote}&rdquo;
                </p>
                <div className="flex items-center gap-3 pt-4 border-t border-gray-50">
                  <img
                    src={t.avatarUrl}
                    alt={t.authorName}
                    className="w-9 h-9 rounded-full object-cover"
                  />
                  <div>
                    <p className="text-xs font-bold text-[#1a1a2e]">{t.authorName}</p>
                    <p className="text-[11px] text-gray-400">{t.authorRole}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Platform Stats Bar ── */}
      <section className="bg-[#17152a] py-14">
        <div className="mx-auto max-w-5xl px-6 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          <div>
            <p className="text-3xl font-bold text-white">{PLATFORM_STATS.totalWriters.toLocaleString()}+</p>
            <p className="mt-1 text-sm text-slate-400">Active Writers</p>
          </div>
          <div>
            <p className="text-3xl font-bold text-white">{PLATFORM_STATS.totalPublications.toLocaleString()}+</p>
            <p className="mt-1 text-sm text-slate-400">Publications</p>
          </div>
          <div>
            <p className="text-3xl font-bold text-white">{PLATFORM_STATS.totalReaders.toLocaleString()}+</p>
            <p className="mt-1 text-sm text-slate-400">Monthly Readers</p>
          </div>
          <div>
            <p className="text-3xl font-bold text-white">{PLATFORM_STATS.countriesRepresented}+</p>
            <p className="mt-1 text-sm text-slate-400">Countries</p>
          </div>
        </div>
      </section>

      {/* ── Trending This Week ── */}
      <section className="mx-auto max-w-7xl px-6 py-24 lg:px-10">
        <div className="text-center mb-12">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-violet-600 mb-3">
            What&apos;s Resonating
          </p>
          <h2 className="text-3xl font-bold font-serif text-[#1a1a2e] mb-4">
            Trending This Week
          </h2>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {SAMPLE_POSTS.slice(5, 9).map((post, idx) => (
            <article
              key={post.id}
              className="group rounded-2xl border border-gray-100 bg-white p-5 shadow-sm hover:border-violet-200 hover:shadow-md transition-all"
            >
              <div className="flex items-center gap-3 mb-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-violet-50 text-sm font-bold text-violet-700">
                  {idx + 1}
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-violet-600 bg-violet-50 px-2 py-0.5 rounded-full">
                  {post.category}
                </span>
              </div>
              <h3 className="text-base font-bold font-serif text-[#1a1a2e] group-hover:text-violet-700 transition leading-snug mb-2 line-clamp-2">
                {post.title}
              </h3>
              <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed mb-3">
                {post.excerpt}
              </p>
              <div className="flex items-center gap-2 text-[11px] text-gray-400 pt-2 border-t border-gray-50">
                {post.authorPhotoURL && (
                  <img src={post.authorPhotoURL} alt="" className="w-5 h-5 rounded-full object-cover" />
                )}
                <span className="font-medium text-gray-600">{post.authorName}</span>
                <span className="ml-auto flex items-center gap-1 text-rose-500">
                  <TrendingUp className="w-3 h-3" /> {post.likeCount}
                </span>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="mx-6 mb-20 rounded-[2rem] bg-violet-50 px-6 py-16 text-center sm:mx-10 sm:px-10">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-violet-700">
          Start wherever you are
        </p>
        <h2 className="mx-auto mt-4 max-w-2xl text-4xl font-semibold leading-tight text-[#1a1a2e]">
          There&apos;s always room for one more voice.
        </h2>
        <p className="mx-auto mt-4 max-w-md text-sm text-gray-600 leading-relaxed">
          Join {PLATFORM_STATS.totalWriters.toLocaleString()} writers and {PLATFORM_STATS.totalReaders.toLocaleString()} readers in a literary community that values depth over virality.
        </p>
        <Link
          href="/signup"
          className="mt-7 inline-flex items-center gap-2 rounded-full bg-violet-700 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-violet-800"
        >
          Join QUILLORA <ArrowRight className="h-4 w-4" />
        </Link>
      </section>
    </main>
  );
}
