// Vampire Music Company — Free 24/7 Smart AI Music Assistant
// 100% grounded in verified Vampire Music Company plans, pricing, policies & workflows.
// Supports English, Hinglish & Hindi queries with dynamic YouTube Ads budget/views estimation.

const WHATSAPP_BASE = 'https://wa.me/918789473568?text=';
const PORTAL_URL = 'https://app.vampiremusic.in/sign-in?next=%2Fhome';
const SUPPORT_EMAIL = 'support@vampiremusic.in';
const YT_CPV = 0.16;

function waLink(text) {
  return WHATSAPP_BASE + encodeURIComponent(text);
}

// Normalize English, Hinglish, and common Devanagari Hindi terms into searchable tokens
const HINDI_MAP = [
  [/गाना|गाने|सॉन्ग|ट्रैक|एल्बम/g, ' song release '],
  [/रिलीज|रिलीज़|अपलोड|डालना/g, ' release upload '],
  [/पैसा|पैसे|प्राइस|रेट|खर्च|चार्ज|फीस|कितना/g, ' price cost kitna '],
  [/रॉयल्टी|रॉयल्टीज़|कमाई|पेमेंट/g, ' royalty payout '],
  [/कॉलर\s*ट्यून|जिओ\s*ट्यून/g, ' caller tune crbt '],
  [/यूट्यूब|यू\s*ट्यूब/g, ' youtube '],
  [/स्पॉटिफाई|स्पोटिफाई/g, ' spotify '],
  [/इंस्टाग्राम|इंस्टा|रील|रील्स/g, ' instagram reels '],
  [/प्रमोशन|मार्केटिंग|ऐड्स|एड्स|व्यूज|व्यूज़/g, ' marketing promotion ads views '],
  [/लेबल|कंपनी/g, ' label '],
  [/लॉगिन|साइन\s*इन|डैशबोर्ड|पासवर्ड/g, ' login dashboard '],
  [/संपर्क|नंबर|व्हाट्सएप|ईमेल|कॉल|बात/g, ' contact whatsapp email '],
  [/कॉपीराइट|कंटेंट\s*आईडी|स्ट्राइक|राइट्स/g, ' copyright content id rights '],
  [/ट्रांसफर|शिफ्ट/g, ' transfer catalog '],
  [/नमस्ते|हेलो|हाय/g, ' hello '],
];

const SYNONYMS = {
  kitna: 'price', kitta: 'price', paisa: 'price', paise: 'price', rupaye: 'price',
  rupees: 'price', rs: 'price', inr: 'price', cost: 'price', fee: 'price', fees: 'price',
  charges: 'price', charge: 'price', rate: 'price', rates: 'price', pricing: 'price',
  plan: 'plans', package: 'plans', packages: 'plans',
  gaana: 'song', gana: 'song', track: 'song', single: 'song', ep: 'song', album: 'song',
  dalna: 'release', daalna: 'release', upload: 'release', publish: 'release', distribute: 'distribution',
  royalti: 'royalty', royalties: 'royalty', payout: 'royalty', payouts: 'royalty', kamai: 'royalty', earning: 'royalty', earnings: 'royalty',
  yt: 'youtube', insta: 'instagram', ig: 'instagram', fb: 'facebook', wa: 'whatsapp',
  spotfy: 'spotify', saavn: 'jiosaavn', jio: 'jiosaavn',
  jiotune: 'crbt', hellotune: 'crbt', callertune: 'crbt', ringtone: 'crbt',
  promote: 'promotion', promo: 'promotion', boost: 'promotion', grow: 'promotion', viral: 'promotion',
  signin: 'login', portal: 'login', account: 'login',
  number: 'contact', phone: 'contact', call: 'contact', mail: 'email',
  bot: 'bots', fake: 'bots', organic: 'real', legit: 'trust', scam: 'trust', genuine: 'trust',
  oac: 'official', badge: 'verified', tick: 'verified',
  transfer: 'transfer', shift: 'transfer', migrate: 'transfer', move: 'transfer',
  delete: 'takedown', remove: 'takedown', edit: 'takedown',
  renew: 'renewal', expire: 'renewal', validity: 'renewal',
};

function normalize(input) {
  let s = String(input || '').toLowerCase();
  for (const [re, rep] of HINDI_MAP) s = s.replace(re, rep);
  s = s.replace(/[^\p{L}\p{N}\s₹+]/gu, ' ').replace(/\s+/g, ' ').trim();
  const rawTokens = s ? s.split(' ') : [];
  const expanded = new Set(rawTokens);
  for (const t of rawTokens) {
    if (SYNONYMS[t]) expanded.add(SYNONYMS[t]);
    if (t.length > 4 && t.endsWith('s')) expanded.add(t.slice(0, -1));
  }
  return { clean: s, tokens: expanded, rawTokens };
}

function formatInr(n) {
  return '₹' + Math.round(n).toLocaleString('en-IN');
}

