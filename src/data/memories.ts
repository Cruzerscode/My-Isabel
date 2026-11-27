export interface AudioTrack {
  id: string;
  title: string;
  artist: string;
  streamUrl: string;
  isCustomFile?: boolean;
}

export interface MemoryItem {
  id: string;
  type: 'photo' | 'video';
  src: string;
  date: string;
  caption: string;
  tilt: string;
  aspect?: 'portrait' | 'square' | 'tall';
}

export interface ReasonCard {
  id: number;
  title: string;
  note: string;
  tag: string;
}

export interface LoveLetterContent {
  dateLine: string;
  greeting: string;
  paragraphs: string[];
  closing: string;
  signature: string;
}

export const DEFAULT_LETTER: LoveLetterContent = {
  dateLine: 'Written for you, always',
  greeting: 'My Dearest Isabel,',
  paragraphs: [
    'Every time I look through our camera roll, I realize my favorite version of life is simply the one where you are right beside me—whether we are laughing mid-sentence on a dusty afternoon walk, dancing out of rhythm in front of the mirror, or staying on a forty-three-minute video call just to watch each other smile before sleep.',
    'You carry a warmth that turns ordinary moments into keepsakes. Even on the days separated by distance, seeing your face light up the screen—after long camp parades, during late-night face-mask giggles, or wrapped up in your quiet confidence—reminds me how rare and effortless it feels to love you.',
    'Thank you for being my peace, my favorite distraction, and the sweetest chapter of my days. This little corner of the internet is yours: a quiet place to revisit how deeply you are cherished, today and for every season ahead.',
  ],
  closing: 'Forever yours,',
  signature: 'With all my love',
};

/**
 * Curated memory items loaded directly from /media/ (served from public/media/).
 * To add or swap files for Vercel deployment, place them in public/media/
 * and reference them as "/media/photo1.jpg" or "/media/video1.mp4".
 */
