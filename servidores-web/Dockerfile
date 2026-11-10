FROM httpd:2.4

COPY apache/sitio.conf /usr/local/apache2/conf/extra/sitio.conf
RUN echo "Include conf/extra/sitio.conf" >> /usr/local/apache2/conf/httpd.conf

COPY sitio/ /usr/local/apache2/htdocs/

EXPOSE 80
