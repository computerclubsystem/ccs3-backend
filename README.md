# Computer Club System 3

Software for managing computer club

## Requirements
Minimal requirements for the system are single node Kubernetes cluster which has access to PostgreSQL database engine. This document describes how this can be setup using Windows.

Use dedicated computer for server with:
- Windows 11 (or Windows Server 2022) fully updated with WSL2 support.
- CPU with virtualization support switched on in the BIOS
- 8GB RAM
- 10GB disk space - may require more space if the database gets large

## Prerequisites
- Kubernetes cluster - Look at `Kubernetes cluster installation` in this document
- PostgreSQL 18+ with created login and database for the application

## Database installation
- Install PostgreSQL version 18+ from here - https://www.postgresql.org/download/windows/ (during installation, also check to install `pgAdmin`)
### Create new user and new database
- Using command line
  - Open command prompt and navigate to the `bin` folder where PostgreSQL is installed (usually `C:\Program Files\PostgreSQL\18\bin` - change `18` with your PostgreSQL version)
  ```batch
  c:
  cd C:\Program Files\PostgreSQL\18\bin
  ```
  - Start `psql` with `postgres` user - provide its password if asked (you set the password for `postgres` user during PostgreSQL installation)
  ```batch
  psql -U postgres
  ```
  - Create the user for the application (`ccs3-state-manager`). Replace `Strong password` with a strong password - you will need this later
  ```batch
  CREATE ROLE "ccs3-state-manager" WITH LOGIN PASSWORD 'Strong password';
  ```
  - Create the application database and set its owner the application user
  ```batch
  CREATE DATABASE "ccs3" OWNER "ccs3-state-manager";
  ```
- Using `pgAdmin`
    - Start pgAdmin and sign in with `postgres` user and its password provided during the installation
    - Expand the `Servers` node from the tree on the left, then `PostgreSQL 18`
    - Right click on `Login/Group Roles` and select `Create - Login/Group Role...`
    - In the popup for name type `ccs3-state-manager`
    - Click on `Definition` tab and provide password
    - Click on `Privileges` tab and check `Can login?`. Leave `Superuser?`, `Create roles?`, `Create databases?` unchecked
    - Click on `Save` button
    - Right click on `Databases` and select `Create - Database...`
    - In the popup for `Database` type `ccs3`
    - In the `Owner` drop-down select the newly created login `ccs3-state-manager`
    - Click on `Save` button

## Kubernetes cluster installation
The Kubernetes cluster installation and usage in this document are based on Windows 11, `Rancher Desktop`, `WSL 2`, and `dockerd`. Most of the operations on the server require administrative rights:
- Log in to the server computer as administrator user
- Open command prompt as administrator and install wsl:
```batch
wsl --install --no-distribution
```
- Update to the latest WSL version:
```batch
wsl --update
```
- Restart Windows
- Install `Rancher Desktop` with `dockerd` engine runtime. Download it from https://rancherdesktop.io/ (tested with version 1.22.0 - some of the older versions are known to cause troubles so use exactly 1.22.0 or newer - you can see other versions here - `https://github.com/rancher-sandbox/rancher-desktop/releases`)
- Open Rancher Desktop and press the `Preferences` button to open the preferences window and make the following changes:
  - `Application - Behavior tab - Automatically start at login`
  - `Container Engine - dockerd`
  - `Kubernetes` - Select the most recent stable Kubernetes version and press `Apply` button
- Configure your Windows user to log in automatically - `https://learn.microsoft.com/en-us/troubleshoot/windows-server/user-profiles-and-logon/turn-on-automatic-logon`
- Configure your Windows to never sleep / hibernate / power off etc.
- Restart Windows and make sure it auto logs in and Rancher Desktop opens automatically

## Certificates
CCS3 uses secure communication which requires certificates files to be created for every system component. Certificates require passwords - use strong passwords and keep them in a safe place. Follow the instructions in https://github.com/computerclubsystem/ccs3-build-tools/blob/main/certificate-creation/README.md to create all the certificates (execute the instructions on the server computer, where Rancher Desktop is running).
After the certificates are created, configure Kubernetes cluster as specified in `devops/README.md`.

## Develop
Develop on a computer with Rancher Desktop, Kubernetes Cluster and PostgreSQL installed and configured.
- Create a folder for the CCS3 application (like `C:\ccs3-app`)
- Open command prompt and navigate to this folder
- Clone the Git repositories:
```batch
git clone https://github.com/computerclubsystem/ccs3-backend.git
```
```batch
git clone https://github.com/computerclubsystem/ccs3-windows-apps.git
``` 
```batch
git clone https://github.com/computerclubsystem/ccs3-operator.git
```
```batch
git clone https://github.com/computerclubsystem/qrcode-signin.git
```

