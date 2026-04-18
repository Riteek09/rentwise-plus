import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const DEMO_USERS = [
  { email: 'maya.chen@rentwiseplus.demo', name: 'Maya Chen', city: 'Williamsburg, Brooklyn', lat: 40.7081, lng: -73.9571, trust: 92, bookings: 47, vp: true, vid: true },
  { email: 'james.okafor@rentwiseplus.demo', name: 'James Okafor', city: 'DUMBO, Brooklyn', lat: 40.7033, lng: -73.9881, trust: 88, bookings: 31, vp: true, vid: true },
  { email: 'sofia.reyes@rentwiseplus.demo', name: 'Sofia Reyes', city: 'Long Island City, Queens', lat: 40.7447, lng: -73.9485, trust: 76, bookings: 18, vp: true, vid: false },
  { email: 'theo.larsen@rentwiseplus.demo', name: 'Theo Larsen', city: 'SoHo, Manhattan', lat: 40.7233, lng: -74.0020, trust: 95, bookings: 62, vp: true, vid: true },
  { email: 'priya.shah@rentwiseplus.demo', name: 'Priya Shah', city: 'Park Slope, Brooklyn', lat: 40.6712, lng: -73.9779, trust: 81, bookings: 22, vp: true, vid: false },
];

const PRODUCTS = [
  { title: 'Sony FX6 Cinema Camera Kit', desc: 'Professional full-frame cinema camera with dual base ISO. Includes 2× 160GB CFexpress, V-Mount plate, and Sony 24-70 GM II lens. Field-tested on three commercial shoots this quarter.', cat: 'cameras', price: 185, val: 7800, demand: 82, dep: 18, owner: 3, imgs: ['photo-1606983340126-99ab4feaa64a','photo-1502920917128-1aa500764cbd'], lat: 40.7233, lng: -74.0020, city: 'SoHo, Manhattan' },
  { title: 'DJI Inspire 3 — 8K Combo', desc: 'Cinema-grade aerial system with 8K full-frame Zenmuse X9-8K Air. Six TB30 batteries, dual remote, ND filter set. Part 107 certification required.', cat: 'drones', price: 340, val: 16500, demand: 68, dep: 22, owner: 0, imgs: ['photo-1473968512647-3e447244af8f','photo-1521405924368-64c5b84bec60'], lat: 40.7081, lng: -73.9571, city: 'Williamsburg, Brooklyn' },
  { title: 'Festool Kapex KS 120 Sliding Miter Saw', desc: 'Best-in-class miter saw with stand and infeed extensions. Dust collection routed cleanly. Perfect for trim, decking, and cabinet work.', cat: 'tools', price: 65, val: 1850, demand: 55, dep: 15, owner: 1, imgs: ['photo-1504148455328-c376907d081c','photo-1572981779307-38b8cabb2407'], lat: 40.7033, lng: -73.9881, city: 'DUMBO, Brooklyn' },
  { title: 'Specialized Stumpjumper EVO Comp', desc: 'Long-travel trail bike, size L. Recently serviced (new pads, fresh suspension service). Helmet and bottle cage included.', cat: 'bikes', price: 75, val: 4200, demand: 71, dep: 20, owner: 2, imgs: ['photo-1485965120184-e220f721d03e','photo-1532298229144-0ec0c57515c7'], lat: 40.7447, lng: -73.9485, city: 'Long Island City, Queens' },
  { title: 'JBL EON ONE MK2 PA System (Pair)', desc: 'Battery-powered column PA, perfect for 100-200 person events. Two units paired, includes wireless mic, cables, and rolling case.', cat: 'audio', price: 95, val: 2400, demand: 88, dep: 18, owner: 4, imgs: ['photo-1493225457124-a3eb161ffa5f','photo-1545454675-3531b543be5d'], lat: 40.6712, lng: -73.9779, city: 'Park Slope, Brooklyn' },
  { title: 'REI Co-op Wonderland 6 Tent + Camp Kit', desc: 'Six-person family tent with footprint. Bundle: two sleeping pads, lantern, two-burner stove, French press. Cleaned and ready.', cat: 'camping', price: 48, val: 950, demand: 62, dep: 20, owner: 0, imgs: ['photo-1504280390367-361c6d9f38f4','photo-1478131143081-80f7f84ca84d'], lat: 40.7081, lng: -73.9571, city: 'Williamsburg, Brooklyn' },
  { title: 'Epson EpiqVision Pro LS800 4K Projector', desc: 'Ultra short-throw 4K laser projector. 4000 lumens, perfect for backyard cinema or pop-up gallery installs. HDMI 2.1 + AirPlay.', cat: 'projectors', price: 110, val: 3200, demand: 58, dep: 20, owner: 3, imgs: ['photo-1478720568477-152d9b164e26','photo-1593784991095-a205069470b6'], lat: 40.7233, lng: -74.0020, city: 'SoHo, Manhattan' },
  { title: 'Hasselblad X2D 100C + 38V Lens', desc: 'Medium format mirrorless, 100MP. Exceptional for architectural and editorial work. Includes two batteries and CFexpress B card.', cat: 'cameras', price: 220, val: 9200, demand: 74, dep: 20, owner: 3, imgs: ['photo-1495707902641-75cac588d2e9','photo-1502982720700-bfff97f2ecac'], lat: 40.7233, lng: -74.0020, city: 'SoHo, Manhattan' },
  { title: 'Weber Genesis II E-335 Grill + Party Kit', desc: 'Three-burner gas grill with sear station. Bundle: 12-piece BBQ tool set, two outdoor folding tables, string lights (50ft).', cat: 'party', price: 55, val: 1400, demand: 79, dep: 18, owner: 4, imgs: ['photo-1555939594-58d7cb561ad1','photo-1530541930197-ff16ac917b0e'], lat: 40.6712, lng: -73.9779, city: 'Park Slope, Brooklyn' },
  { title: 'Burton Custom Snowboard 158 + Bindings', desc: 'All-mountain board, recently waxed and edge-tuned. Burton Cartel X bindings (M/L). Boot rental separate — message me.', cat: 'sports', price: 35, val: 850, demand: 45, dep: 15, owner: 2, imgs: ['photo-1551698618-1dfe5d97d256','photo-1517825738774-7de9363ef735'], lat: 40.7447, lng: -73.9485, city: 'Long Island City, Queens' },
  { title: 'Yamaha P-525 Stage Piano + Stand', desc: '88-key weighted action stage piano. Includes X-stand, sustain pedal, padded gig bag. Great for studio sessions or events.', cat: 'audio', price: 60, val: 1700, demand: 52, dep: 18, owner: 1, imgs: ['photo-1520523839897-bd0b52f945a0','photo-1466428996289-fb355538da1b'], lat: 40.7033, lng: -73.9881, city: 'DUMBO, Brooklyn' },
  { title: 'Patagonia Bivy 2P Tent + Trekking Kit', desc: 'Ultralight 2P tent, 65L pack, two trekking poles, water filter. Perfect for 2-3 day Catskills trip.', cat: 'camping', price: 38, val: 720, demand: 48, dep: 15, owner: 0, imgs: ['photo-1504851149312-7a075b496cc7','photo-1455496231601-e6195da1f841'], lat: 40.7081, lng: -73.9571, city: 'Williamsburg, Brooklyn' },
];

