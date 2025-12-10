FROM node:20-bullseye

WORKDIR /usr/src/app

COPY startup.sh /startup.sh
RUN chmod +x /startup.sh

ENTRYPOINT ["/startup.sh"]