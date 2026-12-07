import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type {
  AccountStatus,
  AgeGroup,
  ArtworkCategory,
  ArtworkStatus,
  CreativeChallenge,
  DiscussionCategory,
  ReportContentType,
  ReportStatus,
  UserRole,
} from '../src/types/artnest.ts';

export interface StoredProfile {
  id: string;
  fullName: string;
  email: string;
  passwordHash: string | null;
  role: UserRole;
  status: AccountStatus;
  avatarUrl: string;
  bio: string;
  shareDisplayPreference: 'first_name_initial' | 'pseudonym_only';
  consentAcceptedAt: string;
  createdAt: string;
}

export interface StoredChild {
  id: string;
  parentId: string;
  displayName: string;
  ageGroup: AgeGroup;
  interests: string;
  isPrivate: boolean;
  createdAt: string;
}

export interface StoredArtwork {
  id: string;
  parentId: string;
  childId: string;
  title: string;
  description: string;
  category: ArtworkCategory;
  inspiration: string;
  imageUrl: string;
  visualPreset?: string;
  status: ArtworkStatus;
  moderationReason: string;
  isSample?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface StoredArtworkLike {
  id: string;
  artworkId: string;
  parentId: string;
  createdAt: string;
}

export interface StoredArtworkComment {
  id: string;
  artworkId: string;
  parentId: string;
  comment: string;
  status: 'visible' | 'removed';
  createdAt: string;
}

export interface StoredDiscussion {
  id: string;
  parentId: string;
  title: string;
  content: string;
  category: DiscussionCategory;
  status: 'visible' | 'removed';
  isSample?: boolean;
  createdAt: string;
}

export interface StoredDiscussionLike {
  id: string;
  discussionId: string;
  parentId: string;
  createdAt: string;
}

export interface StoredDiscussionComment {
  id: string;
  discussionId: string;
  parentId: string;
  comment: string;
  status: 'visible' | 'removed';
  createdAt: string;
}

export interface StoredReport {
  id: string;
  reporterId: string;
  contentType: ReportContentType;
  contentId: string;
  reason: string;
  description: string;
  status: ReportStatus;
  resolutionNote: string;
  createdAt: string;
}

export interface StoredNotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface DatabaseState {
  profiles: StoredProfile[];
  children: StoredChild[];
  artworks: StoredArtwork[];
  artworkLikes: StoredArtworkLike[];
  artworkComments: StoredArtworkComment[];
  discussions: StoredDiscussion[];
  discussionLikes: StoredDiscussionLike[];
  discussionComments: StoredDiscussionComment[];
  reports: StoredReport[];
  notifications: StoredNotification[];
  challenges: CreativeChallenge[];
  resetTokens: { email: string; code: string; expiresAt: number }[];
}

const DATA_DIR = path.resolve(process.cwd(), '.data');
export const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');
const DB_FILE = path.resolve(DATA_DIR, 'artnest-db.json');

function ensureDirectories(): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

function createInitialSeed(): DatabaseState {
  const daysAgo = (days: number) => new Date(Date.now() - days * 86400_000).toISOString();

  const profiles: StoredProfile[] = [
    {
      id: 'parent-maya',
      fullName: 'Maya Lin',
      email: 'maya.lin@example.com',
      passwordHash: null,
      role: 'parent',
      status: 'active',
      avatarUrl: 'lavender',
      bio: 'Mom of two curious sketchers. Weekend watercolor explorer and homeschool art club organizer.',
      shareDisplayPreference: 'pseudonym_only',
      consentAcceptedAt: daysAgo(45),
      createdAt: daysAgo(45),
    },
    {
      id: 'parent-daniel',
      fullName: 'Daniel Park',
      email: 'daniel.park@example.com',
      passwordHash: null,
      role: 'parent',
      status: 'active',
      avatarUrl: 'mint',
      bio: 'Dad cheering on cardboard engineering, origami cities, and messy kitchen table crafts.',
      shareDisplayPreference: 'first_name_initial',
      consentAcceptedAt: daysAgo(38),
      createdAt: daysAgo(38),
    },
    {
      id: 'parent-priya',
      fullName: 'Priya Nair',
      email: 'priya.nair@example.com',
      passwordHash: null,
      role: 'parent',
      status: 'active',
      avatarUrl: 'peach',
      bio: 'Encouraging slow screen-free afternoons with botanical sketching and clay sculptures.',
      shareDisplayPreference: 'pseudonym_only',
      consentAcceptedAt: daysAgo(30),
      createdAt: daysAgo(30),
    },
    {
      id: 'parent-elena',
      fullName: 'Elena Morales',
      email: 'elena.morales@example.com',
      passwordHash: null,
      role: 'parent',
      status: 'active',
      avatarUrl: 'sun',
      bio: 'Bilingual parent sharing creative storytelling prompts and recycled craft ideas.',
      shareDisplayPreference: 'pseudonym_only',
      consentAcceptedAt: daysAgo(22),
      createdAt: daysAgo(22),
    },
    {
      id: 'admin-core',
      fullName: 'ArtNest Safety Steward',
      email: 'admin@artnest.community',
      passwordHash: null,
      role: 'admin',
      status: 'active',
      avatarUrl: 'plum',
      bio: 'Community safety moderator and artwork curator.',
      shareDisplayPreference: 'pseudonym_only',
      consentAcceptedAt: daysAgo(60),
      createdAt: daysAgo(60),
    },
  ];

  const children: StoredChild[] = [
    {
      id: 'child-1',
      parentId: 'parent-maya',
      displayName: 'SunnyBrush',
      ageGroup: 'Ages 7-9',
      interests: 'Watercolors, butterflies, botanical gardens',
      isPrivate: true,
      createdAt: daysAgo(44),
    },
    {
      id: 'child-2',
      parentId: 'parent-maya',
      displayName: 'DinoSketcher',
      ageGroup: 'Ages 4-6',
      interests: 'Oil pastels, dinosaurs, outer space',
      isPrivate: true,
      createdAt: daysAgo(40),
    },
    {
      id: 'child-3',
      parentId: 'parent-daniel',
      displayName: 'PaperFox',
      ageGroup: 'Ages 7-9',
      interests: 'Origami, cut-paper towns, tiny architecture',
      isPrivate: true,
      createdAt: daysAgo(37),
    },
    {
      id: 'child-4',
      parentId: 'parent-priya',
      displayName: 'CoralPainter',
      ageGroup: 'Ages 10-12',
      interests: 'Acrylic ocean life, sea turtles, coral color palettes',
      isPrivate: true,
      createdAt: daysAgo(29),
    },
    {
      id: 'child-5',
      parentId: 'parent-priya',
      displayName: 'ClayOwl',
      ageGroup: 'Ages 7-9',
      interests: 'Air-dry clay birds, woodland animals, glazing',
      isPrivate: true,
      createdAt: daysAgo(25),
    },
    {
      id: 'child-6',
      parentId: 'parent-elena',
      displayName: 'StarlightInk',
      ageGroup: 'Ages 10-12',
      interests: 'Digital tablet illustration, galaxies, storybook covers',
      isPrivate: true,
      createdAt: daysAgo(21),
    },
  ];

  const artworks: StoredArtwork[] = [
    {
      id: 'art-1',
      parentId: 'parent-maya',
      childId: 'child-1',
      title: 'Meadow of Lavender Butterflies',
      description:
        'Painted on textured cotton paper after spotting swallowtails in our backyard herb garden. Used wet-on-wet washes for the petals.',
      category: 'Painting',
      inspiration: 'Morning butterfly walk in the neighborhood park',
      imageUrl: '/src/assets/images/art_watercolor_garden_1796652061704.jpg',
      status: 'approved',
      moderationReason: 'Verified safe and original family watercolor.',
      isSample: true,
      createdAt: daysAgo(12),
      updatedAt: daysAgo(11),
    },
    {
      id: 'art-2',
      parentId: 'parent-maya',
      childId: 'child-2',
      title: 'Starry Night Dinosaur Explorer',
      description:
        'A friendly green dinosaur gazing up at swirling pastel planets and a bright crescent moon, drawn with thick waxy oil pastels.',
      category: 'Drawing',
      inspiration: 'Library bedtime book about constellations and fossils',
      imageUrl: '/src/assets/images/art_crayon_dinosaur_1796652061378.jpg',
      status: 'approved',
      moderationReason: 'Approved for public gallery.',
      isSample: true,
      createdAt: daysAgo(10),
      updatedAt: daysAgo(9),
    },
    {
      id: 'art-3',
      parentId: 'parent-daniel',
      childId: 'child-3',
      title: 'Sunny Pastel Paper Village',
      description:
        'Cut and layered colored cardstock cottages, patterned roofs, and folded origami birds flying beneath a cheerful paper sun.',
      category: 'Paper Art',
      inspiration: 'Rainy Sunday afternoon scrap-paper challenge',
      imageUrl: '/src/assets/images/art_paper_collage_town_1796652061383.jpg',
      status: 'approved',
      moderationReason: 'Approved for public gallery.',
      isSample: true,
      createdAt: daysAgo(8),
      updatedAt: daysAgo(8),
    },
    {
      id: 'art-4',
      parentId: 'parent-priya',
      childId: 'child-4',
      title: 'Coral Reef Sea Turtle Parade',
      description:
        'Thick acrylic brushstrokes swirling turquoise waves around four sea turtles and brightly textured coral sponges.',
      category: 'Painting',
      inspiration: 'Aquarium visit and marine biology picture book',
      imageUrl: '/src/assets/images/art_acrylic_ocean_1796652061904.jpg',
      status: 'approved',
      moderationReason: 'Approved for public gallery.',
      isSample: true,
      createdAt: daysAgo(7),
      updatedAt: daysAgo(6),
    },
    {
      id: 'art-5',
      parentId: 'parent-priya',
      childId: 'child-5',
      title: 'Lavender Woodland Clay Owl',
      description:
        'Hand-sculpted from air-dry clay using a wooden toothpick for feather textures, then painted in soft lavender, peach, and yellow.',
      category: 'Craft',
      inspiration: 'Autumn owl spotting trail',
      imageUrl: '/src/assets/images/art_clay_craft_owl_1796652063085.jpg',
      status: 'approved',
      moderationReason: 'Approved for public gallery.',
      isSample: true,
      createdAt: daysAgo(6),
      updatedAt: daysAgo(5),
    },
    {
      id: 'art-6',
      parentId: 'parent-elena',
      childId: 'child-6',
      title: 'Orbiting Lanterns Digital Sketch',
      description:
        'Created on a drawing tablet using soft pastel brush layers, glowing geometric moons, and floating paper lanterns.',
      category: 'Digital Art',
      inspiration: 'Lantern festival lights and astronomy club',
      imageUrl: '',
      visualPreset: 'digital-galaxy',
      status: 'approved',
      moderationReason: 'Approved for public gallery.',
      isSample: true,
      createdAt: daysAgo(5),
      updatedAt: daysAgo(5),
    },
    {
      id: 'art-7',
      parentId: 'parent-daniel',
      childId: 'child-3',
      title: 'Three Mint Origami Cranes',
      description:
        'Folded from hand-patterned square papers and arranged over a pastel horizon line to celebrate patience and symmetry.',
      category: 'Paper Art',
      inspiration: 'Learning traditional paper folding together',
      imageUrl: '',
      visualPreset: 'origami-cranes',
      status: 'approved',
      moderationReason: 'Approved for public gallery.',
      isSample: true,
      createdAt: daysAgo(4),
      updatedAt: daysAgo(4),
    },
    {
      id: 'art-8',
      parentId: 'parent-maya',
      childId: 'child-1',
      title: 'Pressed Petal Herb Sketchbook',
      description:
        'Colored pencil botanical studies of rosemary, chamomile, and lavender sprigs collected on a weekend walk.',
      category: 'Drawing',
      inspiration: 'Nature journaling prompt',
      imageUrl: '',
      visualPreset: 'pastel-botanical',
      status: 'approved',
      moderationReason: 'Approved for public gallery.',
      isSample: true,
      createdAt: daysAgo(3),
      updatedAt: daysAgo(3),
    },
    {
      id: 'art-9',
      parentId: 'parent-elena',
      childId: 'child-6',
      title: 'Cardboard Rocket Launchpad',
      description:
        'Mixed-media recycled cardboard rocket collage with metallic foil fins and tempera clouds.',
      category: 'Other',
      inspiration: 'Recycled materials space week project',
      imageUrl: '',
      visualPreset: 'tempera-rocket',
      status: 'approved',
      moderationReason: 'Approved for public gallery.',
      isSample: true,
      createdAt: daysAgo(2),
      updatedAt: daysAgo(2),
    },
    {
      id: 'art-10',
      parentId: 'parent-daniel',
      childId: 'child-3',
      title: 'Mosaic Garden Stepping Tile',
      description:
        'Colorful geometric paper-tile mosaic inspired by conservatory glasshouses. Currently awaiting moderator review.',
      category: 'Craft',
      inspiration: 'Botanic conservatory tile patterns',
      imageUrl: '',
      visualPreset: 'mosaic-garden',
      status: 'pending',
      moderationReason: '',
      isSample: true,
      createdAt: daysAgo(1),
      updatedAt: daysAgo(1),
    },
  ];

  const artworkLikes: StoredArtworkLike[] = [
    { id: 'like-1', artworkId: 'art-1', parentId: 'parent-daniel', createdAt: daysAgo(10) },
    { id: 'like-2', artworkId: 'art-1', parentId: 'parent-priya', createdAt: daysAgo(9) },
    { id: 'like-3', artworkId: 'art-1', parentId: 'parent-elena', createdAt: daysAgo(8) },
    { id: 'like-4', artworkId: 'art-2', parentId: 'parent-daniel', createdAt: daysAgo(9) },
    { id: 'like-5', artworkId: 'art-2', parentId: 'parent-elena', createdAt: daysAgo(8) },
    { id: 'like-6', artworkId: 'art-3', parentId: 'parent-maya', createdAt: daysAgo(7) },
    { id: 'like-7', artworkId: 'art-3', parentId: 'parent-priya', createdAt: daysAgo(6) },
    { id: 'like-8', artworkId: 'art-4', parentId: 'parent-maya', createdAt: daysAgo(6) },
    { id: 'like-9', artworkId: 'art-4', parentId: 'parent-daniel', createdAt: daysAgo(5) },
    { id: 'like-10', artworkId: 'art-4', parentId: 'parent-elena', createdAt: daysAgo(5) },
    { id: 'like-11', artworkId: 'art-5', parentId: 'parent-maya', createdAt: daysAgo(4) },
    { id: 'like-12', artworkId: 'art-6', parentId: 'parent-priya', createdAt: daysAgo(3) },
  ];

  const artworkComments: StoredArtworkComment[] = [
    {
      id: 'ac-1',
      artworkId: 'art-1',
      parentId: 'parent-daniel',
      comment: 'The soft lavender and mint washes feel so airy! SunnyBrush has wonderful color harmony.',
      status: 'visible',
      createdAt: daysAgo(9),
    },
    {
      id: 'ac-2',
      artworkId: 'art-1',
      parentId: 'parent-priya',
      comment: 'Love the delicate butterfly wing details. Wet-on-wet watercolors take real patience!',
      status: 'visible',
      createdAt: daysAgo(8),
    },
    {
      id: 'ac-3',
      artworkId: 'art-2',
      parentId: 'parent-elena',
      comment: 'That swirling crescent moon sky is pure magic. Great texture with the oil pastels!',
      status: 'visible',
      createdAt: daysAgo(8),
    },
    {
      id: 'ac-4',
      artworkId: 'art-3',
      parentId: 'parent-maya',
      comment: 'The folded origami birds flying over the houses add such joyful depth.',
      status: 'visible',
      createdAt: daysAgo(7),
    },
    {
      id: 'ac-5',
      artworkId: 'art-4',
      parentId: 'parent-maya',
      comment: 'Those textured coral reefs and smiling sea turtles made our whole family smile!',
      status: 'visible',
      createdAt: daysAgo(5),
    },
    {
      id: 'ac-6',
      artworkId: 'art-5',
      parentId: 'parent-elena',
      comment: 'The scalloped feather carvings and pastel glazing look museum-ready!',
      status: 'visible',
      createdAt: daysAgo(4),
    },
  ];

  const discussions: StoredDiscussion[] = [
    {
      id: 'disc-1',
      parentId: 'parent-maya',
      title: 'Setting up a low-stress Sunday watercolor corner at the kitchen table',
      content:
        'We started keeping a small wooden caddy with 6 pan watercolors, two wide brushes, and pre-taped cotton postcards ready on Sundays. Having everything reachable in two minutes doubled how often our kids sit down to paint without screen prompts.',
      category: 'Art Activities',
      status: 'visible',
      isSample: true,
      createdAt: daysAgo(9),
    },
    {
      id: 'disc-2',
      parentId: 'parent-daniel',
      title: 'How do you praise children’s drawings without saying "good job"?',
      content:
        'I noticed my 7-year-old opened up much more when I ask specific observation questions like "What made you choose mint green for the roof?" instead of generic praise. Curious what phrases other parents love using!',
      category: 'Parenting Tips',
      status: 'visible',
      isSample: true,
      createdAt: daysAgo(7),
    },
    {
      id: 'disc-3',
      parentId: 'parent-priya',
      title: 'Air-dry clay vs. salt dough for 7-to-9-year-old animal sculptures',
      content:
        'After trying both this month, light air-dry clay held fine feather details far better without cracking while drying. Sealing with matte mod-podge kept the pastel acrylics crisp!',
      category: 'DIY Crafts',
      status: 'visible',
      isSample: true,
      createdAt: daysAgo(5),
    },
    {
      id: 'disc-4',
      parentId: 'parent-elena',
      title: 'Helping perfectionist tweens feel safe making "messy" sketchbook pages',
      content:
        'Our 11-year-old used to tear out pages if a line looked crooked. Doing 5-minute blind contour warm-ups together as a family helped break the fear of blank pages.',
      category: 'Creative Learning',
      status: 'visible',
      isSample: true,
      createdAt: daysAgo(3),
    },
    {
      id: 'disc-5',
      parentId: 'parent-maya',
      title: 'Organizing a collaborative classroom collage wall for spring open house',
      content:
        'Our parent volunteer group collected cereal boxes and magazine swatches so every student could contribute one paper-cut house to a shared neighborhood mural.',
      category: 'School Activities',
      status: 'visible',
      isSample: true,
      createdAt: daysAgo(2),
    },
    {
      id: 'disc-6',
      parentId: 'parent-daniel',
      title: 'Archiving paper artwork without filling three closets',
      content:
        'Scanning or photographing each piece for ArtNest while keeping one physical portfolio folder per school year has kept both kids proud and our shelves calm.',
      category: 'Parenting Experiences',
      status: 'visible',
      isSample: true,
      createdAt: daysAgo(1),
    },
  ];

  const discussionLikes: StoredDiscussionLike[] = [
    { id: 'dl-1', discussionId: 'disc-1', parentId: 'parent-daniel', createdAt: daysAgo(8) },
    { id: 'dl-2', discussionId: 'disc-1', parentId: 'parent-priya', createdAt: daysAgo(7) },
    { id: 'dl-3', discussionId: 'disc-2', parentId: 'parent-maya', createdAt: daysAgo(6) },
    { id: 'dl-4', discussionId: 'disc-2', parentId: 'parent-elena', createdAt: daysAgo(6) },
    { id: 'dl-5', discussionId: 'disc-2', parentId: 'parent-priya', createdAt: daysAgo(5) },
    { id: 'dl-6', discussionId: 'disc-4', parentId: 'parent-maya', createdAt: daysAgo(2) },
  ];

  const discussionComments: StoredDiscussionComment[] = [
    {
      id: 'dc-1',
      discussionId: 'disc-1',
      parentId: 'parent-priya',
      comment: 'Pre-taping watercolor paper edges onto a sturdy clipboard is our favorite trick too!',
      status: 'visible',
      createdAt: daysAgo(8),
    },
    {
      id: 'dc-2',
      discussionId: 'disc-2',
      parentId: 'parent-maya',
      comment: 'I love asking "Tell me the story behind this corner!"—it sparks ten minutes of storytelling.',
      status: 'visible',
      createdAt: daysAgo(6),
    },
    {
      id: 'dc-3',
      discussionId: 'disc-2',
      parentId: 'parent-elena',
      comment: 'Observing effort and color choices really helps kids trust their own artistic instincts.',
      status: 'visible',
      createdAt: daysAgo(5),
    },
    {
      id: 'dc-4',
      discussionId: 'disc-3',
      parentId: 'parent-daniel',
      comment: 'Thank you for comparing both! Going to grab a tub of light air-dry clay for weekend owl crafts.',
      status: 'visible',
      createdAt: daysAgo(4),
    },
    {
      id: 'dc-5',
      discussionId: 'disc-4',
      parentId: 'parent-maya',
      comment: 'Blind contour portraits always make everyone laugh and relax right away.',
      status: 'visible',
      createdAt: daysAgo(2),
    },
    {
      id: 'dc-6',
      discussionId: 'disc-6',
      parentId: 'parent-elena',
      comment: 'Adding the inspiration notes alongside each photo makes such a meaningful digital keepsake.',
      status: 'visible',
      createdAt: daysAgo(1),
    },
  ];

  const reports: StoredReport[] = [
    {
      id: 'rep-1',
      reporterId: 'parent-priya',
      contentType: 'discussion_comment',
      contentId: 'dc-4',
      reason: 'Privacy check request',
      description: 'Double-checking whether external store brand mentions fit community guidelines.',
      status: 'open',
      resolutionNote: '',
      createdAt: daysAgo(1),
    },
  ];

  const notifications: StoredNotification[] = [
    {
      id: 'notif-1',
      userId: 'parent-maya',
      title: 'Artwork Approved',
      message: '"Meadow of Lavender Butterflies" by SunnyBrush is now live in the ArtNest Gallery.',
      isRead: false,
      createdAt: daysAgo(2),
    },
    {
      id: 'notif-2',
      userId: 'parent-maya',
      title: 'New Comment',
      message: 'Daniel Park left encouraging feedback on "Meadow of Lavender Butterflies".',
      isRead: false,
      createdAt: daysAgo(1),
    },
    {
      id: 'notif-3',
      userId: 'parent-daniel',
      title: 'Moderation Pending',
      message: '"Mosaic Garden Stepping Tile" by PaperFox is in the review queue.',
      isRead: false,
      createdAt: daysAgo(1),
    },
  ];

  const challenges: CreativeChallenge[] = [
    {
      id: 'chal-1',
      title: 'Winter Botanicals & Cozy Creatures',
      theme: 'Paint, draw, or fold your favorite winter plant or woodland animal using soft pastel hues.',
      dueDate: 'December 28, 2026',
      suggestedCategory: 'Painting',
      participantsCount: 24,
    },
    {
      id: 'chal-2',
      title: 'Recycled Cardboard Miniature Worlds',
      theme: 'Turn shipping boxes, paper scraps, and bottle caps into tiny towns, ships, or habitats.',
      dueDate: 'January 12, 2027',
      suggestedCategory: 'Craft',
      participantsCount: 18,
    },
  ];

  return {
    profiles,
    children,
    artworks,
    artworkLikes,
    artworkComments,
    discussions,
    discussionLikes,
    discussionComments,
    reports,
    notifications,
    challenges,
    resetTokens: [],
  };
}

let cachedState: DatabaseState | null = null;
let writeQueue: Promise<void> = Promise.resolve();

export function loadDatabase(): DatabaseState {
  if (cachedState) return cachedState;
  ensureDirectories();
  if (fs.existsSync(DB_FILE)) {
    try {
      const raw = fs.readFileSync(DB_FILE, 'utf8');
      cachedState = JSON.parse(raw) as DatabaseState;
      return cachedState;
    } catch {
      // Fall back to fresh seed if file is corrupted
    }
  }
  cachedState = createInitialSeed();
  fs.writeFileSync(DB_FILE, JSON.stringify(cachedState, null, 2), 'utf8');
  return cachedState;
}

export async function saveDatabase(state: DatabaseState): Promise<void> {
  cachedState = state;
  ensureDirectories();
  const payload = JSON.stringify(state, null, 2);
  writeQueue = writeQueue.then(async () => {
    const tempPath = `${DB_FILE}.${crypto.randomBytes(6).toString('hex')}.tmp`;
    await fs.promises.writeFile(tempPath, payload, 'utf8');
    await fs.promises.rename(tempPath, DB_FILE);
  });
  await writeQueue;
}

export function generateId(prefix: string): string {
  return `${prefix}-${crypto.randomUUID()}`;
}

export function formatParentPublicDisplay(profile: StoredProfile): string {
  const parts = profile.fullName.trim().split(/\s+/);
  if (parts.length <= 1) return parts[0] || 'Parent';
  const first = parts[0];
  const lastInitial = parts[parts.length - 1]?.[0]?.toUpperCase() || '';
  return lastInitial ? `${first} ${lastInitial}.` : first;
}

export function saveUploadedImageBase64(dataUrl: string): { url: string } | { error: string } {
  const match = dataUrl.match(/^data:(image\/(jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/);
  if (!match) {
    return { error: 'Unsupported image format. Please upload a JPG, PNG, or WebP file.' };
  }
  const mime = match[1];
  const ext = mime === 'image/jpeg' ? 'jpg' : mime === 'image/png' ? 'png' : 'webp';
  const buffer = Buffer.from(match[3], 'base64');
  const maxBytes = 5 * 1024 * 1024;
  if (buffer.length === 0 || buffer.length > maxBytes) {
    return { error: 'Image size must be between 1 byte and 5 MB.' };
  }
  ensureDirectories();
  const filename = `artwork-${Date.now()}-${crypto.randomBytes(6).toString('hex')}.${ext}`;
  const targetPath = path.resolve(UPLOADS_DIR, filename);
  if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
    return { error: 'Invalid upload destination.' };
  }
  fs.writeFileSync(targetPath, buffer);
  return { url: `/api/uploads/${filename}` };
}
