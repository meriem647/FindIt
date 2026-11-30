ARG NGINX_VERSION=1.27-alpine

# Stage 1: check that the app files are present
FROM alpine:3.20 AS check
WORKDIR /src
COPY index.html .
COPY css/ css/
COPY js/ js/
RUN test -f index.html && test -f css/style.css && test -f js/app.js

# Stage 2: serve the app with Nginx
FROM nginx:${NGINX_VERSION}
COPY --from=check /src/ /usr/share/nginx/html/
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1/ || exit 1