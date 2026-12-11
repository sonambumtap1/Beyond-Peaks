import type {
  AccommodationTier,
  Currency,
  Destination,
  Experience,
  MbobDetails,
  PolicyTab,
  Testimonial,
  TourPackage,
  TravelersOption,
  WhyReason,
} from '../types/travel';

export const BTN_PER_USD = 84;

export const HERO_IMAGE = {
  src: 'https://lh3.googleusercontent.com/aida/ALJJyrD5-CMIPfB1vOMCpY73rN2J8QFEwVyei1sMBubCBRVuhiOzukIkDgykAhIB4lDMBvbk8ju2DW_d8Km0bndoiOjx59NU999lWd8HRXIiRczKgLRSvC25TPG6j0DfobifXvwYvXJrgRtpjDhLI6EjAeZR9ZU_PF3_QgXfNFKhn8IhFM910btA_Nu-5rwW4C-CzKYMWj4j7fmNpMx1XuC7SRTlLAV5Htw5aYlX1cByfZp30AEZk2Tl3dIP9WdZYPf1LQ',
  alt: 'Himalayan peaks and forested valley with a traditional Bhutanese monastery at golden hour',
};

const IMG_SAMDRUP =
  'https://lh3.googleusercontent.com/aida/ALJJyrCflWl3-USiWalWfZYuf0yX2uRP6D9RIlbi7aqDnSh9x0qGrN-nBcZ1h1Cy4xjUKqQjTCyBPYhB7ni3NvgvK3qm3lmJUeRxACrR1lmePty3NldTiv0fciuyxmYrVwziDN4r6HKsg7Sdiy5RO0dvh4Am1dK0R-wuQW6zrkGEzBOCii8w1ZUJNpT1INU40eTa11IhwDGNrwBqI0ruWjmoRRuaQGqCYM-EE1xaChQCvNMveaDcJHa760hKFDkz77ii';
const IMG_EASTERN_ADVENTURE =
  'https://lh3.googleusercontent.com/aida/ALJJyrAN1TCbl-YQO1IoQtsS-WDBJfCK7nLv9ZuaOw_FVygwNP3S37u-veVeig_gc2Mb-eUrZgmh1sU-ZgxFdb7oJXgjvO8Vs8eRP_GjCQCb815F_Pc0P0wnxdHNyqq804McZoiSKuyBaaBUtlqDCiYfPf7Ps5QaglGfZq2iwK1IQLsrUE61E85AKr11yX4Np-uOqujDXrH8_w46ZTdVzzW16C6e-45vCfpgu9iHBbFZqMkyJ4R2CVNlrIHfUrfvgs0nyQ';
const IMG_HERITAGE_CULTURE =
  'https://lh3.googleusercontent.com/aida/ALJJyrBU26ob9Sda619qHD1e677CuQ4Q6ZxC2LsZzaqN395lEK_z33msT5cWp7uO5QVH8NXBrMZKiswjnuNITQteVbXoBe9eWTUZ5Pp2eIReCAD1c0QlVID8-bezSNTpX-TTBO-u-ulXmO0WCEqzC9xvMvw5yKnn5Te_zLHk377P73Um3WL_xP0SoMAXq2Z4zpKXnG2d6f2hc4pC-1-Fmr2ObIbDeQJcdrQ8E9ku8JyGIRh2oL-aKiUIud2tRjRwGd8';
const IMG_HIMALAYAN_TREK =
  'https://lh3.googleusercontent.com/aida/ALJJyrDvbG4EjZnYiYL5r5VMDtv7MAFKaZX-QW4ZIrrbEH4Wk90WCOjXnXASWGV9hlBeNpsmI4BSJSchDh3AmA4yr4e1hCNrOwLEMOU8LRTZfk_2zen-im6_zQtoCQk8gsbDplsS9I-zmxXLdFR5JW8miENt0g8474YMcDtEaI2ws-pE1L4quPEZnpfEzvv_57HH0ItSYwaeS0pVVf3T4gLK4WyXqoNkYZM98Kno53D8oy5LR1DnxS9H_wxqm5knaw';
const IMG_THIMPHU_PARO =
  'https://lh3.googleusercontent.com/aida/ALJJyrCtCRN0SgLqkWMuU9n9w8_49z_JEDg-mya_m9vWg7FqM5KL_w49DEIfPP0OCYhAI-GbVnCVK2_BICb3ulywDXGZSUf5aJXOAEsNhmWzQafDq4dRgzvH6cdbfAcpeC8q49DCSqnW4vzq2WekKCcTu8L54qagtUmRF9iXNAKKJVijaoszSNw_L2zVgDalBpICXP6-pOL10OFFrcYgwiThM_Fbts-v_72595I5rpCUwRwz0svVsFjAAegb0w';
const IMG_HIDDEN_GEMS =
  'https://lh3.googleusercontent.com/aida/ALJJyrAbWogEHBQ11cBmMzyqvCe-c0CahLQUo16FtfAOA9YhjZ2FYPYQgdNY_nn2dOj4KRDUZ3L3Y_Oi8r6RkFz8auJ7ijVsHRGuH-xM2k6QjRJB1upB7GNpM5kPi4B3oVt8x9yGS4uMp8Rpy7U8c4vn3u0lFlfCsGfPv6NJ3q8-h-cK6efLvhAmxG52wn6dT5BVr8Ip3Lf7keSfvLoSv7kDMi7kG6pl8FWM-8d3ynABRN11Fgh3GovLzkNtXw';

