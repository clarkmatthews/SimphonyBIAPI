FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app ./
# Runs migrations, then starts the server (and the in-process scheduler).
# Run exactly ONE instance of this container: the scheduler is in-process.
EXPOSE 3005
CMD ["sh", "-c", "npm run migrate && npm run start"]