// Dynamic YouTube Ads estimator right inside chat!
function tryYoutubeCalculation(raw) {
  const lower = raw.toLowerCase();
  const isYt = /\b(youtube|yt|video|views?|view)\b/.test(lower) || /यूट्यूब|व्यू/.test(raw);
  if (!isYt) return null;

  // Match numbers like "10k", "50,000", "2000", "1 lakh"
  const numMatch = lower.match(/(?:₹|rs\.?|inr)?\s*(\d[\d,.]*)\s*(k|thousand|lakh|lac|m|million)?\s*(views?|view|budget|rupees|rs|inr|₹)?/);
  if (!numMatch) return null;

  let value = parseFloat(numMatch[1].replace(/,/g, ''));
  if (!Number.isFinite(value) || value <= 0) return null;
  const unit = numMatch[2] || '';
  if (unit === 'k' || unit === 'thousand') value *= 1000;
  else if (unit === 'lakh' || unit === 'lac') value *= 100000;
  else if (unit === 'm' || unit === 'million') value *= 1000000;

  const isBudgetQuery = /₹|rs\.?|inr|budget|rupee|spend|paisa|paise|mein|me\s+kitne/.test(lower) && !/\b\d[\d,.]*\s*(k|lakh|lac)?\s*views?\b/.test(lower);
  const isViewsQuery = /\bviews?\b|व्यू/.test(lower) && !isBudgetQuery;

  if (isBudgetQuery && value >= 500 && value <= 500000) {
    const estViews = Math.round(value / YT_CPV);
    const estImpressions = Math.round(estViews * 1.6);
    const fee = Math.max(200, Math.round(value * 0.25));
    return {
      answer: `📊 **Quick YouTube Ads Estimate for ${formatInr(value)} media budget:**\n• Estimated paid views: **~${estViews.toLocaleString('en-IN')} views** (illustrative ₹${YT_CPV}/view CPV)\n• Estimated impressions: **~${estImpressions.toLocaleString('en-IN')}**\n• Suggested management allowance: **${formatInr(fee)}** (depends on package)\n\n*Note: Actual delivery depends on song, creative, targeting & Google Ads auction. You can fine-tune ad formats and book directly on our interactive calculator.*`,
      links: [
        { label: 'Open YouTube Ads Calculator →', href: '/music-marketing/youtube-ads' },
        { label: 'Quote on WhatsApp ↗', href: waLink(`Hello Vampire Music Company, I want a YouTube Ads campaign with around ${formatInr(value)} budget.`), external: true }
      ],
      chips: ['YouTube Ads packages', 'YouTube ad formats', 'Spotify Meta Ads plans']
    };
  }

  if (isViewsQuery && value >= 1000 && value <= 5000000) {
    const media = Math.round(value * YT_CPV);
    const low = Math.max(500, Math.round(media * 0.8));
    const high = Math.round(media * 1.25);
    return {
      answer: `📊 **Quick YouTube Ads Estimate for ${Math.round(value).toLocaleString('en-IN')} views:**\n• Illustrative media spend: **${formatInr(media)}** (typical range **${formatInr(low)} – ${formatInr(high)}** at ₹${YT_CPV}/view)\n• Plus campaign management fee (starts at ₹200 on Starter, ₹500 on Artist Growth, ₹1,000 on Professional).\n\n*Use our live calculator to pick Skippable, In-Feed, or Shorts formats and submit your video brief.*`,
      links: [
        { label: 'Open YouTube Ads Calculator →', href: '/music-marketing/youtube-ads' },
        { label: 'Book on WhatsApp ↗', href: waLink(`Hello Vampire Music Company, I want to promote my YouTube music video for around ${Math.round(value).toLocaleString('en-IN')} views.`), external: true }
      ],
      chips: ['YouTube Ads packages', 'Are views real or bots?', 'Spotify Meta Ads plans']
    };
  }
  return null;
}

