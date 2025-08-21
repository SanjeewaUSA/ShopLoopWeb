# ShopLoop Web Application

A modern, responsive ReactJS web application for user authentication and account management, designed to work with the ShopLoop authentication service.

## Features

### 🔐 Authentication System
- **User Registration**: Complete registration form with validation
- **User Login**: Email/password authentication with Google OAuth support
- **Password Management**: Change password and forgot password functionality
- **JWT Token Management**: Automatic token refresh and validation
- **Protected Routes**: Secure access to authenticated pages

### 🎨 User Interface
- **Responsive Design**: Mobile-first approach with Tailwind CSS
- **Modern UI**: Clean, professional interface with smooth animations
- **Form Validation**: Real-time validation using Formik and Yup
- **Toast Notifications**: User feedback with react-hot-toast
- **Loading States**: Interactive loading indicators and disabled states

### 🛡️ Security Features
- **Input Validation**: Comprehensive client-side validation
- **Password Strength**: Visual password strength indicator
- **Token Security**: Secure token storage and automatic refresh
- **Route Protection**: Authentication-based route access control

## Project Structure

```
src/
├── components/          # Reusable UI components
├── contexts/           # React contexts (AuthContext)
├── pages/              # Page components
│   ├── Login.js        # User login page
│   ├── Register.js     # User registration page
│   ├── ForgotPassword.js # Password reset page
│   ├── ChangePassword.js # Password change page
│   └── Dashboard.js    # Protected dashboard page
├── services/           # API services
│   └── authService.js  # Authentication API calls
├── utils/              # Utility functions
│   └── validationSchemas.js # Form validation schemas
├── App.js              # Main application component
├── App.css             # Application styles
├── index.js            # Application entry point
└── index.css           # Global styles
```

## Prerequisites

- Node.js (v16 or higher)
- npm or yarn package manager
- ShopLoop Authentication Service running (backend)

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd ShopLoopWeb
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Configuration**
   Create a `.env` file in the root directory:
   ```env
   REACT_APP_API_URL=http://localhost:8080/api
   REACT_APP_GOOGLE_CLIENT_ID=your-google-client-id
   ```

4. **Start the development server**
   ```bash
   npm start
   ```

The application will open at `http://localhost:3000`

## Configuration

### Backend API
The application expects the ShopLoop authentication service to be running at the URL specified in `REACT_APP_API_URL`. The service should provide the following endpoints:

- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `POST /api/auth/validate` - Token validation
- `POST /api/auth/refresh` - Token refresh
- `POST /api/auth/logout` - User logout
- `POST /api/auth/change-password` - Password change (to be implemented)
- `POST /api/auth/forgot-password` - Password reset (to be implemented)

### Google OAuth
To enable Google OAuth login:

1. Create a Google Cloud Project
2. Enable Google+ API
3. Create OAuth 2.0 credentials
4. Add your domain to authorized origins
5. Set `REACT_APP_GOOGLE_CLIENT_ID` in your `.env` file

## Available Scripts

- `npm start` - Start development server
- `npm build` - Build for production
- `npm test` - Run tests
- `npm eject` - Eject from Create React App

## Usage

### User Registration
1. Navigate to `/register`
2. Fill in personal information
3. Create a strong password
4. Accept terms and conditions
5. Submit the form

### User Login
1. Navigate to `/login`
2. Enter email and password
3. Or click "Continue with Google" for OAuth login
4. Access protected dashboard

### Password Management
- **Forgot Password**: Use `/forgot-password` to request reset
- **Change Password**: Use `/change-password` from dashboard

### Dashboard
- Access account information
- Navigate to different sections
- Change password
- Logout

## Form Validation

The application uses Yup for form validation with the following rules:

### Registration Form
- First/Last Name: 2-50 characters, letters only
- Email: Valid email format, max 100 characters
- Phone: Valid phone number format
- Password: 8+ characters, mixed case, numbers, special characters
- Terms: Must be accepted

### Login Form
- Email: Valid email format
- Password: Minimum 6 characters

### Password Change
- Current password required
- New password must be different from current
- Password strength requirements apply

## Styling

The application uses a combination of:
- **Tailwind CSS**: Utility-first CSS framework
- **Custom CSS**: Component-specific styles
- **Responsive Design**: Mobile-first approach
- **Modern UI**: Clean, professional appearance

## Security Considerations

- JWT tokens stored in localStorage
- Automatic token refresh on 401 responses
- Input sanitization and validation
- Protected route implementation
- Secure password requirements

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support and questions:
- Create an issue in the repository
- Contact the development team
- Check the documentation

## Roadmap

- [ ] User profile management
- [ ] Two-factor authentication
- [ ] Social media login options
- [ ] Account deletion
- [ ] Activity logging
- [ ] Admin panel
- [ ] Multi-language support
