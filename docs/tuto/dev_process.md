## 📋 Development Workflow

### 🔄 **Daily Development Process**
```bash
(qalpesse): I will make sure your dev setup is launch when you do make
# 1. Start development environment
make 

# 2. Access application
Frontend: http://localhost:8080

# 3. Check logs
make logs

# 4. Stop everything
make clean
# Reload docker and services stuff
make re
```

### 🧪 **Usefull testing commands**
```bash
    docker ps : list active containers
    docker ps -a : list all containers
    docker logs <container name/id> : show the logs
    docker logs -f/--follow <container name/id> : show logs and actualise them in real time
    docker exec -it <container_name_or_id> /bin/bash : enter inside a container (usefull to install node packages)
```
### 🧪**init a node project** 
```bash
    # you need to be in the container with docker exec
    node init -y 
    npm install <name of the package>
    #usefull dev packages
    npm install nodemon 
    npm install typescript
    npm install concurently
```