export const KNOWLEDGE_BASE = [
  {
    id: 'greeting',
    phrases: ['hi', 'hello', 'hey', 'namaste', 'hii', 'hlo', 'good morning', 'good evening', 'good afternoon', 'kaise ho', 'kya haal'],
    keywords: ['hello', 'hi', 'hey', 'namaste'],
    answer: `Hello! 👋 Welcome to **Vampire Music Company**.\n\nI can help you 24/7 with:\n• **Music Distribution Plans** (₹2,000 – ₹10,000/yr · 230+ platforms · 100% royalties)\n• **Spotify Meta Ads & Reel/Playlist Promotion**\n• **YouTube Music Video Ads** & live view/budget estimates\n• **Royalties, Caller Tunes (CRBT), Content ID & Catalog Transfer**\n• **Client Portal Login** & direct onboarding\n\nAap English ya Hinglish me apna sawaal pooch sakte hain!`,
    chips: ['Distribution plans & pricing', 'Spotify Meta Ads', 'YouTube Video Ads', 'How to release my song?']
  },
  {
    id: 'about',
    phrases: ['who are you', 'about vampire music', 'what do you do', 'what services', 'kya karte ho', 'company details', 'services list'],
    keywords: ['about', 'company', 'services', 'vampire', 'offer'],
    answer: `**Vampire Music Company** is an India-focused music distribution and paid music marketing platform for independent artists and record labels.\n\n**What we do:**\n1. **Global Music Distribution** — Deliver unlimited singles, EPs & catalogs to 230+ platforms (Spotify, Apple Music, YouTube Music, JioSaavn, Instagram Reels, Amazon Music, Gaana, Hungama, TIDAL, etc.) while keeping **100% of your net royalties**.\n2. **Paid Music Marketing** — Official **Meta Ads for Spotify**, **YouTube Ads for Music Videos**, Instagram Reel Promotion, YouTube Playlist Promotion & Spotify Listener Outreach.`,
    links: [
      { label: 'About Us →', href: '/about' },
      { label: 'View Artist Roster →', href: '/portfolio' }
    ],
    chips: ['Distribution plans & pricing', 'Spotify Meta Ads', 'YouTube Video Ads', 'Distributed artists']
  },
  {
    id: 'distribution_pricing',
    phrases: ['distribution price', 'distribution plans', 'music distribution cost', 'kitna paisa lagega', 'song release price', 'release charges', 'annual plan', 'distribution pricing'],
    keywords: ['distribution', 'price', 'plans', 'annual', 'cost'],
    answer: `We offer **3 transparent annual distribution plans** — all with **Unlimited Releases**, **230+ global platforms**, **100% net royalties**, **CRBT caller tunes**, and **quarterly payouts**:\n\n• **Artist Plan — ₹2,000 / year**\n  1 artist · No label · Ideal for solo artists & bands.\n• **Label Plan — ₹5,000 / year** *(Most Popular)*\n  Unlimited artists · 1 label · Adds YouTube channel whitelisting, publishing registration & promotion access.\n• **Multi-Label Plan — ₹10,000 / year**\n  Unlimited artists & unlimited sub-labels · Adds shared rights-holder portal & dedicated label manager.`,
    links: [
      { label: 'Compare All Plans →', href: '/music-distribution#plans' },
      { label: 'Request Onboarding →', href: '/music-distribution#inquiry' }
    ],
    chips: ['Artist vs Label plan', 'Which platforms are covered?', 'How do royalties work?', 'How to release my song?']
  },
  {
    id: 'artist_plan',
    phrases: ['artist plan', 'solo artist plan', '2000 plan', 'single artist', 'one artist'],
    keywords: ['artist', '2000', 'solo', 'band'],
    answer: `**Artist Plan — ₹2,000 / year** is built for solo artists and bands (1 artist, no label).\n\n**Included:**\n• Unlimited song, EP & album releases all year\n• Delivery to 230+ streaming & social platforms worldwide\n• Keep **100% of your net royalties** (quarterly payouts)\n• Caller Ringback Tone (CRBT) excerpt selection\n• Digital Rights Management (DRM) & Email/Live Chat support`,
    links: [
      { label: 'Request Artist Onboarding →', href: '/music-distribution#inquiry' },
      { label: 'Existing Client Login ↗', href: PORTAL_URL, external: true }
    ],
    chips: ['Label plan (₹5,000)', 'How to release my song?', 'Caller tune (CRBT)']
  },
  {
    id: 'label_plan',
    phrases: ['label plan', 'record label', '5000 plan', 'most popular plan', 'unlimited artists'],
    keywords: ['label', '5000', 'whitelisting', 'publishing'],
    answer: `**Label Plan — ₹5,000 / year** *(Most Popular for Labels)* covers **Unlimited Artists under 1 Record Label**.\n\n**Includes everything in Artist Plan, PLUS:**\n• Unlimited artists & unlimited releases under your label\n• **YouTube Channel Whitelisting**\n• **Publishing Registration**\n• Access to **Music Promotion Services**\n• 100% net royalties, CRBT caller tunes & quarterly accounting`,
    links: [
      { label: 'Request Label Onboarding →', href: '/music-distribution#inquiry' },
      { label: 'Compare Multi-Label Plan →', href: '/music-distribution#plans' }
    ],
    chips: ['Multi-Label plan (₹10,000)', 'YouTube Content ID', 'Catalog transfer']
  },
  {
    id: 'multilabel_plan',
    phrases: ['multi label', 'multi-label', '10000 plan', 'sub labels', 'management company', 'production house'],
    keywords: ['multilabel', '10000', 'sublabel', 'sub-labels', 'manager'],
    answer: `**Multi-Label Plan — ₹10,000 / year** is designed for production houses, aggregators & management companies running multiple sub-labels.\n\n**Includes everything in Label Plan, PLUS:**\n• **Unlimited artists & unlimited sub-labels**\n• **Shared portal for rights holders**\n• **Dedicated label manager**\n• YouTube channel whitelisting, publishing registration & 100% net royalties`,
    links: [
      { label: 'Request Multi-Label Onboarding →', href: '/music-distribution#inquiry' },
      { label: 'Chat on WhatsApp ↗', href: waLink('Hello Vampire Music Company, I am interested in the Multi-Label (₹10,000/year) distribution plan.'), external: true }
    ],
    chips: ['Catalog transfer', 'YouTube Content ID', 'Contact team']
  },
  {
    id: 'plan_comparison',
    phrases: ['which plan', 'kaun sa plan', 'konsa plan', 'artist vs label', 'best plan for me', 'difference between plans'],
    keywords: ['which', 'compare', 'difference', 'choose', 'best'],
    answer: `Quick guide to pick the right plan:\n\n• **Releasing only your own music (1 artist)?** → Pick **Artist Plan (₹2,000/yr)**.\n• **Running a record label or releasing multiple artists, or need YouTube whitelisting & publishing?** → Pick **Label Plan (₹5,000/yr)**.\n• **Managing multiple sub-labels & need a dedicated label manager + shared rights portal?** → Pick **Multi-Label Plan (₹10,000/yr)**.\n\nNot sure? Submit our onboarding form with *"Help me choose"* and our team will guide you!`,
    links: [{ label: 'Compare Plans →', href: '/music-distribution#plans' }],
    chips: ['Distribution plans & pricing', 'How to release my song?', 'Contact team']
  },
  {
    id: 'platforms',
    phrases: ['which platforms', 'which stores', 'spotify apple jiosaavn', 'instagram reels', 'kaha kaha release', '230 platforms'],
    keywords: ['platforms', 'stores', 'spotify', 'apple', 'jiosaavn', 'gaana', 'hungama', 'amazon', 'tidal', 'deezer', 'shazam'],
    answer: `Your music is delivered to **230+ digital music & social platforms worldwide**, including:\n\n• **Global Streaming:** Spotify, Apple Music, YouTube Music, Amazon Music, Deezer, TIDAL, Shazam\n• **India Top Apps:** JioSaavn, Gaana, Hungama Music\n• **Social & Short Video:** Instagram & Facebook Reels/Audio Library\n• **Telecom:** Caller Ringback Tone (CRBT) excerpt selection\n\n*(Note: Shut-down platforms like Wynk Music and Resso are no longer active — we focus on active high-royalty platforms.)*`,
    links: [{ label: 'See Platform Lineup →', href: '/music-distribution' }],
    chips: ['Caller tune (CRBT)', 'Distribution plans & pricing', 'YouTube Content ID']
  },
  {
    id: 'crbt',
    phrases: ['caller tune', 'callertune', 'jiotune', 'jio tune', 'airtel hellotune', 'crbt', 'ringback tone', 'vi caller'],
    keywords: ['crbt', 'caller', 'tune', 'jiotune', 'hellotune', 'ringtone'],
    answer: `Yes! **Caller Ringback Tone (CRBT)** excerpt selection is **included in every distribution plan** (Artist, Label & Multi-Label).\n\nWhen uploading your release, you simply select the best 30–45 second hook timestamp of your song so listeners can set it as their caller tune on supported Indian telecom networks.`,
    links: [{ label: 'View Distribution Plans →', href: '/music-distribution#plans' }],
    chips: ['Distribution plans & pricing', 'How to release my song?', 'Which platforms are covered?']
  },
  {
    id: 'royalties',
    phrases: ['how much royalty', 'royalty kitna', 'keep 100', 'payout', 'when do i get paid', 'royalty payment', 'commission'],
    keywords: ['royalty', 'payout', 'percentage', '100', 'quarterly', 'commission', 'earning'],
    answer: `With Vampire Music Company, you **keep 100% of your net royalties** across all three annual plans — we do **not** take a percentage cut from your streaming revenue.\n\n• **Accounting & Payouts:** Transparent **quarterly** royalty reporting and payouts.\n• **Rights:** You retain full ownership of your master recordings and compositions.`,
    links: [{ label: 'Distribution FAQ →', href: '/music-distribution#dist-faq-title' }],
    chips: ['Distribution plans & pricing', 'YouTube Content ID', 'Catalog transfer']
  },
  {
    id: 'catalog_transfer',
    phrases: ['transfer catalog', 'move songs', 'switch distributor', 'keep spotify streams', 'existing songs', 'old songs transfer'],
    keywords: ['transfer', 'catalog', 'migrate', 'existing', 'isrc', 'streams'],
    answer: `Yes! You can **transfer your existing catalog** to Vampire Music Company **without losing your Spotify stream counts or playlist links**.\n\nDuring catalog transfer onboarding, our team aligns your:\n• Existing **ISRC codes** & **UPC**\n• Exact track titles, artist credits & metadata\n• Original cover artwork\n\nOnce the new delivery is live and matched on Spotify/Apple Music, you safely take down the old distributor's version.`,
    links: [{ label: 'Request Catalog Transfer →', href: '/music-distribution#inquiry' }],
    chips: ['Label plan (₹5,000)', 'ISRC & UPC codes', 'How to release my song?']
  },
  {
    id: 'how_to_release',
    phrases: ['how to release', 'song release kaise', 'gaana kaise dale', 'upload process', 'what do i need to release', 'release requirements', 'onboarding process'],
    keywords: ['how', 'release', 'upload', 'process', 'requirements', 'wav', 'artwork', 'onboarding'],
    answer: `Releasing your song with Vampire Music Company is simple:\n\n1. **Choose a plan & onboard:** Submit the onboarding form on our Distribution page (or log in at \`app.vampiremusic.in\` if you already have an account).\n2. **Prepare your assets:**\n   • Mastered stereo audio (**WAV**, 16-bit/24-bit, 44.1kHz)\n   • Square cover artwork (**3000×3000 px**, JPG/PNG, no blurry text or URLs)\n   • Full credits (artist, lyricist, composer, producer) & preferred release date\n   • CRBT caller-tune hook timestamp\n3. **Verify & Deliver:** Our team checks metadata compliance and delivers to 230+ platforms.`,
    links: [
      { label: 'Start Distribution Onboarding →', href: '/music-distribution#inquiry' },
      { label: 'Client Portal Login ↗', href: PORTAL_URL, external: true }
    ],
    chips: ['Release timeline (how many days?)', 'Distribution plans & pricing', 'ISRC & UPC codes']
  },
  {
    id: 'timeline',
    phrases: ['how many days', 'kitne din', 'release time', 'turnaround', 'how long to go live', 'when will my song go live', 'schedule release'],
    keywords: ['days', 'time', 'timeline', 'long', 'live', 'schedule', 'date', 'fast'],
    answer: `**Best practice for release scheduling:**\n• Submit your master audio, artwork, and metadata **at least 7–14 days before your target release date** (or 2–3 weeks ahead if you want to pitch to **Spotify for Artists** editorial playlists).\n• Uploading early gives our team time to verify metadata and ensures every platform (Spotify, Apple Music, JioSaavn, Instagram Reels) goes live cleanly on release day.`,
    links: [{ label: 'Schedule Your Release →', href: '/music-distribution#inquiry' }],
    chips: ['How to release my song?', 'Spotify Meta Ads', 'YouTube Video Ads']
  },
  {
    id: 'isrc_upc',
    phrases: ['isrc', 'upc', 'ean', 'metadata', 'credits', 'composer', 'lyricist'],
    keywords: ['isrc', 'upc', 'ean', 'metadata', 'credits', 'code'],
    answer: `**ISRC & UPC Codes:**\n• **New releases:** ISRC (track identifier) and UPC (release identifier) codes are assigned automatically during distribution setup.\n• **Existing releases / Catalog transfer:** You can provide your existing ISRC codes so your Spotify stream counts and playlist placements stay intact.\n• Always prepare accurate lyricist, composer, producer, and featured artist credits before upload.`,
    links: [{ label: 'Request Onboarding →', href: '/music-distribution#inquiry' }],
    chips: ['Catalog transfer', 'How to release my song?', 'Distribution plans & pricing']
  },
  {
    id: 'content_id',
    phrases: ['content id', 'youtube content id', 'copyright', 'drm', 'digital rights', 'whitelisting', 'publishing registration', 'claim'],
    keywords: ['content', 'copyright', 'drm', 'rights', 'whitelisting', 'publishing', 'strike', 'claim'],
    answer: `**YouTube Content ID, DRM & Whitelisting:**\n• **Digital Rights Management (DRM)** & Content ID eligibility review are included across all plans.\n• **YouTube Channel Whitelisting** (so your own official channel doesn't get claimed) and **Publishing Registration** are included in the **Label (₹5,000/yr)** and **Multi-Label (₹10,000/yr)** plans.\n• Note: For Content ID eligibility, recordings must be 100% original (no uncleared third-party beats/samples or non-exclusive royalty-free loops).`,
    links: [{ label: 'Explore Label Plan →', href: '/music-distribution#plans' }],
    chips: ['Cover song & rights rules', 'Label plan (₹5,000)', 'YouTube Official Artist Channel']
  },
  {
    id: 'cover_rights',
    phrases: ['cover song', 'remix', 'mashup', 'ai song', 'ai music', 'beats', 'sample', 'ownership', 'license'],
    keywords: ['cover', 'remix', 'mashup', 'sample', 'beat', 'license', 'ownership', 'original'],
    answer: `**Rights & Ownership Rules:**\nArtists and labels distributing through Vampire Music Company must hold **valid rights or licenses** for all submitted masters, compositions, beats, and artwork.\n\n• **Original songs:** Fully eligible for worldwide distribution & Content ID.\n• **Cover songs / Remixes / Samples:** Require proper mechanical/master clearance from the original rights holders before delivery.\n• Unsure about a track's rights status? Mention it in our onboarding form and our team will review before submission.`,
    links: [{ label: 'Terms of Service →', href: '/terms' }],
    chips: ['YouTube Content ID', 'How to release my song?', 'Contact team']
  },
  {
    id: 'oac_verification',
    phrases: ['official artist channel', 'oac', 'music note badge', 'spotify for artists', 'blue tick', 'verified artist', 'apple music for artists'],
    keywords: ['oac', 'official', 'verified', 'verification', 'badge', 'tick'],
    answer: `**Artist Profile Verification (Spotify & YouTube OAC):**\n• **Spotify for Artists & Apple Music for Artists:** Once your first release is delivered via Vampire Music Company, you can claim your verified artist profile using your artist URI/link.\n• **YouTube Official Artist Channel (OAC):** Once you have official releases distributed to your YouTube Topic channel and meet YouTube's OAC eligibility, our team can guide your channel merge/linking process (and Label/Multi-Label plans include YouTube channel whitelisting).`,
    links: [{ label: 'Discuss Distribution →', href: '/music-distribution#inquiry' }],
    chips: ['YouTube Content ID', 'Label plan (₹5,000)', 'YouTube Video Ads']
  },
  {
    id: 'takedown_renewal',
    phrases: ['takedown', 'remove song', 'delete song', 'edit metadata', 'renewal', 'expire', 'after 1 year', 'cancel'],
    keywords: ['takedown', 'renewal', 'expire', 'cancel', 'edit'],
    answer: `**Edits, Takedowns & Annual Renewal:**\n• **Metadata edits / Takedowns:** You can request metadata corrections or release takedowns through your distribution portal or by emailing **${SUPPORT_EMAIL}** with your release UPC/ISRC.\n• **Annual Plan Renewal:** Plans renew annually (₹2,000 Artist / ₹5,000 Label / ₹10,000 Multi-Label) to keep unlimited uploads, support, and portal management active.`,
    links: [{ label: 'Contact Support →', href: '/contact' }],
    chips: ['Client portal login', 'Contact team', 'Distribution plans & pricing']
  },
  {
    id: 'meta_ads',
    phrases: ['meta ads', 'spotify promotion', 'spotify marketing', 'instagram ads', 'facebook ads', 'music marketing', 'promote spotify', 'meta plans'],
    keywords: ['meta', 'marketing', 'promotion', 'spotify', 'starter', 'growth', 'professional', 'campaign'],
    answer: `**Spotify Promotion with Meta Ads** *(Real Ads · Real Listeners · Zero Bots)*:\n\nEvery package includes Meta campaign setup & management, Instagram Reels & Stories placements, and Spotify smart-link tracking:\n\n• **Starter — ₹4,999 agency fee**\n  15 days · 2 songs · 6 reels · Suggested Meta ad spend: ₹5,000 (separate)\n• **Growth — ₹9,999 agency fee** *(Recommended)*\n  30 days · 6 songs · 12 reels · Retargeting + weekly updates · Suggested ad spend: ₹15,000\n• **Professional — ₹19,999 agency fee**\n  30 days · 12 songs · 24 reels · Smart-link per song + priority management · Suggested ad spend: ₹30,000–₹40,000`,
    links: [
      { label: 'View Meta Ads Packages →', href: '/music-marketing' },
      { label: 'Submit Campaign Brief →', href: '/music-marketing#inquiry' }
    ],
    chips: ['How does Meta ad spend work?', 'Spotify Listener Outreach', 'Instagram Reel Promotion', 'YouTube Video Ads']
  },
  {
    id: 'meta_ad_spend',
    phrases: ['ad spend', 'separate budget', 'how meta ads work', 'what do i provide', 'reels video clips', 'before campaign starts'],
    keywords: ['spend', 'separate', 'clips', 'assets', 'smartlink', 'budget'],
    answer: `**How Meta Ads Campaigns Work:**\n• **Ad Spend is 100% transparent:** You pay your Meta ad spend directly through your own Meta Ads account (separate from the agency management fee).\n• **Assets you provide:** Your Spotify track link(s) and short vertical video clips for the Reels/Stories ads.\n• **Launch:** Campaign starts as soon as assets, approvals, and ad budget are ready.\n• **Honest Expectation:** Results vary with song hook, creative quality, targeting, and spend — we never use bots or fake streams.`,
    links: [{ label: 'Book Meta Ads Campaign →', href: '/music-marketing#inquiry' }],
    chips: ['Spotify Meta Ads plans', 'Are views & streams real?', 'Instagram Reel Promotion']
  },
  {
    id: 'spotify_outreach',
    phrases: ['spotify listener outreach', 'spotify playlist', '10000 streams', '20000 streams', '50000 streams', '100000 streams', '7000', '12000', '22000', '40000'],
    keywords: ['outreach', 'listeners', 'streams', 'playlist', '7000', '12000', '40000'],
    answer: `**Spotify Listener Outreach** *(Ad-driven outreach targets; actual streams depend on organic listener response)*:\n\n• **10,000 target reach** — **₹7,000**\n• **20,000 target reach** — **₹12,000**\n• **50,000 target reach** — **₹22,000**\n• **1,00,000 target reach** — **₹40,000**\n\nAll campaigns use legitimate ad placements and listener outreach — strictly **zero artificial bots**.`,
    links: [
      { label: 'Submit Outreach Brief →', href: '/music-marketing#inquiry' },
      { label: 'Enquire on WhatsApp ↗', href: waLink('Hello Vampire Music Company, I want to enquire about Spotify Listener Outreach packages.'), external: true }
    ],
    chips: ['Spotify Meta Ads plans', 'Instagram Reel Promotion', 'Are views & streams real?']
  },
  {
    id: 'reel_playlist_promo',
    phrases: ['reel promotion', 'instagram reel promotion', 'youtube playlist promotion', '15000', '22000', 'reels viral', 'influencer reels'],
    keywords: ['reel', 'reels', 'instagram', 'playlist', '15000', '22000'],
    answer: `**Playlist & Reel Promotion Packages:**\n\n• **Instagram Reel Promotion** — Starting at **₹15,000**\n• **YouTube Playlist Promotion** — **₹22,000**\n• **Spotify Listener Outreach** — **₹7,000 – ₹40,000** (10K to 1L target reach)\n\nYou can book directly on our website or message us on WhatsApp with your song link for a tailored rollout plan.`,
    links: [
      { label: 'View Promotion Packages →', href: '/music-marketing#promotion-services' },
      { label: 'Book on Site →', href: '/music-marketing#inquiry' }
    ],
    chips: ['Spotify Meta Ads plans', 'YouTube Video Ads', 'Contact team']
  },
  {
    id: 'youtube_ads',
    phrases: ['youtube ads', 'youtube video promotion', 'promote music video', 'youtube views', 'google ads youtube', 'yt ads', 'video views badhana'],
    keywords: ['youtube', 'video', 'views', 'google', 'cpv', 'cpm'],
    answer: `**YouTube Music Video Ads (Official Google Ads):**\n\n• **Starter** — ₹799 ad spend + ₹200 fee (**₹999**) · 3–5 days · Skippable & In-Feed\n• **Artist Growth** — ₹1,999 + ₹500 fee (**₹2,499**) · 5–7 days · Genre & language targeting\n• **Professional** — ₹3,999 + ₹1,000 fee (**₹4,999**) · 7–15 days · Multi-format + detailed analytics\n• **Premium** — ₹7,999 + ₹2,000 fee (**₹9,999**) · 15–30 days · International targeting + dedicated support\n• **Record Label / Enterprise & Custom Budget** also available!\n\n💡 *Tip: Type any budget or view goal right here (e.g. **"50,000 views kitna lagega?"** or **"₹3,000 YouTube budget"**) for an instant estimate!*`,
    links: [
      { label: 'Open YouTube Ads Calculator →', href: '/music-marketing/youtube-ads' },
      { label: 'Book on WhatsApp ↗', href: waLink('Hello Vampire Music Company, I want to book a YouTube Ads campaign for my music video.'), external: true }
    ],
    chips: ['10,000 YouTube views cost?', 'YouTube ad formats', 'Are views real or bots?']
  },
  {
    id: 'youtube_formats',
    phrases: ['youtube ad formats', 'skippable', 'in-feed', 'in feed', 'youtube shorts ads', 'bumper ads', 'non-skippable', 'which youtube format'],
    keywords: ['formats', 'skippable', 'feed', 'shorts', 'bumper', 'nonskip'],
    answer: `**YouTube Ad Formats We Run:**\n• **In-Feed Ads (CPV):** Appear in YouTube search & recommended feeds — great for organic-feeling clicks, comments & subscribers.\n• **Skippable In-Stream (CPV):** Play before/during music videos — strong view volume at efficient CPV.\n• **YouTube Shorts Ads (CPV):** Vertical discovery inside the Shorts feed.\n• **Bumper & Non-Skippable (CPM):** High-impact reach & brand recall (available on Professional/Premium).\n\nYou can mix formats inside our interactive YouTube Ads calculator.`,
    links: [{ label: 'Try YouTube Calculator →', href: '/music-marketing/youtube-ads' }],
    chips: ['YouTube Ads packages', '10,000 YouTube views cost?', 'Are views real or bots?']
  },
  {
    id: 'real_no_bots',
    phrases: ['real views', 'bots', 'fake streams', 'guaranteed views', 'guaranteed streams', 'safe for channel', 'monetization safe', 'organic'],
    keywords: ['bots', 'real', 'fake', 'guaranteed', 'guarantee', 'safe', 'monetization', 'policy'],
    answer: `**100% Real Ads · Strictly Zero Bots:**\n• We **strictly prohibit** artificial streaming bots, click farms, or policy-violating traffic.\n• Every campaign runs through official **Meta Ads** and **Google / YouTube Ads** — completely safe for your Spotify profile and YouTube channel.\n• **Honest policy:** Views and stream figures in our estimator are planning estimates based on benchmarks, not fixed guaranteed numbers — real engagement depends on your song, hook, and audience response.`,
    links: [
      { label: 'Read Terms of Service →', href: '/terms' },
      { label: 'View Client Portfolio →', href: '/portfolio' }
    ],
    chips: ['Distributed artists', 'Spotify Meta Ads plans', 'YouTube Ads packages']
  },
  {
    id: 'portfolio_trust',
    phrases: ['portfolio', 'artists', 'who works with you', 'client list', 'reviews', 'testimonials', 'trust', 'legit', 'proof'],
    keywords: ['portfolio', 'roster', 'clients', 'reviews', 'testimonials', 'trust', 'proof', 'mayank', 'adarsh', 'sonali'],
    answer: `**Verified Artist Portfolio & Trust:**\nVampire Music Company distributes independent and regional artists reaching up to **1.2M+ monthly Spotify listeners**, including:\n• **Adarsh Shinde** (1.2M monthly listeners)\n• **Sonali Sonawane** (1.1M monthly listeners)\n• **Gayatri Shelar** (86.1K) · **Akash Shinde** (81.6K) · **Mayank Manan** (64.8K) · **Amol Sakat** (45.5K) & more.\n\nYou can preview artists directly on our Portfolio page and read verified client reviews on our homepage!`,
    links: [
      { label: 'Explore Artist Portfolio →', href: '/portfolio' },
      { label: 'Read Success Stories →', href: '/#success-stories' }
    ],
    chips: ['Distribution plans & pricing', 'How to release my song?', 'Contact team']
  },
  {
    id: 'regional_genres',
    phrases: ['marathi', 'hindi', 'punjabi', 'bhojpuri', 'haryanvi', 'tamil', 'telugu', 'regional', 'hip hop', 'rap', 'indie', 'devotional', 'bhajan', 'folk'],
    keywords: ['marathi', 'hindi', 'punjabi', 'bhojpuri', 'haryanvi', 'regional', 'language', 'genre', 'rap', 'indie', 'bhajan', 'folk'],
    answer: `Yes! We distribute and promote **all Indian regional & global languages and genres** — including **Hindi, Marathi, Punjabi, Bhojpuri, Haryanvi, Gujarati, Bengali, South Indian languages, Indie Pop, Hip-Hop/Rap, Folk, Devotional/Bhajan, and Instrumental**.\n\nOur YouTube & Meta Ads campaigns also support **language, genre, and city/state-level targeting** across India and international diaspora markets.`,
    links: [
      { label: 'Music Distribution →', href: '/music-distribution' },
      { label: 'YouTube Video Ads →', href: '/music-marketing/youtube-ads' }
    ],
    chips: ['Distribution plans & pricing', 'YouTube Ads packages', 'Spotify Meta Ads plans']
  },
  {
    id: 'client_login',
    phrases: ['client login', 'dashboard login', 'sign in', 'portal', 'app.vampiremusic.in', 'forgot password', 'login nahi ho raha', 'account access'],
    keywords: ['login', 'dashboard', 'portal', 'password', 'signin'],
    answer: `**Existing Client Distribution Portal:**\nYou can sign in directly at **app.vampiremusic.in** to upload releases, check delivery status, and view royalty statements.\n\n• **New artist/label?** Submit our quick onboarding form first so we can set up your workspace.\n• **Login issue?** Email **${SUPPORT_EMAIL}** or message us on WhatsApp with your registered email.`,
    links: [
      { label: 'Open Client Portal ↗', href: PORTAL_URL, external: true },
      { label: 'WhatsApp Support ↗', href: waLink('Hello Vampire Music Company, I need help with my client distribution portal login.'), external: true }
    ],
    chips: ['New client onboarding', 'Contact team', 'Distribution plans & pricing']
  },
  {
    id: 'payment_consultation',
    phrases: ['how to pay', 'payment method', 'upi', 'gst', 'invoice', 'free consultation', 'automatic charge', 'refund'],
    keywords: ['payment', 'pay', 'upi', 'gst', 'invoice', 'charge', 'refund', 'free'],
    answer: `**Consultation & Payments:**\n• Submitting an inquiry or campaign brief on our website is **100% free** — there is **no automatic charge**.\n• Our team reviews your release/campaign brief, confirms final scope, deliverables, and timeline with you over email or WhatsApp, and shares payment instructions before launch.\n• For Meta Ads, your ad budget is paid directly inside your own Meta Ads account.`,
    links: [{ label: 'Send a Free Inquiry →', href: '/contact' }],
    chips: ['Distribution plans & pricing', 'Spotify Meta Ads plans', 'Contact team']
  },
  {
    id: 'contact',
    phrases: ['contact', 'whatsapp', 'phone number', 'email', 'talk to human', 'call', 'support', 'baat karni hai', 'number do'],
    keywords: ['contact', 'whatsapp', 'email', 'support', 'human', 'team', 'talk'],
    answer: `You can reach the **Vampire Music Company** team directly anytime:\n\n• **WhatsApp Business:** **+91 87894 73568** *(fastest reply)*\n• **Official Email:** **${SUPPORT_EMAIL}**\n• **Website Inquiry Form:** Submit your project brief on our Contact page — our team follows up via WhatsApp or Email.\n\nOr tap **"Send Inquiry Here"** below to leave your details right inside this chat!`,
    links: [
      { label: 'Chat on WhatsApp ↗', href: waLink('Hello Vampire Music Company, I have a question about my music release / campaign.'), external: true },
      { label: 'Open Contact Page →', href: '/contact' }
    ],
    chips: ['Send Inquiry Here', 'Distribution plans & pricing', 'Client portal login']
  },
  {
    id: 'privacy_terms',
    phrases: ['privacy policy', 'terms of service', 'data delete', 'data safety', 'is my data safe'],
    keywords: ['privacy', 'terms', 'legal', 'data'],
    answer: `Your inquiry and campaign details are stored securely and used strictly to coordinate your release or marketing quote — we **never sell or rent** client contact data.\n\nTo review full policies or request data deletion, visit our Privacy Policy & Terms pages or email **${SUPPORT_EMAIL}**.`,
    links: [
      { label: 'Privacy Policy →', href: '/privacy' },
      { label: 'Terms of Service →', href: '/terms' }
    ],
    chips: ['Contact team', 'Distribution plans & pricing']
  }
];

