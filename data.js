/* ================= JulHomes Seed Catalog & Config ================= */

const JUL_CURRENCIES = {
  MYR: { code: 'MYR', symbol: 'RM', rate: 1, name: 'Malaysian Ringgit' },
  USD: { code: 'USD', symbol: '$', rate: 0.225, name: 'US Dollar' },
  SGD: { code: 'SGD', symbol: 'S$', rate: 0.30, name: 'Singapore Dollar' },
  EUR: { code: 'EUR', symbol: '€', rate: 0.205, name: 'Euro' },
  GBP: { code: 'GBP', symbol: '£', rate: 0.175, name: 'British Pound' }
};

const JUL_CATEGORIES = [
  { id: 'All', label: 'All stays', icon: 'grid' },
  { id: 'Beachfront', label: 'Beachfront', icon: 'waves' },
  { id: 'Villas', label: 'Villas', icon: 'villa' },
  { id: 'Pools', label: 'Amazing pools', icon: 'pool' },
  { id: 'Cabins', label: 'Cabins', icon: 'cabin' },
  { id: 'Tropical', label: 'Tropical', icon: 'palm' },
  { id: 'Historic', label: 'Historic', icon: 'arch' },
  { id: 'City Lofts', label: 'City lofts', icon: 'building' },
  { id: 'Countryside', label: 'Countryside', icon: 'hills' },
  { id: 'Luxury', label: 'Luxury', icon: 'sparkle' }
];

const JUL_AMENITIES = [
  { id: 'wifi', label: 'Fast Wi-Fi' },
  { id: 'pool', label: 'Private pool' },
  { id: 'kitchen', label: 'Full kitchen' },
  { id: 'ac', label: 'Air conditioning' },
  { id: 'parking', label: 'Free parking' },
  { id: 'workspace', label: 'Dedicated workspace' },
  { id: 'washer', label: 'Washer & dryer' },
  { id: 'pet', label: 'Pet friendly' },
  { id: 'view', label: 'Scenic terrace' },
  { id: 'checkin', label: 'Self check-in' }
];

const JUL_PRESET_PHOTOS = [
  { src: 'assets/langkawi-villa.jpg', label: 'Oceanfront Villa' },
  { src: 'assets/penang-heritage.jpg', label: 'Heritage Courtyard' },
  { src: 'assets/bali-bamboo.jpg', label: 'Bamboo Retreat' },
  { src: 'assets/alps-cabin.jpg', label: 'Alpine A-Frame' },
  { src: 'assets/phuket-villa.jpg', label: 'Sunset Cliff Villa' },
  { src: 'assets/lisbon-loft.jpg', label: 'Terracotta Loft' },
  { src: 'assets/cameron-cottage.jpg', label: 'Highlands Cottage' }
];

const JUL_REGION_VIEWS = {
  all: { scale: 1, x: 0, y: 0 },
  sea: { scale: 2.35, x: -24, y: -6 },
  malaysia: { scale: 3.1, x: -24.5, y: -8.5 },
  europe: { scale: 2.6, x: 2.5, y: 20 }
};

