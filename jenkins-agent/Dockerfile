FROM docker:29-cli AS docker-cli

FROM jenkins/ssh-agent:jdk21
COPY --from=docker-cli /usr/local/bin/docker /usr/local/bin/docker
COPY --from=docker-cli /usr/local/libexec/docker/cli-plugins/docker-buildx /usr/local/libexec/docker/cli-plugins/docker-buildx
COPY --from=docker-cli /usr/local/libexec/docker/cli-plugins/docker-compose /usr/local/libexec/docker/cli-plugins/docker-compose
COPY --chmod=755 start.sh /usr/local/bin/start-jenkins-agent
ENTRYPOINT ["/usr/local/bin/start-jenkins-agent"]
