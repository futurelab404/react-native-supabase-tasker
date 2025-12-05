# FieldFlow Self-Hosting Guide

This guide provides step-by-step instructions for deploying FieldFlow on your own infrastructure using Supabase.

## Overview

FieldFlow is designed to be self-hostable using Supabase's free tier or your own Supabase instance. The application is built with Expo and can be deployed to various platforms.

## Prerequisites

- Node.js 18+ and npm
- Supabase account (free tier or self-hosted)
- Expo CLI installed globally
- Docker and Docker Compose (for self-hosted Supabase)
- Git repository with the FieldFlow code

## Architecture

```
┌─────────────────┐
│   FieldFlow App   │  (Expo React Native)
├─────────────────┤
│   Supabase        │  (Database, Auth, Storage, Realtime)
└─────────────────┘
```

## Deployment Options

### Option 1: Supabase Cloud (Recommended)

1. **Create Supabase Project**
   - Go to [supabase.com](https://supabase.com)
   - Create a new project
   - Note your project URL and anon key

2. **Set Up Database**
   - Run the SQL schema from `supabase/schema.sql`
   - Enable Row Level Security (RLS) policies
   - Set up realtime subscriptions

3. **Configure Environment**
   ```bash
   cp .env.example .env
   # Edit .env with your Supabase credentials
   EXPO_PUBLIC_SUPABASE_URL=your-project-url
   EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   ```

4. **Deploy App**
   ```bash
   # Install dependencies
   npm install
   
   # Build for production
   eas build --platform all
   
   # Deploy to app stores
   eas submit --platform all
   ```

### Option 2: Self-Hosted Supabase

1. **Set Up Supabase Instance**
   ```bash
   # Using Docker Compose
   git clone --depth 1 https://github.com/supabase/cli
   cd cli
   docker compose up -d
   
   # Or using local installation
   # Follow: https://supabase.com/docs/guides/self-hosting
   ```

2. **Initialize Project**
   ```bash
   # Create new project
   supabase init fieldflow
   
   # Start local services
   supabase start
   ```

3. **Configure Database**
   ```bash
   # Apply schema
   supabase db push supabase/schema.sql
   
   # Enable realtime
   supabase realtime publish
   ```

4. **Configure Storage**
   ```bash
   # Create storage bucket
   supabase storage new task-images --public
   
   # Set up storage policies
   supabase db push supabase/storage-policies.sql
   ```

5. **Set Environment Variables**
   ```bash
   # For local development
   EXPO_PUBLIC_SUPABASE_URL=http://localhost:54321
   EXPO_PUBLIC_SUPABASE_ANON_KEY=your-local-anon-key
   
   # For production
   EXPO_PUBLIC_SUPABASE_URL=https://your-domain.com
   EXPO_PUBLIC_SUPABASE_ANON_KEY=your-production-anon-key
   ```

## Database Schema

The complete database schema is available in `supabase/schema.sql` and includes:

- **Tables**: teams, profiles, tasks, task_assignments
- **Row Level Security**: Multi-tenant policies
- **Realtime**: Enabled on tasks table
- **Indexes**: Optimized for performance
- **Triggers**: Automatic timestamp updates and completion tracking

## Environment Variables

### Required Variables

```bash
# Supabase Configuration
EXPO_PUBLIC_SUPABASE_URL=your-supabase-url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
EXPO_PUBLIC_SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Push Notifications (Optional)
EXPO_PUBLIC_PROJECT_ID=your-expo-project-id
EXPO_PUBLIC_PUSH_NOTIFICATION_KEY=your-push-key
```

### Development Setup

1. Copy environment template:
   ```bash
   cp .env.example .env.local
   ```

2. Edit `.env.local` with your credentials

3. Start development server:
   ```bash
   npm start
   ```

## Production Deployment

### Using Expo Application Services (EAS)

1. **Configure EAS**
   ```bash
   npm install -g eas-cli
   eas build:configure
   ```

2. **Build and Deploy**
   ```bash
   # Build for all platforms
   eas build --platform all --profile production
   
   # Submit to app stores
   eas submit --platform all
   ```

### Using Custom Build Pipeline

1. **Configure Build Process**
   ```bash
   # Install Expo CLI
   npm install -g @expo/cli
   
   # Build for production
   expo export:web
   npx expo export:android
   npx expo export:ios
   ```

2. **Deploy to Hosting**
   ```bash
   # Deploy web version
   deploy-to-your-hosting.com web-build/
   
   # Upload app binaries to stores
   # Follow platform-specific deployment processes
   ```

## Security Considerations

### Row Level Security (RLS)

- All tables have RLS policies enabled
- Users can only access their own team's data
- Team members can collaborate within their team
- Service role key required for admin operations

### API Keys

- Use service role key for server-side operations
- Anon key for client-side operations
- Never expose service role key in client code

### Data Encryption

- All data transmitted over HTTPS
- Sensitive data stored in Supabase secure storage
- Local storage encrypted on device

## Monitoring and Maintenance

### Database Monitoring

```sql
-- Monitor query performance
SELECT 
  query,
  calls,
  total_exec_time,
  mean_exec_time
FROM pg_stat_statements 
WHERE query LIKE '%tasks%' 
ORDER BY total_exec_time DESC 
LIMIT 10;
```

### Realtime Monitoring

```javascript
// Monitor connection health
supabase
  .channel('tasks')
  .on('system', { payload }) => {
    console.log('Realtime system:', payload);
  })
  .subscribe();
```

### Performance Optimization

1. **Database Indexes**
   - Primary keys on all tables
   - Foreign key indexes
   - Status and team_id indexes on tasks

2. **Caching Strategy**
   - Local storage for offline access
   - Image caching for performance
   - Optimistic UI updates

3. **Network Optimization**
   - Request batching
   - Image compression
   - Lazy loading for large datasets

## Backup and Recovery

### Database Backups

```bash
# For Supabase Cloud
# Automatic backups enabled
# Configure retention in dashboard

# For Self-Hosted
# Configure pg_dump cron jobs
0 2 * * * /usr/bin/pg_dump fieldflow > /backups/fieldflow_$(date +\%Y\%m\%d).sql
```

### Disaster Recovery

1. **Database Recovery**
   ```bash
   # Restore from backup
   psql fieldflow < /backups/fieldflow_backup.sql
   ```

2. **Application Recovery**
   - Implement error boundaries
   - Add crash reporting
   - Maintain offline sync queue

## Troubleshooting

### Common Issues

1. **Connection Refused**
   - Check Supabase URL in environment
   - Verify network connectivity
   - Check Supabase service status

2. **Authentication Errors**
   - Verify anon key is correct
   - Check RLS policies
   - Review user permissions

3. **Realtime Not Working**
   - Verify realtime publication
   - Check network firewall
   - Review channel subscriptions

4. **Build Failures**
   - Clear Expo cache: `expo r -c`
   - Update dependencies: `npm update`
   - Check platform-specific requirements

### Debug Mode

Enable debug logging:
```bash
# Enable Supabase debug
EXPO_PUBLIC_SUPABASE_DEBUG=true

# Enable Expo debug
EXPO_DEBUG=true
```

## Scaling Considerations

### Database Scaling

- **Read Replicas**: For high read traffic
- **Connection Pooling**: Manage concurrent connections
- **Query Optimization**: Use EXPLAIN for slow queries

### Application Scaling

- **CDN**: Use CDN for static assets
- **Load Balancing**: Multiple app instances
- **Caching**: Redis/Memcached for frequent data

## Support Resources

### Documentation
- [Supabase Docs](https://supabase.com/docs)
- [Expo Docs](https://docs.expo.dev)
- [React Native Docs](https://reactnative.dev)

### Community
- [Supabase Discord](https://discord.gg/supabase)
- [Expo Forums](https://forums.expo.dev)
- [Stack Overflow](https://stackoverflow.com/questions/tagged/supabase)

### Professional Support
- [Supabase Pro](https://supabase.com/pricing)
- [Expo Support](https://expo.dev/support)

## Version Updates

### Update Process

1. **Test New Version**
   ```bash
   npm run test
   ```

2. **Deploy Updates**
   ```bash
   # Increment version in app.json
   npm version patch
   
   # Build and deploy
   eas build --platform all
   eas submit --platform all
   ```

3. **Database Migrations**
   ```bash
   # Create migration file
   supabase db diff --schema public --use-migra
   
   # Apply migration
   supabase db push
   ```

## Compliance

### Data Privacy

- GDPR compliant data handling
- User data deletion capabilities
- Cookie-less authentication
- Data minimization principles

### Security Standards

- OWASP compliance
- Regular security audits
- Dependency vulnerability scanning
- HTTPS enforcement

This guide provides comprehensive instructions for deploying and maintaining FieldFlow in various environments. Choose the deployment option that best fits your requirements and infrastructure preferences.