export const TOUR_PACKAGES: TourPackage[] = [
  {
    id: 'samdrup-jongkhar-discovery',
    title: 'Samdrup Jongkhar Cultural Discovery',
    shortTitle: 'Samdrup Jongkhar Discovery',
    locationLabel: 'Samdrup Jongkhar',
    destinations: ['Samdrup Jongkhar'],
    category: 'Cultural',
    badgeLabel: 'Cultural Tour',
    badgeTone: 'tertiary',
    duration: '3 Days / 2 Nights',
    days: 3,
    defaultPriceBtn: 57500,
    summary:
      "Welcome to Bhutan's eastern gateway with monastery visits, local weaving workshops, and peaceful subtropical valleys.",
    overview:
      "Designed by our home team in Samdrup Jongkhar, this compact cultural immersion introduces you to Bhutan's serene southeastern foothills. Climb from the historic border gate up into cool pine slopes at Dewathang, meet rural artisans dyeing raw silk with forest botanicals, and enjoy quiet monastic chants far from crowded circuits.",
    image: IMG_SAMDRUP,
    imageAlt: 'Samdrup Jongkhar eastern Bhutan gateway gate and green hills',
    bestSeason: 'October – April',
    maxAltitude: '1,450 m',
    difficulty: 'Easy',
    startPoint: 'Samdrup Jongkhar (3 hrs from Guwahati)',
    groupSize: '1 – 12 travelers',
    highlights: [
      'Guided welcome through the traditional Samdrup Jongkhar entrance gate',
      'Sunrise offering and prayer session at Zangto Pelri Lhakhang',
      'Hands-on Eri silk weaving demonstration with Dewathang artisans',
      'Scenic hillside picnic and organic farm-to-table dinner in Orong',
    ],
    included: [
      'Private Bhutanese mountain vehicle and experienced local driver',
      'Licensed English-speaking Bhutanese cultural guide',
      '2 nights in vetted boutique hotel accommodation (twin/double)',
      'All meals (breakfast, lunch, dinner) & bottled mineral water',
      'Entry permits, museum fees, and regional route documentation',
    ],
    excluded: [
      'Flights to Guwahati or Paro and personal travel insurance',
      'Government Sustainable Development Fee (confirmed at permit stage)',
      'Personal purchases, laundry, and optional gratuities',
    ],
    itinerary: [
      {
        day: 1,
        title: 'Arrival at Bhutan’s Eastern Gateway',
        location: 'Samdrup Jongkhar',
        elevation: '175 m',
        description:
          'Meet your Beyond Peaks host at the Samdrup Jongkhar gate for immigration and route formalities. After lunch, visit Zangto Pelri Lhakhang and stroll through the evening farmers market filled with red rice, wild ferns, and betel nut.',
        meals: 'Lunch, Welcome Dinner',
      },
      {
        day: 2,
        title: 'Dewathang Monasteries & Weaving Heritage',
        location: 'Dewathang & Orong',
        elevation: '1,450 m',
        description:
          'Drive up forested switchbacks to Dewathang to visit Garpawoong and nearby monastic schools. Spend the afternoon at a community weaving cooperative learning natural dyeing with madder root and turmeric before a home-cooked Sharchop dinner.',
        meals: 'Breakfast, Lunch, Dinner',
      },
      {
        day: 3,
        title: 'Foothill Birding Walk & Departure',
        location: 'Samdrup Jongkhar',
        elevation: '320 m',
        description:
          'Enjoy an early gentle walk along subtropical riverbanks known for hornbills and barbets, followed by butter tea and departure transfers toward Guwahati or onward into Eastern Bhutan.',
        meals: 'Breakfast',
      },
    ],
  },
  {
    id: 'eastern-bhutan-adventure',
    title: 'Eastern Bhutan Adventure',
    shortTitle: 'Eastern Bhutan Adventure',
    locationLabel: 'Trashigang & Mongar',
    destinations: ['Eastern Bhutan', 'Trashigang', 'Mongar', 'Samdrup Jongkhar'],
    category: 'Adventure',
    badgeLabel: 'Adventure',
    badgeTone: 'secondary',
    duration: '5 Days / 4 Nights',
    days: 5,
    defaultPriceBtn: 98500,
    summary:
      'Traverse dramatic mountain passes from Samdrup Jongkhar to Trashigang and Mongar, crossing cloud-draped pine ridges.',
    overview:
      'Follow one of the Himalaya’s most dramatic overland corridors from the subtropical foothills of Samdrup Jongkhar north to cliff-perched Trashigang Dzong and westward across Kori La Pass to Mongar. Expect exhilarating mountain vistas, vibrant weaving villages, short ridge hikes, and heartfelt eastern hospitality.',
    image: IMG_EASTERN_ADVENTURE,
    imageAlt: 'Mountain pass with prayer flags in Eastern Bhutan',
    bestSeason: 'March – May, Sept – Nov',
    maxAltitude: '2,400 m',
    difficulty: 'Moderate',
    startPoint: 'Samdrup Jongkhar',
    groupSize: '1 – 10 travelers',
    highlights: [
      'Overland drive across Yongphula and prayer-flag-draped Kori La Pass',
      'Dramatic tour of 17th-century Trashigang Dzong above Dangme Chhu',
      'Afternoon visit to Kanglung’s Sherubtse College and Yonphula ridge',
      'Forest trail hike down to Yadi loops and Mongar Dzong courtyard',
    ],
    included: [
      'Private high-clearance SUV/van with veteran eastern mountain driver',
      'Certified bilingual guide throughout the 5-day circuit',
      '4 nights in charming eastern lodges in Trashigang and Mongar',
      'Daily breakfast, scenic picnic lunches, and traditional dinners',
      'All monument entry tickets and local district route permits',
    ],
    excluded: [
      'International/regional airfare and personal medical insurance',
      'Sustainable Development Fee (quoted separately by nationality)',
      'Alcoholic beverages and optional photography studio fees',
    ],
    itinerary: [
      {
        day: 1,
        title: 'Samdrup Jongkhar to Khaling Highlands',
        location: 'Deothang → Khaling',
        elevation: '2,100 m',
        description:
          'Ascend nearly 2,000 meters through shifting ecosystems from sal forests to cool oak and pine ridges. Pause at Khaling National Handloom Center to watch intricate kushuthara textiles come to life.',
        meals: 'Lunch, Dinner',
      },
      {
        day: 2,
        title: 'Jewel of the East: Trashigang',
        location: 'Kanglung & Trashigang',
        elevation: '1,150 m',
        description:
          'Visit Zangto Pelri in Kanglung and continue to Trashigang Dzong, fortified dramatically on a rocky spur above the confluence of the Dangme Chhu and Gamri Chhu rivers.',
        meals: 'Breakfast, Lunch, Dinner',
      },
      {
        day: 3,
        title: 'Rongthong Village & Rangjung Monastery',
        location: 'Trashigang Valley',
        elevation: '1,300 m',
        description:
          'Cycle or walk along quiet valley tracks toward Rangjung Woesel Choeling Monastery, sharing midday tea beside terraced paddy fields and learning about Brokpa highland nomads.',
        meals: 'Breakfast, Lunch, Dinner',
      },
      {
        day: 4,
        title: 'Crossing Kori La Pass to Mongar',
        location: 'Trashigang → Mongar',
        elevation: '2,400 m',
        description:
          'Wind through the famous Yadi zig-zags and cross Kori La Pass adorned with prayer flags. Hike a serene old mule trail through rhododendrons before arriving in hillside Mongar.',
        meals: 'Breakfast, Lunch, Dinner',
      },
      {
        day: 5,
        title: 'Mongar Dzong & Onward Transfer',
        location: 'Mongar → Samdrup Jongkhar / Bumthang',
        elevation: '1,600 m',
        description:
          'Morning exploration of Mongar Dzong—built completely without nails or drawn blueprints—before returning smoothly to Samdrup Jongkhar or connecting west toward Bumthang.',
        meals: 'Breakfast, Lunch',
      },
    ],
  },
  {
    id: 'bhutan-heritage-culture',
    title: 'Bhutan Heritage & Culture Tour',
    shortTitle: 'Bhutan Heritage & Culture',
    locationLabel: 'Bumthang & Punakha',
    destinations: ['Bumthang', 'Punakha', 'Thimphu & Paro', 'Eastern Bhutan'],
    category: 'Heritage',
    badgeLabel: 'Heritage & Culture',
    badgeTone: 'tertiary',
    duration: '7 Days / 6 Nights',
    days: 7,
    defaultPriceBtn: 137800,
    summary:
      'Journey through sacred dzongs, ancient temples in Bumthang, and living monastic traditions with local scholars.',
    overview:
      'A deeply curated passage across Bhutan’s spiritual spine linking the four ancient valleys of Bumthang with the riverside splendor of Punakha Dzong. Walk between 7th-century shrines, cross the high Thrumshing La and Pele La passes, and enjoy unhurried conversations with local caretakers and monastic scholars.',
    image: IMG_HERITAGE_CULTURE,
    imageAlt: 'Traditional Bhutanese Dzong fortress courtyard',
    bestSeason: 'Year-round (Peak: Spring & Autumn)',
    maxAltitude: '3,780 m',
    difficulty: 'Easy',
    startPoint: 'Samdrup Jongkhar or Paro',
    groupSize: '1 – 12 travelers',
    highlights: [
      'Private guided temple walk linking Jambay Lhakhang and Kurjey Lhakhang',
      'Butter-lamp lighting ceremony at Tamshing Monastery in Bumthang',
      'Panoramic drive past Trongsa Dzong overlooking Mangde Chhu gorge',
      'Golden-hour visit to Punakha Dzong at the Pho Chhu & Mo Chhu rivers',
    ],
    included: [
      '6 nights in heritage hotels and riverside boutique resorts',
      'Private chauffeur-driven touring vehicle with cold-weather comfort kit',
      'Senior cultural specialist guide trained in Buddhist iconography',
      'All meals including a traditional buckwheat lunch in Bumthang',
      'All dzong, temple, and heritage museum entry fees',
    ],
    excluded: [
      'Domestic Bumthang flights (optional upgrade available on request)',
      'Sustainable Development Fee and visa processing stamp',
      'Personal spa/hot-stone bath upgrades unless specified',
    ],
    itinerary: [
      {
        day: 1,
        title: 'Gateway Ascent to Mongar',
        location: 'Samdrup Jongkhar → Mongar',
        elevation: '1,600 m',
        description:
          'Begin your cross-kingdom heritage trail climbing through lush eastern valleys toward Mongar, stopping at mountain viewpoints and roadside spice markets.',
        meals: 'Lunch, Dinner',
      },
      {
        day: 2,
        title: 'Over Thrumshing La to Bumthang',
        location: 'Mongar → Jakar Valley',
        elevation: '3,780 m',
        description:
          'Cross Thrumshing La National Park through misty fir forests and cliffside waterfalls before descending into the broad, temple-dotted meadows of Jakar in Bumthang.',
        meals: 'Breakfast, Lunch, Dinner',
      },
      {
        day: 3,
        title: 'Sacred Temples of Chokhor Valley',
        location: 'Bumthang',
        elevation: '2,580 m',
        description:
          'Walk leisurely from 7th-century Jambay Lhakhang to Kurjey Lhakhang and cross a prayer-flag suspension bridge to Tamshing Lhakhang to view ancient hand-painted murals.',
        meals: 'Breakfast, Buckwheat Lunch, Dinner',
      },
      {
        day: 4,
        title: 'Mebar Tsho & Tang Valley Heritage',
        location: 'Bumthang (Tang)',
        elevation: '2,800 m',
        description:
          'Pause at the sacred Burning Lake (Mebar Tsho) and visit Ogyen Chholing Manor Museum, a beautifully preserved noble estate recounting centuries of rural Bhutanese history.',
        meals: 'Breakfast, Lunch, Dinner',
      },
      {
        day: 5,
        title: 'Royal Bastion of Trongsa to Punakha',
        location: 'Bumthang → Trongsa → Punakha',
        elevation: '1,200 m',
        description:
          'Tour majestic Trongsa Dzong and its watchtower museum before crossing Pele La Pass into warm, jacaranda-lined Punakha Valley.',
        meals: 'Breakfast, Lunch, Dinner',
      },
      {
        day: 6,
        title: 'Punakha Dzong & Chimi Lhakhang',
        location: 'Punakha',
        elevation: '1,240 m',
        description:
          'Explore the Palace of Great Happiness where two turquoise rivers meet, walk across Bhutan’s longest suspension bridge, and stroll through rice paddies to Chimi Lhakhang.',
        meals: 'Breakfast, Lunch, Dinner',
      },
      {
        day: 7,
        title: 'Dochula Pass Viewpoint & Departure',
        location: 'Punakha → Thimphu / Paro',
        elevation: '3,100 m',
        description:
          'Conclude with morning Himalayan views framed by the 108 Druk Wangyal Chortens at Dochula Pass prior to transfer to Thimphu or Paro.',
        meals: 'Breakfast',
      },
    ],
  },
  {
    id: 'himalayan-nature-trek',
    title: 'Himalayan Nature & Trekking Experience',
    shortTitle: 'Himalayan Trekking',
    locationLabel: 'Highland Trails',
    destinations: ['Eastern Bhutan', 'Bumthang', 'Trashigang'],
    category: 'Trekking',
    badgeLabel: 'Himalayan Trekking',
    badgeTone: 'primary',
    duration: '8 Days / 7 Nights',
    days: 8,
    defaultPriceBtn: 160300,
    summary:
      'Guided alpine trekking across rhododendron ridges, yak-herder pastures, and panoramic Himalayan viewpoints.',
    overview:
      'Lace up for an authentic fully supported Himalayan trek threading through pristine eastern highland pastures of Merak and Sakteng Sanctuary. Travel alongside seasoned Bhutanese trek guides, cooks, and pack ponies, camping below clear alpine skies and warming up inside timber Brokpa herder homes.',
    image: IMG_HIMALAYAN_TREK,
    imageAlt: 'High-altitude Himalayan trekking trail with snow peaks in Bhutan',
    bestSeason: 'April – May, October – November',
    maxAltitude: '4,120 m',
    difficulty: 'Challenging',
    startPoint: 'Samdrup Jongkhar / Trashigang',
    groupSize: '2 – 8 trekkers',
    highlights: [
      'Cross the 4,120 m Nachung La pass with sweeping eastern Himalayan peaks',
      'Full expedition crew: certified trek leader, mountain chef, and pack horses',
      'Cultural stays in semi-nomadic Brokpa villages of Merak and Sakteng',
      'High-altitude rhododendron forests blooming with vibrant spring color',
    ],
    included: [
      'Certified high-altitude Bhutanese trekking guide & wilderness first-aid kit',
      'Experienced camp cook, dining tent, four-season sleeping tents & mats',
      'Pack ponies and horsemen for duffel transport (up to 15 kg/trekker)',
      '3 nights boutique lodge stays + 4 nights fully catered alpine camping',
      'Freshly cooked hot trail meals, boiled drinking water, and wildlife permits',
    ],
    excluded: [
      'Personal hiking boots, down jacket, and sleeping bag (rentals available)',
      'High-altitude evacuation insurance (mandatory for trekking itineraries)',
      'Sustainable Development Fee and crew tipping pool',
    ],
    itinerary: [
      {
        day: 1,
        title: 'Arrival & Gear Briefing',
        location: 'Samdrup Jongkhar → Trashigang',
        elevation: '1,150 m',
        description:
          'Scenic mountain drive to Trashigang where you meet your trek leader for equipment review, route map briefing, and hearty dinner.',
        meals: 'Lunch, Dinner',
      },
      {
        day: 2,
        title: 'Trailhead Ascent to Chaling',
        location: 'Rangjung → Chaling',
        elevation: '2,250 m',
        description:
          'Transfer to the trailhead and hike gently through terraced maize plots and cypress groves to your first hillside camp overlooking Gamri river.',
        meals: 'Breakfast, Lunch, Dinner',
      },
      {
        day: 3,
        title: 'Rhododendron Ridges to Damteng',
        location: 'Chaling → Damteng',
        elevation: '3,180 m',
        description:
          'Steady climb beneath moss-draped hemlock and blooming rhododendrons, pausing on broad emerald clearings frequented by grazing yaks.',
        meals: 'Breakfast, Trail Lunch, Dinner',
      },
      {
        day: 4,
        title: 'Arrival in Merak Highland Valley',
        location: 'Damteng → Merak',
        elevation: '3,520 m',
        description:
          'Follow glacial streams into the stone village of Merak. Meet Brokpa elders wearing iconic five-tailed yak-hair hats and enjoy salted butter tea.',
        meals: 'Breakfast, Lunch, Dinner',
      },
      {
        day: 5,
        title: 'Nachung La Pass Crossing',
        location: 'Merak → Miksateng (via 4,120 m pass)',
        elevation: '4,120 m',
        description:
          'Our signature summit-ridge day crosses prayer-flagged Nachung La for panoramic Himalayan ridgelines before descending into cedar-scented Miksateng camp.',
        meals: 'Breakfast, Trail Lunch, Dinner',
      },
      {
        day: 6,
        title: 'Sanctuary Trail to Sakteng',
        location: 'Miksateng → Sakteng',
        elevation: '2,950 m',
        description:
          'Trek peacefully through Sakteng Wildlife Sanctuary to the welcoming bowl-shaped valley of Sakteng, framed by spinning water prayer wheels.',
        meals: 'Breakfast, Lunch, Dinner',
      },
      {
        day: 7,
        title: 'Valley Descent & Hot-Stone Soak',
        location: 'Sakteng → Trashigang',
        elevation: '1,150 m',
        description:
          'Easy final morning walk to the pickup point followed by return to Trashigang for a celebratory dinner and optional traditional menchu hot-stone bath.',
        meals: 'Breakfast, Lunch, Celebration Dinner',
      },
      {
        day: 8,
        title: 'Return to Eastern Gateway',
        location: 'Trashigang → Samdrup Jongkhar',
        elevation: '175 m',
        description:
          'Relaxed scenic drive down the eastern highway back to Samdrup Jongkhar for farewells and onward travel connections.',
        meals: 'Breakfast, Lunch',
      },
    ],
  },
  {
    id: 'thimphu-paro-highlights',
    title: 'Thimphu and Paro Highlights',
    shortTitle: 'Thimphu & Paro Highlights',
    locationLabel: 'Thimphu & Paro',
    destinations: ['Thimphu & Paro', 'Punakha'],
    category: 'Cultural',
    badgeLabel: 'Iconic Highlights',
    badgeTone: 'tertiary',
    duration: '6 Days / 5 Nights',
    days: 6,
    defaultPriceBtn: 118500,
    summary:
      "Hike to iconic Paro Taktsang, explore Thimphu's vibrant craft markets, and experience warm Bhutanese hospitality.",
    overview:
      "Perfect for first-time visitors seeking the kingdom's celebrated landmarks paired with quiet local discoveries. Stand beneath the towering Buddha Dordenma, watch master artists at the National Institute for Zorig Chusum, day-trip to lush Punakha Valley, and ascend pine trails to cliffside Paro Taktsang (Tiger's Nest).",
    image: IMG_THIMPHU_PARO,
    imageAlt: "Paro Taktsang Tiger's Nest monastery on cliffside",
    bestSeason: 'Year-round (Crisp skies: Oct – Dec)',
    maxAltitude: '3,120 m',
    difficulty: 'Moderate',
    startPoint: 'Paro International Airport (or connecting from East)',
    groupSize: '1 – 14 travelers',
    highlights: [
      "Guided early-morning hike to cliffside Paro Taktsang (Tiger's Nest)",
      'Tashichho Dzong evening illumination and Centenary Farmers Market',
      'Watch apprentices practice the 13 traditional arts at Zorig Chusum',
      'Traditional archery showcase and farmhouse hot-stone bath in Paro',
    ],
    included: [
      'Airport/hotel transfers and dedicated private driver in western Bhutan',
      'Licensed English-speaking guide (multilingual guides on request)',
      '5 nights in handpicked boutique hotels across Thimphu and Paro',
      'All daily meals, afternoon tea stops, and 1 farmhouse dinner',
      'All entry permits and monument admissions including Taktsang',
    ],
    excluded: [
      'International flights into Paro (Drukair / Bhutan Airlines)',
      'Sustainable Development Fee and visa stamp',
      'Optional pony ride on the lower section of Tiger’s Nest trail',
    ],
    itinerary: [
      {
        day: 1,
        title: 'Arrival in Paro & Drive to Thimphu',
        location: 'Paro → Thimphu',
        elevation: '2,320 m',
        description:
          'Scenic riverside drive to the world’s only capital without traffic lights, pausing at the 15th-century iron-chain bridge at Tachog Lhakhang.',
        meals: 'Lunch, Dinner',
      },
      {
        day: 2,
        title: 'Living Culture of the Capital',
        location: 'Thimphu',
        elevation: '2,350 m',
        description:
          'Visit National Memorial Chorten, Buddha Dordenma viewpoint, the 13 Arts School, Folk Heritage Museum, and evening stroll by Tashichho Dzong.',
        meals: 'Breakfast, Lunch, Dinner',
      },
      {
        day: 3,
        title: 'Dochula Pass & Craft Markets',
        location: 'Thimphu & Dochula',
        elevation: '3,100 m',
        description:
          'Morning excursion to Dochula Pass for sweeping snow-peak views across Gangkhar Puensum, followed by afternoon craft browsing and textile gallery visit.',
        meals: 'Breakfast, Lunch, Dinner',
      },
      {
        day: 4,
        title: 'Pine Valleys of Paro',
        location: 'Thimphu → Paro',
        elevation: '2,250 m',
        description:
          'Return to Paro to visit the National Museum (Ta Dzong), cross the cantilevered bridge into Rinpung Dzong, and step inside 7th-century Kyichu Lhakhang.',
        meals: 'Breakfast, Lunch, Dinner',
      },
      {
        day: 5,
        title: "Hike to Paro Taktsang (Tiger's Nest)",
        location: 'Paro Valley',
        elevation: '3,120 m',
        description:
          'Set out early through fragrant blue pine forests hung with moss and prayer flags to reach Bhutan’s most sacred cliffside monastery. Celebrate with a farmhouse meal.',
        meals: 'Breakfast, Viewpoint Lunch, Farmhouse Dinner',
      },
      {
        day: 6,
        title: 'Fond Farewell to Bhutan',
        location: 'Paro',
        elevation: '2,200 m',
        description:
          'Relaxed morning coffee overlooking the Paro river valley before assisted transfer to Paro International Airport or onward eastern itinerary.',
        meals: 'Breakfast',
      },
    ],
  },
  {
    id: 'eastern-hidden-gems',
    title: 'Eastern Bhutan Hidden Gems',
    shortTitle: 'Eastern Hidden Gems',
    locationLabel: 'Trashiyangtse & East',
    destinations: ['Eastern Bhutan', 'Trashiyangtse', 'Samdrup Jongkhar'],
    category: 'Cultural',
    badgeLabel: 'Hidden Gems',
    badgeTone: 'secondary',
    duration: '4 Days / 3 Nights',
    days: 4,
    defaultPriceBtn: 78500,
    summary:
      'Venture off the beaten path to remote artisan villages, Chorten Kora stupa, and untouched eastern valleys.',
    overview:
      "Leave well-trodden highways behind to discover Trashiyangtse—cradle of Bhutan's wood-turning artisans, sacred Chorten Kora stupa, and winter roost of endangered black-necked cranes in Bomdeling Valley. Curated for curious travelers seeking stillness, craftsmanship, and unhurried storytelling.",
    image: IMG_HIDDEN_GEMS,
    imageAlt: 'Peaceful rural village in terraced green valley in Bhutan',
    bestSeason: 'October – March (Crane season: Nov – Feb)',
    maxAltitude: '1,950 m',
    difficulty: 'Easy',
    startPoint: 'Samdrup Jongkhar',
    groupSize: '1 – 8 travelers',
    highlights: [
      'Circumambulate historic riverside Chorten Kora modeled on Boudhanath',
      'Watch master craftspeople carve traditional dapa wooden bowls',
      'Walk quietly into Gomphu Kora’s meditation cave beside the river',
      'Birding excursion in tranquil Bomdeling Wildlife Sanctuary valley',
    ],
    included: [
      'Private comfortable transport with driver from Samdrup Jongkhar',
      'Local eastern Bhutanese guide with deep artisan community ties',
      '3 nights in boutique guesthouses and verified village homestay option',
      'All regional meals featuring fresh eastern specialties & butter tea',
      'Sanctuary, monastery, and craft institute visitor admissions',
    ],
    excluded: [
      'Travel to/from Samdrup Jongkhar border town',
      'Sustainable Development Fee (applicable per visitor category)',
      'Direct artisan craft purchases and personal expenses',
    ],
    itinerary: [
      {
        day: 1,
        title: 'North to Gomphu Kora & Yangtse',
        location: 'Samdrup Jongkhar → Trashiyangtse',
        elevation: '1,750 m',
        description:
          'Journey through misty eastern passes and stop beside the riverbank shrine of Gomphu Kora before settling into quiet Trashiyangtse town.',
        meals: 'Lunch, Dinner',
      },
      {
        day: 2,
        title: 'Chorten Kora & Master Woodcraft',
        location: 'Trashiyangtse',
        elevation: '1,820 m',
        description:
          'Morning kora around the gleaming white 18th-century stupa, then visit the Institute of Zorig Chusum and family workshops famous for hand-lathed burled wood dapa bowls.',
        meals: 'Breakfast, Lunch, Dinner',
      },
      {
        day: 3,
        title: 'Bomdeling Sanctuary & Village Hearth',
        location: 'Bomdeling Valley',
        elevation: '1,950 m',
        description:
          'Gentle walk across flat rice terraces flanked by forested ridges in Bomdeling Valley. In winter, watch rare black-necked cranes glide across morning mist.',
        meals: 'Breakfast, Picnic Lunch, Homestay Dinner',
      },
      {
        day: 4,
        title: 'Scenic Descent to Samdrup Jongkhar',
        location: 'Trashiyangtse → Samdrup Jongkhar',
        elevation: '175 m',
        description:
          'Pick up freshly woven scarves at roadside cooperatives and enjoy panoramic hillside lunch stops on your return journey south.',
        meals: 'Breakfast, Lunch',
      },
    ],
  },
];