export function matchAssistantReply(rawInput) {
  const trimmed = String(rawInput || '').trim();
  if (!trimmed) {
    return {
      answer: 'Please type your question — for example: *"Distribution plans?"*, *"10,000 YouTube views kitna lagega?"*, or *"Spotify promotion price"*.',
      chips: ['Distribution plans & pricing', 'Spotify Meta Ads', 'YouTube Video Ads', 'Contact team']
    };
  }

  // 1. Check dynamic YouTube Ads budget / views calculator first
  const ytCalc = tryYoutubeCalculation(trimmed);
  if (ytCalc) return ytCalc;

  const { clean, tokens } = normalize(trimmed);

  // 2. Score every knowledge base intent
  let best = null;
  let bestScore = 0;

  for (const item of KNOWLEDGE_BASE) {
    let score = 0;
    for (const phrase of item.phrases) {
      if (clean === phrase) score += 14;
      else if (clean.includes(phrase)) score += 6 + Math.min(4, phrase.split(' ').length);
    }
    for (const kw of item.keywords) {
      if (tokens.has(kw)) score += 2.5;
      else {
        for (const t of tokens) {
          if (t.length >= 4 && kw.length >= 4 && (t.startsWith(kw.slice(0, 4)) || kw.startsWith(t.slice(0, 4)))) {
            score += 1.1;
            break;
          }
        }
      }
    }
    if (score > bestScore) {
      bestScore = score;
      best = item;
    }
  }

  if (best && bestScore >= 2.5) {
    return {
      id: best.id,
      answer: best.answer,
      links: best.links || [],
      chips: best.chips || []
    };
  }

  // 3. Smart fallback with pre-filled WhatsApp + direct inquiry option
  return {
    id: 'fallback',
    answer: `Great question! I want to make sure you get the exact right answer for **"${trimmed.slice(0, 90)}"**.\n\nYou can pick one of the popular topics below, **send your question directly to our team right here**, or message us on WhatsApp for a fast human reply.`,
    links: [
      { label: 'Ask on WhatsApp ↗', href: waLink(`Hello Vampire Music Company, I have a question: ${trimmed.slice(0, 240)}`), external: true },
      { label: 'Contact Page →', href: '/contact' }
    ],
    chips: ['Send Inquiry Here', 'Distribution plans & pricing', 'Spotify Meta Ads', 'YouTube Video Ads']
  };
}