## Install
```batch
npm install
```

## Build
- To build everything with single command:
```batch
npm run build
```

- Building individual apps require certain order - first build the dependencies and then the applications that depend on them. This is the order:
```batch
npm run libs/types:install-deps
npm run libs/types:build
npm run libs/websocket-server:install-deps
npm run libs/websocket-server:build
npm run libs/redis-client:install-deps
npm run libs/redis-client:build
npm run apps/state-manager:install-deps
npm run apps/state-manager:build
npm run apps/pc-connector:install-deps
npm run apps/pc-connector:build
npm run apps/operator-connector:install-deps
npm run apps/operator-connector:build
npm run apps/wrcode-signin:install-deps
npm run apps/wrcode-signin:build
```
The results can be found in the `dist` folder in the corresponding app (like `state-manager/dist` for the `state-manager` app).

## Debug
Debugging is configured for VSCode in `.vscode/launch.json` file. To debug the app, first build it in `watch` mode (see `npm run watch-all` below) and then select the appropriate VSCode launch configuration.

### Setting up development environment
Development needs two services to run locally - Valkey and Nginx - look at `devops/README.md` on how to configure and run them.

The application services need environment variables to operate correctly. Here is a list of variables needed for different services (you can provide them for the current user/process, not as system environment variables, because the debugger process runs in current user context):
- `state-manager`
  - `CCS3_STATE_MANAGER_STORAGE_CONNECTION_STRING` - set it to PostgreSQL connection string pointing to development database. There is no default value. Sample value: `postgresql://<ip-address-or-host>:5432/ccs3?user=ccs3-state-manager&password=<ccs3-state-manager-user-password>&connect_timeout=10&application_name=state-manager`
  - `CCS3_STATE_MANAGER_STORAGE_PROVIDER_DATABASE_MIGRATION_SCRIPTS_DIRECTORY` - set this to `apps/state-manager/src/postgre-storage/database-migrations` to point to source code folder where migration files are created during development. Its default value is `./postgre-storage/database-migrations'` but it works only when the service runs inside the container, where the folder structure is different compared to development environment
  - `CCS3_REDIS_HOST` - the host/IP address of Redis (Valkey) - default value is `ccs3-valkey-service` which is how Valkey is exposed in Kubernetes `devops/ccs3-local-dev.yaml` file - you can skip providing value to this environment variable - it is already configured in `devops/ccs3-local-dev.yaml`
  - `CCS3_REDIS_PORT` - the port at which Redis (Valkey) is listening to - default value is `6379` - you can skip providing value to this environment variable - it is already configured in `devops/ccs3-local-dev.yaml`
- `operator-connector`
  - `CCS3_OPERATOR_CONNECTOR_CERTIFICATE_CRT_FILE_PATH` - the path to ".crt" file used to serve TLS connections (the CCS3 Operator web app static files). Set this to the full path to the ".crt" file, created in `Certificates` section of `devops/README.md`. Sample value: `d:\dev\computerclubsystem\certificates\ccs3-operator-connector.crt`
  - `CCS3_OPERATOR_CONNECTOR_CERTIFICATE_KEY_FILE_PATH` - same as `CCS3_OPERATOR_CONNECTOR_CERTIFICATE_CRT_FILE_PATH` but provide the path to the ".key" file. Sample value: `d:\dev\computerclubsystem\certificates\ccs3-operator-connector.key`
  - `CCS3_OPERATOR_CONNECTOR_ISSUER_CERTIFICATE_CRT_FILE_PATH` - same as `CCS3_OPERATOR_CONNECTOR_CERTIFICATE_CRT_FILE_PATH` but provide the path to the certificate authority ".crt" file. Sample value: `d:\dev\computerclubsystem\certificates\ccs3-ca.crt`
  - `CCS3_OPERATOR_CONNECTOR_PORT` - the port at which the `operator-connector` service to listen to. The default value is `30502` which is how this service is configured in Kubernetes `devops/ccs3-local-dev.yaml` file - you can skip providing value to this environment variable - it is already configured in `devops/ccs3-local-dev.yaml`
  - `CCS3_REDIS_HOST` and `CCS3_REDIS_PORT` - same as above - already configured in Kubernetes `devops/ccs3-local-dev.yaml`
  - `CCS3_OPERATOR_CONNECTOR_STATIC_FILES_PATH` - the path to operator web application static files. You must build the web application locally and provide the path with the files in this environment variable. Sample value (if you cloned the operator web application source code in `D:\dev\computerclubsystem\ccse-operator` local folder): `D:\dev\computerclubsystem\ccs3-operator\dist\ccs3-operator\browser`
  - `CCS3_OPERATOR_CONNECTOR_NO_STATIC_FILES_SERVING` - determines whether `operator-connector` service is responsible for service operator web application static files. Is you set it to `false`, `operator-connector` will not serve operator web application static files and they must be served by other means. You don't need to configure this variable. The default value is `true` (`operator-connector` will serve the operator web application static files specified in `CCS3_OPERATOR_CONNECTOR_STATIC_FILES_PATH`).
