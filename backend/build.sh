#!/usr/bin/env bash
set -e

# Install PostgreSQL client library required to compile psycopg2 from source
apt-get update -y && apt-get install -y libpq-dev gcc

# Install Python dependencies
pip install --upgrade pip
pip install -r requirements.txt