import { RewardItem } from '../types';

export const initialRewards: RewardItem[] = [
  {
    id: 'rew-1',
    name: 'Eco Insulated Copper-Steel Bottle (750ml)',
    category: 'Eco Products',
    description: 'Double-walled vacuum insulated bottle featuring an Ayurvedic pure copper inner lining and a rugged brushed 304 food-grade stainless steel exterior. Keeps beverages iced cold for 24 hours or piping hot for 12 hours without any condensation.\n\n🔄 30-DAY ZERO-CARBON RETURN POLICY: If you are not 100% satisfied or if any manufacturing imperfection is detected, return within 30 days for an instant 100% GreenPoints refund directly to your wallet. Includes complimentary reverse courier pickup using an electric delivery fleet and a pre-printed biodegradable return mailer. Lifetime takeback recycling credit: +150 GP.',
    gpPrice: 500,
    stock: 45,
    rating: 4.9,
    reviewsCount: 128,
    image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=1200&q=85',
    galleryImages: [
      'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=1200&q=85',
      'https://images.unsplash.com/photo-1589365278144-c9e705f843ba?auto=format&fit=crop&w=1200&q=85',
      'https://images.unsplash.com/photo-1570824104453-508955ab713e?auto=format&fit=crop&w=1200&q=85'
    ],
    sponsor: 'Tattva Living India',
    tag: 'Bestseller',
    featured: true,
    materials: '90% Recycled 304 Food-Grade Stainless Steel, Natural Ayurvedic Copper Interior, BPA-Free Medical Silicone Hermetic Seal',
    dimensions: '27.5 cm (H) × 7.2 cm (Dia) • Weight: 340g • Capacity: 750ml',
    packaging: '100% Post-Consumer Recycled Unbleached Kraft Box, Printed with Non-Toxic Soy Inks, Zero Single-Use Plastic',
    ecoCertifications: ['BPA & Phthalate Free', 'FDA Food-Contact Approved', 'Climate Neutral Certified', 'Make in India Certified'],
    carbonOffsetKg: 14.2,
    warrantyPeriod: '1-Year Comprehensive Thermal Insulation & Seal Warranty',
    returnWindowDays: 30,
    returnPolicy: '30-Day Hassle-Free Return Guarantee: Full 100% GreenPoints refund to your wallet within 2 hours of reverse pickup. Free doorstep return courier via zero-emission EV fleet.',
    reviews: [
      {
        id: 'rev-101',
        userName: 'Pooja Sundaram',
        rating: 5,
        date: '2026-08-28',
        comment: 'The copper lining gives the water a remarkably fresh Ayurvedic taste! Keeps water chilled even in 38°C heat. Build quality is exceptional.',
        verifiedBuyer: true
      },
      {
        id: 'rev-102',
        userName: 'Vikram Joshi',
        rating: 5,
        date: '2026-08-15',
        comment: 'Replaced all plastic bottles in my backpack. Truly leakproof and zero condensation. Loved the plastic-free compostable kraft packaging.',
        verifiedBuyer: true
      }
    ]
  },
  {
    id: 'rew-2',
    name: 'Ayurvedic Krishna Tulsi & Neem Herb Germination Kit',
    category: 'Plant Kits',
    description: 'Complete home herbal gardening kit equipped with organic Krishna Tulsi, wild Neem, and Coriander heirloom seeds, compressed expandable cocopeat discs, and biodegradable terracotta seedling planters. Designed for sunny kitchen sills and balconies.\n\n🔄 30-DAY SEED GERMINATION & RETURN GUARANTEE: We guarantee a 95%+ germination rate. If your seeds do not sprout within 21 days or if your kit arrives damaged, we offer an instant replacement kit or a 100% GreenPoints refund—no questions asked. Packaging is 100% compostable.',
    gpPrice: 350,
    stock: 30,
    rating: 4.8,
    reviewsCount: 94,
    image: 'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=1200&q=85',
    galleryImages: [
      'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=1200&q=85',
      'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=1200&q=85',
      'https://images.unsplash.com/photo-1463936575829-25148e1db1b8?auto=format&fit=crop&w=1200&q=85'
    ],
    sponsor: 'VedicGreens Bengaluru',
    tag: 'High Oxygen',
    featured: true,
    materials: 'Natural Coconut Coir Discs, Fired Terracotta Planter Pots, Certified Non-GMO Open-Pollinated Heirloom Seeds, Organic Vermicompost',
    dimensions: 'Kit Box: 22 cm × 16 cm × 9 cm • Total Weight: 520g',
    packaging: '100% Compostable Corrugated Kraft Box with Water-Soluble Plant Seed Labels',
    ecoCertifications: ['NPOP Organic Certified', 'Non-GMO Verified', '100% Biodegradable & Peat-Free'],
    carbonOffsetKg: 8.5,
    warrantyPeriod: '95% Sprout Guarantee / 30-Day Full Replacement',
    returnWindowDays: 30,
    returnPolicy: '30-Day Sprout & Replacement Guarantee: If sprouts do not germinate within 21 days under standard watering, claim a free seed pack or 100% GP refund.',
    reviews: [
      {
        id: 'rev-201',
        userName: 'Deepa Hegde',
        rating: 5,
        date: '2026-09-02',
        comment: 'Krishna Tulsi sprouted in just 5 days! The terracotta pots look rustic and gorgeous on my Indiranagar apartment balcony.',
        verifiedBuyer: true
      }
    ]
  },
  {
    id: 'rew-3',
    name: 'Handcrafted Assam Bamboo Cutlery & Straw Travel Set',
    category: 'Reusable Products',
    description: 'Ultra-portable dining set handcrafted by tribal artisans in Assam from sustainably harvested moso bamboo. Includes a hand-carved fork, spoon, serrated dining knife, curved drinking straw, and a natural coconut coir wire cleaning brush enclosed in a handwoven Khadi pouch.\n\n🔄 30-DAY ECO RETURN POLICY: Return within 30 days if unused or if any splinter/finish defect exists for a 100% GreenPoints refund. Returned pouches are sanitized and upcycled, or zero-carbon recycled. 100% plastic-free guarantee.',
    gpPrice: 200,
    stock: 120,
    rating: 4.7,
    reviewsCount: 215,
    image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=1200&q=85',
    galleryImages: [
      'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=1200&q=85',
      'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=1200&q=85',
      'https://images.unsplash.com/photo-1584269600464-37b1b58a9fe7?auto=format&fit=crop&w=1200&q=85'
    ],
    sponsor: 'BambooCrafts Tripura',
    tag: 'Zero-Waste',
    featured: false,
    materials: '100% Organic Assam Moso Bamboo, Natural Food-Grade Plant Wax Polish, Unbleached Khadi Cotton Roll-Up Pouch, Coconut Fiber Bristles',
    dimensions: 'Pouch: 21 cm × 6 cm (rolled) • Weight: 85g',
    packaging: 'Recycled Seed-Embedded Paper Sleeve that can be planted in soil to grow wildflowers',
    ecoCertifications: ['FSC Certified Bamboo 100%', 'Plastic-Free Trustmark', 'Fair Trade Certified Artisan Craft'],
    carbonOffsetKg: 5.6,
    warrantyPeriod: '6-Month Artisan Craftsmanship Guarantee',
    returnWindowDays: 30,
    returnPolicy: '30-Day Zero-Risk Return: Full 100% GP refund if item does not match expectations. Free reverse pickup in eco-friendly return sleeve.',
    reviews: [
      {
        id: 'rev-301',
        userName: 'Kavita Menon',
        rating: 5,
        date: '2026-08-30',
        comment: 'I carry this in my handbag everywhere. Solved the problem of cheap plastic spoons at office lunch and street chaat. Beautiful finish!',
        verifiedBuyer: true
      }
    ]
  },
  {
    id: 'rew-4',
    name: '₹500 FabIndia Sustainable Lifestyle Voucher',
    category: 'Coupons',
    description: 'Instant digital gift voucher redeemable across all 350+ FabIndia stores nationwide or online at fabindia.com. Applicable to handloom Khadi garments, organic Ayurvedic personal care, artisanal ceramics, and chemical-free whole foods.\n\n🔄 30-DAY UNREDEEMED VOUCHER CANCELLATION & RETURN: If unused, cancel within 30 days directly from your GreenPoints dashboard for an automatic 100% GP refund back into your wallet. 12-month validity from issue date.',
    gpPrice: 250,
    stock: 80,
    rating: 4.9,
    reviewsCount: 340,
    image: 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=1200&q=85',
    galleryImages: [
      'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=1200&q=85',
      'https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?auto=format&fit=crop&w=1200&q=85',
      'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1200&q=85'
    ],
    sponsor: 'FabIndia Sustainable Alliance',
    tag: 'Instant Digital',
    featured: true,
    materials: 'Digital E-Voucher with 16-Digit Alphanumeric Code and Dynamic Security PIN',
    dimensions: 'Instant In-App Barcode & Printable SMS/Email Voucher',
    packaging: '100% Zero-Carbon Electronic Delivery to App Wallet',
    ecoCertifications: ['Certified Handloom Mark Supporter', 'Organic Cotton Alliance Partner'],
    carbonOffsetKg: 3.2,
    warrantyPeriod: '12 Months Redemption Validity',
    returnWindowDays: 30,
    returnPolicy: '30-Day Instant Digital Refund: If voucher is unredeemed, click \'Return Voucher\' in your wallet for immediate 100% GP credit.',
    reviews: [
      {
        id: 'rev-401',
        userName: 'Ananya Sharma',
        rating: 5,
        date: '2026-09-05',
        comment: 'Redeemed at the Indiranagar FabIndia store without any hiccups. Cashier scanned the barcode directly from the GreenPoints app!',
        verifiedBuyer: true
      }
    ]
  },
  {
    id: 'rew-5',
    name: 'SuryaPulse 10,000mAh Dual-Port Solar Power Bank',
    category: 'Eco Products',
    description: 'Rugged outdoor power bank equipped with a high-efficiency monocrystalline silicon solar panel, 18W USB-C Power Delivery, and dual USB-A quick-charge ports. Encased in shockproof recycled ABS with an integrated high-lumen emergency LED flashlight.\n\n🔄 30-DAY MONEY-BACK & RETURN GUARANTEE: Test charging performance for 30 days. If the unit fails to hold capacity or fails your expectations, return for an immediate 100% GreenPoints refund. Includes 1-Year manufacturer replacement warranty.',
    gpPrice: 1200,
    stock: 15,
    rating: 4.9,
    reviewsCount: 62,
    image: 'https://images.unsplash.com/photo-1620714223084-8fcacc6dfd8d?auto=format&fit=crop&w=1200&q=85',
    galleryImages: [
      'https://images.unsplash.com/photo-1620714223084-8fcacc6dfd8d?auto=format&fit=crop&w=1200&q=85',
      'https://images.unsplash.com/photo-1526738549149-8e07eca6c147?auto=format&fit=crop&w=1200&q=85',
      'https://images.unsplash.com/photo-1510312305653-8ed496efae75?auto=format&fit=crop&w=1200&q=85'
    ],
    sponsor: 'SuryaVibe CleanTech',
    tag: 'Premium Solar',
    featured: true,
    materials: 'Grade-A Li-Polymer Battery Cells, 22% Monocrystalline Solar Photovoltaic Cell, Recycled Polycarbonate Shock Shell',
    dimensions: '14.8 cm × 7.6 cm × 1.8 cm • Weight: 260g • Capacity: 10,000mAh (37Wh)',
    packaging: 'Unbleached Recycled Kraft Gift Box with Braided Hemp Cord & Soy Printing',
    ecoCertifications: ['CE & RoHS Certified', 'BIS Indian Standard Approved', 'UL 2054 Battery Safety Standard'],
    carbonOffsetKg: 28.4,
    warrantyPeriod: '1-Year Comprehensive Replacement Warranty',
    returnWindowDays: 30,
    returnPolicy: '30-Day Hassle-Free Electronics Return: Full 100% GP refund if dissatisfied. Doorstep return pickup via electric courier.',
    reviews: [
      {
        id: 'rev-501',
        userName: 'Rohan Mehra',
        rating: 5,
        date: '2026-08-19',
        comment: 'Took this on a 4-day Western Ghats trek. Left it clipped to my backpack during the day and charged my iPhone 15 fully twice. Fantastic rugged unit.',
        verifiedBuyer: true
      }
    ]
  },
  {
    id: 'rew-6',
    name: 'KVIC Khadi Handspun Organic Cotton Shopping Tote',
    category: 'Reusable Products',
    description: 'Heavy-duty handwoven Khadi cotton canvas shopping tote bag certified by the Khadi Village Industries Commission (KVIC). Features reinforced box-stitched shoulder handles, a concealed internal zipped coin pocket, and a structured flat gusset capable of holding up to 18kg of groceries.\n\n🔄 30-DAY REPLACEMENT & RETURN POLICY: If any seam comes loose or if fabric shrinkage exceeds 3% on first cold wash, claim an instant replacement or 100% GreenPoints refund. Washable and built for 5+ years of continuous daily market use.',
    gpPrice: 150,
    stock: 200,
    rating: 4.6,
    reviewsCount: 180,
    image: 'https://images.unsplash.com/photo-1597484661643-2f5fef640dd1?auto=format&fit=crop&w=1200&q=85',
    galleryImages: [
      'https://images.unsplash.com/photo-1597484661643-2f5fef640dd1?auto=format&fit=crop&w=1200&q=85',
      'https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?auto=format&fit=crop&w=1200&q=85',
      'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=1200&q=85'
    ],
    sponsor: 'Gramodyog Khadi India',
    tag: 'Daily Essential',
    featured: false,
    materials: '100% Certified Handspun Raw Indian Khadi Cotton (400 GSM heavy-weight canvas), Azo-Free Natural Indigo / Herbal Dyes',
    dimensions: '42 cm (H) × 38 cm (W) × 12 cm (Gusset) • Handle Drop: 28 cm • Load: 18 kg',
    packaging: 'Folded in Recycled Paper Band with Artisan QR Traceability Story',
    ecoCertifications: ['KVIC Certified Khadi', 'GOTS Organic Cotton Standard', 'Zero-Chemical Bleach Mark'],
    carbonOffsetKg: 6.8,
    warrantyPeriod: '1-Year Stitch & Seam Integrity Guarantee',
    returnWindowDays: 30,
    returnPolicy: '30-Day Zero-Plastic Return: 100% GP refund within 24 hours of initiating return request. Free doorstep pickup.',
    reviews: [
      {
        id: 'rev-601',
        userName: 'Sangeeta Pillai',
        rating: 5,
        date: '2026-08-22',
        comment: 'Very thick durable canvas. Carries heavy vegetables, milk packets, and melon without straining shoulders. A genuine staple.',
        verifiedBuyer: true
      }
    ]
  },
  {
    id: 'rew-7',
    name: '1-Month Namma Metro / DMRC Unlimited Green Pass',
    category: 'Digital Rewards',
    description: 'Subsidized monthly transit pass providing unlimited electric train rides across metropolitan transit networks. Designed in collaboration with urban transit corporations to accelerate the shift away from fossil-fueled personal vehicles.\n\n🔄 30-DAY ACTIVATION GUARANTEE: Activate pass within 30 days of redemption. If your smartcard transit integration fails or if you relocate before activating, receive an instant 100% GreenPoints refund.',
    gpPrice: 1800,
    stock: 25,
    rating: 5.0,
    reviewsCount: 88,
    image: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=1200&q=85',
    galleryImages: [
      'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=1200&q=85',
      'https://images.unsplash.com/photo-1517649763962-0c623266ddc0?auto=format&fit=crop&w=1200&q=85',
      'https://images.unsplash.com/photo-1474487548417-781cb71495f3?auto=format&fit=crop&w=1200&q=85'
    ],
    sponsor: 'Urban Rail Mobility Corporation',
    tag: 'Highest Impact',
    featured: true,
    materials: 'Contactless NFC Transit Token / QR-Code Pass Integrated with Metro Gateways',
    dimensions: 'Stored digitally in GreenPoints Wallet & synced with NCMC Transit Card',
    packaging: '100% Digital Zero-Emission Cardless Delivery',
    ecoCertifications: ['Clean Urban Mobility Award 2026', 'Zero Direct Tailpipe Emissions'],
    carbonOffsetKg: 64.0,
    warrantyPeriod: '30 Days from First Metro Gate Tap',
    returnWindowDays: 30,
    returnPolicy: '30-Day Unactivated Pass Refund: If not yet swiped at any metro turnstile, claim a 100% GP refund anytime within 30 days.',
    reviews: [
      {
        id: 'rev-701',
        userName: 'Arjun Nambiar',
        rating: 5,
        date: '2026-09-01',
        comment: 'Saved me over ₹2,400 on my daily Indiranagar to Whitefield commute! The GreenPoints integration with my metro card was seamless.',
        verifiedBuyer: true
      }
    ]
  },
  {
    id: 'rew-8',
    name: 'Native Wildflower Seed Bombs (Set of 12 Clay Spheres)',
    category: 'Plant Kits',
    description: 'Hand-rolled clay seed spheres embedded with drought-tolerant indigenous Indian pollinators including Marigold, Butterfly Pea (Aparajita), Cosmos, and Indian Basil. Designed for guerrilla urban rewilding—simply toss onto vacant plots, roadside patches, or garden beds.\n\n🔄 30-DAY VIABILITY & SPROUT GUARANTEE: We test seed germination monthly. If your seed bombs fail to sprout after monsoon showers, we ship a fresh set of 12 or issue an immediate 100% GreenPoints refund.',
    gpPrice: 180,
    stock: 95,
    rating: 4.8,
    reviewsCount: 112,
    image: 'https://images.unsplash.com/photo-1463936575829-25148e1db1b8?auto=format&fit=crop&w=1200&q=85',
    galleryImages: [
      'https://images.unsplash.com/photo-1463936575829-25148e1db1b8?auto=format&fit=crop&w=1200&q=85',
      'https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?auto=format&fit=crop&w=1200&q=85',
      'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=1200&q=85'
    ],
    sponsor: 'Prakriti Urban Rewilding',
    tag: 'Rewilding',
    featured: false,
    materials: 'Native Red Soil Clay, Organic Biochar Compost, 6 Indigenous Wildflower Species Seeds, Natural Chili Powder Repellent (guards against ants)',
    dimensions: '12 Spheres (approx 2.5 cm Dia each) • Total Weight: 240g',
    packaging: 'Handmade Recycled Jute Burlap Drawstring Bag with Seed Care Guide',
    ecoCertifications: ['100% Native Indian Species', 'Zero Pesticide / Chemical Free', 'Biodiversity Booster'],
    carbonOffsetKg: 7.2,
    warrantyPeriod: '90-Day Seed Viability Guarantee',
    returnWindowDays: 30,
    returnPolicy: '30-Day Freshness Guarantee: If received damaged or broken, get a replacement pouch or 100% GP refund immediately.',
    reviews: [
      {
        id: 'rev-801',
        userName: 'Tanvi Sen',
        rating: 5,
        date: '2026-08-25',
        comment: 'Tossed these around our apartment boundary wall before the July rains. We now have a glorious yellow marigold and purple aparajita patch!',
        verifiedBuyer: true
      }
    ]
  },
  {
    id: 'rew-9',
    name: 'Recycled Ocean PET Daily Laptop Backpack 24L',
    category: 'Eco Products',
    description: 'High-performance water-resistant commuter backpack woven from 38 post-consumer ocean-bound plastic bottles collected along Indian coastlines. Features an ergonomic padded 16-inch laptop compartment, hidden anti-theft passport pocket, luggage pass-through strap, and water-repellent zippers.\n\n🔄 30-DAY NO-QUESTIONS-ASKED RETURN POLICY: Test wear the bag for 30 days. If the fit, storage, or comfort is not ideal, return for a 100% GreenPoints refund directly to your wallet. Free doorstep EV reverse courier provided. Backed by a 2-Year structural warranty.',
    gpPrice: 1450,
    stock: 22,
    rating: 4.9,
    reviewsCount: 89,
    image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=1200&q=85',
    galleryImages: [
      'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=1200&q=85',
      'https://images.unsplash.com/photo-1581605405669-fcdf81165afa?auto=format&fit=crop&w=1200&q=85',
      'https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?auto=format&fit=crop&w=1200&q=85'
    ],
    sponsor: 'SagarCrafts Mumbai',
    tag: 'Ocean Bound',
    featured: true,
    materials: '100% Certified Recycled Ocean PET 900D Fabric, Recycled Zinc Alloy Pullers, Plant-Based DWR Water-Repellent Coating',
    dimensions: '46 cm (H) × 31 cm (W) × 16 cm (D) • Weight: 740g • Volume: 24 Liters',
    packaging: 'Shipped in a 100% Soluble Cassava Starch Protective Bag inside Recycled Cardboard Box',
    ecoCertifications: ['Global Recycled Standard (GRS) Certified', 'Ocean-Bound Plastic Certified', 'OEKO-TEX 100 Safe'],
    carbonOffsetKg: 31.5,
    warrantyPeriod: '2-Year Comprehensive Structural & Zipper Warranty',
    returnWindowDays: 30,
    returnPolicy: '30-Day Risk-Free Return Guarantee: Full 100% GP refund within 2 hours of electric courier reverse pickup.',
    reviews: [
      {
        id: 'rev-901',
        userName: 'Siddharth Rao',
        rating: 5,
        date: '2026-08-20',
        comment: 'Mind-blowing quality! The fabric feels as premium as Cordura or Tumi, but knowing it kept 38 plastic bottles out of the ocean feels wonderful.',
        verifiedBuyer: true
      }
    ]
  },
  {
    id: 'rew-10',
    name: 'Food-Grade Stainless Steel Bento Tiffin with Natural Bamboo Lid',
    category: 'Reusable Products',
    description: 'Leakproof dual-tier traditional Indian bento lunch box made from heavy gauge 304 food-grade stainless steel with a natural antibacterial bamboo lid that doubles as a chopping and serving board. Equipped with removable silicone dividers and an elastic woven retention strap.\n\n🔄 30-DAY ECO RETURN GUARANTEE: If any seal leak or fit issue occurs, return within 30 days for an instant replacement or 100% GreenPoints refund. Includes free electric reverse shipping and zero penalty.',
    gpPrice: 480,
    stock: 60,
    rating: 4.8,
    reviewsCount: 118,
    image: 'https://images.unsplash.com/photo-1543083477-4f785aeafaa9?auto=format&fit=crop&w=1200&q=85',
    galleryImages: [
      'https://images.unsplash.com/photo-1543083477-4f785aeafaa9?auto=format&fit=crop&w=1200&q=85',
      'https://images.unsplash.com/photo-1584269600464-37b1b58a9fe7?auto=format&fit=crop&w=1200&q=85',
      'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=1200&q=85'
    ],
    sponsor: 'TiffinBox Co Pune',
    tag: 'Plastic-Free',
    featured: false,
    materials: 'Rust-Proof 304 Food-Grade Stainless Steel (Dishwasher Safe), Natural FSC Bamboo Cutting Lid, Platinum-Cured Food Silicone Gaskets',
    dimensions: '19.5 cm × 12 cm × 9 cm • Total Capacity: 1200ml (600ml per tier) • Weight: 480g',
    packaging: 'Recycled Unbleached Kraft Box with Soy-Ink User Manual',
    ecoCertifications: ['BPA, PVC & Lead Free', 'FDA & LFGB Food Safety Tested', 'FSC-Certified Bamboo'],
    carbonOffsetKg: 12.0,
    warrantyPeriod: 'Lifetime Rust & Body Integrity Warranty',
    returnWindowDays: 30,
    returnPolicy: '30-Day Hassle-Free Return: 100% GP refund within 24 hours. Pre-paid eco return envelope provided.',
    reviews: [
      {
        id: 'rev-1001',
        userName: 'Meera Deshmukh',
        rating: 5,
        date: '2026-08-14',
        comment: 'Completely leakproof for dal and curries! The bamboo lid acting as a bread board in office is pure genius.',
        verifiedBuyer: true
      }
    ]
  },
  {
    id: 'rew-11',
    name: 'Organic Beeswax & Jojoba Reusable Food Wraps (Pack of 3)',
    category: 'Reusable Products',
    description: 'Zero-waste alternative to cling wrap and aluminum foil. Handcrafted from GOTS-certified organic cotton muslin infused with pure Himalayan beeswax, cold-pressed jojoba oil, and natural pine resin. Seal sandwiches, fruit halves, cheese, and covering bowls using just the warmth of your hands. Washable and reusable for over 150+ uses.\n\n🔄 30-DAY ZERO-PLASTIC RETURN POLICY: Return within 30 days if unused for 100% GreenPoints refund. 100% backyard compostable at the end of its life cycle.',
    gpPrice: 220,
    stock: 75,
    rating: 4.8,
    reviewsCount: 146,
    image: 'https://images.unsplash.com/photo-1605600659908-0ef719419d41?auto=format&fit=crop&w=1200&q=85',
    galleryImages: [
      'https://images.unsplash.com/photo-1605600659908-0ef719419d41?auto=format&fit=crop&w=1200&q=85',
      'https://images.unsplash.com/photo-1543083477-4f785aeafaa9?auto=format&fit=crop&w=1200&q=85',
      'https://images.unsplash.com/photo-1584269600464-37b1b58a9fe7?auto=format&fit=crop&w=1200&q=85'
    ],
    sponsor: 'Madhukara Natural Wraps',
    tag: 'Compostable',
    featured: false,
    materials: 'GOTS Organic Cotton Canvas, Sustainably Harvested Pure Indian Beeswax, Tree Pine Resin, Cold-Pressed Jojoba Oil',
    dimensions: 'Set of 3: Small (20×20 cm), Medium (26×26 cm), Large (33×33 cm) • Weight: 110g',
    packaging: 'Flat Recycled Kraft Envelope with Instructions',
    ecoCertifications: ['100% Backyard Compostable', 'GOTS Certified Cotton', 'Zero Plastic Verification'],
    carbonOffsetKg: 9.4,
    warrantyPeriod: '1-Year Reusability Guarantee (150+ Washes)',
    returnWindowDays: 30,
    returnPolicy: '30-Day Eco Return Guarantee: 100% GP refund within 24 hours of initiating return request.',
    reviews: [
      {
        id: 'rev-1101',
        userName: 'Priya N.',
        rating: 5,
        date: '2026-08-11',
        comment: 'Keeps cut sourdough bread and avocados fresh so much longer than plastic wrap. Smells gently of honey and resin!',
        verifiedBuyer: true
      }
    ]
  },
  {
    id: 'rew-12',
    name: 'SuryaGlow Foldable Solar LED Camping & Study Lantern',
    category: 'Eco Products',
    description: 'Collapsible waterproof outdoor lantern powered by an integrated high-efficiency solar panel. Delivers up to 75 lumens of glare-free ambient reading light for 12 hours on a single solar charge. Features a USB emergency mobile charger and durable frosted TPU shade that compresses flat to 2.5cm.\n\n🔄 30-DAY FULL REPLACEMENT & RETURN GUARANTEE: If the solar charging capacity or lighting fails to meet expectations, return within 30 days for an instant 100% GreenPoints refund. Includes 1-Year manufacturer replacement guarantee.',
    gpPrice: 680,
    stock: 40,
    rating: 4.7,
    reviewsCount: 76,
    image: 'https://images.unsplash.com/photo-1510312305653-8ed496efae75?auto=format&fit=crop&w=1200&q=85',
    galleryImages: [
      'https://images.unsplash.com/photo-1510312305653-8ed496efae75?auto=format&fit=crop&w=1200&q=85',
      'https://images.unsplash.com/photo-1517411032315-54ef2cb783bb?auto=format&fit=crop&w=1200&q=85',
      'https://images.unsplash.com/photo-1526738549149-8e07eca6c147?auto=format&fit=crop&w=1200&q=85'
    ],
    sponsor: 'SuryaShakti Delhi',
    tag: 'Solar Glow',
    featured: false,
    materials: 'Shatterproof Recycled TPU Housing, High-Efficiency Monocrystalline Silicon Solar Cell, Warm White 2700K Low-Power LEDs',
    dimensions: 'Expanded: 12.5 cm × 12.5 cm × 11 cm • Collapsed: 12.5 cm × 12.5 cm × 2.5 cm • Weight: 140g',
    packaging: 'Recycled Kraft Envelope Box with Hemp Carrying Loop',
    ecoCertifications: ['IP67 Waterproof Submersible', 'RoHS Green Certified', 'Zero Battery Waste Design'],
    carbonOffsetKg: 18.5,
    warrantyPeriod: '1-Year Full Hardware Warranty',
    returnWindowDays: 30,
    returnPolicy: '30-Day Solar Performance Guarantee: 100% GP refund if dissatisfied with battery life or illumination.',
    reviews: [
      {
        id: 'rev-1201',
        userName: 'Gaurav K.',
        rating: 5,
        date: '2026-08-09',
        comment: 'Incredible for weekend camping and power cuts at home. Charged effortlessly on the balcony sill.',
        verifiedBuyer: true
      }
    ]
  }
];
