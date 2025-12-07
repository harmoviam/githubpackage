# Multi-stage build for HarmoviaJobs
# Stage 1: Build React frontend
FROM node:20-alpine AS frontend-builder

WORKDIR /app/client

# Copy client package files
COPY client/package*.json ./

# Install client dependencies
RUN npm ci

# Copy client source
COPY client/ ./

# Set Google OAuth Client ID as build argument (must be set before build)
ARG REACT_APP_GOOGLE_CLIENT_ID=598229016670-00rg1f0nnei6mq64qr55fchvvef2k8te.apps.googleusercontent.com
ENV REACT_APP_GOOGLE_CLIENT_ID=$REACT_APP_GOOGLE_CLIENT_ID

# Build React app
RUN npm run build

# Stage 2: Build backend and serve
FROM node:20-slim

WORKDIR /app

# Copy server package files
COPY server/package*.json ./

# Install server dependencies
RUN npm ci --only=production

# Copy server source
COPY server/ ./

# Copy built frontend from builder stage
COPY --from=frontend-builder /app/client/build ./public

# Expose port
EXPOSE 8080

# Set environment to production
ENV NODE_ENV=production
ENV PORT=8080

# Start server
CMD ["node", "index.js"]

