# Estágio 1: export web do app Expo
FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
# Aceita o nome antigo (VITE_API_URL) para não quebrar a config atual do Railway
ARG VITE_API_URL
ARG EXPO_PUBLIC_API_URL=${VITE_API_URL}
ENV EXPO_PUBLIC_API_URL=${EXPO_PUBLIC_API_URL}
RUN npx expo export --platform web --output-dir dist

# Estágio 2: servidor estático
FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
