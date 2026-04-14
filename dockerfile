# Stage 1: Build frontend
FROM node:20-alpine AS frontend-builder

WORKDIR /app

COPY frontend/package*.json ./
RUN npm install

COPY frontend .
RUN npm run build


# Stage 2: Backend
FROM node:20-alpine

WORKDIR /app

# Copy backend dependencies first
COPY backend/package*.json ./
RUN npm install

# Copy backend code
COPY backend .

# Copy frontend build into backend public folder
COPY --from=frontend-builder /app/dist ./public

EXPOSE 5000
 
CMD ["node", "server.js"]