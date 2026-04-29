# Multi-stage build for NestJS application

# Stage 1: Development
FROM node:20.11.0-alpine AS development

WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm install --legacy-peer-deps

# Copy source code
COPY . .

# Expose port
EXPOSE 3000

# Default command (can be overridden by docker-compose)
CMD ["npm", "run", "start:dev"]

# Stage 2: Build
FROM node:20.11.0-alpine AS build

WORKDIR /app

# Copy dependencies and source
COPY package*.json ./
COPY --from=development /app/node_modules ./node_modules
COPY . .

# Build application
RUN npm run build

# Remove dev dependencies
RUN npm ci --only=production --legacy-peer-deps && npm cache clean --force

# Stage 3: Production
FROM node:20.11.0-alpine AS production

WORKDIR /app

# Copy only necessary files
COPY --from=build /app/dist ./dist
COPY --from=build /app/node_modules ./node_modules
COPY package*.json ./

# Create non-root user for security
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nestjs -u 1001

USER nestjs

# Expose port
EXPOSE 3000

# Start application
CMD ["node", "dist/main"]