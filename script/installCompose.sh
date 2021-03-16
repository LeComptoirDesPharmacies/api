#!/bin/bash

# Install docker-compose via pip
apt-get update
apt-get install -y docker-compose
docker-compose -v