export const MEMORIES: MemoryItem[] = [
  {
    id: 'mtag-portrait',
    type: 'photo',
    src: '/media/MTAG9112_f4278e3f.JPG',
    date: 'Golden Afternoon',
    caption: 'Your hand resting on my shoulder—still one of my favorite frames of us.',
    tilt: '-rotate-2',
    aspect: 'portrait',
  },
  {
    id: 'bskv-walk',
    type: 'video',
    src: '/media/BSKV2982_3953d0c6.MP4',
    date: 'Street Stroll',
    caption: 'Turning an ordinary walk into a memory just by smiling at the lens.',
    tilt: 'rotate-1',
    aspect: 'tall',
  },
  {
    id: 'teeu-golden',
    type: 'photo',
    src: '/media/TEEU9207_73254187.JPG',
    date: 'Sunlit Smiles',
    caption: 'Two big smiles, zero filter needed when we are together.',
    tilt: '-rotate-[1.25deg]',
    aspect: 'portrait',
  },
  {
    id: 'goov-kisses',
    type: 'video',
    src: '/media/GOOV5879_4a18072f.MP4',
    date: 'Quiet Hours',
    caption: 'Living in the clouds whenever you lean in close.',
    tilt: 'rotate-[1.25deg]',
    aspect: 'tall',
  },
  {
    id: 'wksp-champagne',
    type: 'photo',
    src: '/media/WKSP5244_721be51b.JPG',
    date: 'Evening Glow',
    caption: 'Catching every bit of light in that champagne shimmer.',
    tilt: '-rotate-2',
    aspect: 'portrait',
  },
  {
    id: 'img-2543-dance',
    type: 'video',
    src: '/media/IMG_2543_5ab0c9e7.MOV',
    date: 'Living Room Rhythm',
    caption: 'Our private dance floor—no choreography, just pure joy.',
    tilt: 'rotate-1',
    aspect: 'tall',
  },
  {
    id: 'tesg-kisses',
    type: 'photo',
    src: '/media/TESG4369_f82d9f76.JPG',
    date: 'Editorial Frame',
    caption: 'Sealed in crimson kisses and effortless grace.',
    tilt: '-rotate-[1.25deg]',
    aspect: 'portrait',
  },
  {
    id: 'img-2460-mask',
    type: 'video',
    src: '/media/IMG_2460_09a8dcdf.MOV',
    date: 'Skincare Night',
    caption: 'Face masks on, singing Merry Christmas out of season and laughing nonstop.',
    tilt: 'rotate-[1.25deg]',
    aspect: 'tall',
  },
  {
    id: 'livo-nysc',
    type: 'photo',
    src: '/media/LIVO1870_e7e0ca11.JPG',
    date: 'Camp Pride',
    caption: 'Standing tall and glowing even under the midday parade sun.',
    tilt: '-rotate-2',
    aspect: 'portrait',
  },
  {
    id: 'img-9476-embrace',
    type: 'video',
    src: '/media/IMG_9476_e390e52a.MOV',
    date: 'Close Embrace',
    caption: 'Right where I always want to keep you—safe in my arms.',
    tilt: 'rotate-1',
    aspect: 'tall',
  },
  {
    id: 'img-7593-queen',
    type: 'photo',
    src: '/media/IMG_7593_9af6fb7e.PNG',
    date: '43:40 Call',
    caption: 'Saved in my phone as "My Queen"—forty-three minutes that still felt too short.',
    tilt: '-rotate-[1.25deg]',
    aspect: 'tall',
  },
  {
    id: 'datm-blue',
    type: 'video',
    src: '/media/DATM0511_8f937c3e.MP4',
    date: 'Royal Blue',
    caption: 'Sunglasses perched up high, vibing softly to the afternoon.',
    tilt: 'rotate-[1.25deg]',
    aspect: 'tall',
  },
  {
    id: 'widwe-mirror',
    type: 'photo',
    src: '/media/WIDWE2110_de9d6760.JPG',
    date: 'Midnight Blue',
    caption: 'Mirror reflections and matching slippers under soft neon.',
    tilt: '-rotate-2',
    aspect: 'tall',
  },
  {
    id: 'img-2545-dance2',
    type: 'video',
    src: '/media/IMG_2545_86505de2.MOV',
    date: 'Encore',
    caption: 'When one song ends and we still refuse to stop dancing.',
    tilt: 'rotate-1',
    aspect: 'tall',
  },
  {
    id: 'qobu-mirror',
    type: 'photo',
    src: '/media/QOBU1398_b9e70cb9.JPG',
    date: 'Warm Light',
    caption: 'A quiet mirror check bathed in amber light.',
    tilt: '-rotate-[1.25deg]',
    aspect: 'tall',
  },
  {
    id: 'img-7762-stroll',
    type: 'video',
    src: '/media/IMG_7762_555ea54d.MOV',
    date: 'Afternoon Errands',
    caption: 'Even running errands feels like a date when you walk beside me.',
    tilt: 'rotate-[1.25deg]',
    aspect: 'tall',
  },
  {
    id: 'lzlt-camp',
    type: 'photo',
    src: '/media/LZLT6203_793946b8.JPG',
    date: 'Field Days',
    caption: 'All white kit, bright smile, and unstoppable energy.',
    tilt: '-rotate-2',
    aspect: 'portrait',
  },
  {
    id: 'fldf-mesh',
    type: 'video',
    src: '/media/FLDF9154_865f12b3.MP4',
    date: 'Weekend Vibe',
    caption: 'That butterfly pendant catching the breeze while you smile.',
    tilt: 'rotate-1',
    aspect: 'tall',
  },
  {
    id: 'img-9909-mirror',
    type: 'photo',
    src: '/media/IMG_9909_bbd768dc.JPG',
    date: 'Late Night',
    caption: 'Wrapped up together in the blue glow.',
    tilt: '-rotate-[1.25deg]',
    aspect: 'tall',
  },
  {
    id: 'hajh-closeup',
    type: 'video',
    src: '/media/HAJH9283_35c44298.MP4',
    date: 'Soft Focus',
    caption: 'Gentle touches and stolen kisses when the room goes quiet.',
    tilt: 'rotate-[1.25deg]',
    aspect: 'tall',
  },
  {
    id: 'img-6287-call',
    type: 'photo',
    src: '/media/IMG_6287_4f2d8579.PNG',
    date: 'Across Miles',
    caption: 'Checking in from camp, still brightening my whole day on screen.',
    tilt: '-rotate-2',
    aspect: 'tall',
  },
  {
    id: 'swms-olive',
    type: 'video',
    src: '/media/SWMS8374_584a7f5e.MP4',
    date: 'Olive & Gold',
    caption: 'Sun-kissed skin and the prettiest grin.',
    tilt: 'rotate-1',
    aspect: 'tall',
  },
  {
    id: 'img-e2542-candid',
    type: 'photo',
    src: '/media/IMG_E2542_3dfd00ac.JPG',
    date: 'Between Frames',
    caption: 'A candid second from our favorite night dancing indoors.',
    tilt: '-rotate-[1.25deg]',
    aspect: 'tall',
  },
  {
    id: 'iozc-salute',
    type: 'video',
    src: '/media/IOZC3910_c2da12de.MP4',
    date: 'Golden Sky',
    caption: 'A crisp salute under an endless blue horizon.',
    tilt: 'rotate-[1.25deg]',
    aspect: 'tall',
  },
  {
    id: 'img-7594-scarf',
    type: 'photo',
    src: '/media/IMG_7594_bb2c9e6f.PNG',
    date: 'FaceTime Check-In',
    caption: 'Thumbs up from me, radiant smile from you.',
    tilt: '-rotate-2',
    aspect: 'tall',
  },
  {
    id: 'img-3894-jersey',
    type: 'video',
    src: '/media/IMG_3894_5ae92cb5.MOV',
    date: 'Playful Banter',
    caption: 'Leather jacket, number 16, and your signature side-eye laugh.',
    tilt: 'rotate-1',
    aspect: 'tall',
  },
  {
    id: 'img-6288-grass',
    type: 'photo',
    src: '/media/IMG_6288_76a43c6a.PNG',
    date: 'Green Fields',
    caption: 'Caught mid-laugh on a video call in the open air.',
    tilt: '-rotate-[1.25deg]',
    aspect: 'tall',
  },
  {
    id: 'qguu-cuddle',
    type: 'video',
    src: '/media/QGUU4554_7d6bf52c.MP4',
    date: 'Sweet Company',
    caption: 'Every second with you feels effortless.',
    tilt: 'rotate-[1.25deg]',
    aspect: 'tall',
  },
  {
    id: 'img-7799-pink',
    type: 'photo',
    src: '/media/IMG_7799_60f5a689.PNG',
    date: 'Cozy Evening',
    caption: 'Soft pink knit and quiet talks before saying goodnight.',
    tilt: '-rotate-2',
    aspect: 'tall',
  },
  {
    id: 'tljf-cocoa',
    type: 'video',
    src: '/media/TLJF6315_0a81d44b.MP4',
    date: 'Natural Curls',
    caption: 'Warm earth tones and a smile that stops time.',
    tilt: 'rotate-1',
    aspect: 'tall',
  },
  {
    id: 'lucs-blue',
    type: 'video',
    src: '/media/LUCS9603_6eeb17be.MP4',
    date: 'Breezy Walk',
    caption: 'Embroidered blue and a glance that always wins me over.',
    tilt: '-rotate-[1.25deg]',
    aspect: 'tall',
  },
  {
    id: 'dsfu-sky',
    type: 'video',
    src: '/media/DSFU1321_828e1199.MP4',
    date: 'Clear Skies',
    caption: 'Humming softly into the afternoon sun.',
    tilt: 'rotate-[1.25deg]',
    aspect: 'tall',
  },
  {
    id: 'img-7763-laugh',
    type: 'video',
    src: '/media/IMG_7763_1b99d876.MOV',
    date: 'Outside the Shop',
    caption: 'Making jokes on the sidewalk like we own the afternoon.',
    tilt: '-rotate-1',
    aspect: 'tall',
  },
  {
    id: 'kvcw-bella',
    type: 'video',
    src: '/media/KVCW3255_79d746bf.MP4',
    date: 'Bella',
    caption: 'Twenty-six minutes in and neither of us wants to hang up.',
    tilt: 'rotate-1',
    aspect: 'tall',
  },
  {
    id: 'ubqk-couch',
    type: 'video',
    src: '/media/UBQK6145_cb8723c4.MP4',
    date: 'Good Company',
    caption: 'Sharing laughs and warm moments on the red couch.',
    tilt: '-rotate-[1.25deg]',
    aspect: 'tall',
  },
  {
    id: 'uvaq-mirror',
    type: 'video',
    src: '/media/UVAQ6238_df7effdd.MP4',
    date: 'Soft Pink',
    caption: 'A quick mirror hello you sent just to make my day.',
    tilt: 'rotate-[0.75deg]',
    aspect: 'tall',
  },
];

