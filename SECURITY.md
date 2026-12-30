# Security

Use one instance per owner. Treat the management token as full access. Never attach logs, screenshots, subscription URLs or real messages to a public issue. Report potential vulnerabilities through [private vulnerability reporting](https://github.com/farmcan/im-dot/security/advisories/new) using a synthetic reproduction.

If a credential leaks, isolate the affected deployment, revoke its OAuth grants, disconnect the affected binding and rotate the compromised credential before reconnecting. Check the original chat for uncertain sends. Avoid blind retries. See [data handling and shutdown](docs/deploy.en.md#data-and-shutdown).
