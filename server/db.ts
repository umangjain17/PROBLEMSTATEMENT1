import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

export interface StoredUser {
  id: string;
  name: string;
  college_id: string;
  email: string;
  password_hash: string;
  salt: string;
  created_at: string;
}

export interface StoredListing {
  id: string;
  owner_id: string;
  owner_name: string;
  owner_college_id: string;
  category: 'Give Away' | 'Exchange' | 'Teach a Skill' | 'Share Notes';
  title: string;
  description: string;
  status: 'available' | 'requested' | 'accepted';
  created_at: string;
  accepted_request_id?: string;
}

export interface StoredRequest {
  id: string;
  listing_id: string;
  listing_title: string;
  listing_category: 'Give Away' | 'Exchange' | 'Teach a Skill' | 'Share Notes';
  requester_id: string;
  requester_name: string;
  requester_college_id: string;
  owner_id: string;
  message?: string;
  status: 'pending' | 'accepted' | 'rejected';
  created_at: string;
  updated_at: string;
}

interface DatabaseSchema {
  users: StoredUser[];
  listings: StoredListing[];
  requests: StoredRequest[];
}

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

// Helper to hash password
export function hashPassword(password: string, salt?: string): { hash: string; salt: string } {
  const userSalt = salt || crypto.randomBytes(16).toString('hex');
  const hash = crypto.pbkdf2Sync(password, userSalt, 1000, 64, 'sha512').toString('hex');
  return { hash, salt: userSalt };
}

export function verifyPassword(password: string, hash: string, salt: string): boolean {
  const result = crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha512').toString('hex');
  return result === hash;
}

