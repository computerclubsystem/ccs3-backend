Static files like `CCS3 Client App Windows Service` (`Ccs3ClientAppWindowsService.zip`) will be hosted in dedicated kubernetes pod with `nginx`.

All the static files can have their own image from where the final static files service image can copy files.

Certificates for the static file server must be provided as kubernetes secrets as item in `volumeMounts` with `mountPath: /etc/ssl/nginx-certs` in Kubernetes .yaml file to achieve paths specified in the `nginx.conf` file:
- `/etc/ssl/nginx-certs/ccs3-static-files-service.crt`
- `/etc/ssl/nginx-certs/ccs3-static-files-service.key`
To create kubernetes secret for use in the static files service, navigate to where the certificate files are and execute:
```bash
kubectl create secret generic nginx-certs --from-file=ccs3-static-files-service.crt --from-file=ccs3-static-files-service.key
``` 

Files to serve must be put in `/usr/share/nginx/html`

# Build Docker image
- Ensure that all the images referenced in the `Dockerfile.static-files-service` are already built locally. To build them refer to:
- https://github.com/computerclubsystem/ccs3-windows-apps/blob/main/Ccs3ClientApp/Ccs3ClientApp/README.md
- https://github.com/computerclubsystem/ccs3-windows-apps/blob/main/Ccs3ClientAppWindowsService/Ccs3ClientAppWindowsService/README.md
- https://github.com/computerclubsystem/ccs3-windows-apps/blob/main/Ccs3ClientAppBootstrapWindowsService/Ccs3ClientAppBootstrapWindowsService/README.md
- Navigate to `devops` folder
- Build the Docker image with `dev` tag
```bash
docker buildx build -t computerclubsystem/static-files-service:dev -f Dockerfile.static-files-service ./static-files-service
```