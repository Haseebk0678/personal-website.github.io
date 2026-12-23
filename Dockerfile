FROM nginx:stable-alpine
COPY index.html /usr/share/nginx/html/
COPY assets/ /usr/share/nginx/html/assets/
COPY src/style.css /usr/share/nginx/html/src/
