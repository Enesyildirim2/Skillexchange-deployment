FROM node:22-bookworm-slim
WORKDIR /app
COPY package*.json ./
RUN npm install --omit=dev
COPY Database ./Database
COPY frontend ./frontend
USER node
ENV NODE_ENV=production
EXPOSE 5000
CMD ["npm","start"]
