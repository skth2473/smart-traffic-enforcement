# TrafficShield AI - Smart Traffic Enforcement System

A comprehensive, AI-powered traffic violation management and enforcement system designed for law enforcement agencies and traffic officers.

## Features

### Core Enforcement
- **Vehicle Management**: Register and track vehicles with violation history and risk assessment
- **Driver Management**: Maintain driver records with license information and violation tracking
- **Violation Recording**: Multi-step violation issuance with photo/video evidence upload
- **Smart Categorization**: Customizable violation categories with base fines and strike points
- **GPS Tracking**: Record violation location with GPS coordinates
- **QR Code Generation**: Automatic QR code generation for violation tickets

### Analytics & Reporting
- **Real-time Dashboard**: KPI cards showing monthly violations, total drivers, vehicles, and high-risk entities
- **Violation Trends**: 30-day trend analysis with interactive line charts
- **Category Analysis**: Pie charts showing violation distribution by type
- **Risk Assessment**: Visual breakdown of driver and vehicle risk levels (low/medium/high)
- **Top Violations**: Most common violation types ranked by incident count and total fines
- **Compliance Metrics**: Average violations per driver, strike points, and violation status breakdown

### Role-Based Access Control
- **Officer**: Can issue violations and view enforcement data
- **Inspector**: Has additional oversight and analytics access
- **Admin**: Full system access including officer management and settings

### AI Integration (Extendable)
- **Severity Scoring**: AI-powered assessment of violation severity
- **Risk Prediction**: Intelligent driver and vehicle risk categorization
- **Pattern Recognition**: Detect enforcement trends and hotspots
- **Recommendations**: AI-suggested enforcement actions

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Database**: Neon PostgreSQL with Drizzle ORM
- **Authentication**: Better Auth with email/password
- **UI Components**: shadcn/ui with Tailwind CSS
- **Charts**: Recharts for data visualization
- **Icons**: lucide-react

## Getting Started

### Prerequisites
- Node.js 18+
- pnpm (or npm/yarn)
- Neon PostgreSQL database
- Better Auth secret (generate with `openssl rand -base64 32`)

### Installation

1. **Clone and install dependencies**:
```bash
pnpm install
```

2. **Set up environment variables**:
Create a `.env.local` file:
```
DATABASE_URL=your_neon_postgres_url
BETTER_AUTH_SECRET=your_generated_secret
```

3. **Run the development server**:
```bash
pnpm dev
```

4. **Open in browser**:
Navigate to `http://localhost:3000`

### First Steps
1. Sign up with an email and password
2. Create violation categories
3. Add drivers and vehicles to the database
4. Issue your first violation
5. View enforcement metrics in the analytics dashboard

## Architecture

### Database Schema
- **Core Tables**: users, sessions, accounts, verification (Better Auth)
- **Enforcement**: vehicles, drivers, violations, violation_categories
- **Evidence**: evidence (photo/video storage)
- **Intelligence**: ai_assessments (AI scoring and risk analysis)
- **Compliance**: audit_logs (full action history)

### Server Actions
- `app/actions/enforcement.ts`: CRUD operations for vehicles, drivers, violations
- `app/actions/analytics.ts`: Analytics queries and metrics

### Pages
- `/`: Dashboard with KPIs and quick links
- `/violations`: Violation log and management
- `/violations/new`: Multi-step violation creation form
- `/drivers`: Driver database and search
- `/vehicles`: Vehicle database and search
- `/analytics`: Comprehensive analytics dashboard

## Security

- **Authentication**: Email/password with session tokens
- **Authorization**: Role-based access control (RBAC)
- **Data Scoping**: All queries filtered by userId to prevent cross-user access
- **Audit Logging**: Complete action history for compliance
- **Rate Limiting**: Ready for integration with rate limiting services

## Future Enhancements

- [ ] Advanced AI assessment with vision models for photo analysis
- [ ] Mobile app for field officers
- [ ] Real-time GPS heatmaps
- [ ] Court document generation
- [ ] Payment processing integration
- [ ] Multi-jurisdiction support
- [ ] API for third-party integrations
- [ ] Batch import/export
- [ ] Advanced reporting and exports

## Performance Optimizations

- Server-side rendering for fast initial loads
- Database query optimization with indexes
- Pagination for large datasets
- Responsive design for all device sizes

## Compliance

- GDPR-compliant data handling
- Comprehensive audit logging
- Data retention policies
- Role-based access controls
- Secure session management

## Support

For issues or feature requests, please contact the development team.

## License

Proprietary - For authorized law enforcement agencies only.
