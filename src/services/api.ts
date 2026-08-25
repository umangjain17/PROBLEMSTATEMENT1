import { Listing, ExchangeRequest, ListingWithRequests, User, AuthResponse, CategoryType } from '../types.js';

const TOKEN_KEY = 'rexchange_auth_token';
const USER_KEY = 'rexchange_auth_user';

export const authStorage = {
  getToken: (): string | null => {
    try {
      return localStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  },
  setSession: (token: string, user: User) => {
    try {
      localStorage.setItem(TOKEN_KEY, token);
      localStorage.setItem(USER_KEY, JSON.stringify(user));
    } catch (e) {
      console.error('Failed to store auth session', e);
    }
  },
  clearSession: () => {
    try {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
    } catch (e) {
      console.error('Failed to clear auth session', e);
    }
  },
  getUser: (): User | null => {
    try {
      const data = localStorage.getItem(USER_KEY);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  },
};

async function apiFetch<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = authStorage.getToken();
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (token) {
    (headers as Record<string, string>)['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(endpoint, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || `Request failed with status ${response.status}`);
  }

  return data as T;
}

export const api = {
  // Auth
  async signup(name: string, college_id: string, email: string, password: string): Promise<AuthResponse> {
    const res = await apiFetch<AuthResponse>('/api/auth/signup', {
      method: 'POST',
      body: JSON.stringify({ name, college_id, email, password }),
    });
    authStorage.setSession(res.token, res.user);
    return res;
  },

  async login(college_id: string, password: string): Promise<AuthResponse> {
    const res = await apiFetch<AuthResponse>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ college_id, password }),
    });
    authStorage.setSession(res.token, res.user);
    return res;
  },

  async getMe(): Promise<{ user: User }> {
    return apiFetch<{ user: User }>('/api/auth/me');
  },

  async getDemoAccounts(): Promise<{ users: User[]; defaultPassword: string }> {
    return apiFetch<{ users: User[]; defaultPassword: string }>('/api/demo-accounts');
  },

  // Students Directory
  async getStudents(): Promise<{ students: (User & { active_listing_count: number })[] }> {
    return apiFetch<{ students: (User & { active_listing_count: number })[] }>('/api/students');
  },

  async getStudentProfile(studentId: string): Promise<{
    student: User;
    listings: (Listing & { is_owner?: boolean; user_request_status?: string | null; user_request_id?: string | null })[];
  }> {
    return apiFetch(`/api/students/${studentId}`);
  },

  // Listings
  async getListings(params?: { category?: string; search?: string; status?: string }): Promise<{ listings: Listing[] }> {
    const searchParams = new URLSearchParams();
    if (params?.category && params.category !== 'All') searchParams.append('category', params.category);
    if (params?.search) searchParams.append('search', params.search);
    if (params?.status && params.status !== 'All') searchParams.append('status', params.status);

    const query = searchParams.toString();
    return apiFetch<{ listings: Listing[] }>(`/api/listings${query ? `?${query}` : ''}`);
  },

  async getListing(id: string): Promise<{ listing: Listing & { is_owner?: boolean; user_request_status?: string | null; user_request_id?: string | null } }> {
    return apiFetch(`/api/listings/${id}`);
  },

  async createListing(category: CategoryType, title: string, description: string): Promise<{ listing: Listing }> {
    return apiFetch<{ listing: Listing }>('/api/listings', {
      method: 'POST',
      body: JSON.stringify({ category, title, description }),
    });
  },

  async deleteListing(id: string): Promise<{ message: string }> {
    return apiFetch<{ message: string }>(`/api/listings/${id}`, {
      method: 'DELETE',
    });
  },

  // Requests
  async createRequest(listingId: string, message?: string): Promise<{ message: string; request: ExchangeRequest }> {
    return apiFetch<{ message: string; request: ExchangeRequest }>(`/api/listings/${listingId}/request`, {
      method: 'POST',
      body: JSON.stringify({ message }),
    });
  },

  async getMyListings(): Promise<{ listings: ListingWithRequests[] }> {
    return apiFetch<{ listings: ListingWithRequests[] }>('/api/my-listings');
  },

  async acceptRequest(requestId: string): Promise<{ message: string; request: ExchangeRequest }> {
    return apiFetch<{ message: string; request: ExchangeRequest }>(`/api/requests/${requestId}/accept`, {
      method: 'POST',
    });
  },

  async rejectRequest(requestId: string): Promise<{ message: string; request: ExchangeRequest }> {
    return apiFetch<{ message: string; request: ExchangeRequest }>(`/api/requests/${requestId}/reject`, {
      method: 'POST',
    });
  },

  async getMyRequests(): Promise<{ requests: (ExchangeRequest & { listing_status: string; owner_name: string; owner_college_id: string; listing_description: string })[] }> {
    return apiFetch('/api/my-requests');
  },
};