export const DESTINATIONS: Destination[] = [
  {
    id: 'samdrup-jongkhar',
    name: 'Samdrup Jongkhar',
    filterKey: 'Samdrup Jongkhar',
    tagline: "Southeastern gateway to Bhutan's unspoiled eastern circuit.",
    description:
      'Our home town and Bhutan’s oldest eastern border settlement. Just three hours north of Guwahati Airport in Assam, Samdrup Jongkhar offers seamless overland entry into Dewathang’s cool hills, subtropical birdlife corridors, and welcoming Sharchop culture.',
    region: 'Southeastern Bhutan',
    elevation: '175 m – 1,450 m',
    bestTime: 'October – April',
    travelFromGateway: 'Starting Hub · 0 hrs',
    image: IMG_SAMDRUP,
    imageAlt: 'Samdrup Jongkhar',
    highlights: ['Eastern Gateway Gate', 'Zangto Pelri Lhakhang', 'Dewathang Weaving Co-op', 'Mithun Breeding Ridge'],
    localNote: 'Our office team greets every guest personally at the gate to assist smoothly with permits and luggage.',
  },
  {
    id: 'trashigang',
    name: 'Trashigang',
    filterKey: 'Eastern Bhutan',
    tagline: 'Jewel of the East, perched high above the Dangme Chhu river.',
    description:
      'Once the hub of ancient caravan trade between Assam and Tibet, Trashigang rises dramatically around its cliffside 1659 dzong. It is the lively gateway to Sherubtse College, Khaling handlooms, and the high-altitude Brokpa valleys of Merak and Sakteng.',
    region: 'Eastern Bhutan',
    elevation: '1,150 m',
    bestTime: 'March – May, Sept – Nov',
    travelFromGateway: '180 km · ~5.5 hrs north',
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrCanXWRQ4xrvzObRpf7D8wzFBkMGJW968Bx-gWTZ6-LDHF4TyxaRLXYNO_gi_J8LY5uXf89Kzp0VP3Jnlp3W3utFM2qz5YmwZpnyE_5D2AmObeWETJL57u9_EG9trMuEtMxfVDW0TZq4vaej6WCZsJPdKxwD0jM04qy4U6v-HXVYVB_Z7sEfmmQ-bmIxjq8Xbx3qi8S5qzt9DjqmNbuKguliFnXz1QgdmkA984f6EcK4PziO7oGSDk84g',
    imageAlt: 'Trashigang Dzong',
    highlights: ['Trashigang Dzong', 'Rangjung Monastery', 'Radhi Rice Terraces', 'Merak & Sakteng Access'],
    localNote: 'November brings the colorful Trashigang Tsechu, gathering highland nomads in vivid red woolen garments.',
  },
  {
    id: 'mongar',
    name: 'Mongar',
    filterKey: 'Eastern Bhutan',
    tagline: 'Rhododendron forests, misty passes, and tranquil hillside towns.',
    description:
      'Perched atop a sunlit ridge rather than a valley floor, Mongar anchors the dramatic overland stretch between Kori La and Thrumshing La passes. Lush temperate forests shelter red pandas, rare tragopans, and Bhutan’s finest lemongrass oil distilleries.',
    region: 'Eastern Bhutan',
    elevation: '1,600 m',
    bestTime: 'March – May, Oct – Dec',
    travelFromGateway: '268 km · ~8 hrs (via Trashigang)',
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrDrvcZM_O7LTyeI1d1dK5O0TO9ITbQGasFU-Syls8RvOSD0S7GOmQTqbXsovhhk4BQfDQSYkw7Zi8C1LL-FVMrKacXMcMauBx4WxzFI3ffk2CcvdwP6T5_VdwJwzakCPwWA_4RlI37IsH6bPlbGCD904GUHRzE3cMq7bqRxckARVQ5C7RftKktUGWkzoFcGYXQjr_B6jwJtnguWVRhxRhU1_VYR6CbkihQLiKZenVzqwco8DkQ',
    imageAlt: 'Mongar forested mountains',
    highlights: ['Mongar Dzong', 'Kori La Pass', 'Zhongar Dzong Ruins', 'Thrumshing La National Park'],
    localNote: 'Look out for crisp hillside air scented with wild lemongrass harvested by local community cooperatives.',
  },
  {
    id: 'trashiyangtse',
    name: 'Trashiyangtse',
    filterKey: 'Eastern Bhutan',
    tagline: 'Home to Chorten Kora stupa and traditional woodcraft heritage.',
    description:
      'Tucked quietly into Bhutan’s far northeastern corner, Trashiyangtse is celebrated for master wood-turners crafting traditional dapa bowls and handmade daphne paper. Each spring, pilgrims gather from across the border for the sacred Chorten Kora festival.',
    region: 'Northeastern Bhutan',
    elevation: '1,750 m',
    bestTime: 'October – March',
    travelFromGateway: '234 km · ~7 hrs north',
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrBflhaiL7W9iZXiY4JH3QL-7Gf6YWIbLOJsHhrjFw0JF_w0UoFS62MHyqYcm4pGWZQz2ImnB_4oRiHk_gMLJJB_-RRJXFCNSDxpXVjMTCtwNFv9URJBCaZG-uvZTgRvcWrzwzwFY_M96ikaLPlguaKxXLT2qDjTFVHkIYeAWnKGQQDIAVyHzpd1RNw2vrVAJuT9rSWCmHe5UXbgYcMprK9Y-udyUZPdEu8nacQuvoq_9h-cIlNr55TcEEXAIQ',
    imageAlt: 'Trashiyangtse Chorten Kora',
    highlights: ['Chorten Kora Stupa', 'Bomdeling Crane Valley', 'Zorig Chusum Craft School', 'Gomphu Kora Shrine'],
    localNote: 'Pair your stay with a visit to a family workshop turning lacquered wooden tea cups known as phobs.',
  },
  {
    id: 'bumthang',
    name: 'Bumthang',
    filterKey: 'Bumthang',
    tagline: "Bhutan's spiritual heartland of ancient temples and buckwheat valleys.",
    description:
      'Comprising four serene glacial valleys—Chokhor, Tang, Ura, and Chhume—Bumthang holds some of the Himalaya’s oldest Buddhist temples. Rolling fields of pink buckwheat, pine-framed footpaths, and artisanal apple cider and cheese make it unforgettable.',
    region: 'Central Bhutan',
    elevation: '2,580 m – 3,100 m',
    bestTime: 'April – June, Sept – Nov',
    travelFromGateway: 'Connected via Mongar & Thrumshing La',
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrBieflj70MmxlzEcfJP9PLNTt_pdTMXpddeMxJXgVLBLweuE_RuRh29FG6WD_4k77jqDOYoNI1gvPGwTbwMu4UUcxXyVBAANLd4lN7B1vgB8gsSA24nqVHbydavLVSrhd7NbJvGkarpQR8MT2PI-ut5naxdsubmWZYlxJMvtO7yvrNKzxx2F5zLfo27aI96KoUgIbVrttI9rVJR3RiUfie0dw26PsMI7QBrP8qsiCiu18R8DevdUQ',
    imageAlt: 'Bumthang Valley',
    highlights: ['Jambay & Kurjey Lhakhang', 'Mebar Tsho (Burning Lake)', 'Tamshing Monastery', 'Ura Stone Village'],
    localNote: 'Don’t miss khule (buckwheat pancakes) paired with wildflower honey and spicy local chili paste.',
  },
  {
    id: 'thimphu',
    name: 'Thimphu',
    filterKey: 'Thimphu & Paro',
    tagline: "The kingdom's serene capital blending heritage and living culture.",
    description:
      'Set along the wooded banks of the Wang Chhu river, Thimphu pairs traditional painted timber facades and majestic Tashichho Dzong with vibrant contemporary art galleries, cozy cafés, bustling craft stalls, and spirited weekend archery matches.',
    region: 'Western Bhutan',
    elevation: '2,320 m',
    bestTime: 'Year-round',
    travelFromGateway: '1 hr from Paro · East-West Circuit',
    image: IMG_HERITAGE_CULTURE,
    imageAlt: 'Thimphu cultural architecture',
    highlights: ['Tashichho Dzong', 'Buddha Dordenma', 'National Memorial Chorten', 'Authentic Crafts Bazaar'],
    localNote: 'Visit the Centenary Farmers Market between Friday and Sunday for heirloom mountain produce.',
  },
  {
    id: 'paro',
    name: 'Paro',
    filterKey: 'Thimphu & Paro',
    tagline: "Iconic Tiger's Nest monastery and timeless pine-framed valleys.",
    description:
      'A wide willow-shaded valley lined with richly painted farmhouses and glowing autumn rice paddies. Paro shelters the kingdom’s most photographed sanctuary, Paro Taktsang, clinging gracefully to a vertical granite cliff 900 meters above the valley floor.',
    region: 'Western Bhutan',
    elevation: '2,250 m',
    bestTime: 'Year-round',
    travelFromGateway: 'International Air Gateway · East-West Circuit',
    image: IMG_THIMPHU_PARO,
    imageAlt: 'Paro Taktsang monastery',
    highlights: ["Paro Taktsang (Tiger's Nest)", 'Rinpung Dzong', 'National Museum (Ta Dzong)', 'Kyichu Lhakhang'],
    localNote: 'Start the Taktsang ascent before 8:00 AM for cool morning pine shade and quiet courtyard reflection.',
  },
  {
    id: 'punakha',
    name: 'Punakha',
    filterKey: 'Punakha',
    tagline: 'Subtropical valley where two sacred rivers embrace Punakha Dzong.',
    description:
      'Bhutan’s former winter capital basks in gentle warmth year-round. Terraced golden valleys lead to breathtaking Punakha Dzong, linked by wooden footbridges across the rushing Pho Chhu and Mo Chhu rivers.',
    region: 'Western-Central Bhutan',
    elevation: '1,200 m',
    bestTime: 'February – May, Sept – Dec',
    travelFromGateway: '2.5 hrs east of Thimphu via Dochula Pass',
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrDfEqE0p7Cq61uOq5u5vCzcvBECyv7MCXHzUEszrkm5IzRrerPnGHIE0z64090PNO88km-dCeeJGf-mXlB5aSqWS8qbhTbokHYPSXW1xWsvmlTjPdQcv_rIGud_qGwkmPCM4OVq8ephl9Tf5r_KK8zBNp8ssF3KDvyoT5IvuHiXbfgFfGh0p6tyWw0gqCKvywxiWLBY503NfAwNuQpAXn3fJWZepRAxKzqcaXIlaudQuH8vPnYG',
    imageAlt: 'Punakha Dzong',
    highlights: ['Punakha Dzong', 'Pho Chhu Suspension Bridge', 'Chimi Lhakhang Walk', 'Khamsum Yulley Chorten'],
    localNote: 'Late April drapes the fortress courtyards in lavender blooms from mature jacaranda trees.',
  },
];

