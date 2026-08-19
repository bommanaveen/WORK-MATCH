import logging
from rest_framework.views import exception_handler as drf_exception_handler
from rest_framework.response import Response
from rest_framework import status
from django.core.exceptions import PermissionDenied, ObjectDoesNotExist
from rest_framework.exceptions import ValidationError, NotFound, APIException

logger = logging.getLogger(__name__)

def custom_exception_handler(exc, context):
    """Custom exception handler that returns JSON with a consistent schema.
    The response format is:
    {
        "error": {
            "type": "validation_error" | "not_found" | "permission_denied" | "server_error",
            "detail": "Human‑readable message",
            "code": <HTTP status code>
        }
    }
    """
    # Let DRF handle the standard cases first
    response = drf_exception_handler(exc, context)

    if response is not None:
        # Normalize the response payload
        detail = response.data
        if isinstance(detail, dict) and "detail" in detail:
            detail_msg = detail["detail"]
        else:
            detail_msg = detail
        error_type = getattr(exc, "default_code", exc.__class__.__name__).lower()
        return Response(
            {
                "error": {
                    "type": error_type,
                    "detail": detail_msg,
                    "code": response.status_code,
                }
            },
            status=response.status_code,
        )

    # Handle non‑DRF exceptions
    if isinstance(exc, (ObjectDoesNotExist, NotFound)):
        return Response(
            {
                "error": {
                    "type": "not_found",
                    "detail": str(exc),
                    "code": status.HTTP_404_NOT_FOUND,
                }
            },
            status=status.HTTP_404_NOT_FOUND,
        )
    if isinstance(exc, (PermissionDenied,)):
        return Response(
            {
                "error": {
                    "type": "permission_denied",
                    "detail": str(exc),
                    "code": status.HTTP_403_FORBIDDEN,
                }
            },
            status=status.HTTP_403_FORBIDDEN,
        )
    if isinstance(exc, ValidationError):
        return Response(
            {
                "error": {
                    "type": "validation_error",
                    "detail": exc.detail,
                    "code": status.HTTP_400_BAD_REQUEST,
                }
            },
            status=status.HTTP_400_BAD_REQUEST,
        )
    # Fallback for unexpected errors
    logger.exception("Unhandled exception in API: %s", exc)
    return Response(
        {
            "error": {
                "type": "server_error",
                "detail": "An unexpected error occurred.",
                "code": status.HTTP_500_INTERNAL_SERVER_ERROR,
            }
        },
        status=status.HTTP_500_INTERNAL_SERVER_ERROR,
    )
