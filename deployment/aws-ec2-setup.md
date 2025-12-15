# AWS EC2 Setup Instructions for Cloud-Based Code Judge Platform

## Prerequisites
- An AWS account
- Basic knowledge of AWS services
- AWS CLI installed and configured on your local machine

## Step 1: Launch an EC2 Instance
1. Log in to your AWS Management Console.
2. Navigate to the EC2 Dashboard.
3. Click on "Launch Instance".
4. Choose an Amazon Machine Image (AMI):
   - Select an Ubuntu Server (e.g., Ubuntu Server 20.04 LTS).
5. Choose an Instance Type:
   - Select `t2.micro` (eligible for the free tier).
6. Configure Instance:
   - Leave the default settings or adjust as needed.
7. Add Storage:
   - The default 8 GB is sufficient for initial testing.
8. Configure Security Group:
   - Create a new security group with the following rules:
     - Type: SSH, Protocol: TCP, Port Range: 22, Source: Your IP
     - Type: HTTP, Protocol: TCP, Port Range: 80, Source: Anywhere
     - Type: HTTPS, Protocol: TCP, Port Range: 443, Source: Anywhere
9. Review and Launch:
   - Click "Launch" and select or create a new key pair for SSH access.

## Step 2: Connect to Your EC2 Instance
1. Open your terminal.
2. Use the following command to connect (replace `your-key.pem` and `ec2-user@your-ec2-public-dns` with your key file and instance DNS):
   ```
   ssh -i your-key.pem ubuntu@your-ec2-public-dns
   ```

## Step 3: Install Docker
1. Update the package database:
   ```
   sudo apt-get update
   ```
2. Install Docker:
   ```
   sudo apt-get install -y docker.io
   ```
3. Start Docker and enable it to run on boot:
   ```
   sudo systemctl start docker
   sudo systemctl enable docker
   ```

## Step 4: Clone the Project Repository
1. Install Git if not already installed:
   ```
   sudo apt-get install -y git
   ```
2. Clone your project repository:
   ```
   git clone https://github.com/yourusername/cloud-code-judge.git
   cd cloud-code-judge
   ```

## Step 5: Build and Run the Backend
1. Navigate to the backend directory:
   ```
   cd backend
   ```
2. Build the Docker image:
   ```
   sudo docker build -t cloud-code-judge-backend .
   ```
3. Run the Docker container:
   ```
   sudo docker run -d -p 5000:5000 cloud-code-judge-backend
   ```

## Step 6: Access the Application
- Open your web browser and navigate to `http://your-ec2-public-dns:5000` to access the backend API.

## Step 7: (Optional) Configure a Reverse Proxy
- For production, consider setting up Nginx as a reverse proxy to serve your application over standard HTTP/HTTPS ports.

## Conclusion
You have successfully set up an AWS EC2 instance to host the Cloud-Based Code Judge Platform. You can now proceed to set up the frontend and any additional services as needed.