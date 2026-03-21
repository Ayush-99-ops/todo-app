pipeline {
    agent any

    environment {
        // Define your Docker Registry and Credential ID here
        DOCKER_CREDENTIALS_ID = 'docker-credentials'
        DOCKER_REGISTRY = 'yourdockerhubusername'
        
        // Define Image Tag Names
        FRONTEND_IMAGE = "${DOCKER_REGISTRY}/todo-frontend:latest"
        BACKEND_IMAGE = "${DOCKER_REGISTRY}/todo-backend:latest"
        NOTIFICATION_IMAGE = "${DOCKER_REGISTRY}/todo-notification:latest"
    }

    stages {
        stage('Checkout') {
            steps {
                echo 'Checking out source code...'
                checkout scm
            }
        }

        stage('Build & Test Backend') {
            steps {
                dir('backend') {
                    echo 'Building Java Spring Boot Backend...'
                    // Requires Maven installed on the Jenkins worker
                    sh 'mvn clean package -DskipTests'
                }
            }
        }

        stage('Build & Test Frontend') {
            steps {
                dir('frontend') {
                    echo 'Building React Frontend...'
                    // Requires Node.js installed on the Jenkins worker
                    sh 'npm install'
                    sh 'npm run build'
                }
            }
        }

        stage('Build Docker Images') {
            steps {
                echo 'Building Docker Images for all three services...'
                sh "docker build -t ${FRONTEND_IMAGE} ./frontend"
                sh "docker build -t ${BACKEND_IMAGE} ./backend"
                sh "docker build -t ${NOTIFICATION_IMAGE} ./notification-service"
            }
        }

        stage('Push Docker Images') {
            steps {
                echo 'Pushing images to the Docker registry...'
                withCredentials([usernamePassword(credentialsId: env.DOCKER_CREDENTIALS_ID, usernameVariable: 'DOCKER_USER', passwordVariable: 'DOCKER_PASS')]) {
                    sh "echo \$DOCKER_PASS | docker login -u \$DOCKER_USER --password-stdin"
                    sh "docker push ${FRONTEND_IMAGE}"
                    sh "docker push ${BACKEND_IMAGE}"
                    sh "docker push ${NOTIFICATION_IMAGE}"
                }
            }
        }

        stage('Deploy') {
            steps {
                echo 'Deploying application...'
                // OPTION 1: Docker Compose (Local/EC2 deployment)
                sh 'docker compose down'
                sh 'docker compose up -d'
                
                // OPTION 2: Kubernetes Deployment (Uncomment to use K8s)
                // sh 'kubectl apply -f k8s/namespace.yaml'
                // sh 'kubectl apply -f k8s/'
            }
        }
    }

    post {
        always {
            echo 'Pipeline execution finished. Cleaning up workspace...'
            cleanWs() // Cleans the workspace to save disk space
        }
        success {
            echo '🚀 Pipeline completed successfully!'
        }
        failure {
            echo '❌ Pipeline failed. Please check the logs.'
        }
    }
}
