export type CategoryType = 'Give Away' | 'Exchange' | 'Teach a Skill' | 'Share Notes';

export type ListingStatus = 'available' | 'requested' | 'accepted';

export type RequestStatus = 'pending' | 'accepted' | 'rejected';

export interface User {
  id: string;
  name: string;
  college_id: string;
  email: string;
  created_at: string;
}

export interface Listing {
  id: string;
  owner_id: string;
  owner_name: string;
  owner_college_id: string;
  category: CategoryType;
  title: string;
  description: string;
  status: ListingStatus;
  created_at: string;
  accepted_request_id?: string;
  request_count?: number;
}

export interface ExchangeRequest {
  id: string;
  listing_id: string;
  listing_title: string;
  listing_category: CategoryType;
  requester_id: string;
  requester_name: string;
  requester_college_id: string;
  owner_id: string;
  message?: string;
  status: RequestStatus;
  created_at: string;
  updated_at: string;
}

export interface ListingWithRequests extends Listing {
  requests: ExchangeRequest[];
}

export interface StudentDirectoryItem extends User {
  active_listing_count: number;
}

export interface AuthResponse {
  user: User;
  token: string;
}
