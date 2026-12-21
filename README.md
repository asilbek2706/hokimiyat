# Hokimlik Monitoring Platform

A role-based web platform for municipal administration, task execution monitoring, electronic document management, and organizational performance analysis.

The platform provides a centralized workspace for government officials, administrators, and responsible employees to manage assignments, monitor deadlines, review documents, and track execution performance.

## Project Overview

Hokimlik Monitoring Platform is a frontend application designed to digitize administrative workflows and improve transparency in municipal task management.

The application integrates with a separate backend through a REST API and provides role-specific interfaces based on user responsibilities and permissions.

## Key Features

### Authentication and Access Control

- Backend-integrated authentication
- OTP authentication interface
- Configurable password-based login
- Protected routes and guest routes
- Role-based access control
- Role-specific navigation
- Account and password management

### Task Management

- Centralized task registry
- Task creation and assignment
- Task details and execution tracking
- Deadline management
- Task comments
- Document submission
- Approval and signing workflows
- Deadline extension requests
- Task cancellation and return workflows

### Electronic Document Management

- Document upload and management
- Browser-based document preview
- PDF and DOCX document support
- Image and HEIC format handling
- Camera capture interface
- File validation
- Unclassified document management

### Mahalla Monitoring

- Mahalla-level task monitoring
- Monthly reporting
- Execution and completion statistics
- Overdue task indicators
- Performance ranking
- Card and table views
- Responsible employee assignment
- Administrative directory management

### Administration

- Employee management
- Employee activation and deactivation
- Organizational structure management
- Direction management
- Mahalla management
- Telegram group management
- Registration request management
- Role and system settings

### Analytics and Reporting

- Performance dashboards
- Weekly activity charts
- Task distribution analysis
- Execution statistics
- PDF report export
- Excel report export
- DOCX report export
- Excel employee import

## User Roles

The application supports five primary role identifiers.

| Role | Identifier | Primary responsibility |
| --- | --- | --- |
| Mayor | `MAYOR` | Municipal oversight and task monitoring |
| Final Signer | `FINAL_SIGNER` | Final review and approval workflows |
| Deputy Mayor | `DEPUTY` | Operational supervision and task management |
| Executor | `EXECUTOR` | Task execution and document submission |
| Administrator | `ADMIN` | Users, organization, and system administration |

### Frontend Route Access

The following matrix reflects the route guards defined in `src/App.tsx`.

| Module | MAYOR | FINAL_SIGNER | DEPUTY | EXECUTOR | ADMIN |
| --- | :---: | :---: | :---: | :---: | :---: |
| Dashboard | Yes | Yes | Yes | Yes | Yes |
| Tasks | Yes | Yes | Yes | Yes | - |
| Create Task | Yes | Yes | Yes | - | - |
| Documents | Yes | Yes | Yes | Yes | - |
| Approvals | - | Yes | Yes | - | - |
| Extensions | Yes | Yes | Yes | Yes | - |
| Directions | Yes | Yes | Yes | Yes | - |
| Mahallas | Yes | Yes | - | - | Yes |
| Analytics | Yes | Yes | Yes | - | - |
| Users | Yes | Yes | - | - | Yes |
| Groups | Yes | Yes | - | - | Yes |
| Unclassified | - | Yes | Yes | - | - |
| Audit | Yes | Yes | Yes | - | Yes |
| Settings | - | - | - | - | Yes |

Route access does not imply permission to perform every action within a module. Action-level authorization remains subject to backend permissions.

## Technology Stack

| Category | Technology |
| --- | --- |
| Frontend | React 19 |
| Language | TypeScript 6 |
| Build Tool | Vite 8 |
| Styling | Tailwind CSS 4 |
| Routing | React Router 7 |
| Server State | TanStack Query 5 |
| Data Tables | TanStack Table |
| Client State | Zustand 5 |
| HTTP Client | Axios |
| Form Management | React Hook Form |
| Validation | Zod |
| UI Primitives | Radix UI |
| Icons | Lucide React |
| Charts | Recharts |
| Date Utilities | date-fns |
| Excel | ExcelJS, read-excel-file |
| PDF | pdfmake |
| Word Documents | docx, docx-preview |
| Image Conversion | heic2any |
| Code Quality | ESLint |
| Containerization | Docker |
| Web Server | Nginx |

Exact dependency versions are maintained in `package.json` and `package-lock.json`.

## Architecture

The frontend follows a modular, layered architecture with feature-based organization and separation of responsibilities.

```mermaid
flowchart TD
    A[Application Router] --> B[Layouts and Providers]
    B --> C[Feature Modules]
    C --> D[Controllers]
    D --> E[TanStack Query]
    E --> F[API Services]
    F --> G[Shared HTTP Client]
    G --> H[Backend REST API]

    C --> I[Shared UI Components]
    C --> J[Validation Schemas]
    C --> K[Client State]
```

