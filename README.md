# E-Bachatgat - Community Savings Platform

A modern web application for community-based savings and expense tracking, built with React, Node.js, and PostgreSQL.

## Features

- **User Authentication**: Secure JWT-based authentication system
- **Group Management**: Create and join savings groups with friends and family
- **Transaction Tracking**: Record credits (savings) and debits (withdrawals)
- **Dashboard**: Overview of your groups, balance, and recent activity
- **Reports & Analytics**: Visualize your savings trends and group performance
- **Responsive Design**: Works seamlessly on desktop and mobile devices

## Tech Stack

**Frontend:**
- React 18 with TypeScript
- Vite for build tooling
- Tailwind CSS for styling
- Wouter for routing
- TanStack Query for data fetching
- Recharts for data visualization
- shadcn/ui component library

**Backend:**
- Node.js with Express
- PostgreSQL with Drizzle ORM
- JWT for authentication
- bcrypt for password hashing
- Session management with express-session

## Getting Started

### Prerequisites

- Node.js 18+ 
- PostgreSQL database
- npm or yarn package manager

### Environment Variables

Create a `.env` file in the root directory:

```env
DATABASE_URL=postgresql://username:password@localhost:5432/e_bachatgat
SESSION_SECRET=your-very-secure-session-secret-key
PORT=5000
