# Automated Book Generation Frontend

Modern React-based web interface for the Automated Book Generation System. Built with Next.js, TypeScript, and Tailwind CSS for a responsive and intuitive user experience.

## 🚀 Features

- **Modern UI**: Clean, responsive design with Tailwind CSS
- **Real-time Updates**: Live status monitoring during AI generation
- **Interactive Workflow**: Step-by-step book creation with visual progress
- **Type-Safe**: Full TypeScript implementation
- **Error Handling**: Comprehensive error states and user feedback
- **Authentication**: Secure login/registration system
- **File Management**: Download compiled books in .docx format

## 🏗️ Tech Stack

- **Framework**: Next.js 16 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **HTTP Client**: Axios with request/response interceptors
- **Icons**: React Icons (Feather icon set)
- **Notifications**: React Hot Toast
- **State Management**: React hooks + Context API

## 📋 User Workflow

### 1. Authentication

- Register new account or login
- JWT token-based authentication

### 2. Dashboard

- View all books with status overview
- Create new book projects
- Monitor generation progress

### 3. Book Creation

- Enter book title and initial notes
- Submit to start outline generation

### 4. Outline Review

- View AI-generated outline (8-12 chapters)
- Provide feedback for regeneration
- Approve outline to proceed

### 5. Chapter Generation

- Generate chapters sequentially
- Review each chapter content
- Provide feedback for regeneration
- Approve chapters individually

### 6. Final Compilation

- Review all approved chapters
- Add final notes (optional)
- Compile to downloadable .docx

## 🛠️ Setup

### Prerequisites

- Node.js 18+
- npm/yarn/pnpm
- Backend API running (http://localhost:8000)

### Installation

1. **Navigate to frontend directory:**

   ```bash
   cd automated_book_frontend
   ```

2. **Install dependencies:**

   ```bash
   npm install
   ```

3. **Start development server:**

   ```bash
   npm run dev
   ```

4. **Open browser:**
   - Frontend: http://localhost:3000
   - Backend API should be running on http://localhost:8000

## 📁 Project Structure

```
automated_book_frontend/
├── app/                          # Next.js app directory
│   ├── (auth)/                   # Authentication routes
│   │   ├── login/
│   │   └── forgot-password/
│   ├── books/                    # Book management
│   │   ├── page.tsx             # Books list
│   │   ├── new/                 # Create new book
│   │   └── [bookId]/            # Book-specific pages
│   │       ├── outline/         # Outline review
│   │       ├── chapters/        # Chapter management
│   │       │   └── [chapterId]/ # Individual chapter
│   │       └── final/           # Final compilation
│   ├── components/              # Reusable components
│   │   ├── AppShell.tsx        # Main layout
│   │   ├── Sidebar.tsx         # Navigation
│   │   ├── StatusBadge.tsx     # Status indicators
│   │   └── LoadingSpinner.tsx  # Loading states
│   ├── lib/                     # Utilities
│   │   ├── api.ts              # API client
│   │   ├── auth-context.tsx    # Auth state
│   │   ├── axios.ts            # HTTP client config
│   │   └── endpoints.ts        # API endpoints
│   └── types/                   # TypeScript types
├── public/                      # Static assets
└── package.json
```

## 🔧 Configuration

### Environment Variables

Create `.env.local` in the frontend root:

```bash
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
```

### API Integration

The frontend communicates with the Django backend via REST API:

- **Authentication**: Token-based with automatic refresh
- **Error Handling**: Global error interceptor
- **Loading States**: Request/response interceptors
- **Type Safety**: Full TypeScript types for all API responses

## 🎨 UI Components

### Key Components

- **AppShell**: Main layout with sidebar navigation
- **StatusBadge**: Visual status indicators for books/chapters
- **LoadingSpinner**: Consistent loading states
- **ErrorAlert/SuccessAlert**: User feedback notifications

### Design System

- **Colors**: Tailwind CSS color palette
- **Typography**: System fonts with proper hierarchy
- **Spacing**: Consistent spacing scale
- **Icons**: Feather icons from react-icons

## 🔄 State Management

### Authentication Context

- User login/logout state
- Token storage in localStorage
- Automatic token refresh

### Component State

- React hooks for local state
- Server state via SWR (future enhancement)
- Form state with controlled components

## 🚀 Deployment

### Build for Production

```bash
npm run build
npm start
```

### Environment Variables for Production

```bash
NEXT_PUBLIC_API_BASE_URL=https://your-api-domain.com
```

### Deployment Options

- **Vercel**: Recommended for Next.js
- **Netlify**: Static deployment
- **Docker**: Containerized deployment

## 🧪 Testing

### Manual Testing Checklist

- [ ] User registration and login
- [ ] Book creation workflow
- [ ] Outline generation and review
- [ ] Chapter generation sequence
- [ ] Individual chapter editing
- [ ] Final compilation and download

### Browser Compatibility

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## 🆘 Troubleshooting

### Common Issues

**API Connection Failed**

- Verify backend is running on port 8000
- Check CORS configuration
- Ensure `NEXT_PUBLIC_API_BASE_URL` is correct

**Authentication Issues**

- Clear localStorage tokens
- Check token expiration
- Verify backend auth endpoints

**Build Errors**

- Clear node_modules: `rm -rf node_modules && npm install`
- Check TypeScript errors: `npm run lint`
- Verify Node.js version compatibility

**Styling Issues**

- Ensure Tailwind CSS is properly configured
- Check for CSS conflicts
- Verify component imports

## 🤝 Development

### Code Style

- TypeScript strict mode enabled
- ESLint configuration
- Prettier for code formatting
- Component naming conventions

### Best Practices

- Use functional components with hooks
- Implement proper error boundaries
- Add loading states for async operations
- Use TypeScript interfaces for all data structures

### Adding New Features

1. Define TypeScript types in `types/index.ts`
2. Add API methods in `lib/api.ts`
3. Create new pages in `app/` directory
4. Add navigation links to `components/Sidebar.tsx`

## 📱 Responsive Design

The application is fully responsive with:

- Mobile-first approach
- Flexible grid layouts
- Touch-friendly interactions
- Optimized typography scaling

## 🔒 Security

- JWT token authentication
- CSRF protection via Django
- Input validation on frontend and backend
- Secure token storage in localStorage
- Automatic logout on token expiration
  "# Automated_Book_Generation_frontend"