export const WHY_REASONS: WhyReason[] = [
  {
    id: 'local-expertise',
    icon: 'landscape',
    tone: 'primary',
    title: 'Local Bhutanese Travel Expertise',
    description:
      'Deep regional roots in Samdrup Jongkhar and firsthand route planning across all 20 districts of Bhutan.',
  },
  {
    id: 'personalized',
    icon: 'tune',
    tone: 'secondary',
    title: 'Personalized Tour Packages',
    description:
      'Flexible itineraries tailored to your pace, interests, and preferred travel season—solo, family, or group.',
  },
  {
    id: 'guides',
    icon: 'badge',
    tone: 'tertiary',
    title: 'Professional Tour Guides',
    description:
      'Certified, multilingual Bhutanese guides who bring monastic history, folklore, and mountain trails to life.',
  },
  {
    id: 'authentic-culture',
    icon: 'temple_buddhist',
    tone: 'tertiary',
    title: 'Authentic Cultural Experiences',
    description:
      'Respectful access to village homestays, local festivals, traditional cuisine, and living artisan communities.',
  },
  {
    id: 'safe-comfort',
    icon: 'verified_user',
    tone: 'primary',
    title: 'Safe and Comfortable Travel',
    description:
      'Well-maintained mountain vehicles, experienced drivers, and vetted boutique hotels and lodges.',
  },
  {
    id: 'reliable-booking',
    icon: 'support_agent',
    tone: 'secondary',
    title: 'Reliable Booking Assistance',
    description:
      'Seamless permit handling, transparent pricing in BTN and USD, and responsive support before and during your trip.',
  },
];

