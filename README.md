# FieldFlow - Mobile Task Management for Teams

A modern React Native (Expo) application built with Supabase for real-time team task management, designed specifically for field teams.

## Features

### 🚀 Core Functionality
- **Authentication**: Secure email/password signup, login, and password reset
- **Task Management**: Create, edit, delete, and organize tasks with status tracking
- **Real-time Sync**: Instant updates across all team members
- **Offline Support**: Full functionality when network is unavailable
- **Image Capture**: Take photos or choose from gallery for task attachments
- **Push Notifications**: Get notified about task assignments and updates
- **Team Collaboration**: Multi-tenant support with role-based permissions

### 🎨 Design System
- **Mobile-First UI**: Optimized for field use with thumb-friendly controls
- **Dark Theme**: Professional appearance with Deep Navy (#0c1e3e) and Vibrant Teal (#2ed4a9) accents
- **Micro-interactions**: Satisfying completion animations and haptic feedback
- **Responsive Design**: Works across all device sizes and orientations

### 🛠 Tech Stack
- **Frontend**: React Native 0.76.7, Expo SDK 52, TypeScript
- **Backend**: Supabase (PostgreSQL, Auth, Storage, Realtime)
- **State Management**: React Context + useReducer pattern
- **Navigation**: Expo Router with file-based routing
- **Storage**: AsyncStorage for offline data persistence

## Quick Start

### Prerequisites
- Node.js 18+
- Expo CLI
- Supabase account (free tier or self-hosted)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-org/fieldflow
   cd fieldflow
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment**
   ```bash
   cp .env.example .env
   # Edit .env with your Supabase credentials
   ```

4. **Start development server**
   ```bash
   npm start
   ```

### Database Setup

1. **Create Supabase project** at [supabase.com](https://supabase.com)

2. **Apply the schema**
   ```bash
   supabase db push supabase/schema.sql
   ```

3. **Set up storage**
   ```bash
   supabase storage new task-images --public
   supabase db push supabase/storage-policies.sql
   ```

## Project Structure

```
fieldflow/
├── app/                    # Expo Router screens
│   ├── auth/            # Authentication screens
│   ├── (tabs)/           # Main app navigation
│   └── task/           # Task detail screens
├── components/            # Reusable UI components
│   ├── TaskCard.tsx   # Task display component
│   └── Themed*        # Theme-aware components
├── context/              # React Context providers
│   ├── AuthContext.tsx   # Authentication state
│   ├── TaskContext.tsx   # Task management state
│   └── OfflineContext.tsx # Offline data sync
├── services/            # Business logic services
│   ├── imageService.ts   # Image handling
│   └── notificationService.ts # Push notifications
├── config/              # Configuration
│   └── supabase.ts       # Supabase client setup
├── constants/            # App constants
│   └── Colors.ts          # Design system
└── docs/                # Documentation
    └── SELF_HOSTING.md  # Deployment guide
```

## Configuration

### Environment Variables

Create a `.env` file with the following variables:

```bash
# Supabase Configuration
EXPO_PUBLIC_SUPABASE_URL=your-supabase-url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key

# Optional: Push Notifications
EXPO_PUBLIC_PROJECT_ID=your-expo-project-id
EXPO_PUBLIC_PUSH_NOTIFICATION_KEY=your-push-key
```

### Supabase Setup

1. **Create a new project** at [supabase.com](https://supabase.com)
2. **Run the schema** from `supabase/schema.sql`
3. **Enable Row Level Security** with the provided policies
4. **Set up storage** for task images
5. **Enable realtime** on the tasks table

## Development

### Running the App

```bash
# Start the development server
npm start

# Run on device/simulator
npx expo start --ios
npx expo start --android
```

### Building for Production

```bash
# Build for all platforms
eas build --platform all

# Submit to app stores
eas submit --platform all
```

## API Reference

### Authentication Context

```typescript
import { useAuth } from '@/context/AuthContext';

const { user, profile, signIn, signOut } = useAuth();
```

### Task Management

```typescript
import { useTask } from '@/context/TaskContext';

const { tasks, createTask, updateTask, deleteTask } = useTask();
```

### Image Service

```typescript
import { ImageService } from '@/services/imageService';

// Pick from gallery
const result = await ImageService.pickImageFromGallery();

// Take photo
const result = await ImageService.takePhoto();

// Upload to Supabase
const uploadResult = await ImageService.uploadImage(uri, userId);
```

### Notification Service

```typescript
import { NotificationService } from '@/services/notificationService';

// Initialize notifications
await NotificationService.initialize();

// Send task assignment notification
await NotificationService.sendTaskAssignedNotification(title, assignedBy, taskId);
```

## Database Schema

The application uses the following tables:

### Tables

- **teams**: Team organization
- **profiles**: User profiles linked to teams
- **tasks**: Main task data with status tracking
- **task_assignments**: Assignment history and notifications

### Relationships

- Teams have many profiles (team members)
- Profiles belong to one team
- Tasks belong to one team
- Tasks can be assigned to any team member

### Security

- Row Level Security (RLS) enabled on all tables
- Users can only access their own team's data
- Team admins have elevated permissions

## Real-time Features

### Live Updates

- Task creation, updates, and deletions sync instantly
- Status changes propagate to all team members
- Offline changes sync when connection restored

### Subscriptions

```typescript
// Automatic subscription setup
const channel = supabase
  .channel(`tasks:${teamId}`)
  .on('postgres_changes', { 
    event: '*', 
    schema: 'public', 
    table: 'tasks',
    filter: `team_id=eq.${teamId}` 
  })
  .subscribe();
```

## Offline Support

### Data Persistence

- Actions queued when offline
- Automatic sync when connection restored
- Conflict resolution strategies

### Storage Layers

1. **AsyncStorage**: For offline action queue
2. **Local State**: Optimistic UI updates
3. **Supabase**: Source of truth when online

## Performance Optimizations

### Database

- Indexed queries on frequently accessed columns
- Connection pooling
- Query result caching

### Frontend

- Image compression and caching
- Lazy loading for large lists
- Optimistic updates for better UX

## Security Features

### Authentication

- Secure password storage with Expo SecureStore
- Session management with automatic refresh
- Password reset with email verification

### Data Protection

- Row Level Security (RLS) policies
- Input validation and sanitization
- HTTPS-only communication

## Testing

### Unit Tests

```bash
# Run tests
npm test
```

### E2E Tests

```bash
# Run end-to-end tests
npm run test:e2e
```

## Deployment

### Supabase Cloud

1. **Push schema**
   ```bash
   supabase db push supabase/schema.sql
   ```

2. **Deploy app**
   ```bash
   eas build --platform all
   eas submit --platform all
   ```

### Self-Hosting

See [docs/SELF_HOSTING.md](docs/SELF_HOSTING.md) for complete self-hosting instructions.

## Contributing

1. **Fork the repository**
2. **Create a feature branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```
3. **Make your changes**
4. **Submit a pull request**
5. **Follow coding standards**
   - TypeScript for type safety
   - Follow existing patterns
   - Add tests for new features

## License

This project is licensed under the MIT License.

## Support

- **Documentation**: [docs/SELF_HOSTING.md](docs/SELF_HOSTING.md)
- **Issues**: [GitHub Issues](https://github.com/your-org/fieldflow/issues)
- **Community**: [Discord](https://discord.gg/supabase)

## Acknowledgments

- Built with [Expo](https://expo.dev/)
- Powered by [Supabase](https://supabase.com/)
- Icons by [Expo Vector Icons](https://icons.expo.fyi/)

---

**FieldFlow** - Empowering field teams with real-time task management.
