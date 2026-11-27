pipeline {
    agent any
    environment {
        // CHANGE THIS to your Docker Hub username
        DOCKER_IMAGE = 'uwaserita/task-app'
    }
    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }
        stage('Test') {
            steps {
                bat 'npm install'
                bat 'npm test'
            }
        }
        stage('Build Docker Image') {
            steps {
                bat 'docker build -t %DOCKER_IMAGE%:latest .'
            }
        }
        stage('Push to Docker Hub') {
            steps {
                withCredentials([usernamePassword(credentialsId: 'docker-hub-credentials',
                                 usernameVariable: 'DH_USER', passwordVariable: 'DH_PASS')]) {
                    bat 'echo %DH_PASS%| docker login -u %DH_USER% --password-stdin'
                    bat 'docker push %DOCKER_IMAGE%:latest'
                }
            }
        }
        stage('Deploy to Local Docker Host') {
            steps {
                bat 'docker rm -f task-app || ver > nul'
                bat 'docker run -d --name task-app -p 8081:3000 %DOCKER_IMAGE%:latest'
            }
        }
        stage('Verify') {
            steps {
                bat 'ping -n 6 127.0.0.1 > nul'
                bat 'curl.exe -s http://localhost:8081/health'
            }
        }
    }
}
