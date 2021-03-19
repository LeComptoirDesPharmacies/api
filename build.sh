#!/bin/bash

# Install docker-compose via pip
apt-get update
apt-get install -y docker-compose
docker-compose -v

# Create dist
mkdir dist
docker-compose up -d swagger_ui
docker cp swagger_ui:/usr/share/nginx/html/. ./dist/
docker-compose down