FROM php:8.4-apache@sha256:95c1a1dfaaffef4bcfee563838c50620457a3c00196c4bf5ddb66934d707fea2
ENV ORVIC_INQUIRY_DIR=/var/lib/orvic/inquiries
RUN groupmod -g 1000 www-data && usermod -u 1000 -g 1000 www-data \
    && install -d -o www-data -g www-data -m 0700 /var/lib/orvic/inquiries \
    && sed -i 's|/var/www/html|/srv/orvic/backend/public|g' /etc/apache2/sites-available/000-default.conf \
    && sed -i 's|<Directory /var/www/>|<Directory /srv/orvic/backend/public/>|' /etc/apache2/apache2.conf \
    && cp "$PHP_INI_DIR/php.ini-production" "$PHP_INI_DIR/php.ini"
COPY lib/inquiry-services.json /srv/orvic/lib/inquiry-services.json
COPY backend/public/ /srv/orvic/backend/public/
HEALTHCHECK --interval=20s --timeout=4s --start-period=5s CMD php -r '$h = @get_headers("http://127.0.0.1/health.php"); exit($h && str_contains($h[0], " 204 ") ? 0 : 1);'
