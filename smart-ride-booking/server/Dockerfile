FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev

COPY . .

ENV PORT=5000 \
    NODE_ENV=production

RUN mkdir -p uploads

EXPOSE 5000

CMD ["npm", "start"]
