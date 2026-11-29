# Use official lightweight Node.js 20 Alpine Linux image
FROM node:20-alpine

# Set working directory
WORKDIR /app

# Copy package files first for optimal layer caching
COPY package*.json ./

# Install production dependencies
RUN npm install --omit=dev

# Copy application source code
COPY . .

# Expose server port
EXPOSE 3000

# Set environment defaults
ENV NODE_ENV=production
ENV PORT=3000

# Start Meanly server
CMD ["npm", "start"]