export const EXPERIENCES: Experience[] = [
  {
    id: 'cultural-tours',
    icon: 'diversity_3',
    accent: 'primary',
    title: 'Bhutanese Cultural Tours',
    shortDescription: 'Living traditions, dzongs, and village life.',
    fullDescription:
      'Step gently into everyday Bhutanese life through intimate village visits, handloom weaving studios, and centuries-old fortress-monasteries guided by storytellers born in these valleys.',
    bestSeason: 'Year-round',
    idealRegions: ['Samdrup Jongkhar', 'Trashigang', 'Bumthang', 'Thimphu'],
    relatedCategories: ['Cultural', 'Heritage'],
    relatedPackageIds: ['samdrup-jongkhar-discovery', 'bhutan-heritage-culture', 'thimphu-paro-highlights'],
    whatToExpect: [
      'Respectful etiquette guidance before entering dzongs and shrines',
      'Private meetings with rural silk weavers and wood-turners',
      'Optional evening stay in a verified traditional family farmhouse',
    ],
  },
  {
    id: 'himalayan-trekking',
    icon: 'hiking',
    accent: 'secondary',
    title: 'Himalayan Trekking',
    shortDescription: 'Scenic alpine passes and guided mountain trails.',
    fullDescription:
      'From crisp day hikes across mossy ridges to week-long fully catered expeditions in Merak and Sakteng, our treks balance thrilling altitude views with safe pacing and warm camp hospitality.',
    bestSeason: 'April – May, October – November',
    idealRegions: ['Merak & Sakteng', 'Bumthang', 'Paro Highlands'],
    relatedCategories: ['Trekking', 'Adventure'],
    relatedPackageIds: ['himalayan-nature-trek', 'eastern-bhutan-adventure'],
    whatToExpect: [
      'Licensed trekking leaders trained in altitude safety and first aid',
      'Pack horses carrying heavy luggage while you hike with a daypack',
      'Freshly cooked hot lunches, evening tea service, and four-season gear',
    ],
  },
  {
    id: 'nature-wildlife',
    icon: 'forest',
    accent: 'primary',
    title: 'Nature and Wildlife',
    shortDescription: 'Protected sanctuaries and rare Himalayan birdlife.',
    fullDescription:
      'Bhutan’s constitutional commitment to keeping over 60% of the nation forested makes it a living sanctuary. Spot hornbills in the southern foothills, winter black-necked cranes in Bomdeling, and alpine flora across high passes.',
    bestSeason: 'November – April',
    idealRegions: ['Samdrup Jongkhar', 'Bomdeling', 'Thrumshing La'],
    relatedCategories: ['Trekking', 'Cultural'],
    relatedPackageIds: ['eastern-hidden-gems', 'samdrup-jongkhar-discovery', 'himalayan-nature-trek'],
    whatToExpect: [
      'Early-morning quiet nature walks with knowledgeable regional trackers',
      'Spotting opportunities across subtropical, broadleaf, and alpine zones',
      'Low-impact travel practices inside protected wildlife corridors',
    ],
  },
  {
    id: 'monastery-heritage',
    icon: 'temple_buddhist',
    accent: 'secondary',
    title: 'Monastery & Heritage Visits',
    shortDescription: 'Cliffside hermitages and centuries-old temples.',
    fullDescription:
      'Trace more than 1,300 years of Himalayan Buddhism across cliff-hugging hermitages, 7th-century shrines, and towering riverside dzongs still pulsing with morning horn chants and fluttering prayer flags.',
    bestSeason: 'Year-round',
    idealRegions: ['Bumthang', 'Paro', 'Punakha', 'Trashiyangtse'],
    relatedCategories: ['Heritage', 'Cultural'],
    relatedPackageIds: ['bhutan-heritage-culture', 'thimphu-paro-highlights', 'eastern-hidden-gems'],
    whatToExpect: [
      'Option to light 108 ceremonial butter lamps for wellbeing',
      'Unrushed visits timed to avoid peak midday crowds',
      'Insightful context on murals, thangkas, and living monastic lineages',
    ],
  },
  {
    id: 'local-food',
    icon: 'restaurant',
    accent: 'primary',
    title: 'Local Food Experiences',
    shortDescription: 'Farm-to-table ema datshi, red rice, and butter tea.',
    fullDescription:
      'Savor regional variations rarely printed on standard menus—from fragrant Sharchop kharang and spicy bamboo shoots in the east to buckwheat puta noodles in Bumthang and warming suja butter tea beside kitchen hearths.',
    bestSeason: 'Year-round',
    idealRegions: ['Samdrup Jongkhar', 'Bumthang', 'Paro'],
    relatedCategories: ['Cultural', 'Heritage'],
    relatedPackageIds: ['samdrup-jongkhar-discovery', 'bhutan-heritage-culture', 'thimphu-paro-highlights'],
    whatToExpect: [
      'Spice levels thoughtfully tailored to every traveler’s comfort',
      'Guided market walks sampling dried yak cheese and heirloom produce',
      'Hands-on ema datshi and momo cooking session with a local host',
    ],
  },
  {
    id: 'festivals',
    icon: 'celebration',
    accent: 'secondary',
    title: 'Festivals & Celebrations',
    shortDescription: 'Vibrant Tsechu mask dances and seasonal fairs.',
    fullDescription:
      'Experience Bhutan’s joyous annual Tsechus inside stone dzong courtyards, where sacred brocade mask dances, satirical atsara jesters, and towering unfolded thongdrel tapestries unite entire districts.',
    bestSeason: 'Spring (Mar – Apr) & Autumn (Oct – Nov)',
    idealRegions: ['Trashigang', 'Trashiyangtse', 'Bumthang', 'Paro'],
    relatedCategories: ['Heritage', 'Cultural'],
    relatedPackageIds: ['bhutan-heritage-culture', 'eastern-hidden-gems', 'thimphu-paro-highlights'],
    whatToExpect: [
      'Lunar calendar date alignment for your preferred district festival',
      'Early seating guidance and respectful courtyard photography etiquette',
      'Optional rental of traditional gho or kira attire for festival morning',
    ],
  },
  {
    id: 'photography',
    icon: 'photo_camera',
    accent: 'primary',
    title: 'Photography Tours',
    shortDescription: 'Golden-hour vantage points and candid portraits.',
    fullDescription:
      'Structured around crisp Himalayan dawn light, mist drifting off river valleys, and long-exposure prayer wheels, our flexible private schedules give photographers patience where light rewards it most.',
    bestSeason: 'October – December, March – May',
    idealRegions: ['Bumthang', 'Mongar', 'Trashigang', 'Paro'],
    relatedCategories: ['Adventure', 'Heritage'],
    relatedPackageIds: ['eastern-bhutan-adventure', 'eastern-hidden-gems', 'thimphu-paro-highlights'],
    whatToExpect: [
      'Pre-dawn departures to ridge overlooks and river confluences',
      'Extra vehicle space for tripods and camera gear',
      'Respectful local introductions for candid artisan and portrait frames',
    ],
  },
  {
    id: 'adventure-travel',
    icon: 'kayaking',
    accent: 'secondary',
    title: 'Adventure Travel',
    shortDescription: 'River rafting, cycling, and off-road exploration.',
    fullDescription:
      'Feel the kinetic rhythm of mountain Bhutan with scenic highway cycling descents, gentle-to-spirited rafting along the turquoise Mo Chhu and Pho Chhu rivers, and overland switchbacks across cloud-draped passes.',
    bestSeason: 'March – May, Sept – Nov',
    idealRegions: ['Eastern Bhutan', 'Punakha', 'Paro'],
    relatedCategories: ['Adventure', 'Trekking'],
    relatedPackageIds: ['eastern-bhutan-adventure', 'himalayan-nature-trek'],
    whatToExpect: [
      'Certified river guides, helmets, and safety briefings for water segments',
      'Support vehicle trailing every cycling stretch for effortless flexibility',
      'High-clearance mountain vehicles on remote eastern feeder roads',
    ],
  },
];

