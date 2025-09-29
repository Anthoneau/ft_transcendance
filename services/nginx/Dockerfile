FROM nginx:stable


COPY default.conf /etc/nginx/conf.d/default.conf
# Exposer le port sur lequel Nginx écoute dans le conteneur
EXPOSE 80

# Commande par défaut (déjà définie dans l'image officielle)
CMD ["nginx", "-g", "daemon off;"]
