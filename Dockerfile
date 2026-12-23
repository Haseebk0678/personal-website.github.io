FROM nginx:stable-alpine
COPY index.html style.css chess.js books.js resume.pdf /usr/share/nginx/html/
COPY images/chai.svg images/portrait.png /usr/share/nginx/html/images/