export const TESTIMONIALS: Testimonial[] = [
  {
    id: 'elena',
    name: 'Elena Vance',
    origin: 'Switzerland · Sample Review',
    rating: 5,
    quote:
      '"Starting our trip in Samdrup Jongkhar gave us a side of Bhutan few tourists ever see. Our guide Karma made every monastery visit deeply personal."',
    avatar:
      'https://lh3.googleusercontent.com/aida/ALJJyrAdsbroSdEu55ziVTNzXu3XM7Hctj2zgFWehbzVxgnKw3lC5jW_lnvzPoKjv9K9qpU7AeE6ToHvDukZnb8XRp_lZBrtBEGlDlGquUYyTeyi5iyt_pHRsusYPDnAYIY-dopmM2Z82KmXUsudB3t6vmOt5nrpKCnyjTjJF-tmMVeGIIFtN5QJPBfaHjZybSdClMJD7FgWa1W7Cy6uCHq3Im-cTjO3tQJCzpazUsBL96xbHio8Jtv8',
    packageTitle: 'Samdrup Jongkhar Cultural Discovery',
  },
  {
    id: 'kenji',
    name: 'Kenji Takahashi',
    origin: 'Japan · Sample Review',
    rating: 5,
    quote:
      '"Every sunrise spot in Bumthang and Trashigang was timed to perfection. Beyond Peaks handled our permits and mountain drives effortlessly."',
    avatar:
      'https://lh3.googleusercontent.com/aida/ALJJyrAkOgS8je3beLXXVLEkTe5iK-egsQKsNpsMPS9kX8a1vsxldCqt2sXYpjrof8JwqCkgYTPD_-Q0kZzz2etjiMZ49SWi6OvFG5xmWX5I1xRFgZffgWQvIPOQxC0Q2k8lel2uQMzCR_sGh1-_60dF7KlO9xoh1BygyFX2Sn5zHhI6c3OwJVwFGQjggAlEv64WL97JP68PQ8o_yfJ3D6WXyj8u0eDy-7CzVeY9Drz_e9-zB5Cv_f8',
    packageTitle: 'Bhutan Heritage & Culture Tour',
  },
  {
    id: 'priya',
    name: 'Priya Nair',
    origin: 'India · Sample Review',
    rating: 5,
    quote:
      '"Traveling with my parents was comfortable and stress-free. The team arranged warm boutique stays and authentic home-cooked Bhutanese meals."',
    avatar:
      'https://lh3.googleusercontent.com/aida/ALJJyrB15SXn4orSH8vpH8nTwENt7h3H0L9RYfhIB4y_i16-wQXFG6BgZBVbI2p9zHWWnIW1eYXzXWjVes60cxRXKS3DnuOgp8Z8s3xs1yMUrHj0DD5k5ocm1gxRUoHr5gvDzMzrgPvNy2xgH9FZ4gy82pIgy4rI8YTHG596_h1yGMwU48pPPMxzIUc3BO3JWL4KpkfGFnnaQlzwcW5zlMnYCFo2FUy2cdkhH-gSkMfamjaoAxCw54jK',
    packageTitle: 'Thimphu and Paro Highlights',
  },
];

