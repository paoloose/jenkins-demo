pipeline {
    agent { label 'shopping-docker' }

    options {
        disableConcurrentBuilds()
        skipDefaultCheckout()
        timeout(time: 20, unit: 'MINUTES')
    }

    triggers { githubPush() }

    parameters {
        choice(name: 'TARGET', choices: ['dev', 'qa', 'prod'], description: 'GitHub pushes deploy to dev. Select QA or prod for manual promotion.')
        string(name: 'RELEASE_SHA', defaultValue: '', description: 'Full commit SHA of a successful dev build, required for QA and prod.')
    }

    stages {
        stage('Checkout') {
            steps {
                script {
                    def checkoutResult = checkout scm
                    def release = params.TARGET == 'dev' ? checkoutResult.GIT_COMMIT : params.RELEASE_SHA.trim()
                    if (!(release ==~ /[0-9a-f]{40}/)) {
                        error('Select a full commit SHA from a successful dev build.')
                    }
                    currentBuild.description = "${params.TARGET} · ${release.take(12)}"
                    env.RELEASE_IMAGE = "jenkins-demo-shopping-app:git-${release}"
                }
            }
        }

        stage('Build and deploy dev') {
            when { expression { params.TARGET == 'dev' } }
            steps {
                sh '''
                    set -eu
                    docker build --tag "$RELEASE_IMAGE" shopping-app
                    docker image tag "$RELEASE_IMAGE" jenkins-demo-shopping-app:dev
                    docker compose --project-name jenkins-demo up -d --no-deps --no-build --pull never --wait shopping-app-dev
                '''
            }
        }

        stage('Promote') {
            when { expression { params.TARGET in ['qa', 'prod'] } }
            steps {
                sh '''
                    set -eu
                    case "$TARGET" in
                        qa) service=shopping-app-qa ;;
                        prod)
                            service=shopping-app
                            qa_container=$(docker compose --project-name jenkins-demo ps -q shopping-app-qa)
                            test -n "$qa_container"
                            qa_image=$(docker inspect --format '{{.Image}}' "$qa_container")
                            release_image=$(docker image inspect --format '{{.Id}}' "$RELEASE_IMAGE")
                            if [ "$qa_image" != "$release_image" ]; then
                                echo 'Deploy this release to QA before promoting it to production.'
                                exit 1
                            fi
                            ;;
                    esac
                    docker image tag "$RELEASE_IMAGE" "jenkins-demo-shopping-app:$TARGET"
                    docker compose --project-name jenkins-demo up -d --no-deps --no-build --pull never --wait "$service"
                '''
            }
        }
    }
}
