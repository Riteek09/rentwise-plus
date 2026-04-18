// Demo profile/product fixtures used by the seed edge function and for fallback display.
// Coordinates are around Brooklyn / Manhattan / Queens for hyperlocal feel.

export const DEMO_USERS = [
  { email: 'maya.chen@rentwiseplus.demo', name: 'Maya Chen', city: 'Williamsburg, Brooklyn', lat: 40.7081, lng: -73.9571, trust: 92, bookings: 47, verified: { email: true, phone: true, id: true } },
  { email: 'james.okafor@rentwiseplus.demo', name: 'James Okafor', city: 'DUMBO, Brooklyn', lat: 40.7033, lng: -73.9881, trust: 88, bookings: 31, verified: { email: true, phone: true, id: true } },
  { email: 'sofia.reyes@rentwiseplus.demo', name: 'Sofia Reyes', city: 'Long Island City, Queens', lat: 40.7447, lng: -73.9485, trust: 76, bookings: 18, verified: { email: true, phone: true, id: false } },
  { email: 'theo.larsen@rentwiseplus.demo', name: 'Theo Larsen', city: 'SoHo, Manhattan', lat: 40.7233, lng: -74.0020, trust: 95, bookings: 62, verified: { email: true, phone: true, id: true } },
  { email: 'priya.shah@rentwiseplus.demo', name: 'Priya Shah', city: 'Park Slope, Brooklyn', lat: 40.6712, lng: -73.9779, trust: 81, bookings: 22, verified: { email: true, phone: true, id: false } },
];