### Architectural Layers

| Layer | Responsibility |
| --- | --- |
| Application | Routing, layouts, and global providers |
| Features | Business-specific pages and components |
| Controllers | Data fetching, mutations, and workflow coordination |
| Services | Backend API communication |
| Shared | Reusable components, utilities, configuration, and types |
| Stores | Shared client-side and authentication state |
| Mocks | Local development and demonstration support |

## Project Structure

```text
hokimlik-monitoring/
|
|-- docs/
|   |-- API_INTEGRATION.md
|   |-- MAHALLAS_METRICS.md
|   `-- openapi.yaml
|
|-- public/
|
|-- src/
|   |-- app/
|   |   |-- layouts/
|   |   |-- providers/
|   |   `-- router/
|   |
|   |-- controllers/
|   |-- features/
|   |   |-- administration/
|   |   |-- analytics/
|   |   |-- approvals/
|   |   |-- audit/
|   |   |-- auth/
|   |   |-- dashboard/
|   |   |-- delegations/
|   |   |-- directions/
|   |   |-- documents/
|   |   |-- extensions/
|   |   |-- groups/
|   |   |-- mahallas/
|   |   |-- organization/
|   |   |-- profile/
|   |   |-- registration/
|   |   |-- settings/
|   |   |-- tasks/
|   |   |-- unclassified/
|   |   `-- users/
|   |
|   |-- mocks/
|   |-- services/
|   |-- shared/
|   |   |-- api/
|   |   |-- components/
|   |   |-- config/
|   |   |-- constants/
|   |   |-- lib/
|   |   |-- styles/
|   |   |-- types/
|   |   `-- validation/
|   |
|   |-- stores/
|   |-- App.tsx
|   `-- index.css
|
|-- .dockerignore
|-- .env.example
|-- .gitignore
|-- Dockerfile
|-- docker-compose.yml
|-- nginx.conf
|-- package.json
|-- package-lock.json
`-- README.md
```

## Design System

The application includes a reusable administrative UI component library.

- Responsive application layouts
- Collapsible sidebar navigation
- Accessible modal dialogs
- Searchable comboboxes
- Animated floating dropdowns
- Reusable form inputs and validation feedback
- Data tables and pagination
- Status badges and metric cards
- Loading and empty states
- Date range filters
- Document preview components
- Export controls
- Reduced-motion support for selected animations

The primary interface language is Uzbek.

## Getting Started

### Prerequisites

- Node.js 24 LTS or a compatible newer version
- npm
- Git
- Access to the configured backend API
- Docker and Docker Compose for container deployment

### Installation

```bash
git clone https://github.com/asilbek2706/hokimiyat.git
cd hokimiyat
npm ci
```

### Environment Configuration

Create a local environment file from the provided template.

PowerShell:

```powershell
Copy-Item .env.example .env.local
```

Linux or macOS:

```bash
cp .env.example .env.local
```

Configure the API base URL according to the backend environment.

| Variable | Description |
| --- | --- |
| `VITE_API_BASE_URL` | Backend API base URL |
| `VITE_API_TIMEOUT` | HTTP request timeout in milliseconds |
| `VITE_DEMO_MODE` | Enables or disables demonstration mode |
| `VITE_AUTH_PASSWORD_LOGIN_ENABLED` | Controls password login availability |
| `VITE_TELEGRAM_MINI_APP_URL` | Optional Telegram Mini App URL |
| `FRONTEND_PORT` | Local Docker frontend port |

Variables prefixed with `VITE_` are public client-side configuration and must not contain secrets.

### Development Server

```bash
npm run dev
```

Default development address:

```text
http://localhost:5173
```

For direct backend communication, configure the API URL and ensure that the backend permits the development origin through its CORS policy.

## Docker Deployment

The repository includes a multi-stage Docker build and an Nginx runtime configuration.

### Deployment Architecture

```mermaid
flowchart LR
    A[Browser] --> B[Nginx Container]
    B --> C[React Static Application]
    B -->|/api/| D[Backend REST API]
```

### Start the Application

```bash
npm run docker
```

Default application address:

```text
http://127.0.0.1:8080
```

The Docker startup script uses `.env.local` when available.

### Container Configuration

- Node.js 24 build stage
- Nginx Alpine runtime
- Production static asset serving
- SPA routing fallback
- API reverse proxy
- Upstream TLS certificate verification
- Gzip compression
- Static asset caching
- Container health checks
- Localhost port binding
- Automatic container restart policy

The backend is deployed separately and is not included in the frontend Docker Compose configuration.

The upstream API address is configured in `nginx.conf`.

For public production deployment, configure an external HTTPS reverse proxy or an equivalent secure hosting environment.

### Docker Commands

| Command | Description |
| --- | --- |
| `npm run docker` | Build and start the frontend container |
| `npm run docker:build` | Build the Docker image |
| `npm run docker:status` | Display container status |
| `npm run docker:logs` | Follow frontend container logs |
| `npm run docker:restart` | Restart the container |
| `npm run docker:down` | Stop and remove Compose containers |

