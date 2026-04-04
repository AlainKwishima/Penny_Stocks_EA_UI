class PSAAError(Exception):
    """Base exception for PSAA backend."""


class ConfigurationError(PSAAError):
    """Raised when required runtime configuration is invalid or missing."""


class IngestionError(PSAAError):
    """Raised for market/filing ingestion failures."""


class RiskValidationError(PSAAError):
    """Raised when risk checks fail."""
