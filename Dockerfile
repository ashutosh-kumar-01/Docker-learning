FROM node


ENV MONGO_DB_USERNAME=admin
ENV MONGO_DB_PASSWORD=admin123

RUN mkdir -p docker-testapp

COPY . /docker-testapp

CMD ["node", "/docker-testapp/server.js"]

