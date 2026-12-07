export type UserRole = 'parent' | 'admin';
export type AccountStatus = 'active' | 'suspended';
export type AgeGroup = 'Ages 4-6' | 'Ages 7-9' | 'Ages 10-12' | 'Ages 13-15';
export type ArtworkCategory = 'Drawing' | 'Painting' | 'Craft' | 'Paper Art' | 'Digital Art' | 'Other';
export type ArtworkStatus = 'pending' | 'approved' | 'rejected';
export type DiscussionCategory =
  | 'Parenting Tips'
  | 'Creative Learning'
  | 'Art Activities'
  | 'DIY Crafts'
  | 'School Activities'
  | 'Parenting Experiences';
export type ReportStatus = 'open' | 'resolved' | 'dismissed';
export type ReportContentType = 'artwork' | 'discussion' | 'artwork_comment' | 'discussion_comment';

export interface Profile {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  status: AccountStatus;
  avatarUrl: string;
  bio: string;
  shareDisplayPreference: 'first_name_initial' | 'pseudonym_only';
  createdAt: string;
}

export interface ChildProfile {
  id: string;
  parentId: string;
  displayName: string;
  ageGroup: AgeGroup;
  interests: string;
  isPrivate: boolean;
  createdAt: string;
}

export interface ArtworkComment {
  id: string;
  artworkId: string;
  parentId: string;
  authorName: string;
  authorAvatar: string;
  comment: string;
  status: 'visible' | 'removed';
  createdAt: string;
}

export interface ArtworkItem {
  id: string;
  parentId: string;
  childId: string;
  artistName: string;
  ageGroup: AgeGroup;
  parentDisplay: string;
  title: string;
  description: string;
  category: ArtworkCategory;
  inspiration: string;
  imageUrl: string;
  visualPreset?: string;
  status: ArtworkStatus;
  moderationReason: string;
  likesCount: number;
  likedByMe: boolean;
  commentsCount: number;
  comments?: ArtworkComment[];
  isSample?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface DiscussionComment {
  id: string;
  discussionId: string;
  parentId: string;
  authorName: string;
  authorAvatar: string;
  comment: string;
  status: 'visible' | 'removed';
  createdAt: string;
}

export interface DiscussionPost {
  id: string;
  parentId: string;
  authorName: string;
  authorAvatar: string;
  title: string;
  content: string;
  category: DiscussionCategory;
  status: 'visible' | 'removed';
  likesCount: number;
  likedByMe: boolean;
  commentsCount: number;
  comments: DiscussionComment[];
  isSample?: boolean;
  createdAt: string;
}

export interface ContentReport {
  id: string;
  reporterId: string;
  reporterName: string;
  contentType: ReportContentType;
  contentId: string;
  contentPreview: string;
  reason: string;
  description: string;
  status: ReportStatus;
  resolutionNote: string;
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface CreativeChallenge {
  id: string;
  title: string;
  theme: string;
  dueDate: string;
  suggestedCategory: ArtworkCategory;
  participantsCount: number;
}

export interface ParentDashboardData {
  profile: Profile;
  stats: {
    childrenCount: number;
    artworksCount: number;
    likesReceived: number;
    pendingCount: number;
  };
  children: ChildProfile[];
  myArtworks: ArtworkItem[];
  featuredArtwork: ArtworkItem | null;
  recentDiscussions: DiscussionPost[];
  challenges: CreativeChallenge[];
  notifications: NotificationItem[];
}

export interface AdminOverviewData {
  stats: {
    totalParents: number;
    totalChildren: number;
    totalArtworks: number;
    pendingArtworks: number;
    approvedArtworks: number;
    rejectedArtworks: number;
    openReports: number;
    totalEngagement: number;
  };
  analytics: {
    uploadsByMonth: { label: string; count: number }[];
    registrationsByMonth: { label: string; count: number }[];
    categoryBreakdown: { category: ArtworkCategory; count: number }[];
  };
  artworks: ArtworkItem[];
  parents: (Profile & { childrenCount: number; artworksCount: number })[];
  reports: ContentReport[];
  discussions: DiscussionPost[];
}
