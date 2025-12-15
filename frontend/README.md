# Cloud-Based Code Judge Platform

## Overview
The Cloud-Based Code Judge Platform is a full-stack application that allows users to submit code for various programming problems and receive execution results. The platform is built using a modern tech stack and is designed to be scalable and efficient.

## Tech Stack
- **Frontend**: React, TypeScript, Tailwind CSS
- **Backend**: Node.js, Express, TypeScript, MongoDB
- **Containerization**: Docker
- **Deployment**: AWS EC2, AWS S3

## Getting Started

### Prerequisites
- Node.js and npm installed
- Docker installed
- MongoDB instance (local or cloud)

### Frontend Setup
1. Navigate to the frontend directory:
   ```
   cd frontend
   ```

2. Install dependencies:
   ```
   npm install
   ```

3. Start the development server:
   ```
   npm start
   ```

### Backend Setup
1. Navigate to the backend directory:
   ```
   cd backend
   ```

2. Install dependencies:
   ```
   npm install
   ```

3. Start the backend server:
   ```
   npm run dev
   ```

### Docker Setup
To build and run the application using Docker, follow these steps:

1. Build the Docker images for both frontend and backend:
   ```
   docker build -t cloud-code-judge-frontend ./frontend
   docker build -t cloud-code-judge-backend ./backend
   ```

2. Run the Docker containers:
   ```
   docker run -p 3000:3000 cloud-code-judge-frontend
   docker run -p 5000:5000 cloud-code-judge-backend
   ```

## Deployment Instructions

### AWS EC2 Setup
Refer to the `deployment/aws-ec2-setup.md` file for detailed instructions on setting up an AWS EC2 instance to host the application.

### AWS S3 Setup
Refer to the `deployment/aws-s3-setup.md` file for detailed instructions on setting up AWS S3 for storing test-case files.

## Contributing
Contributions are welcome! Please feel free to submit a pull request or open an issue for any enhancements or bug fixes.

## License
This project is licensed under the MIT License. See the LICENSE file for more details.