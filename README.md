# 🚀 Cloud-Based Code Judge Platform

A comprehensive, secure, and scalable online coding platform where developers can practice coding, solve problems, and compete in a Docker-isolated environment.

## ✨ Features

### 🔐 **Authentication & Security**
- JWT-based authentication with secure token management
- Role-based access control (User/Admin)
- Rate limiting and input validation
- Docker-based code execution with complete isolation

### 💻 **Code Execution**
- Support for **C++**, **Python**, **Java**, and **JavaScript**
- Real-time compilation and execution
- Memory and CPU time limits
- Detailed test case results with execution metrics

### 🏆 **Competition & Ranking**
- Global leaderboard with ranking system
- User statistics and progress tracking
- Real-time submission updates via WebSocket
- Problem difficulty levels (Easy, Medium, Hard)

### 🎯 **Problem Management**
- Rich problem descriptions with examples
- Hidden and visible test cases
- Problem statistics and acceptance rates
- Tag-based problem categorization

## 🛠️ Tech Stack

### **Backend**
- **Node.js** with **Express.js** and **TypeScript**
- **MongoDB** for data persistence
- **Redis** for caching and session management
- **Socket.IO** for real-time communication
- **Docker** for secure code execution

### **Frontend**
- **React 18** with **TypeScript**
- **Tailwind CSS** for styling
- **React Query** for state management
- **Monaco Editor** for code editing
- **Socket.IO Client** for real-time updates

### **Infrastructure**
- **AWS EC2** for server hosting
- **AWS S3** for test case storage
- **Nginx** as reverse proxy
- **PM2** for process management
- **Docker Compose** for local development

## 🏗️ System Architecture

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

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB 6+
- Docker & Docker Compose
- Git

### Local Development

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd cloud-code-judge
   ```

2. **Start services with Docker Compose**
   ```bash
   docker-compose up -d mongodb redis
   ```

3. **Setup Backend**
   ```bash
   cd backend
   npm install
   cp .env.example .env
   # Edit .env with your configuration
   npm run dev
   ```

4. **Setup Frontend**
   ```bash
   cd frontend
   npm install
   npm start
   ```

5. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5001/api
   - Health Check: http://localhost:5001/health

## 🛡️ Security Features

### **Docker-Based Code Execution**
The platform executes user code in completely isolated Docker containers with:

- **No Network Access**: `--network none`
- **Read-only Filesystem**: `--read-only`
- **Memory Limits**: `--memory 128m`
- **CPU Limits**: `--cpus 1`
- **Non-root User**: `--user 1000:1000`
- **Dropped Capabilities**: `--cap-drop ALL`
- **No Privilege Escalation**: `--security-opt no-new-privileges:true`

### **How It Prevents Malicious Code**
1. **File System Isolation**: Code cannot access host files
2. **Network Isolation**: No internet access prevents data exfiltration
3. **Resource Limits**: Prevents DoS attacks via resource exhaustion
4. **Process Isolation**: Code runs in separate container namespace
5. **Automatic Cleanup**: Containers are destroyed after execution

## 📁 Project Structure

```
cloud-code-judge/
├── backend/                 # Node.js + Express backend
│   ├── src/
│   │   ├── controllers/     # API route handlers
│   │   ├── models/         # MongoDB schemas
│   │   ├── middleware/     # Auth, validation, etc.
│   │   ├── services/       # Business logic
│   │   ├── routes/         # API routes
│   │   └── utils/          # Helper functions
│   ├── docker/             # Docker configurations
│   ├── package.json
│   └── .env.example
├── frontend/               # React + Tailwind CSS frontend
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── pages/         # Page components
│   │   ├── services/      # API calls
│   │   ├── hooks/         # Custom React hooks
│   │   └── utils/         # Helper functions
│   ├── public/
│   ├── package.json
│   └── tailwind.config.js
├── deployment/            # AWS deployment configs
│   ├── aws/
│   │   ├── ec2-setup.sh
│   │   └── s3-setup.md
│   └── nginx/
│       └── nginx.conf
├── docker-compose.yml      # Local development setup
├── SETUP.md               # Detailed setup instructions
├── SECURITY.md            # Security documentation
└── README.md              # This file
```

## ☁️ AWS Deployment

### **EC2 Setup**
```bash
# Run the automated setup script
wget https://raw.githubusercontent.com/your-repo/cloud-code-judge/main/deployment/aws/ec2-setup.sh
chmod +x ec2-setup.sh
./ec2-setup.sh
```

### **S3 Configuration**
Follow the detailed guide in `deployment/aws/s3-setup.md` for:
- Creating S3 bucket for test cases
- Configuring IAM roles and policies
- Setting up CORS if needed

### **Production Environment**
- **SSL/TLS**: HTTPS with Let's Encrypt certificates
- **Load Balancing**: Nginx reverse proxy
- **Process Management**: PM2 with cluster mode
- **Monitoring**: System and application monitoring
- **Backups**: Automated database backups

## 📚 Documentation

- **[Setup Guide](SETUP.md)** - Comprehensive setup instructions
- **[API Documentation](backend/API.md)** - Complete API reference
- **[Security Guide](SECURITY.md)** - Security best practices
- **[AWS Deployment](deployment/aws/)** - Cloud deployment guides

## 🔧 API Endpoints

### **Authentication**
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile

### **Problems**
- `GET /api/problems` - List problems
- `GET /api/problems/:id` - Get problem details
- `POST /api/problems` - Create problem (Admin)

### **Submissions**
- `POST /api/submissions` - Submit code
- `GET /api/submissions/:id` - Get submission details
- `GET /api/submissions/my-submissions` - User's submissions

### **Leaderboard**
- `GET /api/leaderboard` - Global leaderboard
- `GET /api/leaderboard/my-stats` - User statistics

## 🌟 Key Features Explained

### **Real-time Updates**
- WebSocket connections for live submission status
- Real-time leaderboard updates
- Instant notification system

### **Scalable Architecture**
- Horizontal scaling with load balancers
- Database replication and sharding
- Container orchestration ready

### **Developer Experience**
- Monaco Editor with syntax highlighting
- Auto-completion and error detection
- Multiple language support

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

- **Documentation**: Check the [Setup Guide](SETUP.md) and [API Documentation](backend/API.md)
- **Issues**: Open an issue on GitHub
- **Security**: Report security issues privately

## 🎯 Roadmap

- [ ] Additional programming languages (Go, Rust, C#)
- [ ] Contest management system
- [ ] Team competitions
- [ ] Mobile application
- [ ] Advanced analytics dashboard
- [ ] Integration with popular IDEs

---

**Built with ❤️ for the developer community**