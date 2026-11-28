pipeline {
    agent any
    options {
        timestamps()
        ansiColor('xterm')
        buildDiscarder(logRotator(numToKeepStr: '20'))
        skipDefaultCheckout(true)
    }
    environment {
        IMAGE_NAME = 'findit-app'
        CONTAINER_NAME = 'findit-smoke'
        APP_PORT = '8080'
    }
    stages {
        stage('Checkout') {
            steps {
                checkout scm
                sh 'git status --short'
                sh 'git log -1 --oneline'
            }
        }
        stage('Setup') {
            steps {
                sh 'docker --version'
                sh 'git --version'
                sh 'mkdir -p reports'
            }
        }
        stage('Build') {
            steps {
                sh 'docker build --pull -t ${IMAGE_NAME}:${BUILD_NUMBER} .'
                sh 'docker tag ${IMAGE_NAME}:${BUILD_NUMBER} ${IMAGE_NAME}:latest'
            }
        }
        stage('Run (Docker)') {
            steps {
                sh 'docker rm -f ${CONTAINER_NAME} >/dev/null 2>&1 || true'
                sh 'docker run -d --name ${CONTAINER_NAME} -p ${APP_PORT}:80 ${IMAGE_NAME}:${BUILD_NUMBER}'
                sh 'sleep 3'
                sh 'docker ps --filter name=${CONTAINER_NAME}'
            }
        }
        stage('Smoke Test') {
            steps {
                sh 'BASE_URL=http://127.0.0.1:${APP_PORT} RESULTS=reports/smoke-results.txt ./tests/smoke-test.sh'
            }
        }
        stage('Archive Artifacts') {
            steps {
                sh 'docker logs ${CONTAINER_NAME} > reports/container.log 2>&1 || true'
                sh 'printf "Build number: %s\\nGit commit: %s\\nBranch: %s\\nTag: %s\\n" "$BUILD_NUMBER" "$(git rev-parse HEAD)" "${BRANCH_NAME:-unknown}" "${TAG_NAME:-none}" > reports/build-report.txt'
                archiveArtifacts artifacts: 'reports/*', fingerprint: true
            }
        }
    }
    post {
        always {
            sh 'docker rm -f ${CONTAINER_NAME} >/dev/null 2>&1 || true'
            sh 'docker image prune -f >/dev/null 2>&1 || true'
        }
        success { echo 'FindIt : pipeline terminée avec succès.' }
        failure { echo 'FindIt : échec du pipeline. Consulte les logs et les smoke tests.' }
    }
}
