import express from "express";
import fileUpload from "express-fileupload";
import { execSync } from "child_process";
import fs from "fs";
import path from "path";

const app = express();

const hostname = process.env.node_hostname || "localhost";
const port = process.env.node_port || 8080;

app.use(fileUpload());

app.get("/get-ca", (req, res) => {
    const CaCertPath = path.join(path.resolve(), "./ca/ca.crt");

    if (!fs.existsSync(CaCertPath)) {
        return res.status(500).send("CA certificate file not found\n");
    }

    return res.status(200).sendFile(CaCertPath);
});

app.post("/sign-ssl", (req, res) => {
    const CertificateSigningRequest = req.files?.CertificateSigningRequest;
    const CommonName = req.body?.CommonName;
    
    const CaKeyPath = path.join(path.resolve(), "./ca/ca.key");
    const CaCertPath = path.join(path.resolve(), "./ca/ca.crt");
    const RequestCert = path.join(path.resolve(), "./reqs/" + CommonName + ".csr");
    const IssuedCert = path.join(path.resolve(), "./issued/" + CommonName + ".crt");

    let errorMessages = [];

    if (!CommonName) {
        errorMessages.push("No Common name was inputed")
    }

    if (!CertificateSigningRequest) {
        errorMessages.push("The file wasn't added")
    }

    if (errorMessages.length > 0 ) {
        return res.status(400).json({ "error": errorMessages });
    }

    fs.writeFileSync(`${RequestCert}`, CertificateSigningRequest.data);

    try {
        execSync(`openssl req -in ${RequestCert} -noout`);
    } catch (error) {
        return res.status(400).send( "Failed to sign certificate" );
    }

    try {
        execSync(
            `openssl x509 -req -sha256 -days 365 \
            -in ${RequestCert} \
            -CA ${CaCertPath} \
            -CAkey ${CaKeyPath}\
            -out ${IssuedCert} \
            -CAcreateserial \
            -passin pass:${process.env.CA_root_password} \
            -copy_extensions copy`,
            { stdio: "inherit" }
        );
        return res.status(200).sendFile(IssuedCert);
    } catch (error) {
        return res.status(400).send( "Failed to sign certificate" );
    }
});

app.listen(port, hostname, () => console.log(`SSL Signer API running on http://${hostname}:${port}`));