const REVIEWS = [
  'Smooth handoff, gear was exactly as described. Would rent again.',
  'Owner was super responsive and walked me through setup. 10/10.',
  'Equipment was in pristine condition. Easy pickup in the lobby.',
  'Saved my shoot — last-minute booking and they made it work.',
  'Great communication, fair pricing. Highly recommend.',
  'Item performed flawlessly across a 4-day project.',
];

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders });

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    );

    // 1. Create demo users (idempotent: skip if email already exists)
    const userIds: string[] = [];
    for (const u of DEMO_USERS) {
      // Try create
      const { data: created, error: cErr } = await supabase.auth.admin.createUser({
        email: u.email,
        password: 'DemoPass!2024',
        email_confirm: true,
        user_metadata: { display_name: u.name, city: u.city },
      });
      let uid: string | undefined = created?.user?.id;
      if (cErr || !uid) {
        // Look up existing
        const { data: list } = await supabase.auth.admin.listUsers({ page: 1, perPage: 200 });
        uid = list?.users?.find((x) => x.email === u.email)?.id;
      }
      if (!uid) throw new Error(`Could not provision user ${u.email}: ${cErr?.message}`);
      userIds.push(uid);

      // Update profile
      await supabase.from('profiles').update({
        display_name: u.name, city: u.city, latitude: u.lat, longitude: u.lng,
        email_verified: true, phone_verified: u.vp, id_verified: u.vid,
        trust_score: u.trust, completed_bookings_count: u.bookings,
        avatar_url: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(u.name)}&backgroundColor=27272a&textColor=f97316`,
      }).eq('user_id', uid);
    }

    // 2. Wipe existing demo products by these owners, then reseed
    await supabase.from('products').delete().in('owner_id', userIds);

    const productRows = PRODUCTS.map((p) => ({
      owner_id: userIds[p.owner],
      title: p.title, description: p.desc, category: p.cat,
      images: p.imgs.map((id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1200&q=80`),
      city: p.city, latitude: p.lat, longitude: p.lng,
      base_price_per_day: p.price, item_value: p.val,
      deposit_percent: p.dep, demand_score: p.demand,
      trending_score: p.demand >= 75 ? 90 : p.demand >= 60 ? 60 : 20,
      is_active: true,
    }));
    const { data: products, error: pErr } = await supabase.from('products').insert(productRows).select('id, owner_id, base_price_per_day');
    if (pErr) throw pErr;

    // 3. Seed a few completed bookings + reviews for social proof
    const reviewsToInsert: any[] = [];
    const bookingsToInsert: any[] = [];
    for (let i = 0; i < (products?.length ?? 0); i += 2) {
      const prod = products![i];
      const renterIdx = (i + 2) % userIds.length;
      const renter = userIds[renterIdx];
      if (renter === prod.owner_id) continue;

      const start = new Date(); start.setDate(start.getDate() - 30 - i * 3);
      const end = new Date(start); end.setDate(end.getDate() + 2);
      const days = 3;
      const base = Number(prod.base_price_per_day) * days;
      const total = base * 1.07;

      const { data: bk } = await supabase.from('bookings').insert({
        product_id: prod.id, renter_id: renter, owner_id: prod.owner_id,
        start_date: start.toISOString().slice(0, 10),
        end_date: end.toISOString().slice(0, 10),
        duration_days: days,
        base_amount: base, total_amount: total,
        deposit_amount: base * 0.4, risk_level: 'low',
        current_status: 'completed',
        status_history: [
          { status: 'pending', at: new Date(start.getTime() - 86400000 * 2).toISOString() },
          { status: 'approved', at: new Date(start.getTime() - 86400000).toISOString() },
          { status: 'active', at: start.toISOString() },
          { status: 'completed', at: end.toISOString() },
        ],
        pricing_breakdown: { base, discount: 0, surge: 0, fee: base * 0.07, total },
      }).select('id').single();

      if (bk) {
        reviewsToInsert.push({
          booking_id: bk.id, product_id: prod.id,
          reviewer_id: renter, reviewee_id: prod.owner_id,
          rating: 4 + (i % 2),
          comment: REVIEWS[i % REVIEWS.length],
        });
      }
    }
    if (reviewsToInsert.length) await supabase.from('reviews').insert(reviewsToInsert);

    return new Response(JSON.stringify({
      ok: true,
      users_created: userIds.length,
      products_created: products?.length ?? 0,
      reviews_created: reviewsToInsert.length,
    }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  } catch (e: any) {
    return new Response(JSON.stringify({ ok: false, error: e.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
