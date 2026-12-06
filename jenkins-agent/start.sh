#!/bin/sh
set -eu

: "${JENKINS_AGENT_SSH_PUBKEY:?Set JENKINS_AGENT_SSH_PUBKEY in .env to start the SSH agent}"
socket_gid=$(stat -c '%g' /var/run/docker.sock)
socket_group=$(getent group "$socket_gid" | cut -d : -f 1)
if [ -z "$socket_group" ]; then
    socket_group=docker-host
    groupadd --gid "$socket_gid" "$socket_group"
fi
usermod -aG "$socket_group" jenkins

exec setup-sshd "$@"