// Render lightweight markdown (**bold**, *italic*, `code`, newlines) safely via DOM
function renderFormattedText(container, text) {
  const lines = text.split('\n');
  lines.forEach((line, idx) => {
    const p = document.createElement('p');
    const parts = line.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g);
    for (const part of parts) {
      if (part.startsWith('**') && part.endsWith('**')) {
        const strong = document.createElement('strong');
        strong.textContent = part.slice(2, -2);
        p.appendChild(strong);
      } else if (part.startsWith('`') && part.endsWith('`')) {
        const code = document.createElement('code');
        code.textContent = part.slice(1, -1);
        p.appendChild(code);
      } else if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
        const em = document.createElement('em');
        em.textContent = part.slice(1, -1);
        p.appendChild(em);
      } else if (part) {
        p.appendChild(document.createTextNode(part));
      }
    }
    if (line.trim() === '' && idx > 0) p.className = 'vmc-spacer';
    container.appendChild(p);
  });
}

function mountAssistant() {
  if (typeof document === 'undefined' || document.getElementById('vmc-ai-root')) return;
  if (window.location.pathname.startsWith('/admin')) return;

  const root = document.createElement('div');
  root.id = 'vmc-ai-root';
  root.className = 'vmc-ai-root';
  root.innerHTML = `
    <button type="button" id="vmc-ai-toggle" class="vmc-ai-fab" aria-expanded="false" aria-controls="vmc-ai-panel" aria-label="Open Vampire Music AI Assistant">
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M12 3l1.9 4.6L18.5 9.5l-4.6 1.9L12 16l-1.9-4.6L5.5 9.5l4.6-1.9L12 3Z" fill="currentColor"/>
        <path d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15Z" fill="#e9d5ff"/>
      </svg>
      <span>Ask AI</span>
    </button>
    <section id="vmc-ai-panel" class="vmc-ai-panel" role="dialog" aria-label="Vampire Music AI Assistant" hidden>
      <header class="vmc-ai-head">
        <div class="vmc-ai-brand">
          <span class="vmc-ai-avatar" aria-hidden="true">✦</span>
          <div>
            <strong>Vampire Music AI</strong>
            <small><i class="vmc-dot" aria-hidden="true"></i>Online · Instant 24/7 Help</small>
          </div>
        </div>
        <div class="vmc-ai-head-actions">
          <button type="button" id="vmc-ai-reset" class="vmc-icon-btn" title="Restart chat" aria-label="Restart chat">↺</button>
          <button type="button" id="vmc-ai-close" class="vmc-icon-btn" title="Close" aria-label="Close assistant">✕</button>
        </div>
      </header>
      <div id="vmc-ai-messages" class="vmc-ai-messages" aria-live="polite"></div>
      <form id="vmc-ai-form" class="vmc-ai-form" autocomplete="off">
        <input id="vmc-ai-input" type="text" maxlength="300" placeholder="Ask in English or Hinglish… (e.g. plans, 10k views)" aria-label="Ask Vampire Music AI a question" required>
        <button type="submit" aria-label="Send message">Send</button>
      </form>
    </section>
  `;
  document.body.appendChild(root);

  const toggleBtn = document.getElementById('vmc-ai-toggle');
  const panel = document.getElementById('vmc-ai-panel');
  const closeBtn = document.getElementById('vmc-ai-close');
  const resetBtn = document.getElementById('vmc-ai-reset');
  const messagesEl = document.getElementById('vmc-ai-messages');
  const form = document.getElementById('vmc-ai-form');
  const input = document.getElementById('vmc-ai-input');

  function scrollBottom() {
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function appendUserMessage(text) {
    const row = document.createElement('div');
    row.className = 'vmc-msg vmc-msg-user';
    row.textContent = text;
    messagesEl.appendChild(row);
    scrollBottom();
  }

  function appendLeadForm() {
    const box = document.createElement('div');
    box.className = 'vmc-msg vmc-msg-bot vmc-lead-card';
    box.innerHTML = `
      <p><strong>Send a quick inquiry to our team</strong> — goes straight to Vampire Music Company:</p>
      <form class="vmc-inline-lead">
        <input name="name" placeholder="Your name or artist name" maxlength="120" required>
        <input name="email" type="email" placeholder="Your email" maxlength="254" required>
        <input name="phone" type="tel" placeholder="WhatsApp / phone (optional)" maxlength="40">
        <select name="service">
          <option value="Music distribution">Music distribution</option>
          <option value="Music marketing">Music marketing (Spotify / YouTube Ads)</option>
          <option value="General inquiry">General inquiry</option>
        </select>
        <textarea name="message" rows="2" placeholder="Your release / campaign question…" maxlength="1500" required></textarea>
        <button type="submit">Send to Team</button>
        <p class="vmc-lead-status" role="status"></p>
      </form>
    `;
    const leadForm = box.querySelector('form');
    const status = box.querySelector('.vmc-lead-status');
    leadForm.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      const btn = leadForm.querySelector('button[type="submit"]');
      btn.disabled = true;
      status.textContent = 'Sending…';
      try {
        const fd = new FormData(leadForm);
        const payload = {
          name: fd.get('name'),
          email: fd.get('email'),
          phone: fd.get('phone') || '',
          service: fd.get('service'),
          message: fd.get('message'),
          sourcePage: window.location.pathname || '/',
          utm: 'ai-assistant'
        };
        const res = await fetch('/api/inquiries', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err.error || 'Could not send right now.');
        }
        status.textContent = '✅ Received! Our team will reply via email or WhatsApp shortly.';
        leadForm.reset();
      } catch (err) {
        status.textContent = '⚠️ ' + (err.message || 'Please try WhatsApp (+91 87894 73568).');
      } finally {
        btn.disabled = false;
      }
    });
    messagesEl.appendChild(box);
    scrollBottom();
  }

  function appendBotMessage(reply) {
    const row = document.createElement('div');
    row.className = 'vmc-msg vmc-msg-bot';
    renderFormattedText(row, reply.answer);

    if (reply.links && reply.links.length) {
      const linksWrap = document.createElement('div');
      linksWrap.className = 'vmc-links';
      for (const l of reply.links) {
        const a = document.createElement('a');
        a.href = l.href;
        a.textContent = l.label;
        if (l.external) {
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
        }
        linksWrap.appendChild(a);
      }
      row.appendChild(linksWrap);
    }

    if (reply.chips && reply.chips.length) {
      const chipsWrap = document.createElement('div');
      chipsWrap.className = 'vmc-chips';
      for (const label of reply.chips) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'vmc-chip';
        b.textContent = label;
        b.addEventListener('click', () => handleQuery(label));
        chipsWrap.appendChild(b);
      }
      row.appendChild(chipsWrap);
    }

    messagesEl.appendChild(row);
    scrollBottom();
  }

  function handleQuery(text) {
    const cleanText = String(text || '').trim();
    if (!cleanText) return;
    appendUserMessage(cleanText);

    if (/^send inquiry here$/i.test(cleanText) || /^new client onboarding$/i.test(cleanText)) {
      appendLeadForm();
      return;
    }

    const typing = document.createElement('div');
    typing.className = 'vmc-msg vmc-msg-bot vmc-typing';
    typing.innerHTML = '<span></span><span></span><span></span>';
    messagesEl.appendChild(typing);
    scrollBottom();

    setTimeout(() => {
      typing.remove();
      appendBotMessage(matchAssistantReply(cleanText));
    }, 220);
  }

  function showWelcome() {
    messagesEl.innerHTML = '';
    appendBotMessage({
      answer: `Hi! 👋 I'm the **Vampire Music AI Assistant**.\nAsk me anything about **Music Distribution, Royalties, Caller Tunes, Spotify Meta Ads, YouTube Video Ads**, or **Client Login** — in English or Hinglish!`,
      chips: [
        'Distribution plans & pricing',
        'Spotify Meta Ads plans',
        'YouTube Video Ads',
        '10,000 YouTube views cost?',
        'Caller tune & Content ID',
        'Client login / Contact'
      ]
    });
  }

  function setOpen(open) {
    panel.hidden = !open;
    toggleBtn.setAttribute('aria-expanded', String(open));
    if (open) {
      if (!messagesEl.childElementCount) showWelcome();
      setTimeout(() => input.focus(), 60);
    }
  }

  toggleBtn.addEventListener('click', () => setOpen(panel.hidden));
  closeBtn.addEventListener('click', () => setOpen(false));
  resetBtn.addEventListener('click', () => showWelcome());
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !panel.hidden) setOpen(false);
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const q = input.value.trim();
    if (!q) return;
    input.value = '';
    handleQuery(q);
  });
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountAssistant);
  else mountAssistant();
}