- `pc-connector`
  - `CCS3_PC_CONNECTOR_CERTIFICATE_CRT_FILE_PATH` - same as `operator-connector` `CCS3_OPERATOR_CONNECTOR_CERTIFICATE_CRT_FILE_PATH` but should point to `pc-connector` ".crt" file. Sample value: `d:\dev\computerclubsystem\certificates\ccs3-pc-connector.crt`
  - `CCS3_PC_CONNECTOR_CERTIFICATE_KEY_FILE_PATH` - same as `operator-connector` `CCS3_OPERATOR_CONNECTOR_CERTIFICATE_KEY_FILE_PATH` but should point to `pc-connector` ".key" file. Sample value: `d:\dev\computerclubsystem\certificates\ccs3-pc-connector.key`
  - `CCS3_PC_CONNECTOR_ISSUER_CERTIFICATE_CRT_FILE_PATH` - same as `CCS3_OPERATOR_CONNECTOR_CERTIFICATE_CRT_FILE_PATH` but provide the path to the certificate authority ".crt" file. Sample value: `d:\dev\computerclubsystem\certificates\ccs3-ca.crt`

Use the following command below to build the projects in watch mode so they can be debugged:
  - `npm run watch-all` - builds and watches all the projects for changes - use this to avoid debugging problems like "source code changed but at runtime older code is running"
After source code is changed and built, you must restart the corresponding microservice (or every microservice that uses the changed code) from VSCode.

If you find that while debugging you see your new source code changes but at runtime the old code is executed - stop the build, delete the `dist` folder of all the projects in `apps` and `libs` and start the build again.

## NPM workspaces
The code uses NPM workspaces so most of the `npm` commands must specify the workspace (by adding `-w` or `--workspace`) like:
```batch
npm -w apps/state-manager install ...
```

## Dependencies
The dependencies specified in the individual project's `package.json` files are installed in `node_modules` in the root folder. Individual apps/libs should not have `node_modules`. Since `node_modules` is shared among all the projects, try to use same dependencies with their exact versions - e.g. `"typescript": "5.3.3"`, not `"typescript": "^5.3.3"`.

## Add new app
- Create folder `apps/<new-app-name>`
- Create folder `apps/<new-app-name>/src` which will be used to put the application files
- Create `apps/<new-app-name>/package.json` specifying the `"name": "@computerclubsystem/<new-app-name>"`. Sample `package.json`:
```json
{
    "name": "@computerclubsystem/<new-app-name>",
    "version": "1.0.0",
    "description": "",
    "author": "",
    "type": "module",
    "scripts": {
        "build": "tsc --project tsconfig.json --sourceMap",
        "build:watch": "tsc --project tsconfig.json --sourceMap --watch",
        "tsc": "tsc"
    },
    "license": "ISC",
    "dependencies": {
        "<name-from-package.json-of-some-lib-like-@computerclubsystem/redis-client>": "*"
    },
    "devDependencies": {
        "@types/node": "22.13.1",
        "typescript": "5.3.3"
    }
}
```
- From the root folder install the new app dependencies:
```batch
npm -w apps/<new-app-name> install
```
- Make sure its folder is created in `node_modules/@computerclubsystem`
- Initialize TypeScript:
```batch
npm -w apps/<new-app-name> run tsc -- --init
```
- The folder strucutre should look like this:
```
apps/
  <new-app-name>/
    src/
      index.mts (app startup file)
      <other app source files here>
  package.json
  tsconfig.json
```
- Change the `apps/<new-app-name>/tsconfig.json` to include the correct configuration like:
```json
{
    "compilerOptions": {
        "target": "ESNext",
        "module": "NodeNext",
        "moduleResolution": "NodeNext",
        "baseUrl": "./",
        "outDir": "./dist",
        "esModuleInterop": true,
        "forceConsistentCasingInFileNames": true,
        "strict": true,
        "skipLibCheck": true 
    }
}
```
- Add build scripts in the root `package.json`:
```json
"scripts": {
    "build:apps/<new-app-name>": "npm --workspace apps/<new-app-name> run build",
    "build:apps/<new-app-name>:watch": "npm --workspace apps/<new-app-name> run build:watch"
}
```

