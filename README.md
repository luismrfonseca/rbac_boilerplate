# RBAC Boilerplate

A production-ready **Role-Based Access Control (RBAC)** boilerplate built with **NestJS**, **TypeORM**, **Next.js**, and **PostgreSQL**. This project provides a complete authentication and authorization system with multi-tenancy support, perfect for building SaaS applications.

## 🚀 Features

### **Authentication & Security**
- ✅ **JWT Authentication** with HTTP-only cookies (XSS protection)
- ✅ **Secure Password Hashing** using bcrypt
- ✅ **Cookie-based Sessions** instead of localStorage
- ✅ **CORS Configuration** for cross-origin requests
- ✅ **Protected Routes** with authentication guards

### **Authorization & RBAC**
- ✅ **Role-Based Access Control** with granular permissions
- ✅ **Dynamic Permission Assignment** to roles
- ✅ **Permission Guards** for route protection
- ✅ **Multi-level Authorization** (Organization → Role → Permission)
- ✅ **Flexible Permission System** (e.g., `users:read`, `users:create`, `roles:manage`)

### **Multi-Tenancy**
- ✅ **Organization-based Isolation** - Each organization has its own data
- ✅ **Organization Context** automatically injected in requests
- ✅ **Data Scoping** - Users can only access their organization's data

### **User Management**
- ✅ **Full CRUD Operations** for users
- ✅ **Role Assignment** to users
- ✅ **User Activation/Deactivation**
- ✅ **Soft Deletes** for data retention
- ✅ **User Profile** endpoint (`/auth/me`)

### **Role Management**
- ✅ **Create/Edit/Delete Roles**
- ✅ **Permission Selection** UI
- ✅ **Role Assignment** to multiple users
- ✅ **Soft Deletes** for roles

### **Modern Tech Stack**
- ✅ **TypeORM** for type-safe database operations
- ✅ **TypeScript** throughout (frontend & backend)
- ✅ **Next.js 14** with App Router
- ✅ **NestJS** with modular architecture
- ✅ **PostgreSQL** for reliable data storage

### **Developer Experience**
- ✅ **Type Safety** across the entire stack
- ✅ **Hot Reload** for both frontend and backend
- ✅ **Clean Architecture** with separation of concerns
- ✅ **Reusable Components** (Modal, Button, Input, etc.)
- ✅ **Context API** for global state management

## 📋 Prerequisites

- **Node.js** 18+ 
- **PostgreSQL** 14+
- **npm** or **yarn**

## 🛠️ Installation

### 1. Clone the Repository
```bash
git clone <your-repo-url>
cd rbac_boilerplate
```

### 2. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Configure your database connection in .env
# DATABASE_URL=postgres://username:password@localhost:5432/rbac_db
# JWT_SECRET=your-secret-key-here

# Run migrations
npm run migrate

# Start the development server
npm run start:dev
```

The backend will run on **http://localhost:3000**

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start the development server
npm run dev
```

The frontend will run on **http://localhost:3001**

## 📁 Project Structure

```
rbac_boilerplate/
├── backend/                    # NestJS Backend
│   ├── migrations/            # SQL migration files
│   ├── scripts/               # Utility scripts (migrate.ts)
│   └── src/
│       ├── common/            # Shared utilities
│       │   ├── decorators/    # Custom decorators (@Public, @RequirePermissions)
│       │   └── guards/        # Auth guards (JWT, Organization, Permissions)
│       ├── modules/
│       │   ├── auth/          # Authentication module
│       │   ├── users/         # User management
│       │   ├── roles/         # Role management
│       │   ├── permissions/   # Permission management
│       │   ├── organizations/ # Organization/tenant management
│       │   ├── notes/         # Example feature module
│       │   ├── database/      # Database configuration
│       │   └── seeding/       # Database seeding
│       └── main.ts            # Application entry point
│
├── frontend/                   # Next.js Frontend
│   └── src/
│       ├── app/               # Next.js App Router
│       │   ├── dashboard/     # Protected dashboard routes
│       │   │   ├── users/     # User management UI
│       │   │   ├── roles/     # Role management UI
│       │   │   └── layout.tsx # Dashboard layout with sidebar
│       │   ├── login/         # Login page
│       │   ├── register/      # Registration page
│       │   └── page.tsx       # Landing page
│       ├── components/        # Reusable components
│       │   ├── ui/            # UI components (Button, Modal, Input)
│       │   ├── ProtectedRoute.tsx
│       │   └── Sidebar.tsx
│       ├── context/           # React Context
│       │   └── AuthContext.tsx
│       └── services/
│           └── api.ts         # Axios API client
```

## 🗄️ Database Schema

### **Core Tables**
- `organizations` - Multi-tenant organization data
- `users` - User accounts with organization association
- `roles` - Roles within each organization
- `permissions` - System-wide permissions
- `user_roles` - Many-to-many: Users ↔ Roles
- `role_permissions` - Many-to-many: Roles ↔ Permissions
- `notes` - Example feature with RBAC

