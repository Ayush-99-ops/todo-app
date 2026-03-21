pipeline {
    agent any

    stages {
        stage('Checkout') {
            steps {
                echo 'Checking out source code...'
                checkout scm
            }
        }

        stage('Deploy') {
            steps {
                echo 'Building and deploying directly via Docker Compose...'
                // Stops any running containers first
                sh 'docker compose down'
                
                // Builds the images from source and starts all services
                sh 'docker compose up -d --build'
            }
        } //
    }

    post {
        success {
            echo '🚀 Successfully deployed the application!'
        }
        failure {
            echo '❌ Deployment failed. Please check the logs.'
        }
    }
}
