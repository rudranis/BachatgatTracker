# E-Bachatgat - Community Savings Platform

## Overview

E-Bachatgat is a modern web application for community-based savings and expense tracking. The platform enables users to create or join savings groups with friends and family, track their financial contributions, and monitor group performance through comprehensive analytics. Built as a full-stack TypeScript application, it combines React frontend with Node.js backend, emphasizing user experience and data visualization for collaborative financial management.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The client-side is built using React 18 with TypeScript, leveraging Vite for fast development and build processes. The application uses a component-based architecture with shadcn/ui providing a consistent design system. State management is handled through TanStack Query for server state and React hooks for local state. Routing is implemented using Wouter for a lightweight navigation solution, while Recharts provides data visualization capabilities for financial analytics.

### Backend Architecture
The server follows a RESTful API pattern using Express.js with TypeScript. Authentication is handled through Passport.js with local strategy, implementing session-based authentication with PostgreSQL session storage. The architecture separates concerns into distinct modules: authentication middleware, route handlers, storage layer abstraction, and database operations. The storage pattern provides an interface-based approach for potential future database migrations.

### Database Design
PostgreSQL serves as the primary database with Drizzle ORM providing type-safe database operations. The schema implements a normalized design with four main entities: users, groups, group memberships, and transactions. Relationships are properly defined with cascading deletes to maintain data integrity. UUID primary keys are used throughout for better scalability and security.

### Authentication & Authorization
Session-based authentication using express-session with PostgreSQL session store for persistence. Password security is implemented using Node.js crypto module with scrypt for hashing. The system includes passport.js integration for authentication middleware and protected route patterns on both frontend and backend.

### Data Flow Pattern
The application follows a unidirectional data flow pattern. Frontend components make API requests through TanStack Query, which handles caching, loading states, and error management. The backend processes requests through middleware layers (authentication, validation) before reaching route handlers, which interact with the storage layer for database operations.

### Component Architecture
Frontend components are organized using the atomic design pattern with a clear separation between UI components (shadcn/ui), business components (forms, cards), and pages. Hooks are used for logic abstraction, particularly for authentication state and responsive design detection.

## External Dependencies

- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Authentication**: Passport.js with local strategy and express-session for session management
- **UI Framework**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS for utility-first styling with custom design tokens
- **Data Visualization**: Recharts for financial charts and analytics
- **State Management**: TanStack Query for server state management and caching
- **Build Tools**: Vite for development server and build process, esbuild for production builds
- **Session Storage**: connect-pg-simple for PostgreSQL session storage
- **Validation**: Zod for runtime type validation and schema parsing
- **Development**: TypeScript for type safety, tsx for development server execution