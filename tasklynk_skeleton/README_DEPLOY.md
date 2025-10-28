# Deploying TaskLynk (Docker + VPS)

This guide walks you through deploying the TaskLynk skeleton using Docker Compose on a remote VPS (DigitalOcean, Linode, AWS EC2, etc.). It also includes CI/CD hints.

Prerequisites
- A server (Ubuntu 22.04+) with Docker and Docker Compose installed.
- A domain (optional) and ability to set DNS A record to your server IP.
- Git access to the repository (or scp the folder to the server).

Quick start (on your VPS)

1. Install Docker & Docker Compose (if not already):

```sh
# example for Ubuntu
sudo apt update && sudo apt install -y docker.io docker-compose git
sudo systemctl enable --now docker
```

2. Copy the repo to the server (git clone or scp):

```sh
git clone <your-repo-url>
cd tasklynk_skeleton
cp .env.example .env
# Edit .env and set JWT_SECRET to a strong secret, and DB passwords for production
```

3. Start the stack:

```sh
docker-compose up -d --build
```

4. Initialize the database schema:

```sh
export MYSQL_ROOT_PASSWORD=MySQLTaskLynk@2025
./scripts/db_init.sh
```

5. Access the site:
- Frontend (React) proxied by Nginx: http://<your-server-ip>/
- API: http://<your-server-ip>/api/

Notes & next steps
- Replace `MySQLTaskLynk@2025` with a secure production password and keep it out of source control.
- Secure the site with HTTPS: use Certbot or Caddy. Example (Certbot + Nginx):
  - Install certbot and run `sudo certbot --nginx -d yourdomain.com`.

CI/CD (optional)
- Add GitHub Actions to build/publish the server and client images to Docker Hub, then pull on the server.
- Alternatively, use GitOps or a service like Render for automatic deploys.

Troubleshooting
- If the DB import fails, exec into the db container and inspect logs: `docker logs <container>`.
- If ports conflict, ensure nothing else is listening on 80/3001/3306.

Security
- Keep `.env` out of git. Use provider secrets or OS-level environment variables on the server.
- Rotate JWT_SECRET and DB credentials regularly.
