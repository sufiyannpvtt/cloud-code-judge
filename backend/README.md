# Cloud-Based Code Judge Platform - Backend

## Overview
The Cloud-Based Code Judge Platform is designed to allow users to submit code for various programming problems and receive execution results. This backend service is built using Node.js, Express, and MongoDB, providing a robust API for handling submissions and executing code in a secure environment using Docker.

## Technologies Used
- Node.js
- Express
- MongoDB
- Mongoose
- Docker
- TypeScript

## Folder Structure
```
backend
├── src
│   ├── controllers
│   │   └── submissionController.ts
│   ├── models
│   │   └── Submission.ts
│   ├── routes
│   │   └── submissionRoutes.ts
│   ├── services
│   │   └── judgeService.ts
│   ├── utils
│   │   └── dockerRunner.ts
│   └── app.ts
├── Dockerfile
├── package.json
├── tsconfig.json
└── README.md
```

## Setup Instructions

### Prerequisites
- Node.js (version 14 or higher)
- MongoDB (local or cloud instance)
- Docker (for running code in containers)

### Installation
1. Clone the repository:
   ```
   git clone <repository-url>
   cd cloud-code-judge/backend
   ```

2. Install dependencies:
   ```
   npm install
   ```

3. Configure your MongoDB connection in `src/app.ts`.

### Running the Application
To start the backend server, run:
```
npm start
```
The server will be available at `http://localhost:5000`.

### Docker Setup
To build and run the Docker container for the backend:
1. Build the Docker image:
   ```
   docker build -t cloud-code-judge-backend .
   ```

2. Run the Docker container:
   ```
   docker run -p 5000:5000 cloud-code-judge-backend
   ```

## API Usage
### Submissions
- **POST /api/submissions**: Create a new code submission.
- **GET /api/submissions/:id**: Retrieve results for a specific submission.

## Contributing
Contributions are welcome! Please submit a pull request or open an issue for any suggestions or improvements.

## License
This project is licensed under the MIT License. See the LICENSE file for details.