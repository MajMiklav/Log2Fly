# Minimal static frontend preko Nginx
FROM nginx:1.25-alpine

# Kopiraj statične fajle
COPY index.html /usr/share/nginx/html/index.html
COPY home.html  /usr/share/nginx/html/home.html
COPY styles.css /usr/share/nginx/html/styles.css
COPY app.js     /usr/share/nginx/html/app.js

# (neobvezno) če bi imel še slike/js/css mape:
# COPY assets/ /usr/share/nginx/html/assets/

EXPOSE 80
