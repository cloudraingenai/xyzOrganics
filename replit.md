# Overview

xyzOrganics is a lightweight single-page React e-commerce website for an organic vegetable brand. The application provides a complete shopping experience with a product catalog of 20 organic vegetables, enhanced shopping cart functionality with quantity controls, voucher discount system, and order placement with email notifications. Built with modern React patterns using TypeScript, the application emphasizes clean design with an emerald green nature theme and responsive mobile-first approach.

## Recent Changes (August 2025)
- Enhanced product cards with quantity controls (+/- buttons) and visual quantity indicators
- Added real-time cart quantity display on product cards  
- Implemented proper EmailJS integration with customer and seller email templates
- Created comprehensive EmailJS setup documentation (EMAILJS_SETUP.md)
- Fixed API routes and storage implementation for complete functionality

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety and modern development patterns
- **Build Tool**: Vite for fast development and optimized production builds
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: React Query (TanStack Query) for server state management and local React state for UI interactions
- **Form Handling**: React Hook Form with Zod validation for type-safe form processing
- **Styling**: Tailwind CSS with shadcn/ui component library using emerald color theme for consistent nature-inspired design

## Component Design Patterns
- **UI Components**: Radix UI primitives with custom styling through shadcn/ui for accessible, composable interface elements
- **Layout**: Responsive grid system (4 products per row on desktop) with mobile-optimized layouts
- **Modular Architecture**: Separate components for product cards, shopping cart, order forms, and reusable UI elements

## Data Management
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Schema Design**: Products table with fields for name, price, image, category, and stock status; Orders table with customer information, items, pricing, and order status
- **Storage Interface**: Abstract storage layer with in-memory implementation for development and database implementation for production

## Backend Architecture
- **Server**: Express.js with TypeScript for API endpoints
- **Development**: Hot reload with Vite integration for seamless full-stack development
- **API Design**: RESTful endpoints under `/api` prefix for product and order management
- **Error Handling**: Centralized error middleware with consistent JSON responses

## Email Integration
- **Service**: EmailJS for client-side email sending without backend email server requirements
- **Functionality**: Automated order confirmation emails to customers and order notification emails to sellers
- **Configuration**: Environment-based configuration for service ID, template ID, and public key

## Shopping Cart Features
- **Persistence**: Local state management for cart items with quantity tracking
- **Pricing**: Real-time total calculation with voucher discount system (10% off for "SAVE10" code)
- **UI/UX**: Side sheet cart display with add/remove/delete item controls

## Form Validation
- **Validation**: Zod schema validation for customer order forms
- **Fields**: Full name, business name, email, phone, address, delivery date, and comments
- **User Experience**: Real-time validation feedback with accessible error messages

# External Dependencies

## Core Framework Dependencies
- **React Ecosystem**: React 18, React DOM, React Hook Form for modern React development
- **Build Tools**: Vite with TypeScript support and various Vite plugins for development experience
- **Routing**: Wouter for lightweight single-page application routing

## UI and Styling
- **Component Library**: Complete shadcn/ui component set built on Radix UI primitives
- **Styling**: Tailwind CSS with PostCSS for utility-first styling approach
- **Icons**: Lucide React for consistent iconography
- **Fonts**: Inter font family loaded via Google Fonts

## Data and State Management
- **API Client**: TanStack React Query for server state management and caching
- **Validation**: Zod for runtime type validation and schema definition
- **Database**: Drizzle ORM with PostgreSQL adapter for type-safe database operations
- **Date Handling**: date-fns for date manipulation and formatting

## Backend Services
- **Server Framework**: Express.js with TypeScript support
- **Development**: tsx for TypeScript execution in development
- **Build**: esbuild for fast production builds
- **Database Connection**: Neon Database serverless PostgreSQL connection

## Email Service
- **Email Provider**: EmailJS browser library for client-side email sending
- **Configuration**: Service requires EmailJS account setup with service ID, template ID, and public key

## Development Tools
- **Type Safety**: TypeScript with strict configuration for both client and server code
- **Code Quality**: ESLint and TypeScript compiler for code quality and type checking
- **Development Experience**: Replit integration with cartographer plugin for enhanced development workflow