#!/bin/bash

# Builds the static Swagger UI of the specifications in rest/ into dist/
# (deployed to the S3 bucket lcdp-openapi by .github/workflows/deploy-s3.yml).
# It runs the swagger_ui service of docker-compose.yml and copies its html out.
# Docker Compose v2 comes with the GitHub runner (and Docker Desktop): the
# download of the plugin, needed by the Bitbucket docker service, is gone.

docker compose version

# Create dist
mkdir dist
docker compose up -d swagger_ui --wait
docker cp swagger_ui:/usr/share/nginx/html/. ./dist/
docker compose down
