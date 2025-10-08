# Build stage
FROM node:22-alpine AS build
WORKDIR /kube-credentials/issuance-service
COPY package*.json ./
RUN npm ci
COPY tsconfig.json ./
COPY src ./src
RUN npm run build

# Run stage
FROM node:22-alpine
WORKDIR /kube-credentials/issuance-service
ENV NODE_ENV=production
COPY --from=build /kube-credentials/issuance-service/dist ./dist
COPY package*.json ./
RUN npm ci --production
VOLUME ["/data"]
EXPOSE 3000
CMD ["node", "dist/index.js"]