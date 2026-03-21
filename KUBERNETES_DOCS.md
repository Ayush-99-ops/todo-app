# Kubernetes Deployment & Assignment Documentation

## 1. Architecture Overview
When transitioning from Docker Compose to Kubernetes, the application maintains its microservice structure but is managed by the Kubernetes control plane:
- **Frontend Pods (React/Vite)**: Run in an Nginx container serving static files. Exposed externally via a `LoadBalancer` Service.
- **Backend Pods (Spring Boot)**: Run the Java API. Exposed internally using a `ClusterIP` Service named `backend`, allowing the frontend to securely route API requests (e.g., `/api`) via Nginx to the backend.
- **Database Pod (PostgreSQL)**: Runs a local database for persistent storage using a PersistentVolumeClaim (PVC). Exposed internally using a `db` Service, which the backend accesses. *(Alternatively, the backend can connect directly to the managed Neon DB using Secrets)*.

## 2. Deployment Steps
To deploy the application to a local cluster (like Minikube or Docker Desktop's Kubernetes):

1. **Build and push your images**:
   You need to change the image references in the `backend.yaml` and `frontend.yaml` to point to a registry (like Docker Hub or ECR).
   ```bash
   docker build -t your-username/todo-frontend:latest ./frontend
   docker push your-username/todo-frontend:latest
   
   docker build -t your-username/todo-backend:latest ./backend
   docker push your-username/todo-backend:latest
   ```

2. **Apply the Kubernetes Manifests**:
   Navigate to the project root and apply the `k8s/` folder:
   ```bash
   # 1. Create the namespace
   kubectl apply -f k8s/namespace.yaml
   
   # 2. Deploy the database
   kubectl apply -f k8s/database.yaml
   
   # 3. Deploy the backend API
   kubectl apply -f k8s/backend.yaml
   
   # 4. Deploy the frontend
   kubectl apply -f k8s/frontend.yaml
   ```

3. **Verify the Deployment**:
   ```bash
   kubectl get pods -n todo-app
   kubectl get services -n todo-app
   ```
   *If using Minikube, run `minikube tunnel` to access the `LoadBalancer`.*

---

## 3. Kubernetes Core Concepts

### Scaling
Kubernetes handles scaling dynamically. In the generated manifests, we defined `replicas: 2` for the frontend and backend deployments. This ensures that two identical instances of those services are always running. 
- **Horizontal Pod Autoscaling (HPA)** can be implemented to automatically increase or decrease the number of replicas based on CPU or memory usage metrics.

### Load Balancing
When multiple replicas of the backend or frontend are running, Kubernetes needs a way to distribute traffic evenly across them:
- **Services**: A K8s `Service` creates a stable IP address and DNS name. When the frontend sends a request to `http://backend:8080`, the `backend` Service acts as an internal load balancer, smoothly distributing incoming requests in a round-robin fashion to the healthy backend Pods. 
- The frontend `LoadBalancer` service provisions a load balancer from the cloud provider (or locally via NodePort/Tunnel) to route user web traffic to the frontend Pods.

### Self-Healing
Kubernetes constantly monitors the state of your applications. If a backend Pod crashes due to an out-of-memory error or a node failure, the **Deployment Controller** detects that the actual state (1 pod running) no longer matches the desired state (2 replicas). Kubernetes will immediately terminate the failing pod and schedule a new pod on a healthy node, ensuring near-zero downtime.

---

## 4. Amazon EKS Research & Benefits

### What is Amazon EKS?
Amazon Elastic Kubernetes Service (EKS) is a fully managed Kubernetes service. In a manually provisioned Kubernetes cluster (e.g., creating EC2 instances and installing kubeadm), the administrative burden of configuring and managing the **Control Plane** (API server, etcd, scheduler) falls entirely on the engineers. EKS completely abstracts this away by hosting a highly available, secure, and scalable control plane managed by AWS.

### How it simplifies Kubernetes deployment on AWS:
1. **Managed Control Plane**: Automatically scales control plane instances based on load, detects un-healthy masters, and replaces them automatically. Users only need to worry about the worker nodes (where the app actually runs).
2. **Deep AWS Integration**:
   - Easily maps K8s LoadBalancer services to **AWS ALBs/NLBs**.
   - Integrates natively with **IAM (Identity and Access Management)** allowing strict access control to who can access the cluster.
   - Works seamlessly with **EBS** (for persistent volumes) and **ECR** (Elastic Container Registry) for pulling images without complex secret configurations.
3. **Fargate Support**: EKS supports running standard Kubernetes pods on AWS Fargate, entirely eliminating the need to manage EC2 worker nodes. Pods are simply provisioned capacity on-demand.
4. **Reliability**: Spans multiple Availability Zones (AZs) by default, protecting the cluster control plane from single data center failures.

---

## 5. Polyglot Microservices Addition
To demonstrate a *true* microservices architecture, we added a **Notification Microservice** written in Python (Flask) alongside the main Java (Spring Boot) backend.
- When a user creates a new task, the Java backend makes an HTTP POST request to the Python microservice's internal Kubernetes URL (`http://notification-service:5000/send`).
- The Python microservice receives this and handles the "email sending" logic asynchronously.
- **Why this matters:** This proves the **language-agnostic** superpower of microservices. Because they are separate containers communicating over standard HTTP requests inside the Kubernetes network, they do not care what programming language the other is written in!