// Seed initial college users and listings
function getInitialData(): DatabaseSchema {
  const user1Salt = crypto.randomBytes(16).toString('hex');
  const user1Hash = crypto.pbkdf2Sync('password123', user1Salt, 1000, 64, 'sha512').toString('hex');

  const user2Salt = crypto.randomBytes(16).toString('hex');
  const user2Hash = crypto.pbkdf2Sync('password123', user2Salt, 1000, 64, 'sha512').toString('hex');

  const user3Salt = crypto.randomBytes(16).toString('hex');
  const user3Hash = crypto.pbkdf2Sync('password123', user3Salt, 1000, 64, 'sha512').toString('hex');

  const user1Id = 'usr-alex-001';
  const user2Id = 'usr-priya-002';
  const user3Id = 'usr-marcus-003';

  const users: StoredUser[] = [
    {
      id: user1Id,
      name: 'Alex Chen',
      college_id: 'CS-2024-8841',
      email: 'alex.chen@campus.edu',
      password_hash: user1Hash,
      salt: user1Salt,
      created_at: new Date(Date.now() - 86400000 * 7).toISOString(),
    },
    {
      id: user2Id,
      name: 'Priya Sharma',
      college_id: 'EE-2023-4109',
      email: 'priya.sharma@campus.edu',
      password_hash: user2Hash,
      salt: user2Salt,
      created_at: new Date(Date.now() - 86400000 * 5).toISOString(),
    },
    {
      id: user3Id,
      name: 'Marcus Williams',
      college_id: 'ME-2025-1923',
      email: 'marcus.williams@campus.edu',
      password_hash: user3Hash,
      salt: user3Salt,
      created_at: new Date(Date.now() - 86400000 * 3).toISOString(),
    },
  ];

  const listing1Id = 'lst-101';
  const listing2Id = 'lst-102';
  const listing3Id = 'lst-103';
  const listing4Id = 'lst-104';
  const listing5Id = 'lst-105';
  const listing6Id = 'lst-106';

  const listings: StoredListing[] = [
    {
      id: listing1Id,
      owner_id: user1Id,
      owner_name: 'Alex Chen',
      owner_college_id: 'CS-2024-8841',
      category: 'Share Notes',
      title: 'Data Structures & Algorithms Comprehensive Lecture Notes (CS201)',
      description: 'Complete annotated notes covering Trees, Graphs, Dynamic Programming, and Big-O runtime analysis with diagram sketches from Prof. Miller\'s lectures. Prepared for midterms and finals.',
      status: 'requested',
      created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
    },
    {
      id: listing2Id,
      owner_id: user2Id,
      owner_name: 'Priya Sharma',
      owner_college_id: 'EE-2023-4109',
      category: 'Give Away',
      title: 'TI-84 Plus Graphing Calculator & USB Charging Cable',
      description: 'Used for two semesters of Multivariable Calculus. Works in great condition, screen is crystal clear with no scratches. Giving away to any student taking Math/Physics.',
      status: 'available',
      created_at: new Date(Date.now() - 86400000 * 1.5).toISOString(),
    },
    {
      id: listing3Id,
      owner_id: user3Id,
      owner_name: 'Marcus Williams',
      owner_college_id: 'ME-2025-1923',
      category: 'Teach a Skill',
      title: 'Peer Tutoring: 3D CAD Modeling & SolidWorks Basics',
      description: 'Mechanical engineering sophomore offering 1-on-1 tutoring sessions in CAD modeling, parametric sketches, 3D printing prep, and assembly blueprints. Free for campus peers.',
      status: 'available',
      created_at: new Date(Date.now() - 86400000 * 1.2).toISOString(),
    },
    {
      id: listing4Id,
      owner_id: user1Id,
      owner_name: 'Alex Chen',
      owner_college_id: 'CS-2024-8841',
      category: 'Exchange',
      title: 'Linear Algebra (Gilbert Strang 5th Ed) - Want Organic Chemistry Vol 1',
      description: 'Hardcover textbook in clean condition. Willing to exchange for David Klein Organic Chemistry 1st/2nd edition or general Chemistry lab equipment.',
      status: 'available',
      created_at: new Date(Date.now() - 86400000 * 0.8).toISOString(),
    },
    {
      id: listing5Id,
      owner_id: user2Id,
      owner_name: 'Priya Sharma',
      owner_college_id: 'EE-2023-4109',
      category: 'Share Notes',
      title: 'Digital Signal Processing & Microcontrollers Cheat Sheets (EE320)',
      description: 'Condensed 12-page formulas and circuit diagrams sheet for Laplace transforms, Z-transforms, and ARM Cortex pinouts.',
      status: 'accepted',
      created_at: new Date(Date.now() - 86400000 * 4).toISOString(),
      accepted_request_id: 'req-201',
    },
    {
      id: listing6Id,
      owner_id: user3Id,
      owner_name: 'Marcus Williams',
      owner_college_id: 'ME-2025-1923',
      category: 'Give Away',
      title: 'Campus Hackathon 2024 Official Tech Backpack (Unopened)',
      description: 'Brand new water-resistant backpack with padded laptop sleeve and multiple organizer pouches. Given as prize, already have one.',
      status: 'available',
      created_at: new Date(Date.now() - 86400000 * 0.3).toISOString(),
    },
  ];

  const requests: StoredRequest[] = [
    {
      id: 'req-201',
      listing_id: listing5Id,
      listing_title: 'Digital Signal Processing & Microcontrollers Cheat Sheets (EE320)',
      listing_category: 'Share Notes',
      requester_id: user1Id,
      requester_name: 'Alex Chen',
      requester_college_id: 'CS-2024-8841',
      owner_id: user2Id,
      message: 'Hey Priya, taking DSP this term and would love to study these notes!',
      status: 'accepted',
      created_at: new Date(Date.now() - 86400000 * 3.5).toISOString(),
      updated_at: new Date(Date.now() - 86400000 * 3.2).toISOString(),
    },
    {
      id: 'req-202',
      listing_id: listing1Id,
      listing_title: 'Data Structures & Algorithms Comprehensive Lecture Notes (CS201)',
      listing_category: 'Share Notes',
      requester_id: user2Id,
      requester_name: 'Priya Sharma',
      requester_college_id: 'EE-2023-4109',
      owner_id: user1Id,
      message: 'Preparing for minor exams next week. Would really appreciate access.',
      status: 'pending',
      created_at: new Date(Date.now() - 86400000 * 1.1).toISOString(),
      updated_at: new Date(Date.now() - 86400000 * 1.1).toISOString(),
    },
    {
      id: 'req-203',
      listing_id: listing1Id,
      listing_title: 'Data Structures & Algorithms Comprehensive Lecture Notes (CS201)',
      listing_category: 'Share Notes',
      requester_id: user3Id,
      requester_name: 'Marcus Williams',
      requester_college_id: 'ME-2025-1923',
      owner_id: user1Id,
      message: 'Need this for the coding interview prep module. Thanks Alex!',
      status: 'pending',
      created_at: new Date(Date.now() - 86400000 * 0.5).toISOString(),
      updated_at: new Date(Date.now() - 86400000 * 0.5).toISOString(),
    },
  ];

  return { users, listings, requests };
}

class Database {
  private data: DatabaseSchema;

  constructor() {
    this.ensureDataDir();
    this.data = this.loadData();
  }

  private ensureDataDir() {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
  }

  private loadData(): DatabaseSchema {
    try {
      if (fs.existsSync(DB_FILE)) {
        const content = fs.readFileSync(DB_FILE, 'utf-8');
        const parsed = JSON.parse(content);
        if (parsed.users && parsed.listings && parsed.requests) {
          return parsed;
        }
      }
    } catch (err) {
      console.error('Error reading db file, re-initializing seed data:', err);
    }
    const initial = getInitialData();
    this.saveDataDirect(initial);
    return initial;
  }

  private saveDataDirect(data: DatabaseSchema) {
    try {
      this.ensureDataDir();
      fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
    } catch (err) {
      console.error('Error saving data to db.json:', err);
    }
  }

  private save() {
    this.saveDataDirect(this.data);
  }

  // Users
  getUserByCollegeId(college_id: string): StoredUser | undefined {
    return this.data.users.find(
      (u) => u.college_id.trim().toLowerCase() === college_id.trim().toLowerCase()
    );
  }

  getUserByEmail(email: string): StoredUser | undefined {
    return this.data.users.find(
      (u) => u.email.trim().toLowerCase() === email.trim().toLowerCase()
    );
  }

