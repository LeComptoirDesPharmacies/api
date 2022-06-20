#!/bin/bash

# Install docker-compose via pip
apt-get update
pip install --upgrade requests==2.20.1
apt-get install -y docker-compose
docker-compose -v

# Create dist
mkdir dist
docker-compose up -d swagger_ui
docker cp swagger_ui:/usr/share/nginx/html/. ./dist/
docker-compose down