/* Base prices stored in MYR */
const JUL_SEED_LISTINGS = [
  {
    id: 'jh-langkawi-glass-villa',
    title: 'Oceanfront Glass Pool Villa',
    city: 'Langkawi',
    country: 'Malaysia',
    area: 'Pantai Tengah, Langkawi',
    region: 'sea',
    mapX: 74.5,
    mapY: 56.5,
    categories: ['Beachfront', 'Villas', 'Pools', 'Tropical', 'Luxury'],
    propertyType: 'Entire villa',
    priceMYR: 980,
    cleaningFeeMYR: 160,
    guests: 6,
    bedrooms: 3,
    beds: 4,
    bathrooms: 3,
    rating: 4.96,
    reviewsCount: 148,
    guestFavorite: true,
    superhost: true,
    instantBook: true,
    host: {
      name: 'Nadia Rahman',
      since: '2019',
      responseRate: '100%',
      bio: 'Architect and coastal host sharing sunlit tropical sanctuaries across Langkawi.'
    },
    image: 'assets/langkawi-villa.jpg',
    gallery: [
      { src: 'assets/langkawi-villa.jpg', caption: 'Golden hour infinity pool facing the Andaman karst islands', pos: '50% 50%', zoom: 1 },
      { src: 'assets/langkawi-villa.jpg', caption: 'Sun-drenched teak wood deck & loungers', pos: '20% 72%', zoom: 1.45 },
      { src: 'assets/langkawi-villa.jpg', caption: 'Floor-to-ceiling glass living pavilion', pos: '78% 45%', zoom: 1.45 },
      { src: 'assets/langkawi-villa.jpg', caption: 'Unobstructed emerald sea horizon', pos: '50% 25%', zoom: 1.5 },
      { src: 'assets/langkawi-villa.jpg', caption: 'Private cliffside pool edge at dusk', pos: '62% 65%', zoom: 1.45 }
    ],
    amenities: ['wifi', 'pool', 'kitchen', 'ac', 'parking', 'workspace', 'view', 'checkin'],
    description: 'Wake to sweeping views of turquoise waters and limestone karst islands from this glass-walled sanctuary in Pantai Tengah. Designed with warm Malaysian teak decks, a saltwater infinity pool, and seamless indoor-outdoor living, it is ideal for families or remote creators seeking peaceful golden hours just minutes from Chenang Beach.',
    highlights: [
      { title: 'Guest favorite', desc: 'In the top 5% of homes on JulHomes based on ratings and reliability.' },
      { title: 'Self check-in', desc: 'Check yourself in effortlessly with the smart keypad.' },
      { title: 'Free cancellation', desc: 'Full refund when you cancel up to 5 days before check-in.' }
    ],
    reviews: [
      { author: 'Daniel Tan', date: 'November 2026', rating: 5, text: 'Watching the sunset sink behind the islands from the infinity pool was unforgettable. Spotlessly clean and Nadia sent great local seafood tips.' },
      { author: 'Hannah Brooks', date: 'October 2026', rating: 5, text: 'We stayed 8 nights and worked remotely with zero Wi-Fi hiccups. The weekly stay discount made it amazing value.' }
    ],
    unavailableRanges: []
  },
  {
    id: 'jh-penang-heritage',
    title: 'Restored Peranakan Courtyard Home',
    city: 'George Town',
    country: 'Malaysia',
    area: 'UNESCO Heritage Core, Penang',
    region: 'sea',
    mapX: 73.2,
    mapY: 59.2,
    categories: ['Historic', 'City Lofts', 'Luxury'],
    propertyType: 'Entire heritage house',
    priceMYR: 540,
    cleaningFeeMYR: 95,
    guests: 4,
    bedrooms: 2,
    beds: 2,
    bathrooms: 2,
    rating: 4.92,
    reviewsCount: 214,
    guestFavorite: true,
    superhost: true,
    instantBook: true,
    host: {
      name: 'Wei Ming Lim',
      since: '2018',
      responseRate: '99%',
      bio: 'Heritage conservationist passionate about George Town architecture, coffee roasters, and hawker food.'
    },
    image: 'assets/penang-heritage.jpg',
    gallery: [
      { src: 'assets/penang-heritage.jpg', caption: 'Restored sunlit airwell courtyard with vintage Peranakan tiles', pos: '50% 50%', zoom: 1 },
      { src: 'assets/penang-heritage.jpg', caption: 'Pastel teal timber louvered shutters', pos: '25% 30%', zoom: 1.45 },
      { src: 'assets/penang-heritage.jpg', caption: 'Hand-laid encaustic floor tiles & ferns', pos: '50% 78%', zoom: 1.48 },
      { src: 'assets/penang-heritage.jpg', caption: 'Bright skylight atrium breeze corridor', pos: '75% 35%', zoom: 1.45 }
    ],
    amenities: ['wifi', 'kitchen', 'ac', 'workspace', 'washer', 'checkin'],
    description: 'Step inside a lovingly restored 1920s shophouse tucked on a quiet lane in George Town. Centered around a sunlit open-air courtyard lined with potted ferns and authentic encaustic tiles, you are a short stroll from legendary street food, artisanal cafés, and mural-lined alleys.',
    highlights: [
      { title: 'Walkable historic district', desc: '98% of recent guests gave the location a 5-star rating.' },
      { title: 'Dedicated workspace', desc: 'Quiet upper loft desk with fiber Wi-Fi and natural daylight.' },
      { title: 'Superhost Wei Ming', desc: '8 years hosting with consistently thoughtful welcome guides.' }
    ],
    reviews: [
      { author: 'Mei Ling Ong', date: 'December 2026', rating: 5, text: 'The morning light pouring into the courtyard feels like stepping into a design magazine. Best coffee spot right around the corner.' },
      { author: 'Lucas Meyer', date: 'September 2026', rating: 5, text: 'Quiet at night yet minutes from Armenian Street. Air conditioning works wonderfully after a warm Penang afternoon.' }
    ],
    unavailableRanges: []
  },
  {
    id: 'jh-bali-bamboo',
    title: 'Ubud Bamboo Jungle Retreat',
    city: 'Ubud',
    country: 'Indonesia',
    area: 'Sayan Ridge, Bali',
    region: 'sea',
    mapX: 80.5,
    mapY: 64.5,
    categories: ['Tropical', 'Villas', 'Pools', 'Countryside'],
    propertyType: 'Entire eco villa',
    priceMYR: 820,
    cleaningFeeMYR: 130,
    guests: 4,
    bedrooms: 2,
    beds: 2,
    bathrooms: 2,
    rating: 4.95,
    reviewsCount: 186,
    guestFavorite: true,
    superhost: true,
    instantBook: false,
    host: {
      name: 'Kadek Suryani',
      since: '2020',
      responseRate: '98%',
      bio: 'Local Balinese host crafting slow-living bamboo homes in harmony with Ubud rice terraces.'
    },
    image: 'assets/bali-bamboo.jpg',
    gallery: [
      { src: 'assets/bali-bamboo.jpg', caption: 'Sweeping bamboo architecture overlooking misty rice terraces', pos: '50% 50%', zoom: 1 },
      { src: 'assets/bali-bamboo.jpg', caption: 'Open-air hanging woven lanterns at golden hour', pos: '35% 32%', zoom: 1.45 },
      { src: 'assets/bali-bamboo.jpg', caption: 'Private emerald plunge pool deck', pos: '62% 72%', zoom: 1.5 },
      { src: 'assets/bali-bamboo.jpg', caption: 'Misty jungle canopy horizon', pos: '75% 42%', zoom: 1.48 }
    ],
    amenities: ['wifi', 'pool', 'kitchen', 'parking', 'view', 'checkin', 'pet'],
    description: 'Handcrafted by local artisans from sustainable giant bamboo, this serene open-air retreat floats above the emerald valleys of Sayan Ridge. Swim in your private plunge pool while morning mist drifts past the coconut palms, and enjoy fresh tropical breakfasts arranged by our local team.',
    highlights: [
      { title: 'Iconic architecture', desc: 'Hand-woven bamboo structure featured in regional design journals.' },
      { title: 'Private plunge pool', desc: 'Overlooks untouched rice terraces with total privacy.' },
      { title: 'Flexible stays', desc: 'Discounts automatically applied for weekly & monthly escapes.' }
    ],
    reviews: [
      { author: 'Sophia Patel', date: 'November 2026', rating: 5, text: 'Falling asleep to the sound of cicadas and waking up to misty rice fields was pure magic.' },
      { author: 'Jonas Lind', date: 'October 2026', rating: 5, text: 'Pictures truly do not do the craftsmanship justice. Easily the highlight of our two-week Bali trip.' }
    ],
    unavailableRanges: []
  },
  {
    id: 'jh-alps-cabin',
    title: 'Timber A-Frame Alpine Cabin',
    city: 'Zermatt',
    country: 'Switzerland',
    area: 'Valais Pine Forest, Swiss Alps',
    region: 'europe',
    mapX: 49.5,
    mapY: 27.5,
    categories: ['Cabins', 'Countryside', 'Luxury'],
    propertyType: 'Entire cabin',
    priceMYR: 1350,
    cleaningFeeMYR: 220,
    guests: 5,
    bedrooms: 2,
    beds: 3,
    bathrooms: 2,
    rating: 4.98,
    reviewsCount: 92,
    guestFavorite: true,
    superhost: true,
    instantBook: true,
    host: {
      name: 'Elena Keller',
      since: '2021',
      responseRate: '100%',
      bio: 'Mountain guide and designer hosting warm Nordic-Alpine cabins surrounded by pines.'
    },
    image: 'assets/alps-cabin.jpg',
    gallery: [
      { src: 'assets/alps-cabin.jpg', caption: 'Glowing timber A-frame cabin beneath alpine peaks at dusk', pos: '50% 50%', zoom: 1 },
      { src: 'assets/alps-cabin.jpg', caption: 'Panoramic triangular window lounge', pos: '50% 58%', zoom: 1.55 },
      { src: 'assets/alps-cabin.jpg', caption: 'Snow-dusted pine trees & rugged peaks', pos: '75% 24%', zoom: 1.48 },
      { src: 'assets/alps-cabin.jpg', caption: 'Private wooden veranda deck', pos: '30% 75%', zoom: 1.48 }
    ],
    amenities: ['wifi', 'kitchen', 'parking', 'workspace', 'washer', 'view', 'checkin', 'pet'],
    description: 'Tucked on the edge of a quiet pine clearing with dramatic views of alpine peaks, this architectural A-frame pairs warm Swiss larch timber with radiant floor heating and a soaring glass facade. Ski in winter, hike wildflower ridges in summer, and unwind with cocoa on the cedar deck.',
    highlights: [
      { title: '4.98 star alpine gem', desc: 'Rated spotless and exceptionally cozy by every guest this year.' },
      { title: 'Pet friendly retreat', desc: 'Well-behaved dogs are warmly welcomed with trail maps.' },
      { title: 'Heated gear room', desc: 'Dedicated drying rack for ski boots and hiking layers.' }
    ],
    reviews: [
      { author: 'Claire Moreau', date: 'December 2026', rating: 5, text: 'The glow of the cabin against the twilight peaks looks like a snow globe. Warmest, most peaceful stay we have ever booked.' },
      { author: 'Arif Ismail', date: 'August 2026', rating: 5, text: 'Even in late summer the mountain air is crisp and quiet. Kitchen is stocked with everything for home-cooked dinners.' }
    ],
    unavailableRanges: []
  },
  {
    id: 'jh-phuket-villa',
    title: 'Sunset Infinity Cliff Villa',
    city: 'Kamala',
    country: 'Thailand',
    area: 'Millionaire Mile, Phuket',
    region: 'sea',
    mapX: 72.5,
    mapY: 53.5,
    categories: ['Beachfront', 'Villas', 'Pools', 'Tropical', 'Luxury'],
    propertyType: 'Entire villa',
    priceMYR: 1180,
    cleaningFeeMYR: 190,
    guests: 8,
    bedrooms: 4,
    beds: 5,
    bathrooms: 4,
    rating: 4.94,
    reviewsCount: 112,
    guestFavorite: true,
    superhost: true,
    instantBook: true,
    host: {
      name: 'Somchai Prasert',
      since: '2019',
      responseRate: '99%',
      bio: 'Hospitality curator specializing in west-coast Phuket cliff villas with ocean views.'
    },
    image: 'assets/phuket-villa.jpg',
    gallery: [
      { src: 'assets/phuket-villa.jpg', caption: 'Coral twilight sky reflected in the cliffside infinity pool', pos: '50% 50%', zoom: 1 },
      { src: 'assets/phuket-villa.jpg', caption: 'Shaded outdoor lounge pavilion', pos: '72% 48%', zoom: 1.5 },
      { src: 'assets/phuket-villa.jpg', caption: 'Lit travertine steps along the water edge', pos: '30% 68%', zoom: 1.48 },
      { src: 'assets/phuket-villa.jpg', caption: 'Panoramic Andaman Sea dusk horizon', pos: '45% 22%', zoom: 1.45 }
    ],
    amenities: ['wifi', 'pool', 'kitchen', 'ac', 'parking', 'workspace', 'washer', 'view', 'checkin'],
    description: 'Perched above the calm blue cove of Kamala, this contemporary four-bedroom cliffside residence was designed around uninterrupted Andaman sunsets. Gather beneath the timber-and-concrete pavilion, dine beside warm recessed pool lighting, and enjoy effortless beach access just 6 minutes down the ridge.',
    highlights: [
      { title: 'Group-ready space', desc: 'Comfortably sleeps up to 8 guests with 4 ensuite bedrooms.' },
      { title: 'Unobstructed sunset pool', desc: 'Direct west-facing horizon with dusk lighting along the steps.' },
      { title: 'Instant Book enabled', desc: 'Confirm your exact travel dates right away.' }
    ],
    reviews: [
      { author: 'Rachel Wong', date: 'November 2026', rating: 5, text: 'Celebrated my mother’s birthday here with the whole family. Every single room felt like a private boutique resort.' },
      { author: 'David Kim', date: 'September 2026', rating: 4.9, text: 'Immaculate design and zero noise at night. The sunset colors over the pool were unbelievable.' }
    ],
    unavailableRanges: []
  },
  {
    id: 'jh-lisbon-loft',
    title: 'Sunlit Alfama Terracotta Loft',
    city: 'Lisbon',
    country: 'Portugal',
    area: 'Alfama Old Quarter, Lisbon',
    region: 'europe',
    mapX: 43.2,
    mapY: 31.8,
    categories: ['Historic', 'City Lofts'],
    propertyType: 'Entire loft',
    priceMYR: 610,
    cleaningFeeMYR: 110,
    guests: 3,
    bedrooms: 1,
    beds: 2,
    bathrooms: 1,
    rating: 4.89,
    reviewsCount: 164,
    guestFavorite: false,
    superhost: true,
    instantBook: true,
    host: {
      name: 'Inês Costa',
      since: '2017',
      responseRate: '98%',
      bio: 'Ceramic artist sharing airy rooftop homes overlooking the Tagus River and historic tram lines.'
    },
    image: 'assets/lisbon-loft.jpg',
    gallery: [
      { src: 'assets/lisbon-loft.jpg', caption: 'Golden terrace table overlooking Alfama terracotta roofs & Tagus river', pos: '50% 50%', zoom: 1 },
      { src: 'assets/lisbon-loft.jpg', caption: 'Arched French doors opening onto the balcony', pos: '22% 45%', zoom: 1.5 },
      { src: 'assets/lisbon-loft.jpg', caption: 'Warm linen-draped outdoor breakfast nook', pos: '55% 70%', zoom: 1.48 },
      { src: 'assets/lisbon-loft.jpg', caption: 'Classic Lisbon rooftop skyline view', pos: '74% 38%', zoom: 1.48 }
    ],
    amenities: ['wifi', 'kitchen', 'ac', 'workspace', 'washer', 'view', 'checkin'],
    description: 'Enjoy slow mornings with pastéis de nata on your private terrace while golden light sweeps across Alfama’s iconic terracotta rooftops and the Tagus River. Inside, soaring arched doorways, handmade Portuguese tiles, and a bright writing nook make this loft ideal for both weekend getaways and extended creative stays.',
    highlights: [
      { title: 'Private river-view terrace', desc: 'Ideal for morning espresso or sunset dinners above the rooftops.' },
      { title: 'Steps from Tram 28', desc: 'Explore Baixa, Chiado, and hidden fado taverns on foot.' },
      { title: 'Great for longer stays', desc: 'Full kitchen, washer, and 18% monthly stay savings.' }
    ],
    reviews: [
      { author: 'Tomás Silva', date: 'October 2026', rating: 5, text: 'The terrace alone is worth booking for a week. Bright, romantic, and Inês leaves a wonderful neighborhood map.' },
      { author: 'Sarah Jenkins', date: 'August 2026', rating: 4.8, text: 'Wonderful historic charm with crisp AC and reliable Wi-Fi for remote work.' }
    ],
    unavailableRanges: []
  },
  {
    id: 'jh-cameron-cottage',
    title: 'Misty Tea Valley Cottage',
    city: 'Cameron Highlands',
    country: 'Malaysia',
    area: 'Tanah Rata Ridge, Pahang',
    region: 'sea',
    mapX: 74.8,
    mapY: 61.5,
    categories: ['Cabins', 'Countryside', 'Tropical'],
    propertyType: 'Entire cottage',
    priceMYR: 390,
    cleaningFeeMYR: 75,
    guests: 6,
    bedrooms: 3,
    beds: 4,
    bathrooms: 2,
    rating: 4.91,
    reviewsCount: 129,
    guestFavorite: true,
    superhost: false,
    instantBook: true,
    host: {
      name: 'Farah Aziz',
      since: '2022',
      responseRate: '97%',
      bio: 'Highland gardener hosting cozy stone-and-timber cottages above rolling tea estates.'
    },
    image: 'assets/cameron-cottage.jpg',
    gallery: [
      { src: 'assets/cameron-cottage.jpg', caption: 'Stone cottage perched above misty rolling tea hills', pos: '50% 50%', zoom: 1 },
      { src: 'assets/cameron-cottage.jpg', caption: 'Blooming hydrangea garden terrace', pos: '30% 72%', zoom: 1.48 },
      { src: 'assets/cameron-cottage.jpg', caption: 'Golden morning fog drifting across the valleys', pos: '72% 32%', zoom: 1.45 },
      { src: 'assets/cameron-cottage.jpg', caption: 'Warm timber porch entrance', pos: '35% 42%', zoom: 1.5 }
    ],
    amenities: ['wifi', 'kitchen', 'parking', 'view', 'checkin', 'pet'],
    description: 'Escape the city heat in this storybook timber-and-stone cottage set above the emerald tea plantations of Tanah Rata. Cool highland air (18°C), blooming blue hydrangeas, and sweeping morning fog create an idyllic backdrop for family steamboat nights, board games, and scenic ridge walks.',
    highlights: [
      { title: 'Cool highland climate', desc: 'Crisp mountain air year-round with zero need for air conditioning.' },
      { title: 'Private garden patio', desc: 'Surrounded by hydrangeas with panoramic valley sunrise views.' },
      { title: 'Pet friendly escape', desc: 'Fenced garden terrace welcomes furry companions.' }
    ],
    reviews: [
      { author: 'Aiman Hakim', date: 'December 2026', rating: 5, text: 'Sipping hot Boh tea on the stone patio while fog rolled over the hills was priceless. Great value for 6 people!' },
      { author: 'Priya Nair', date: 'November 2026', rating: 5, text: 'Super cozy beds with thick duvets and spotless kitchenware. Kids loved the garden!' }
    ],
    unavailableRanges: []
  }
];

const JUL_SUGGESTED_DESTINATIONS = [
  { label: 'Langkawi', sub: 'Beachfront glass villas & sunsets', query: 'Langkawi' },
  { label: 'George Town, Penang', sub: 'Heritage shophouses & street food', query: 'Penang' },
  { label: 'Cameron Highlands', sub: 'Cool misty tea valley cottages', query: 'Cameron' },
  { label: 'Ubud, Bali', sub: 'Bamboo jungle sanctuaries', query: 'Bali' },
  { label: 'Phuket, Thailand', sub: 'Cliffside infinity pool villas', query: 'Phuket' },
  { label: 'Zermatt, Swiss Alps', sub: 'Cozy timber mountain A-frames', query: 'Zermatt' },
  { label: 'Lisbon, Portugal', sub: 'Sunlit Alfama rooftop lofts', query: 'Lisbon' }
];