  getUserById(id: string): StoredUser | undefined {
    return this.data.users.find((u) => u.id === id);
  }

  createUser(user: Omit<StoredUser, 'id' | 'created_at'>): StoredUser {
    const newUser: StoredUser = {
      ...user,
      id: 'usr-' + crypto.randomUUID().slice(0, 8),
      created_at: new Date().toISOString(),
    };
    this.data.users.push(newUser);
    this.save();
    return newUser;
  }

  getAllUsers(): StoredUser[] {
    return this.data.users;
  }

  // Listings
  getAllListings(): StoredListing[] {
    return [...this.data.listings].sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  }

  getListingById(id: string): StoredListing | undefined {
    return this.data.listings.find((l) => l.id === id);
  }

  createListing(listing: Omit<StoredListing, 'id' | 'created_at' | 'status'>): StoredListing {
    const newListing: StoredListing = {
      ...listing,
      id: 'lst-' + crypto.randomUUID().slice(0, 8),
      status: 'available',
      created_at: new Date().toISOString(),
    };
    this.data.listings.push(newListing);
    this.save();
    return newListing;
  }

  updateListingStatus(id: string, status: 'available' | 'requested' | 'accepted', accepted_request_id?: string) {
    const item = this.data.listings.find((l) => l.id === id);
    if (item) {
      item.status = status;
      if (accepted_request_id !== undefined) {
        item.accepted_request_id = accepted_request_id;
      }
      this.save();
    }
  }

  deleteListing(id: string, userId: string): boolean {
    const index = this.data.listings.findIndex((l) => l.id === id && l.owner_id === userId);
    if (index !== -1) {
      this.data.listings.splice(index, 1);
      // Remove associated requests
      this.data.requests = this.data.requests.filter((r) => r.listing_id !== id);
      this.save();
      return true;
    }
    return false;
  }

  // Requests
  getAllRequests(): StoredRequest[] {
    return this.data.requests;
  }

  getRequestById(id: string): StoredRequest | undefined {
    return this.data.requests.find((r) => r.id === id);
  }

  getRequestsByListingId(listing_id: string): StoredRequest[] {
    return this.data.requests.filter((r) => r.listing_id === listing_id);
  }

  getRequestsByRequesterId(requester_id: string): StoredRequest[] {
    return this.data.requests
      .filter((r) => r.requester_id === requester_id)
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }

  createRequest(request: Omit<StoredRequest, 'id' | 'created_at' | 'updated_at' | 'status'>): StoredRequest {
    const newRequest: StoredRequest = {
      ...request,
      id: 'req-' + crypto.randomUUID().slice(0, 8),
      status: 'pending',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    this.data.requests.push(newRequest);

    // Update listing status if currently available to 'requested'
    const listing = this.data.listings.find((l) => l.id === request.listing_id);
    if (listing && listing.status === 'available') {
      listing.status = 'requested';
    }

    this.save();
    return newRequest;
  }

  acceptRequest(requestId: string, ownerId: string): { success: boolean; request?: StoredRequest; error?: string } {
    const request = this.data.requests.find((r) => r.id === requestId);
    if (!request) {
      return { success: false, error: 'Request not found' };
    }

    if (request.owner_id !== ownerId) {
      return { success: false, error: 'Unauthorized: You are not the owner of this listing' };
    }

    const listing = this.data.listings.find((l) => l.id === request.listing_id);
    if (!listing) {
      return { success: false, error: 'Associated listing not found' };
    }

    if (listing.status === 'accepted') {
      return { success: false, error: 'Listing has already been accepted' };
    }

    // Set this request to accepted
    request.status = 'accepted';
    request.updated_at = new Date().toISOString();

    // Set listing to accepted
    listing.status = 'accepted';
    listing.accepted_request_id = requestId;

    // Reject all other pending requests on this listing
    for (const otherReq of this.data.requests) {
      if (otherReq.listing_id === listing.id && otherReq.id !== requestId && otherReq.status === 'pending') {
        otherReq.status = 'rejected';
        otherReq.updated_at = new Date().toISOString();
      }
    }

    this.save();
    return { success: true, request };
  }

  rejectRequest(requestId: string, ownerId: string): { success: boolean; request?: StoredRequest; error?: string } {
    const request = this.data.requests.find((r) => r.id === requestId);
    if (!request) {
      return { success: false, error: 'Request not found' };
    }

    if (request.owner_id !== ownerId) {
      return { success: false, error: 'Unauthorized: You are not the owner of this listing' };
    }

    request.status = 'rejected';
    request.updated_at = new Date().toISOString();

    // Check if there are still pending requests on this listing
    const listing = this.data.listings.find((l) => l.id === request.listing_id);
    if (listing && listing.status !== 'accepted') {
      const remainingPending = this.data.requests.some(
        (r) => r.listing_id === listing.id && r.status === 'pending'
      );
      listing.status = remainingPending ? 'requested' : 'available';
    }

    this.save();
    return { success: true, request };
  }
}

export const db = new Database();
