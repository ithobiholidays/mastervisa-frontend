FROM node:20
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
# Build sudah dilakukan manual, bisa skip jika mau
# --- TAMBAHKAN INI ---
ARG NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL

RUN npm run build

EXPOSE 3800
CMD ["npm", "start"]