export const REASONS_I_ADORE_YOU: ReasonCard[] = [
  {
    id: 1,
    tag: 'Every Call',
    title: 'How 43 minutes never feels long enough',
    note: 'Whether you are tired after a long day or walking under the afternoon sun, the second your face appears on FaceTime, everything else goes quiet.',
  },
  {
    id: 2,
    tag: 'Your Laugh',
    title: 'The unguarded way you giggle with me',
    note: 'From singing off-key in face masks to cracking up mid-sentence on the sidewalk, your laugh is my favorite sound in any room.',
  },
  {
    id: 3,
    tag: 'Dance Nights',
    title: 'Our zero-choreography mirror concerts',
    note: 'You turn an ordinary night indoors into the best party I have ever been to—just us, good music, and no one watching.',
  },
  {
    id: 4,
    tag: 'Your Presence',
    title: 'The peace I feel when you hold onto me',
    note: 'The moment your hand rests on my shoulder or your head leans into my chest, every worry I carried that day dissolves.',
  },
  {
    id: 5,
    tag: 'Your Grace',
    title: 'How effortlessly radiant you are',
    note: 'From khaki camp gear under the hot sun to a shimmering champagne dress under blue lights, you carry beauty with such quiet confidence.',
  },
  {
    id: 6,
    tag: 'Little Details',
    title: 'The butterfly necklace & your expressive eyes',
    note: 'Even before you say a word, your eyes tell the whole story—playful, warm, fierce, and endlessly kind.',
  },
  {
    id: 7,
    tag: 'Across Distance',
    title: 'How you show up even from miles away',
    note: 'Sending quick mirror clips and staying on video calls while going about your day makes distance feel smaller than it ever should.',
  },
  {
    id: 8,
    tag: 'Your Spirit',
    title: 'Your strength and softness side by side',
    note: 'You handle every challenge with resilience, yet still keep your heart tender, affectionate, and full of warmth for the people you love.',
  },
  {
    id: 9,
    tag: 'Ordinary Days',
    title: 'Turning errands into my favorite dates',
    note: 'Walking down dusty roads, stopping by corner shops, joking behind the camera—with you, nowhere boring exists.',
  },
  {
    id: 10,
    tag: 'Our Future',
    title: 'All the chapters still waiting for us',
    note: 'As much as I treasure every photo and clip we already have, my favorite part of loving you is knowing how many memories are still ahead.',
  },
];
