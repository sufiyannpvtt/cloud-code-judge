# Cloud-Based Code Judge Platform - Setup Guide

This comprehensive guide will help you set up and run the Cloud-Based Code Judge Platform on your local machine and deploy it to AWS.

## 📋 Table of Contents

1. [Prerequisites](#prerequisites)
2. [Local Development Setup](#local-development-setup)
3. [AWS Deployment](#aws-deployment)
4. [Security Features](#security-features)
5. [System Architecture](#system-architecture)
6. [Troubleshooting](#troubleshooting)

## 🔧 Prerequisites

### Required Software
- **Node.js 18+** - [Download](https://nodejs.org/)
- **MongoDB 6+** - [Download](https://www.mongodb.com/try/download/community)
- **Docker & Docker Compose** - [Download](https://www.docker.com/products/docker-desktop)
- **Git** - [Download](https://git-scm.com/)

### AWS Requirements (for deployment)
- AWS Account
- EC2 instance (t3.medium or larger recommended)
- S3 bucket for test case storage
- Domain name (optional but recommended)

## 🚀 Local Development Setup

### Step 1: Clone the Repository

```bash
git clone <your-repository-url>
cd cloud-code-judge
```

### Step 2: Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Edit .env with your configuration
nano .env
```

**Required Environment Variables:**
```env
MONGODB_URI=mongodb://localhost:27017/cloud-code-judge
JWT_SECRET=your-super-secret-jwt-key-here
JWT_EXPIRES_IN=7d
PORT=5001
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

### Step 3: Frontend Setup

```bash
cd ../frontend

# Install dependencies
npm install

# Create environment file
echo "REACT_APP_API_URL=http://localhost:5001/api" > .env
echo "REACT_APP_WS_URL=http://localhost:5001" >> .env
```

### Step 4: Start Services

**Option A: Using Docker Compose (Recommended)**
```bash
# From project root
docker-compose up -d mongodb redis
```

**Option B: Manual Setup**
```bash
# Start MongoDB
mongod --dbpath /path/to/your/db

# Start Redis (optional, for caching)
redis-server
```

### Step 5: Run the Application

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm start
```

### Step 6: Verify Installation

1. **Backend**: Visit `http://localhost:5001/health`
2. **Frontend**: Visit `http://localhost:3000`
3. **Database**: Connect to MongoDB and verify collections are created

## ☁️ AWS Deployment

### Step 1: Launch EC2 Instance

1. Go to AWS EC2 Console
2. Launch a new instance (Ubuntu 20.04 LTS recommended)
3. Choose instance type: t3.medium or larger
4. Configure security group:
   - SSH (22) - Your IP
   - HTTP (80) - 0.0.0.0/0
   - HTTPS (443) - 0.0.0.0/0
   - Custom (5001) - 0.0.0.0/0

### Step 2: Setup EC2 Instance

```bash
# Connect to your EC2 instance
ssh -i your-key.pem ubuntu@your-ec2-ip

# Run the setup script
wget https://raw.githubusercontent.com/your-repo/cloud-code-judge/main/deployment/aws/ec2-setup.sh
chmod +x ec2-setup.sh
./ec2-setup.sh
```

### Step 3: Configure S3

Follow the detailed guide in `deployment/aws/s3-setup.md`:

1. Create S3 bucket for test cases
2. Configure IAM roles and policies
3. Set up CORS if needed

### Step 4: Deploy Application

```bash
# Upload your code to EC2
scp -i your-key.pem -r . ubuntu@your-ec2-ip:/opt/code-judge/

# SSH into EC2 and build the application
ssh -i your-key.pem ubuntu@your-ec2-ip

cd /opt/code-judge

# Build backend
cd backend
npm install
npm run build

# Build frontend
cd ../frontend
npm install
npm run build

# Start the application
sudo systemctl start code-judge
sudo systemctl enable code-judge
```

### Step 5: Configure Domain and SSL

1. Point your domain to EC2 IP
2. Upload SSL certificates to `/etc/nginx/ssl/`
3. Update domain in Nginx configuration
4. Restart Nginx: `sudo systemctl restart nginx`

## 🛡️ Security Features

### Docker-Based Code Execution

The platform uses Docker containers to execute user code in complete isolation:

**Security Measures:**
- **No Network Access**: Containers run with `--network none`
- **Read-only Filesystem**: `--read-only` flag prevents file system modifications
- **Memory Limits**: `--memory` and `--memory-swap` limit resource usage
- **CPU Limits**: `--cpus` restricts CPU usage
- **Non-root User**: Code runs as user 1000:1000
- **Dropped Capabilities**: `--cap-drop ALL` removes all privileges
- **No Privilege Escalation**: `--security-opt no-new-privileges:true`

**How it Prevents Malicious Code:**
1. **File System Isolation**: Code cannot access host files
2. **Network Isolation**: No internet access prevents data exfiltration
3. **Resource Limits**: Prevents DoS attacks via resource exhaustion
4. **Process Isolation**: Code runs in separate container namespace
5. **Automatic Cleanup**: Containers are destroyed after execution

### Authentication & Authorization

- **JWT Tokens**: Secure token-based authentication
- **Password Hashing**: bcrypt with salt rounds
- **Rate Limiting**: Prevents brute force attacks
- **Input Validation**: Comprehensive validation on all inputs
- **CORS Protection**: Configured for specific origins

### API Security

- **Helmet.js**: Security headers
- **Rate Limiting**: Per-IP request limits
- **Input Sanitization**: XSS and injection prevention
- **CORS**: Cross-origin request protection

## 🏗️ System Architecture

### High-Level Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   React Frontend│    │  Express Backend│    │   MongoDB       │
│   (Port 3000)   │◄──►│   (Port 5001)   │◄──►│   (Port 27017)  │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         │                       │                       │
         ▼                       ▼                       ▼
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   WebSocket     │    │   Docker Engine │    │   Redis Cache   │
│   Real-time     │    │   Code Execution│    │   (Port 6379)   │
│   Updates       │    │   Sandbox       │    │                 │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                                │
                                ▼
                       ┌─────────────────┐
                       │   AWS S3        │
                       │   Test Cases    │
                       └─────────────────┘
```

### Scaling Strategy

**Horizontal Scaling:**
- Load balancer (ALB) for multiple backend instances
- MongoDB replica set for database scaling
- Redis cluster for cache scaling
- Docker Swarm or Kubernetes for container orchestration

**Vertical Scaling:**
- Increase EC2 instance size
- Add more CPU/memory to containers
- Optimize database queries and indexes

**Performance Optimization:**
- CDN for static assets
- Database indexing
- Redis caching
- Connection pooling
- Code splitting in frontend

## 🔧 Troubleshooting

### Common Issues

**1. MongoDB Connection Failed**
```bash
# Check if MongoDB is running
sudo systemctl status mongod

# Check connection string in .env
# Ensure MongoDB is accessible from your application
```

**2. Docker Permission Denied**
```bash
# Add user to docker group
sudo usermod -aG docker $USER
# Log out and log back in
```

**3. Frontend Build Fails**
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

**4. WebSocket Connection Issues**
```bash
# Check if port 5001 is open
netstat -tlnp | grep 5001

# Verify CORS configuration
# Check firewall settings
```

**5. Code Execution Timeout**
```bash
# Check Docker daemon status
sudo systemctl status docker

# Verify container limits in dockerRunner.ts
# Check system resources
```

### Logs and Monitoring

**Backend Logs:**
```bash
# PM2 logs
pm2 logs

# System logs
sudo journalctl -u code-judge -f
```

**Frontend Logs:**
```bash
# Browser console
# Network tab for API calls
```

**Database Logs:**
```bash
# MongoDB logs
sudo tail -f /var/log/mongodb/mongod.log
```

**Nginx Logs:**
```bash
# Access logs
sudo tail -f /var/log/nginx/access.log

# Error logs
sudo tail -f /var/log/nginx/error.log
```

### Performance Monitoring

**System Resources:**
```bash
# CPU and Memory usage
htop

# Disk usage
df -h

# Network connections
netstat -tulpn
```

**Application Metrics:**
- Response times
- Error rates
- Database query performance
- Docker container resource usage

## 📚 Additional Resources

- [MongoDB Documentation](https://docs.mongodb.com/)
- [Docker Security Best Practices](https://docs.docker.com/engine/security/)
- [AWS EC2 Documentation](https://docs.aws.amazon.com/ec2/)
- [React Documentation](https://reactjs.org/docs/)
- [Express.js Documentation](https://expressjs.com/)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

If you encounter any issues:

1. Check the troubleshooting section
2. Search existing issues
3. Create a new issue with detailed information
4. Include logs and error messages

---

**Happy Coding! 🚀**
