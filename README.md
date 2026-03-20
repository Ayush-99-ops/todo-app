# Full-Stack TODO App

This is a containerized Spring Boot backend & React frontend TODO application.

## Deployment on AWS EC2

This application is designed to smoothly deploy on AWS EC2 (or any other Docker-enabled instance) without worrying about hardcoding IP addresses. 

The Nginx frontend container serves the React UI and automatically proxies any requests starting with `/api/` directly to the backend container. Therefore, **your frontend code does not need to know the AWS EC2 IP**, and CORS is handled seamlessly.

### Steps to Deploy:

1. **SSH into your EC2 Instance** and install Docker and Docker Compose.
2. **Clone this repository**.
3. **Configure Environment Variables**:
   You must NOT commit your `.env` file to GitHub (it is ignored by `.gitignore`). Instead, copy the template on your EC2 instance:
   ```bash
   cp .env.example .env
   ```
   Edit the `.env` file and replace the values with your actual Neon Database connection string.
4. **Run the Application**:
   ```bash
   docker compose up -d --build
   ```
5. **Access the Application**:
   Navigate to `http://<YOUR_EC2_PUBLIC_IP>` in your web browser. Make sure you have opened port `80` in your EC2 Security Group inbound rules!