export const DESTINATION_FILTER_OPTIONS = [
  { value: 'all', label: 'All Destinations' },
  { value: 'Samdrup Jongkhar', label: 'Samdrup Jongkhar' },
  { value: 'Eastern Bhutan', label: 'Eastern Bhutan' },
  { value: 'Thimphu & Paro', label: 'Thimphu & Paro' },
  { value: 'Bumthang', label: 'Bumthang' },
  { value: 'Punakha', label: 'Punakha' },
];

export const TOUR_TYPE_OPTIONS = [
  { value: 'all', label: 'All Tour Types' },
  { value: 'Cultural', label: 'Cultural Tour' },
  { value: 'Adventure', label: 'Adventure' },
  { value: 'Trekking', label: 'Himalayan Trekking' },
  { value: 'Heritage', label: 'Heritage & Monasteries' },
];

export const TRAVELERS_OPTIONS: { value: TravelersOption; count: number }[] = [
  { value: '2 Travelers', count: 2 },
  { value: '1 Solo Traveler', count: 1 },
  { value: '3–4 Travelers', count: 4 },
  { value: '5+ Group', count: 6 },
];

export const ACCOMMODATION_SUPPLEMENTS_BTN: Record<AccommodationTier, { perNight: number; note: string }> = {
  'Standard Boutique': { perNight: 0, note: 'Included curated 3-star & boutique lodges' },
  'Heritage 4-Star': { perNight: 6500, note: 'Upgraded heritage properties where available' },
  'Luxury Lodge': { perNight: 21000, note: 'Premier valley retreats & signature dining' },
};

