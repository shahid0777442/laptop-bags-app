FROM node:24-alpine
WORKDIR /app
ENV NODE_ENV=production PORT=3000

# The app has no npm dependencies, so there is no "npm install" step.
COPY package.json ./
COPY src ./src
COPY public ./public

# Do not run as root
USER node
EXPOSE 3000
HEALTHCHECK --interval=10s --timeout=3s --start-period=5s CMD wget -qO- http://127.0.0.1:3000/health || exit 1
CMD ["node", "src/server.js"]
