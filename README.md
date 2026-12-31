# Reverse Proxy, SSL management with cloudflare origin SSL

## Prerequisites
The script was made for Ubuntu server. And still in a working progress

Before running the script, you will need to
* curl
* Use a user with sudo privileges
* git

## To run

``` bash
git clone https://github.com/aleksanderkaasik/pki-cert-api.git
cd pki-cert-api.git
```

Creating necessary envirment file
``` bash
cp .envExample .env
```

Creating necessary directories
``` bash
mkdir -p ca reqs issued
```

```
openssl genrsa -aes256 -out ca/ca.key 4096
openssl req -new -x509 -sha256 -days 365 -key ca/ca.key -out ca/ca.crt
```


## Installing CA cert
Change the {host}, with pki server address
Change the {port}, with selected listening port

### Ubuntu
Getting the CA certificate into /usr/local/share/ca-certificates/ca.crt.

```bash
sudo curl http://{host}:{port}/get-ca -o /usr/local/share/ca-certificates/ca.crt
```

Update the Cert Store
```bash
sudo update-ca-certificates
```

### Windows
Assuming the path to your generated CA certificate as C:\ca.pem, run:

``` ps1
Set-Content -Path D:\ca.crt -Encoding Byte -Value (Invoke-WebRequest -uri http://{host}:{port}/get-ca -ContentType "application/json").Content
```

```ps1
Import-Certificate -FilePath "D:\ca.crt" -CertStoreLocation Cert:\LocalMachine\Root
```