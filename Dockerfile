# BMSCE LMS — one image with the website, the database and every compiler the judge needs.
FROM node:22-bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends \
      python3 openjdk-17-jdk-headless gcc g++ libc6-dev golang-go rustc ca-certificates \
    && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY . .
# keep tests / answers / database unreadable by the unprivileged user that runs student code
RUN chmod -R go-rwx /app/server && mkdir -p /data && chmod 700 /data
ENV NODE_ENV=production PORT=3000 DATA_DIR=/data JUDGE_DROP=1 TRUST_PROXY=1
VOLUME /data
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=40s CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||3000)+'/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node","--no-warnings","server/server.js"]
