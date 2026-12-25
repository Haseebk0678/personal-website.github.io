FROM nginx:stable-alpine
COPY index.html books.html /usr/share/nginx/html/
COPY assets/ /usr/share/nginx/html/assets/
