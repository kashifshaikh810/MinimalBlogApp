# MinimalBlog - Project Structure

A simple React Native blog application with navigation and API integration.

## Features

- 📱 React Native with TypeScript
- 🧭 React Navigation (Stack and Tab navigation)
- 🌐 Axios for API calls
- 🎨 Clean UI with proper styling
- 📁 Well-organized folder structure

## Project Structure

```
src/
├── components/          # Reusable UI components
│   └── LoadingSpinner.tsx
├── screens/            # Screen components
│   ├── HomeScreen.tsx
│   ├── BlogDetailScreen.tsx
│   └── ProfileScreen.tsx
├── navigation/         # Navigation configuration
│   └── AppNavigator.tsx
├── services/          # API and business logic
│   ├── api.ts
│   └── blogService.ts
├── types/             # TypeScript type definitions
│   └── navigation.ts
├── constants/         # App constants
│   └── colors.ts
└── utils/             # Utility functions
    └── index.ts
```

## Dependencies

- `@react-navigation/native` - Navigation library
- `@react-navigation/stack` - Stack navigator
- `@react-navigation/bottom-tabs` - Bottom tab navigator
- `react-native-screens` - Native screens optimization
- `react-native-safe-area-context` - Safe area handling
- `axios` - HTTP client for API calls

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```

2. Run the app:
   ```bash
   # For Android
   npm run android
   
   # For iOS
   npm run ios
   ```

3. Start Metro bundler:
   ```bash
   npm start
   ```

## API Integration

The app uses JSONPlaceholder API for demonstration:
- Base URL: `https://jsonplaceholder.typicode.com`
- Endpoints: `/posts`, `/posts/:id`

## Navigation Structure

- **Tab Navigator**: Home, Profile
- **Stack Navigator**: Main (Tabs), BlogDetail

## Screens

1. **HomeScreen**: Displays list of blog posts
2. **BlogDetailScreen**: Shows detailed view of a blog post
3. **ProfileScreen**: User profile and settings

## Contributing

1. Fork the repository
2. Create your feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request