### **Key Features**
- **Soft Deletes** - `deleted_at` column on users and roles
- **Timestamps** - `created_at` and `updated_at` on all tables
- **UUIDs** - Primary keys for security and scalability
- **Foreign Keys** - Enforced referential integrity

## 🔐 Authentication Flow

1. **Registration** (`POST /auth/register`)
   - Creates organization, user, and owner role
   - Assigns all permissions to owner
   - Returns JWT in HTTP-only cookie

2. **Login** (`POST /auth/login`)
   - Validates credentials
   - Returns JWT in HTTP-only cookie
   - Includes user data with roles and permissions

3. **Protected Routes**
   - JWT extracted from cookie
   - User context injected into request
   - Organization context validated
   - Permissions checked via guards

4. **Logout** (`POST /auth/logout`)
   - Clears HTTP-only cookie
   - Redirects to login page

## 🛡️ Permission System

### **Permission Format**
Permissions follow the pattern: `resource:action`

Examples:
- `users:read` - View users
- `users:create` - Create new users
- `users:update` - Edit users
- `users:delete` - Delete users
- `roles:manage` - Full role management

### **Using Permissions**

**Backend:**
```typescript
@Get()
@RequirePermissions('users:read')
findAll(@Request() req: any) {
    return this.usersService.findAll(req.organizationId);
}
```

**Frontend:**
```typescript
const { hasPermission } = useAuth();

{hasPermission('users:create') && (
    <Button onClick={handleCreate}>Add User</Button>
)}
```

## 🎨 Frontend Features

### **Authentication Context**
Global authentication state management:
- Current user data
- Roles and permissions
- Login/logout functions
- Permission checking helper

### **Protected Routes**
Automatic redirection for unauthenticated users:
```typescript
<ProtectedRoute>
    <DashboardContent />
</ProtectedRoute>
```

### **Sidebar Navigation**
Dynamic navigation based on user permissions:
- Dashboard (always visible)
- Users (requires `users:read`)
- Roles (requires `roles:manage`)

### **CRUD Interfaces**
Full-featured management interfaces:
- **Users**: Create, edit, activate/deactivate, delete, assign roles
- **Roles**: Create, edit, delete, assign permissions

## 🔧 API Endpoints

### **Authentication**
- `POST /auth/register` - Register new organization and user
- `POST /auth/login` - Login with email/password
- `POST /auth/logout` - Logout and clear session
- `GET /auth/me` - Get current user profile

### **Users**
- `GET /users` - List all users (requires `users:read`)
- `POST /users` - Create user (requires `users:create`)
- `PATCH /users/:id` - Update user (requires `users:update`)
- `DELETE /users/:id` - Soft delete user (requires `users:delete`)

### **Roles**
- `GET /roles` - List all roles (requires `roles:manage`)
- `POST /roles` - Create role (requires `roles:manage`)
- `PATCH /roles/:id` - Update role (requires `roles:manage`)
- `DELETE /roles/:id` - Soft delete role (requires `roles:manage`)

### **Permissions**
- `GET /permissions` - List all available permissions

## 🚀 Deployment

### **Environment Variables**

**Backend (.env):**
```env
DATABASE_URL=postgres://user:password@host:5432/database
JWT_SECRET=your-super-secret-jwt-key
PORT=3000
```

**Frontend (.env.local):**
```env
NEXT_PUBLIC_API_URL=http://localhost:3000
```

### **Production Checklist**
- [ ] Set `secure: true` for cookies (HTTPS only)
- [ ] Update CORS origin to production domain
- [ ] Use strong JWT_SECRET
- [ ] Enable database SSL
- [ ] Set up proper logging
- [ ] Configure rate limiting
- [ ] Add monitoring and alerting

## 🧪 Testing

```bash
# Backend
cd backend
npm run test

# Frontend
cd frontend
npm run test
```

## 📝 Adding New Features

### **1. Create a New Module**
```bash
cd backend/src/modules
nest g module feature-name
nest g controller feature-name
nest g service feature-name
```

### **2. Add Permissions**
Add to `migrations/004_permissions.sql`:
```sql
INSERT INTO permissions (key, description) VALUES
('feature:read', 'View features'),
('feature:create', 'Create features');
```

### **3. Protect Routes**
```typescript
@Get()
@RequirePermissions('feature:read')
findAll() { ... }
```

### **4. Add Frontend UI**
Create page in `frontend/src/app/dashboard/feature/page.tsx`

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- **NestJS** - Progressive Node.js framework
- **Next.js** - React framework for production
- **TypeORM** - TypeScript ORM for Node.js
- **PostgreSQL** - Powerful open-source database

## 📞 Support

For issues and questions:
- Create an issue on GitHub
- Check existing documentation
- Review the code examples

---

**Built with ❤️ using TypeScript, NestJS, Next.js, and TypeORM**
