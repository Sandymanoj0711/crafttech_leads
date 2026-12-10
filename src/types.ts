export type Role = 'USER' | 'ADMIN';

export type LeadStatus = 'New' | 'Contacted' | 'Replied' | 'Won' | 'Lost';

export type CollegeType =
  | 'Autonomous'
  | 'Private'
  | 'Government'
  | 'Aided'
  | 'University'
  | 'Deemed University';

export type CourseCategory =
  | 'Engineering'
  | 'Arts & Science'
  | 'Medical'
  | 'Polytechnic'
  | 'Management';

export interface College {
  id: string;
  name: string;
  type: CollegeType;
  category: CourseCategory;
  district: string;
  phone: string;
  email: string;
  address: string;
  website: string;
  isNew: boolean;
  lat: number;
  lng: number;
}

export type BusinessCategory =
  | 'Tea Shop'
  | 'Salon'
  | 'Restaurant'
  | 'Bakery'
  | 'Clinic'
  | 'Gym'
  | 'Showroom'
  | 'Retail Shop'
  | 'Other';

export type BusinessSize = 'Small' | 'Medium' | 'Big';

export interface BusinessClient {
  id: string;
  name: string;
  ownerName: string;
  phone: string;
  email: string;
  address: string;
  district: string;
  category: BusinessCategory;
  size: BusinessSize;
  rating: number;
  hasWebsite: boolean;
  status: LeadStatus;
  isNew: boolean;
}

export type RequestSource = 'Reddit' | 'X' | 'Upwork' | 'Freelancer' | 'Facebook';

export interface WebAppRequest {
  id: string;
  title: string;
  source: RequestSource;
  excerpt: string;
  postedTime: string;
  district: string;
  budget: string;
  contactLink: string;
  keywords: string[];
  isNew: boolean;
}

export interface SavedLead {
  id: string;
  itemId: string;
  name: string;
  phone: string;
  district: string;
  type: 'College' | 'Client' | 'Request';
  status: LeadStatus;
  notes: string;
  savedBy: string;
  savedAt: string;
  savedByTeammate?: boolean;
  teammateNames?: string[];
}

export interface DownloadRecord {
  id: string;
  user: string;
  fileName: string;
  date: string;
  format: 'Excel' | 'PDF';
  scope: 'Filtered' | 'Selected' | 'All';
  rowCount: number;
  filtersUsed: string;
  ip: string;
  flagged?: boolean;
}

export interface ShareRecord {
  id: string;
  user: string;
  itemShared: string;
  itemType: 'College' | 'Client' | 'Request';
  channel: 'WhatsApp';
  time: string;
}

export interface AppUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: Role;
  status: 'Active' | 'Disabled';
  lastLogin: string;
  createdOn: string;
  permissions: {
    canDownload: boolean;
    canShare: boolean;
    canRefresh: boolean;
  };
}

export interface ActivityLog {
  id: string;
  time: string;
  user: string;
  action:
    | 'Login'
    | 'Logout'
    | 'Search'
    | 'Filter'
    | 'View'
    | 'Save'
    | 'Unsave'
    | 'Download'
    | 'Share'
    | 'Refresh';
  item: string;
  filtersUsed: string;
  ip: string;
  device: string;
  district?: string;
}

export interface DuplicateAlert {
  id: string;
  tab: 'same_user' | 'multi_user';
  leadName: string;
  leadType: 'College' | 'Client' | 'Request';
  district: string;
  usersInvolved: string[];
  count: number;
  lastTime: string;
  reviewed: boolean;
}

export interface DistrictScrapeStatus {
  district: string;
  lastRun: string;
  nextRun: string;
  newItemsFound: number;
  status: 'Success' | 'Running' | 'Failed';
  errorMessage?: string;
}

export interface SystemSettings {
  updateIntervalMinutes: number;
  sessionTimeoutMinutes: number;
  maxDownloadsPerDay: number;
  allowedLoginAttempts: number;
  duplicateAlertThreshold: number;
  pauseAllScraping: boolean;
}

export type ShareableItem = {
  id: string;
  title: string;
  badge: string;
  district: string;
  phone?: string;
  address?: string;
  website?: string;
};
