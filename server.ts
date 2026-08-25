import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { db, hashPassword, verifyPassword, StoredListing } from './server/db.js';
import { generateToken, requireAuth, optionalAuth, AuthRequest } from './server/auth.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // ----------------------------------------------------
  // Health & Demo accounts
  // ----------------------------------------------------
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', time: new Date().toISOString() });
  });

  app.get('/api/demo-accounts', (req, res) => {
    const users = db.getAllUsers().map((u) => ({
      id: u.id,
      name: u.name,
      college_id: u.college_id,
      email: u.email,
    }));
    res.json({ users, defaultPassword: 'password123' });
  });

  // ----------------------------------------------------
  // Auth Routes
  // ----------------------------------------------------
  app.post('/api/auth/signup', (req, res) => {
    try {
      const { name, college_id, email, password } = req.body;

      if (!name || !college_id || !email || !password) {
        return res.status(400).json({ error: 'All fields (name, college ID, email, password) are required.' });
      }

      if (password.length < 6) {
        return res.status(400).json({ error: 'Password must be at least 6 characters long.' });
      }

      const existingCollegeId = db.getUserByCollegeId(college_id);
      if (existingCollegeId) {
        return res.status(400).json({ error: 'A student with this College ID is already registered.' });
      }

      const existingEmail = db.getUserByEmail(email);
      if (existingEmail) {
        return res.status(400).json({ error: 'A student with this email address is already registered.' });
      }

      const { hash, salt } = hashPassword(password);
      const newUser = db.createUser({
        name: name.trim(),
        college_id: college_id.trim().toUpperCase(),
        email: email.trim().toLowerCase(),
        password_hash: hash,
        salt,
      });

      const token = generateToken(newUser);
      return res.status(201).json({
        user: {
          id: newUser.id,
          name: newUser.name,
          college_id: newUser.college_id,
          email: newUser.email,
          created_at: newUser.created_at,
        },
        token,
      });
    } catch (err: any) {
      console.error('Signup error:', err);
      return res.status(500).json({ error: 'Internal server error during registration.' });
    }
  });

  app.post('/api/auth/login', (req, res) => {
    try {
      const { college_id, password } = req.body;

      if (!college_id || !password) {
        return res.status(400).json({ error: 'College ID and password are required.' });
      }

      // Check by college_id or email
      const user = db.getUserByCollegeId(college_id) || db.getUserByEmail(college_id);
      if (!user) {
        return res.status(401).json({ error: 'Invalid College ID or password.' });
      }

      const isValid = verifyPassword(password, user.password_hash, user.salt);
      if (!isValid) {
        return res.status(401).json({ error: 'Invalid College ID or password.' });
      }

      const token = generateToken(user);
      return res.json({
        user: {
          id: user.id,
          name: user.name,
          college_id: user.college_id,
          email: user.email,
          created_at: user.created_at,
        },
        token,
      });
    } catch (err: any) {
      console.error('Login error:', err);
      return res.status(500).json({ error: 'Internal server error during login.' });
    }
  });

  app.get('/api/auth/me', requireAuth, (req: AuthRequest, res) => {
    return res.json({ user: req.user });
  });

  // ----------------------------------------------------
  // Students Directory & Profiles Routes
  // ----------------------------------------------------
  app.get('/api/students', requireAuth, (req: AuthRequest, res) => {
    try {
      const allUsers = db.getAllUsers();
      const allListings = db.getAllListings();

      const students = allUsers.map((u) => {
        // Active listings are those with status 'available' or 'requested' (not 'accepted')
        const activeListings = allListings.filter(
          (l) => l.owner_id === u.id && l.status !== 'accepted'
        );

        return {
          id: u.id,
          name: u.name,
          college_id: u.college_id,
          email: u.email,
          created_at: u.created_at,
          active_listing_count: activeListings.length,
        };
      });

      return res.json({ students });
    } catch (err: any) {
      console.error('Fetch students error:', err);
      return res.status(500).json({ error: 'Failed to fetch student directory.' });
    }
  });

  app.get('/api/students/:id', requireAuth, (req: AuthRequest, res) => {
    try {
      const { id } = req.params;
      const student = db.getUserById(id);
      if (!student) {
        return res.status(404).json({ error: 'Student not found.' });
      }

      const allListings = db.getAllListings();
      const allRequests = db.getAllRequests();

      // Only show listings with status 'available' or 'requested' (do not show 'accepted'/closed)
      const studentActiveListings = allListings.filter(
        (l) => l.owner_id === student.id && l.status !== 'accepted'
      );

      const enriched = studentActiveListings.map((l) => {
        const reqs = allRequests.filter((r) => r.listing_id === l.id);
        const userRequest = req.user ? reqs.find((r) => r.requester_id === req.user?.id) : undefined;
        return {
          ...l,
          request_count: reqs.length,
          user_request_status: userRequest ? userRequest.status : null,
          user_request_id: userRequest ? userRequest.id : null,
          is_owner: req.user?.id === l.owner_id,
        };
      });

      return res.json({
        student: {
          id: student.id,
          name: student.name,
          college_id: student.college_id,
          email: student.email,
          created_at: student.created_at,
        },
        listings: enriched,
      });
    } catch (err: any) {
      console.error('Fetch student profile error:', err);
      return res.status(500).json({ error: 'Failed to fetch student profile.' });
    }
  });

  // ----------------------------------------------------
  // Listings Routes
  // ----------------------------------------------------
  app.get('/api/listings', optionalAuth, (req: AuthRequest, res) => {
    try {
      const { category, search, status } = req.query;
      let listings = db.getAllListings();
      const allRequests = db.getAllRequests();

      if (category && typeof category === 'string' && category !== 'All') {
        listings = listings.filter((l) => l.category.toLowerCase() === category.toLowerCase());
      }

      if (status && typeof status === 'string' && status !== 'All') {
        listings = listings.filter((l) => l.status === status);
      }

      if (search && typeof search === 'string' && search.trim() !== '') {
        const query = search.toLowerCase().trim();
        listings = listings.filter(
          (l) =>
            l.title.toLowerCase().includes(query) ||
            l.description.toLowerCase().includes(query) ||
            l.category.toLowerCase().includes(query) ||
            l.owner_name.toLowerCase().includes(query) ||
            l.owner_college_id.toLowerCase().includes(query)
        );
      }

      // Add request counts
      const enriched = listings.map((l) => {
        const reqs = allRequests.filter((r) => r.listing_id === l.id);
        const userRequest = req.user ? reqs.find((r) => r.requester_id === req.user?.id) : undefined;
        return {
          ...l,
          request_count: reqs.length,
          user_request_status: userRequest ? userRequest.status : null,
          is_owner: req.user?.id === l.owner_id,
        };
      });

      return res.json({ listings: enriched });
    } catch (err: any) {
      console.error('Fetch listings error:', err);
      return res.status(500).json({ error: 'Failed to fetch listings.' });
    }
  });

  app.get('/api/listings/:id', optionalAuth, (req: AuthRequest, res) => {
    try {
      const { id } = req.params;
      const listing = db.getListingById(id);
      if (!listing) {
        return res.status(404).json({ error: 'Listing not found.' });
      }

      const requests = db.getRequestsByListingId(listing.id);
      const userRequest = req.user ? requests.find((r) => r.requester_id === req.user?.id) : undefined;

      return res.json({
        listing: {
          ...listing,
          request_count: requests.length,
          user_request_status: userRequest ? userRequest.status : null,
          user_request_id: userRequest ? userRequest.id : null,
          is_owner: req.user?.id === listing.owner_id,
        },
      });
    } catch (err: any) {
      console.error('Fetch listing detail error:', err);
      return res.status(500).json({ error: 'Failed to fetch listing.' });
    }
  });

  app.post('/api/listings', requireAuth, (req: AuthRequest, res) => {
    try {
      const { category, title, description } = req.body;
      const validCategories = ['Give Away', 'Exchange', 'Teach a Skill', 'Share Notes'];

      if (!category || !validCategories.includes(category)) {
        return res.status(400).json({
          error: 'Please select a valid category: "Give Away", "Exchange", "Teach a Skill", or "Share Notes".',
        });
      }

      if (!title || typeof title !== 'string' || title.trim().length < 3) {
        return res.status(400).json({ error: 'Listing title must be at least 3 characters long.' });
      }

      if (!description || typeof description !== 'string' || description.trim().length < 10) {
        return res.status(400).json({ error: 'Listing description must be at least 10 characters long.' });
      }

      const user = req.user!;
      const newListing = db.createListing({
        owner_id: user.id,
        owner_name: user.name,
        owner_college_id: user.college_id,
        category: category as StoredListing['category'],
        title: title.trim(),
        description: description.trim(),
      });

      return res.status(201).json({ listing: newListing });
    } catch (err: any) {
      console.error('Create listing error:', err);
      return res.status(500).json({ error: 'Failed to publish listing.' });
    }
  });

  app.delete('/api/listings/:id', requireAuth, (req: AuthRequest, res) => {
    try {
      const { id } = req.params;
      const listing = db.getListingById(id);
      if (!listing) {
        return res.status(404).json({ error: 'Listing not found.' });
      }

      if (listing.owner_id !== req.user!.id) {
        return res.status(403).json({ error: 'You are not authorized to delete this listing.' });
      }

      if (listing.status === 'accepted') {
        return res.status(400).json({ error: 'Cannot delete an already accepted exchange.' });
      }

      const success = db.deleteListing(id, req.user!.id);
      if (success) {
        return res.json({ message: 'Listing removed successfully.' });
      } else {
        return res.status(400).json({ error: 'Failed to delete listing.' });
      }
    } catch (err: any) {
      console.error('Delete listing error:', err);
      return res.status(500).json({ error: 'Failed to delete listing.' });
    }
  });

  // ----------------------------------------------------
  // Request Creation
  // ----------------------------------------------------
  app.post('/api/listings/:id/request', requireAuth, (req: AuthRequest, res) => {
    try {
      const { id } = req.params;
      const { message } = req.body;
      const user = req.user!;

      const listing = db.getListingById(id);
      if (!listing) {
        return res.status(404).json({ error: 'Listing not found.' });
      }

      if (listing.owner_id === user.id) {
        return res.status(400).json({ error: 'You cannot request your own listing.' });
      }

      if (listing.status === 'accepted') {
        return res.status(400).json({ error: 'This listing has already been accepted and is no longer available.' });
      }

      // Check if user already requested this listing
      const existingRequests = db.getRequestsByListingId(listing.id);
      const alreadyRequested = existingRequests.find((r) => r.requester_id === user.id);
      if (alreadyRequested) {
        return res.status(400).json({
          error: `You have already submitted a request for this listing (Status: ${alreadyRequested.status}).`,
        });
      }

      const newRequest = db.createRequest({
        listing_id: listing.id,
        listing_title: listing.title,
        listing_category: listing.category,
        requester_id: user.id,
        requester_name: user.name,
        requester_college_id: user.college_id,
        owner_id: listing.owner_id,
        message: message && typeof message === 'string' ? message.trim() : undefined,
      });

      return res.status(201).json({
        message: 'Request submitted successfully to the listing owner.',
        request: newRequest,
      });
    } catch (err: any) {
      console.error('Submit request error:', err);
      return res.status(500).json({ error: 'Failed to submit request.' });
    }
  });

  // ----------------------------------------------------
  // My Listings & Requests Management (Owner)
  // ----------------------------------------------------
  app.get('/api/my-listings', requireAuth, (req: AuthRequest, res) => {
    try {
      const user = req.user!;
      const allListings = db.getAllListings();
      const userListings = allListings.filter((l) => l.owner_id === user.id);
      const allRequests = db.getAllRequests();

      const listingsWithRequests = userListings.map((listing) => {
        const requests = allRequests
          .filter((r) => r.listing_id === listing.id)
          .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

        return {
          ...listing,
          requests,
        };
      });

      return res.json({ listings: listingsWithRequests });
    } catch (err: any) {
      console.error('My listings error:', err);
      return res.status(500).json({ error: 'Failed to fetch your listings.' });
    }
  });

  app.post('/api/requests/:id/accept', requireAuth, (req: AuthRequest, res) => {
    try {
      const { id } = req.params;
      const user = req.user!;

      const result = db.acceptRequest(id, user.id);
      if (!result.success) {
        return res.status(400).json({ error: result.error });
      }

      return res.json({
        message: 'Request accepted successfully. The listing status is now updated to Accepted.',
        request: result.request,
      });
    } catch (err: any) {
      console.error('Accept request error:', err);
      return res.status(500).json({ error: 'Failed to accept request.' });
    }
  });

  app.post('/api/requests/:id/reject', requireAuth, (req: AuthRequest, res) => {
    try {
      const { id } = req.params;
      const user = req.user!;

      const result = db.rejectRequest(id, user.id);
      if (!result.success) {
        return res.status(400).json({ error: result.error });
      }

      return res.json({
        message: 'Request rejected.',
        request: result.request,
      });
    } catch (err: any) {
      console.error('Reject request error:', err);
      return res.status(500).json({ error: 'Failed to reject request.' });
    }
  });

  // ----------------------------------------------------
  // My Requests (Requester View)
  // ----------------------------------------------------
  app.get('/api/my-requests', requireAuth, (req: AuthRequest, res) => {
    try {
      const user = req.user!;
      const userRequests = db.getRequestsByRequesterId(user.id);
      const allListings = db.getAllListings();

      const enrichedRequests = userRequests.map((reqItem) => {
        const listing = allListings.find((l) => l.id === reqItem.listing_id);
        return {
          ...reqItem,
          listing_status: listing ? listing.status : 'unknown',
          owner_name: listing ? listing.owner_name : 'Student',
          owner_college_id: listing ? listing.owner_college_id : '',
          listing_description: listing ? listing.description : '',
        };
      });

      return res.json({ requests: enrichedRequests });
    } catch (err: any) {
      console.error('My requests error:', err);
      return res.status(500).json({ error: 'Failed to fetch your requests.' });
    }
  });

  // ----------------------------------------------------
  // Vite Integration for Dev / Static for Prod
  // ----------------------------------------------------
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`RExchange campus server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start RExchange server:', err);
  process.exit(1);
});
