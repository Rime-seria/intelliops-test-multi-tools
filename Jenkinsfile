pipeline {
  agent any

  options {
    timestamps()
    disableConcurrentBuilds()
  }

  environment {
    APP_DIR = 'apps/javascript'
  }

  stages {
    stage('Install Dependencies') {
      steps {
        dir(env.APP_DIR) {
          sh 'npm ci'
        }
      }
    }

    stage('Independent Validation') {
      parallel {
        stage('Lint and Static Analysis') {
          steps {
            dir(env.APP_DIR) {
              sh 'npm run lint'
            }
          }
        }
        stage('Cart Tests') {
          steps {
            dir(env.APP_DIR) {
              sh 'npm run test:cart'
            }
          }
        }
        stage('Stock Tests') {
          steps {
            dir(env.APP_DIR) {
              sh 'npm run test:stock'
            }
          }
        }
        stage('API Integration Tests') {
          steps {
            dir(env.APP_DIR) {
              sh 'npm run test:integration'
            }
          }
        }
      }
    }

    stage('Application Build') {
      steps {
        dir(env.APP_DIR) {
          sh 'npm run build'
        }
      }
    }

    stage('Build and Publish Docker Image') {
      steps {
        withCredentials([
          usernamePassword(
            credentialsId: 'dockerhub-intelliops-ci-test',
            usernameVariable: 'DOCKERHUB_USERNAME',
            passwordVariable: 'DOCKERHUB_TOKEN'
          ),
          string(credentialsId: 'dockerhub-intelliops-ci-test-image', variable: 'DOCKERHUB_IMAGE')
        ]) {
          sh '''
            set +x
            IMAGE_TAG="${DOCKERHUB_IMAGE}:jenkins-${BUILD_NUMBER}"
            printf '%s' "$DOCKERHUB_TOKEN" | docker login --username "$DOCKERHUB_USERNAME" --password-stdin
            AUTH_RESPONSE="$(jq --null-input --compact-output \
              --arg username "$DOCKERHUB_USERNAME" \
              --arg password "$DOCKERHUB_TOKEN" \
              '{username: $username, password: $password}' | \
              curl --fail --silent --show-error \
                --header 'Content-Type: application/json' \
                --data-binary @- \
                https://hub.docker.com/v2/users/login)"
            HUB_TOKEN="$(jq --raw-output '.token' <<EOF
$AUTH_RESPONSE
EOF
)"
            REPOSITORY="$(curl --fail --silent --show-error \
              --header "Authorization: JWT $HUB_TOKEN" \
              "https://hub.docker.com/v2/repositories/$DOCKERHUB_IMAGE/")"
            test "$(jq --raw-output '.is_private' <<EOF
$REPOSITORY
EOF
)" = 'true'
            docker build --tag "$IMAGE_TAG" .
            docker push "$IMAGE_TAG"
            docker pull "$IMAGE_TAG"
            IMAGE_REF="$(docker inspect --format='{{index .RepoDigests 0}}' "$IMAGE_TAG")"
            test -n "$IMAGE_REF"
            printf '%s\n' "$IMAGE_REF" > .jenkins-image-ref
            printf '%s\n' "${IMAGE_REF#*@}" > .jenkins-image-digest
          '''
          archiveArtifacts artifacts: '.jenkins-image-digest', fingerprint: true
        }
      }
    }

    stage('Isolated Test Deployment and HTTP Check') {
      steps {
        withCredentials([
          usernamePassword(
            credentialsId: 'dockerhub-intelliops-ci-test',
            usernameVariable: 'DOCKERHUB_USERNAME',
            passwordVariable: 'DOCKERHUB_TOKEN'
          )
        ]) {
          sh '''
            set +x
            IMAGE_REF="$(cat .jenkins-image-ref)"
            CONTAINER_NAME="intelliops-jenkins-${BUILD_NUMBER}"
            cleanup() {
              docker rm --force "$CONTAINER_NAME" >/dev/null 2>&1 || true
            }
            trap cleanup EXIT
            printf '%s' "$DOCKERHUB_TOKEN" | docker login --username "$DOCKERHUB_USERNAME" --password-stdin
            docker pull "$IMAGE_REF"
            docker run --detach --name "$CONTAINER_NAME" --publish 127.0.0.1::3000 "$IMAGE_REF"
            HOST_PORT="$(docker port "$CONTAINER_NAME" 3000/tcp | awk -F: 'END {print $NF}')"
            for attempt in $(seq 1 20); do
              if curl --fail --silent --show-error "http://127.0.0.1:${HOST_PORT}/health"; then
                exit 0
              fi
              sleep 1
            done
            docker logs "$CONTAINER_NAME"
            exit 1
          '''
        }
      }
    }
  }

  post {
    always {
      sh '''
        docker rm --force "intelliops-jenkins-${BUILD_NUMBER}" >/dev/null 2>&1 || true
        docker logout >/dev/null 2>&1 || true
        rm -f .jenkins-image-ref
      '''
    }
  }
}
