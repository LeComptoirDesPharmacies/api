#!/bin/bash

# Install docker-compose via pip

DOCKER_CONFIG=${DOCKER_CONFIG:-$HOME/.docker}
mkdir -p $DOCKER_CONFIG/cli-plugins
curl -SL https://github.com/docker/compose/releases/download/v2.6.0/docker-compose-linux-x86_64 -o $DOCKER_CONFIG/cli-plugins/docker-compose
chmod +x $DOCKER_CONFIG/cli-plugins/docker-compose

docker compose version

# Create dist
mkdir dist
docker compose up -d swagger_ui --wait
docker exec swagger_ui env
docker exec swagger_ui cat /usr/share/nginx/html/swagger-initializer.js
docker cp swagger_ui:/usr/share/nginx/html/. ./dist/
docker compose down