export const DEMO_PRODUCTS = [
  {
    title: 'Sony FX6 Cinema Camera Kit',
    description: 'Professional full-frame cinema camera with dual base ISO. Includes 2× 160GB CFexpress, V-Mount plate, and Sony 24-70 GM II lens. Field-tested on three commercial shoots this quarter.',
    category: 'cameras', basePrice: 185, itemValue: 7800, demand: 82, deposit: 18, ownerEmail: 'theo.larsen@rentwiseplus.demo',
    images: ['photo-1606983340126-99ab4feaa64a', 'photo-1502920917128-1aa500764cbd'],
  },
  {
    title: 'DJI Inspire 3 — 8K Combo',
    description: 'Cinema-grade aerial system with 8K full-frame Zenmuse X9-8K Air. Six TB30 batteries, dual remote, ND filter set. Part 107 certification required.',
    category: 'drones', basePrice: 340, itemValue: 16500, demand: 68, deposit: 22, ownerEmail: 'maya.chen@rentwiseplus.demo',
    images: ['photo-1473968512647-3e447244af8f', 'photo-1521405924368-64c5b84bec60'],
  },
  {
    title: 'Festool Kapex KS 120 Sliding Miter Saw',
    description: 'Best-in-class miter saw with stand and infeed extensions. Dust collection routed cleanly. Perfect for trim, decking, and cabinet work.',
    category: 'tools', basePrice: 65, itemValue: 1850, demand: 55, deposit: 15, ownerEmail: 'james.okafor@rentwiseplus.demo',
    images: ['photo-1504148455328-c376907d081c', 'photo-1572981779307-38b8cabb2407'],
  },
  {
    title: 'Specialized Stumpjumper EVO Comp',
    description: 'Long-travel trail bike, size L. Recently serviced (new pads, fresh suspension service). Helmet and bottle cage included.',
    category: 'bikes', basePrice: 75, itemValue: 4200, demand: 71, deposit: 20, ownerEmail: 'sofia.reyes@rentwiseplus.demo',
    images: ['photo-1485965120184-e220f721d03e', 'photo-1532298229144-0ec0c57515c7'],
  },
  {
    title: 'JBL EON ONE MK2 PA System (Pair)',
    description: 'Battery-powered column PA, perfect for 100-200 person events. Two units paired, includes wireless mic, cables, and rolling case.',
    category: 'audio', basePrice: 95, itemValue: 2400, demand: 88, deposit: 18, ownerEmail: 'priya.shah@rentwiseplus.demo',
    images: ['photo-1493225457124-a3eb161ffa5f', 'photo-1545454675-3531b543be5d'],
  },
  {
    title: 'REI Co-op Wonderland 6 Tent + Camp Kit',
    description: 'Six-person family tent with footprint. Bundle: two sleeping pads, lantern, two-burner stove, French press. Cleaned and ready.',
    category: 'camping', basePrice: 48, itemValue: 950, demand: 62, deposit: 20, ownerEmail: 'maya.chen@rentwiseplus.demo',
    images: ['photo-1504280390367-361c6d9f38f4', 'photo-1478131143081-80f7f84ca84d'],
  },
  {
    title: 'Epson EpiqVision Pro LS800 4K Projector',
    description: 'Ultra short-throw 4K laser projector. 4000 lumens, perfect for backyard cinema or pop-up gallery installs. HDMI 2.1 + AirPlay.',
    category: 'projectors', basePrice: 110, itemValue: 3200, demand: 58, deposit: 20, ownerEmail: 'theo.larsen@rentwiseplus.demo',
    images: ['photo-1478720568477-152d9b164e26', 'photo-1593784991095-a205069470b6'],
  },
  {
    title: 'Hasselblad X2D 100C + 38V Lens',
    description: 'Medium format mirrorless, 100MP. Exceptional for architectural and editorial work. Includes two batteries and CFexpress B card.',
    category: 'cameras', basePrice: 220, itemValue: 9200, demand: 74, deposit: 20, ownerEmail: 'theo.larsen@rentwiseplus.demo',
    images: ['photo-1495707902641-75cac588d2e9', 'photo-1502982720700-bfff97f2ecac'],
  },
  {
    title: 'Weber Genesis II E-335 Grill + Party Kit',
    description: 'Three-burner gas grill with sear station. Bundle: 12-piece BBQ tool set, two outdoor folding tables, string lights (50ft).',
    category: 'party', basePrice: 55, itemValue: 1400, demand: 79, deposit: 18, ownerEmail: 'priya.shah@rentwiseplus.demo',
    images: ['photo-1555939594-58d7cb561ad1', 'photo-1530541930197-ff16ac917b0e'],
  },
  {
    title: 'Burton Custom Snowboard 158 + Bindings',
    description: 'All-mountain board, recently waxed and edge-tuned. Burton Cartel X bindings (M/L). Boot rental separate — message me.',
    category: 'sports', basePrice: 35, itemValue: 850, demand: 45, deposit: 15, ownerEmail: 'sofia.reyes@rentwiseplus.demo',
    images: ['photo-1551698618-1dfe5d97d256', 'photo-1517825738774-7de9363ef735'],
  },
  {
    title: 'Yamaha P-525 Stage Piano + Stand',
    description: '88-key weighted action stage piano. Includes X-stand, sustain pedal, padded gig bag. Great for studio sessions or events.',
    category: 'audio', basePrice: 60, itemValue: 1700, demand: 52, deposit: 18, ownerEmail: 'james.okafor@rentwiseplus.demo',
    images: ['photo-1520523839897-bd0b52f945a0', 'photo-1466428996289-fb355538da1b'],
  },
  {
    title: 'Patagonia Bivy 2-Person Tent + Trekking Kit',
    description: 'Ultralight 2P tent, 65L pack, two trekking poles, water filter. Perfect for 2-3 day Catskills trip.',
    category: 'camping', basePrice: 38, itemValue: 720, demand: 48, deposit: 15, ownerEmail: 'maya.chen@rentwiseplus.demo',
    images: ['photo-1504851149312-7a075b496cc7', 'photo-1455496231601-e6195da1f841'],
  },
];

// Convert unsplash photo IDs into full URLs
export const imgUrl = (id: string, w = 800) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;