## Backend Integration

The frontend communicates with a separate backend using a REST API.

The integration architecture includes:

- Centralized HTTP communication
- Feature-specific API services
- Query caching and invalidation
- Authentication and session handling
- Loading and error states
- Server-side data retrieval
- Form validation
- API response mapping
- Document upload and retrieval

Production Docker builds disable demonstration mode and use the Nginx API reverse proxy.

### API Documentation

The repository includes an OpenAPI specification and an integration checklist covering 80 API operations.

- [OpenAPI Specification](docs/openapi.yaml)
- [Backend Integration Checklist](docs/API_INTEGRATION.md)
- [Mahalla Monitoring Metrics](docs/MAHALLAS_METRICS.md)

The API checklist is an integration inventory and may not reflect the latest implementation or verification status.

The backend API contract remains the authoritative source for request formats, response formats, and authorization requirements.

## Mahalla Monitoring Rules

Mahalla performance calculations follow the documented frontend reporting assumptions.

- Reporting periods use task creation dates in the Asia/Tashkent timezone.
- Cancelled tasks remain visible in task details.
- Cancelled tasks are excluded from execution statistics and ranking eligibility.
- Overdue counts use the backend-provided `is_overdue` field.
- The existing 85 percent completion threshold is retained.

See [MAHALLAS_METRICS.md](docs/MAHALLAS_METRICS.md) for additional details.

## Security

Frontend security-related mechanisms include:

- Protected routes
- Role-based navigation
- Permission-aware interfaces
- Form and file validation
- Confirmation dialogs for sensitive actions
- Environment-based configuration
- HTTPS upstream certificate verification in Nginx

Frontend restrictions are not a substitute for backend authentication and authorization.

The backend must enforce access control, validate requests, protect sensitive data, and authorize every protected operation.

Credentials, private keys, database passwords, and bot tokens must never be stored in frontend source code or committed to the repository.

## Performance

The application uses several optimization techniques:

- Route-based code splitting
- React lazy loading
- React Suspense
- Dynamic imports
- Query caching
- Production minification
- Reusable UI components
- Gzip compression
- Long-term caching for versioned static assets

Large document-processing libraries are distributed across separate production chunks.

Vite may report chunk-size warnings for PDF, Excel, and image-processing dependencies. These warnings do not prevent a successful production build.

## Responsive Design and PWA

The application provides responsive layouts for desktop, tablet, and mobile devices.

PWA-related assets and configuration include:

- Web App Manifest
- Application icons
- Standalone display configuration
- Mobile viewport configuration
- Theme color configuration

Full offline operation, background synchronization, and push notifications are not claimed as completed features.

Installation and device-specific behavior require final verification on supported devices.

## Quality Assurance

Run the following checks before submitting changes.

```bash
npx tsc -b
npm run lint
npm run build
```

### Latest Build Verification

| Check | Result |
| --- | --- |
| TypeScript compilation | Passed |
| ESLint | Passed |
| Production build | Passed |
| Vite chunk-size warnings | Present, non-blocking |

Automated build verification does not replace functional testing against the backend.

## Available Scripts

| Command | Description |
| --- | --- |
| `npm ci` | Install locked dependencies |
| `npm run dev` | Start the development server |
| `npm run build` | Type-check and create a production build |
| `npm run lint` | Run ESLint |
| `npm run preview` | Preview the production build |
| `npm audit` | Inspect dependency security advisories |

## Project Status

The core frontend implementation and backend integration are in the release preparation stage.

### Implemented

- Modular frontend architecture
- Role-based application routing
- Backend-connected application workflows
- Task and document management interfaces
- Administrative management interfaces
- Mahalla monitoring and reporting
- Analytics and export components
- Reusable form and UI components
- Docker and Nginx deployment configuration

### Final Verification

- Complete authenticated testing across all supported roles
- Executor workflow verification
- End-to-end approval and document workflows
- Export accuracy and formatting
- Telegram-specific authentication workflows
- Mobile and PWA behavior
- Backend authorization and production security review
- API integration checklist reconciliation

## Development Guidelines

- Keep business modules separated by responsibility.
- Prefer reusable components over duplicated implementations.
- Use typed API contracts and validation schemas.
- Keep sensitive configuration outside source control.
- Verify TypeScript, ESLint, and production builds before release.
- Use descriptive Conventional Commits.
- Keep changes focused and reviewable.

## Author

**Asilbek Karomatov**

Frontend Developer

- GitHub: [@asilbek2706](https://github.com/asilbek2706)
- Repository: [Hokimlik Monitoring Platform](https://github.com/asilbek2706/hokimiyat)

---

**Hokimlik Monitoring Platform**

Municipal administration, task execution monitoring, and electronic document management.