## Add new library
- Create folder `libs\<new-lib-name>`
- Create folder `libs\<new-lib-name>\src`
- Create file `libs\<new-lib-name>\index.mts` which will be used to only export all public types from `./src...` (like `export * from './src/.....mjs`)
- Create file `libs\<new-lib-name>\package.json` specifying the `"name": "@computerclubsystem/<new-lib-name>"`. Sample `package.json`:
```json
{
    "name": "@computerclubsystem/<new-lib-name>",
    "version": "1.0.0",
    "description": "",
    "type": "module",
    "types": "dist/*/**.d.ts",
    "exports": {
        ".": "./dist/index.mjs"
    },
    "scripts": {
        "build": "tsc --project tsconfig.json --sourceMap",
        "build:watch": "tsc --project tsconfig.json --sourceMap --watch",
        "tsc": "tsc"
    },
    "author": "",
    "license": "ISC",
    "dependencies": {
        "redis": "4.6.12"
    },
    "devDependencies": {
        "typescript": "5.3.3"
    }
}
```
- From the project root folder install the new lib dependencies:
```batch
npm -w libs/<new-lib-name> install
```
- Make sure its folder is created in `node_modules/@computerclubsystem`
- Initialize TypeScript:
```batch
npm -w libs/<new-lib-name> run tsc -- --init
```
- The folder strucutre should look like this:
```
libs/
  <new-lib-name>/
    src/
      <lib source files here>
  index.mts
  package.json
  tsconfig.json
```
- Change the `libs/<new-lib-name>/tsconfig.json` to include the correct configuration like:
```json
{
    "compilerOptions": {
        "target": "ESNext",
        "module": "NodeNext",
        "moduleResolution": "NodeNext",
        "baseUrl": "./",
        "outDir": "./dist",
        "declaration": true,
        "declarationMap": true,
        "esModuleInterop": true,
        "forceConsistentCasingInFileNames": true,
        "strict": true,
        "skipLibCheck": true 
    }
}
```
- Add build scripts in the root `package.json`:
```json
"scripts": {
    "build:libs/<new-lib-name>": "npm --workspace libs/<new-lib-name> run build",
    "build:libs/<new-lib-name>:watch": "npm --workspace libs/<new-lib-name> run build:watch"
}
```
- Build the new library by running:
```batch
npm run build:libs/<new-lib-name>
```
- Add the library as dependency to the app that needs it in `dependencies` in the app's `package.json`:
```json
    "dependencies": {
        "@computerclubsystem/<new-lib-name>": "*"
    },
```
- Install the new dependency in the app that uses the new library:
```batch
npm -w app/<app-name> install
```
- Use the library in the app:
```typescript
import { ... } from '@computerclubsystem/<new-lib-name>'
```

## Build docker images
Set the version with
```batch
npm run update-version -- <major.minor.revision>
```

DevOps related files are in `devops` folder. Each dockerfile has a comment in the beginning showing a sample command line that builds the image. The `package.json` file has npm scripts for building images if Docker Desktop is used or Rancher Desktop is used with `dockerd` container engine like:
```batch
npm run apps/state-manager:build-image-docker
```

Building `state-manager` manually would look like this:
```batch
docker buildx build -t ccs3/state-manager:latest -f Dockerfile.state-manager ../apps/state-manager
```

Building all the images:
```batch
npm run build-images-docker
```

## Kubernetes
Look at `devops/README.md`

## Installing a production version
After installing and configuring Kubernetes and the database server, apply the desired version in the `ccs3` Kubernetes namespace (change the `3.1.12` below with the desired version, all versions are available at https://github.com/computerclubsystem/ccs3-backend/tree/main/devops/releases):
```batch
kubectl apply -f https://raw.githubusercontent.com/computerclubsystem/ccs3-backend/refs/heads/main/devops/releases/ccs3-release-3.1.12.yaml
```