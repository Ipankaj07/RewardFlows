# RewardFlow Backend - Deployment Guide

## Prerequisites

1. **Vercel Account**: Sign up at [vercel.com](https://vercel.com)
2. **MongoDB Atlas**: Create free cluster at [mongodb.com/atlas](https://www.mongodb.com/atlas)
3. **Git Repository**: Push your code to GitHub, GitLab, or Bitbucket

---

## Step 1: Setup MongoDB Atlas

### Create Database

1. Go to [MongoDB Atlas](https://cloud.mongodb.com/)
2. Click "Build a Database"
3. Choose "Free Shared" tier
4. Select your preferred cloud provider and region
5. Create cluster (takes 3-5 minutes)

### Create Database User

1. Go to "Database Access"
2. Click "Add New Database User"
3. Choose "Password" authentication
4. Username: `rewardflow-api`
5. Generate secure password
6. Set role: "Read and write to any database"
7. Click "Add User"

### Whitelist IP Addresses

1. Go to "Network Access"
2. Click "Add IP Address"
3. Click "Allow Access from Anywhere" (for Vercel serverless)
4. Click "Confirm"

### Get Connection String

1. Click "Connect" on your cluster
2. Choose "Connect your application"
3. Copy the connection string:
   ```
   mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```
4. Replace `<username>` and `<password>` with your credentials
5. Add database name: `rewardflow`
   ```
   mongodb+srv://rewardflow-api:PASSWORD@cluster0.xxxxx.mongodb.net/rewardflow?retryWrites=true&w=majority
   ```

---

## Step 2: Deploy to Vercel

### Option A: Deploy via Vercel CLI

```bash
# Install Vercel CLI
npm install -g vercel

# Navigate to backend directory
cd backend

# Login to Vercel
vercel login

# Deploy
vercel

# Follow prompts:
# - Set up and deploy? Yes
# - Which scope? Your account
# - Link to existing project? No
# - Project name? rewardflow-backend
# - Directory? ./
# - Override settings? No
```

### Option B: Deploy via Vercel Dashboard

1. Go to [vercel.com/new](https://vercel.com/new)
2. Import your Git repository
3. Select the `backend` directory as root
4. Framework Preset: **Other**
5. Click "Deploy"

---

## Step 3: Configure Environment Variables

### Via Vercel Dashboard

1. Go to your project on Vercel
2. Navigate to "Settings" → "Environment Variables"
3. Add the following variables:

| Variable Name | Value | Environment |
|--------------|-------|-------------|
| `MONGODB_URI` | Your MongoDB connection string | Production, Preview, Development |
| `JWT_SECRET` | Generate random 64-char string | Production, Preview, Development |
| `NODE_ENV` | `production` | Production |
| `JWT_EXPIRES_IN` | `7d` | All |
| `COOKIE_NAME` | `rewardflow_token` | All |

### Generate JWT Secret

```bash
# Generate secure random string (Unix/Mac/Linux)
openssl rand -base64 64

# OR use Node.js
node -e "console.log(require('crypto').randomBytes(64).toString('base64'))"
```

### Via Vercel CLI

```bash
# Add environment variables
vercel env add MONGODB_URI production
# Paste your MongoDB URI when prompted

vercel env add JWT_SECRET production
# Paste your JWT secret when prompted

vercel env add NODE_ENV production
# Enter: production
```

---

## Step 4: Verify Deployment

### Test Endpoints

1. **Health Check** (if you create one):
   ```bash
   curl https://your-app.vercel.app/api/health
   ```

2. **Register Organization**:
   ```bash
   curl -X POST https://your-app.vercel.app/api/auth/register \
     -H "Content-Type: application/json" \
     -d '{
       "organizationName": "Test Org",
       "domain": "testorg",
       "email": "admin@test.com",
       "password": "Test123!@#",
       "firstName": "Admin",
       "lastName": "User"
     }'
   ```

3. **Login**:
   ```bash
   curl -X POST https://your-app.vercel.app/api/auth/login \
     -H "Content-Type: application/json" \
     -d '{
       "email": "admin@test.com",
       "password": "Test123!@#"
     }'
   ```

---

## Step 5: Configure Custom Domain (Optional)

### Add Custom Domain

1. Go to your project on Vercel
2. Navigate to "Settings" → "Domains"
3. Click "Add Domain"
4. Enter your domain: `api.yourcompany.com`
5. Follow DNS configuration instructions

### Update DNS Records

Add a CNAME record:
```
Type: CNAME
Name: api
Value: cname.vercel-dns.com
```

---

## Step 6: Setup Monitoring

### Vercel Analytics

1. Go to "Analytics" tab in your project
2. Enable "Web Analytics" (free)
3. View request metrics, performance, and errors

### MongoDB Atlas Monitoring

1. Go to "Metrics" in your MongoDB cluster
2. Monitor:
   - Connection count
   - Query performance
   - Storage usage
   - CPU and memory

### Error Tracking (Optional)

Integrate Sentry:

```bash
npm install @sentry/node
```

Add to your handlers:
```typescript
import * as Sentry from '@sentry/node';

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
});
```

---

## Step 7: Configure CORS for Frontend

Update environment variables:

```bash
vercel env add FRONTEND_URL production
# Enter: https://your-frontend-app.vercel.app
```

This ensures your frontend can make authenticated requests.

---

## Production Checklist

- [ ] MongoDB connection string configured
- [ ] JWT secret set (strong random string)
- [ ] Environment variables added to Vercel
- [ ] Test all API endpoints
- [ ] Custom domain configured (if needed)
- [ ] CORS configured for frontend
- [ ] MongoDB indexes created automatically
- [ ] Monitoring setup (Vercel + MongoDB)
- [ ] Error tracking configured (optional)
- [ ] API documentation shared with team
- [ ] Rate limiting planned (future)
- [ ] Backup strategy defined

---

## Deployment Architecture

```
┌─────────────────┐
│   Frontend      │
│  (Vercel/Next) │
└────────┬────────┘
         │ HTTPS
         ↓
┌─────────────────┐
│  Vercel Edge    │
│  Network        │
└────────┬────────┘
         ↓
┌─────────────────┐
│  Serverless     │
│  Functions      │ → /api/auth/login
│  (Auto-scaled)  │ → /api/purchases/create
│                 │ → /api/products/list
└────────┬────────┘
         │ MongoDB Driver
         ↓
┌─────────────────┐
│  MongoDB Atlas  │
│  (Managed DB)   │
│  - Auto-backup  │
│  - Replication  │
│  - Encryption   │
└─────────────────┘
```

---

## Scaling Considerations

### Current Architecture (MVP)
- ✅ Handles 10,000+ shops
- ✅ Auto-scales with Vercel
- ✅ Connection pooling optimized
- ✅ Serverless cold start < 500ms

### When to Scale Up
- 100,000+ daily active users
- 1M+ transactions per day
- Complex analytics queries
- Real-time features needed

### Migration Path (Future)
1. Add Redis for caching
2. Implement read replicas
3. Add message queue (BullMQ)
4. Consider PostgreSQL migration
5. Move to container-based hosting

---

## Troubleshooting

### Common Issues

**1. MongoDB Connection Timeout**
- Check IP whitelist in MongoDB Atlas
- Verify connection string format
- Ensure password is URL-encoded

**2. Cold Start Latency**
- Optimize bundle size
- Use lazy imports
- Keep functions under 50MB
- Reduce dependencies

**3. JWT Token Errors**
- Verify JWT_SECRET is set
- Check token expiration
- Ensure consistent secret across deployments

**4. CORS Errors**
- Set FRONTEND_URL environment variable
- Check middleware configuration
- Verify request headers

### Debug Logs

View logs in Vercel:
```bash
vercel logs
```

Or in dashboard:
1. Go to your project
2. Click "Deployments"
3. Select deployment
4. View "Functions" tab

---

## Rollback Deployment

If something goes wrong:

```bash
# List deployments
vercel ls

# Promote previous deployment
vercel promote <deployment-url>
```

Or via dashboard:
1. Go to "Deployments"
2. Find stable deployment
3. Click "..." → "Promote to Production"

---

## Database Backup

### MongoDB Atlas Automatic Backups

1. Go to "Backup" tab in Atlas
2. Enable "Cloud Backup" (free on M10+ clusters)
3. Configure retention policy

### Manual Backup

```bash
# Export database
mongodump --uri="mongodb+srv://..." --out=./backup

# Restore database
mongorestore --uri="mongodb+srv://..." ./backup
```

---

## Security Best Practices

1. **Environment Variables**: Never commit secrets to Git
2. **JWT Secret**: Use 64+ character random string
3. **MongoDB**: Restrict IP access, use strong passwords
4. **HTTPS**: Vercel provides SSL automatically
5. **Rate Limiting**: Implement in production
6. **Input Validation**: Already handled by Zod schemas
7. **Password Hashing**: Using bcrypt with 10 rounds
8. **SQL Injection**: Not applicable (MongoDB + Mongoose)

---

## Cost Estimation

### Vercel (Free Tier)
- 100GB bandwidth/month
- Unlimited serverless function invocations
- 100 hours build time/month

### MongoDB Atlas (Free Tier)
- 512MB storage
- Shared RAM
- Good for ~10,000 users

### Upgrade When:
- Vercel Pro: $20/month (more bandwidth, support)
- MongoDB M10: $57/month (1GB RAM, backups)

---

## Next Steps

After deployment:
1. Test all API endpoints thoroughly
2. Share API documentation with frontend team
3. Setup monitoring alerts
4. Plan for data migration strategy
5. Implement rate limiting
6. Add logging service (LogTail, Datadog)
7. Create staging environment

---

## Support

For deployment issues:
- [Vercel Documentation](https://vercel.com/docs)
- [MongoDB Atlas Docs](https://docs.atlas.mongodb.com/)
- [Vercel Community](https://github.com/vercel/vercel/discussions)
