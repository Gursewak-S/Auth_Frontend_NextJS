# Next.js Authentication Frontend

A modern authentication frontend built with Next.js 14, TypeScript, Redux Toolkit, and comprehensive security features.

## 🚀 Features

- **Next.js 14** with App Router
- **TypeScript** for type safety
- **Redux Toolkit** for state management
- **Redux Persist** for persistent authentication
- **Secure Storage** with encrypted localStorage
- **Form Validation** with React Hook Form + Yup
- **Google OAuth** integration
- **Protected Routes** with middleware
- **Modern UI** with custom CSS and responsive design
- **Code Quality** with ESLint and Prettier

## 📁 Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── auth/              # OAuth callback pages
│   ├── dashboard/         # Protected dashboard page
│   ├── login/             # Login page
│   ├── register/          # Registration page
│   ├── layout.tsx         # Root layout
│   ├── providers.tsx      # Redux providers
│   └── globals.css        # Global styles
├── components/            # Reusable components
│   └── Navbar.tsx         # Navigation component
├── lib/                   # Core logic
│   ├── slices/           # Redux slices
│   ├── api.ts            # API service layer
│   └── store.ts          # Redux store configuration
├── types/                 # TypeScript definitions
├── utils/                 # Utility functions
│   ├── secureStorage.ts   # Encrypted storage
│   └── secureReduxStorage.ts # Redux persist storage
└── middleware.ts          # Route protection middleware
```

## 🛠️ Installation

1. **Install dependencies:**

   ```bash
   npm install
   ```

2. **Set up environment variables:**

   ```bash
   cp .env.example .env.local
   ```

   Update `.env.local` with your configuration:

   ```env
   NEXT_PUBLIC_API_URL=http://localhost:5000/api
   NEXT_PUBLIC_ENCRYPTION_SECRET=your-super-secret-encryption-key-here
   NEXT_PUBLIC_GOOGLE_CLIENT_ID=your-google-client-id
   ```

3. **Start the development server:**

   ```bash
   npm run dev
   ```

4. **Open your browser:**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 🔧 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run lint:fix` - Fix ESLint issues
- `npm run type-check` - Run TypeScript type checking
- `npm run format` - Format code with Prettier
- `npm run format:check` - Check code formatting

## 🔐 Authentication Flow

### Email/Password Authentication

1. User enters credentials on login/register page
2. Form validation with Yup schemas
3. API call to backend authentication service
4. JWT token stored securely with encryption
5. Redux state updated with user data
6. Automatic redirect to dashboard

### Google OAuth Flow

1. User clicks "Continue with Google"
2. Redirect to backend Google OAuth endpoint
3. Google authentication and consent
4. Callback with JWT token
5. Token processed and user data fetched
6. Secure storage and state management
7. Dashboard access granted

## 🛡️ Security Features

- **Encrypted Storage**: Tokens stored with AES encryption
- **Secure Headers**: Proper CORS and security headers
- **Input Validation**: Client-side validation with Yup
- **Protected Routes**: Middleware-based route protection
- **XSS Protection**: Proper data sanitization
- **Type Safety**: Full TypeScript coverage

## 🎨 UI/UX Features

- **Responsive Design**: Mobile-first approach
- **Modern Aesthetics**: Glassmorphism and gradients
- **Loading States**: Comprehensive feedback
- **Error Handling**: User-friendly error messages
- **Accessibility**: Semantic HTML and ARIA labels
- **Dark/Light Theme**: CSS custom properties

## 🔄 State Management

### Redux Store Structure

```typescript
{
  auth: {
    user: User | null,
    token: string | null,
    isAuthenticated: boolean,
    loading: boolean,
    error: string | null
  }
}
```

### Available Actions

- `loginUser` - Authenticate with email/password
- `registerUser` - Create new account
- `googleLogin` - Google OAuth authentication
- `getCurrentUser` - Fetch current user data
- `updateUserProfile` - Update user information
- `logoutUser` - Sign out user
- `deleteAccount` - Delete user account
- `clearErrors` - Clear error states

## 🌐 API Integration

### Service Layer

- Axios-based HTTP client
- Automatic token attachment
- Error handling and retry logic
- TypeScript interfaces
- RESTful endpoint structure

### Endpoints

- `POST /auth/register` - User registration
- `POST /auth/login` - User login
- `GET /auth/user` - Get current user
- `PUT /auth/profile` - Update profile
- `DELETE /auth/account` - Delete account
- `GET /auth/google` - Google OAuth

## 📱 Responsive Design

- **Mobile First**: Optimized for mobile devices
- **Tablet Support**: Responsive breakpoints
- **Desktop Enhancement**: Full-featured desktop experience
- **Touch Friendly**: Proper touch targets
- **Performance**: Optimized images and assets

## 🚀 Deployment

### Build for Production

```bash
npm run build
npm start
```

### Environment Variables

Ensure all required environment variables are set:

- `NEXT_PUBLIC_API_URL` - Backend API URL
- `NEXT_PUBLIC_ENCRYPTION_SECRET` - Encryption key
- `NEXT_PUBLIC_GOOGLE_CLIENT_ID` - Google OAuth client ID

### Deployment Platforms

- **Vercel** (Recommended for Next.js)
- **Netlify**
- **AWS Amplify**
- **Docker** containers

## 🧪 Testing

```bash
# Run type checking
npm run type-check

# Run linting
npm run lint

# Check formatting
npm run format:check
```

## 📈 Performance Optimizations

- **Code Splitting**: Automatic with Next.js
- **Image Optimization**: Next.js Image component
- **Bundle Analysis**: Built-in bundle analyzer
- **Caching**: Proper HTTP caching headers
- **Compression**: Gzip/Brotli compression

## 🔧 Development Guidelines

### Code Style

- **TypeScript**: Strict mode enabled
- **ESLint**: Comprehensive linting rules
- **Prettier**: Consistent code formatting
- **Naming**: camelCase for variables, PascalCase for components

### Best Practices

- Component composition over inheritance
- Custom hooks for reusable logic
- Proper error boundaries
- Accessibility considerations
- Performance monitoring

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests and linting
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Troubleshooting

### Common Issues

1. **Module not found errors**: Run `npm install`
2. **TypeScript errors**: Run `npm run type-check`
3. **Build failures**: Check environment variables
4. **Authentication issues**: Verify backend connectivity

### Support

For support and questions:

- Check the documentation
- Review existing issues
- Create a new issue with details

---

Built with ❤️ using Next.js, TypeScript, and modern web technologies.
