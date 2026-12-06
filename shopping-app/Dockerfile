FROM node:22-bookworm-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY index.html ./
COPY src ./src
COPY public/exhibits ./public/exhibits
RUN npm run build

FROM debian:bookworm-slim
RUN apt-get update \
    && apt-get install -y --no-install-recommends curl nginx postgresql-client \
    && rm -rf /var/lib/apt/lists/* \
    && rm /etc/nginx/sites-enabled/default
COPY --from=build /app/dist/ /usr/share/nginx/html/
COPY docker/nginx.conf /etc/nginx/conf.d/shopping-app.conf
COPY db/export-catalog.sql /usr/local/share/shopping-app/export-catalog.sql
COPY --chmod=755 docker/start.sh /usr/local/bin/start-shopping-app
EXPOSE 80
ENTRYPOINT ["/usr/local/bin/start-shopping-app"]
CMD ["nginx", "-g", "daemon off;"]
