# TaskLynk - Modern Freelancing Platform

## Overview

TaskLynk is a comprehensive freelancing platform that connects clients with talented freelancers. Built with React, Supabase, and modern web technologies, it provides a secure, scalable solution for managing freelance work.

## Architecture

### Frontend
- **Framework**: React 18 with React Router
- **Styling**: Tailwind CSS for modern, responsive design
- **State Management**: Context API for authentication and global state
- **Authentication**: Supabase Auth with email/password

### Backend
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **Security**: Row Level Security (RLS) policies on all tables
- **Real-time**: Supabase Realtime for notifications and messaging

## User Roles

### 1. Client
- Post job listings with budget and deadlines
- Review and manage freelancer bids
- Hire freelancers by accepting bids
- Track job progress and status
- View payment history
- Communicate with hired freelancers

### 2. Freelancer
- Browse available jobs
- Submit bids with proposals and timelines
- View bid status (pending, accepted, rejected)
- Manage assigned jobs
- Track earnings
- Update job progress

### 3. Admin
- Approve or reject user registrations
- Monitor all platform activity
- Manage jobs and users
- View platform analytics
- Handle disputes
- Access transaction history

## Key Features

### Authentication & Authorization
- Email/password authentication via Supabase
- Account status management (pending, approved, rejected)
- Role-based access control (RBAC)
- Protected routes based on user role
- Automatic redirect to pending approval page for unapproved users

### Job Management
- Create and post jobs with detailed descriptions
- Set budgets and deadlines
- Categorize jobs for easy filtering
- Track job status through workflow:
  - Posted → Approved → Assigned → In Progress → Review → Completed
- Unique order number generation for each job

### Bidding System
- Freelancers submit bids with:
  - Bid amount
  - Delivery timeline
  - Detailed proposal
- Clients review and compare bids
- One-click bid acceptance
- Automatic job assignment on bid acceptance

### Messaging & Notifications
- Real-time notification system
- Job-related messages between clients and freelancers
- Notification types: bids, jobs, messages, system alerts
- Read/unread status tracking

### Transactions
- Payment tracking for completed jobs
- Multiple payment methods (PayPal, Stripe, MPesa)
- Transaction history for clients and freelancers
- Admin oversight of all transactions

### File Management
- File uploads for jobs
- Secure storage via Supabase Storage
- File metadata tracking (name, type, size)
- Access control based on job participation

## Database Schema

### Core Tables
1. **profiles** - User information and roles
2. **jobs** - Job postings and details
3. **bids** - Freelancer proposals on jobs
4. **messages** - Communication between users
5. **notifications** - System and user notifications
6. **transactions** - Payment records
7. **files** - File attachments
8. **approval_logs** - Admin approval history

### Security
- Row Level Security (RLS) enabled on all tables
- Policies enforce:
  - Users can only view their own data
  - Admins have full access
  - Clients see their jobs and related bids
  - Freelancers see approved jobs and their bids

## UI/UX Design

### Design Principles
- Clean, modern interface
- Responsive design (mobile-first)
- Intuitive navigation
- Clear visual hierarchy
- Professional color scheme (blue/green/neutral tones)
- Smooth transitions and animations
- Accessible components (ARIA labels, keyboard navigation)

### Component Library
- **Button** - Multiple variants (primary, secondary, outline, danger, success)
- **Input** - Form inputs with validation and error states
- **Card** - Content containers with optional hover effects
- **Badge** - Status indicators with color coding
- **Modal** - Dialogs for forms and details
- **Loader** - Loading states (inline and full-screen)

### Page Structure
1. **Landing Page** - Hero section, features, how it works, CTAs
2. **Authentication Pages** - Login, register, forgot password, pending approval
3. **Client Dashboard** - Job management, statistics, bid reviews
4. **Freelancer Dashboard** - Job browsing, bid management, assigned work
5. **Admin Dashboard** - User approval, platform oversight, analytics

## Getting Started

### Prerequisites
- Node.js 16+
- npm or yarn
- Supabase account

### Environment Variables
Create `.env` file in the root:
```
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### Installation
```bash
# Install all dependencies
npm run install-all

# Build the project
npm run build

# Start development server
cd client && npm start
```

### Database Setup
The database schema is already applied via Supabase migration. Tables and RLS policies are configured automatically.

## Security Features

### Authentication
- Secure password hashing via Supabase
- JWT token-based sessions
- Automatic session refresh
- Secure password reset flow

### Authorization
- Role-based access control
- Protected API endpoints
- Row-level security policies
- Admin-only operations

### Data Protection
- All user data encrypted at rest
- HTTPS for all communications
- SQL injection prevention
- XSS protection

## Workflow Examples

### Client Posts a Job
1. Client logs in and navigates to dashboard
2. Clicks "Post New Job"
3. Fills in job details (title, description, budget, deadline)
4. Submits job (status: posted)
5. Job appears in freelancer job listings

### Freelancer Bids on Job
1. Freelancer browses available jobs
2. Clicks on interesting job
3. Submits bid with amount, timeline, and proposal
4. Bid appears in client's dashboard for review

### Client Hires Freelancer
1. Client reviews bids on their job
2. Compares proposals and rates
3. Clicks "Accept" on chosen bid
4. Job status updates to "assigned"
5. Freelancer notified of acceptance

### Job Completion
1. Freelancer updates job status to "completed"
2. Client reviews delivered work
3. Client approves completion
4. Transaction created for payment
5. Both parties can leave reviews

## Future Enhancements

### Planned Features
- Real-time chat with WebSocket
- File preview and version control
- Advanced search and filtering
- Rating and review system
- Dispute resolution workflow
- Escrow payment system
- Email notifications
- Analytics dashboard
- Mobile app (React Native)

### Scalability Considerations
- Database indexing for performance
- CDN for static assets
- Caching layer (Redis)
- Load balancing
- Horizontal scaling with Supabase

## Support

For questions or issues:
- Email: support@tasklynk.com
- Documentation: [Link to docs]
- GitHub Issues: [Link to repo]

## License

Copyright © 2025 TaskLynk. All rights reserved.
