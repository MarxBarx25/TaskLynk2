#!/bin/sh
# Usage: ./scripts/db_init.sh
# This script imports the SQL schema into the running MySQL docker container.

CONTAINER_NAME=$(docker ps --filter "ancestor=mysql:8.0" --format "{{.Names}}" | head -n1)
if [ -z "$CONTAINER_NAME" ]; then
  echo "MySQL container not found. Is the db service running?" >&2
  exit 1
fi

echo "Using MySQL container: $CONTAINER_NAME"
echo "Creating database and importing schema..."

docker exec -i $CONTAINER_NAME sh -c 'exec mysql -u root -p"'$MYSQL_ROOT_PASSWORD'"' tasklynk < server/database/schema.sql

echo "Done."
