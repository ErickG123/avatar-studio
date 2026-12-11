# ADR-0003: Offline after model provisioning

- Status: Accepted
- Decision: Application features should continue locally after explicitly provisioning required model assets.
- Context: Reliable private operation matters, while model downloads may require initial network access.
- Consequences: AF-02 owns provenance, license, checksum, and offline verification. AF-00 downloads no models.