export const DEFAULT_MBOB_DETAILS: MbobDetails = {
  accountName: 'Beyond Peaks Tour & Travel (Placeholder)',
  accountNumber: 'Set in Admin Pricing',
  branch: 'Samdrup Jongkhar Branch, Bank of Bhutan',
};

export const POLICY_CONTENT: Record<
  PolicyTab,
  { label: string; title: string; updated: string; sections: { heading: string; body: string }[] }
> = {
  faq: {
    label: 'Travel FAQ',
    title: 'Bhutan Travel FAQ',
    updated: 'Updated for 2026–2027 travel seasons',
    sections: [
      {
        heading: 'How do I enter Bhutan via Samdrup Jongkhar?',
        body: 'The closest major airport to Samdrup Jongkhar is Lokpriya Gopinath Bordoloi International Airport (GAU) in Guwahati, Assam—approximately a 3-hour private drive from the Bhutanese gate. Our team assists with cross-border pickup, route permits, and smooth immigration clearance.',
      },
      {
        heading: 'Are visa and Sustainable Development Fee (SDF) handled by Beyond Peaks?',
        body: 'Yes. Once your itinerary is confirmed, we guide you through passport verification, visa or regional entry permits, and the applicable Kingdom of Bhutan Sustainable Development Fee (SDF) before departure so every checkpoint runs effortlessly.',
      },
      {
        heading: 'Can sample tour prices and itineraries be customized?',
        body: 'Every itinerary displayed on our homepage is a customizable starting blueprint with sample Ngultrum (Nu.) pricing. We regularly adjust trip length, pacing for seniors or families, festival timings, hotel tiers, and east-to-west routing.',
      },
      {
        heading: 'What payment methods do you accept?',
        body: 'We accept Bank of Bhutan (mBOB) transfers and Cash only (Bhutanese Ngultrum, Nu.). Online card payments are not used. After confirming your trip dates and availability, you can transfer via mBOB and share your journal number, or pay in cash directly upon arrival at our Samdrup Jongkhar office.',
      },
      {
        heading: 'When is the best time to visit Eastern & Western Bhutan?',
        body: 'Spring (March–May) showcases blooming rhododendrons and lush passes, while autumn (September–November) offers crystal-clear Himalayan views and major Tsechu festivals. Winter (December–February) is crisp, quiet, and wonderful for Samdrup Jongkhar, Punakha, and crane viewing in Bomdeling.',
      },
    ],
  },
  privacy: {
    label: 'Privacy Policy',
    title: 'Privacy Policy',
    updated: 'Effective January 2026',
    sections: [
      {
        heading: 'Information You Share With Us',
        body: 'When requesting a tour booking or custom itinerary, we collect contact details such as your full name, email address, phone number, preferred travel dates, and itinerary notes strictly to prepare accurate travel proposals and assist with Bhutan entry permits.',
      },
      {
        heading: 'Local Preview Storage',
        body: 'In this interactive web preview, booking requests, saved tour packages, traveler profile details, and administrator sample-price edits are stored locally in your browser via localStorage so you can revisit them anytime on this device.',
      },
      {
        heading: 'Responsible Handling',
        body: 'Beyond Peaks never sells traveler information to third parties. For confirmed departures handled with our Samdrup Jongkhar desk, required details are submitted solely to relevant Bhutanese hospitality partners and official immigration authorities.',
      },
    ],
  },
  terms: {
    label: 'Terms & Conditions',
    title: 'Terms & Conditions',
    updated: 'Effective January 2026',
    sections: [
      {
        heading: 'Sample Pricing & Currency',
        body: 'Prices displayed in Bhutanese Ngultrum (Nu.)—and optional USD approximations calculated at Nu. 84 per USD—serve as sample per-person guidance based on twin sharing. Final written quotations confirm seasonal hotel availability, domestic flights, and government fees.',
      },
      {
        heading: 'Booking Confirmation & Payment',
        body: 'Submitting a reservation request records your preferred package, dates, and payment choice (Bank of Bhutan mBOB transfer or Cash) as Pending Confirmation. Online card payments are not used; a Beyond Peaks coordinator verifies availability and confirms final settlement via mBOB or in-person cash before initiating permits.',
      },
      {
        heading: 'Mountain Weather & Route Flexibility',
        body: 'Because Himalayan weather and road maintenance can occasionally affect high passes such as Thrumshing La or Kori La, your guide reserves the right to adjust daily sequences safely while preserving equivalent comfort and experiences.',
      },
    ],
  },
  cancellation: {
    label: 'Cancellation Policy',
    title: 'Cancellation & Rescheduling Policy',
    updated: 'Effective January 2026',
    sections: [
      {
        heading: 'Standard Cancellation Schedule',
        body: 'Cancellations received 45 or more days prior to arrival receive a full refund of land arrangements minus bank transfer fees. Cancellations 30–44 days prior incur a 20% fee; 15–29 days prior incur a 50% fee; within 14 days of arrival bookings are generally non-refundable.',
      },
      {
        heading: 'Flexible Date Changes',
        body: 'Need to shift your journey? Date postponements requested at least 30 days ahead are accommodated without agency change fees, subject only to seasonal lodge rate differences and airline reissue policies.',
      },
      {
        heading: 'Travel Insurance Recommendation',
        body: 'We strongly encourage comprehensive travel insurance covering trip interruption, flight delays into Paro or Guwahati, baggage protection, and—for alpine trekking itineraries—emergency high-altitude medical evacuation.',
      },
    ],
  },
};

export function formatPrice(amountBtn: number, currency: Currency): string {
  const safe = Math.max(0, Math.round(amountBtn));
  if (currency === 'USD') {
    const usd = Math.round(safe / BTN_PER_USD);
    return `$${usd.toLocaleString('en-US')}`;
  }
  return `Nu. ${safe.toLocaleString('en-US')}`;
}

export function getTravelersCount(option: TravelersOption): number {
  return TRAVELERS_OPTIONS.find((item) => item.value === option)?.count ?? 2;
}

export function generateReference(prefix: 'BP' | 'INQ'): string {
  const random = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-2027-${random}`;
}
