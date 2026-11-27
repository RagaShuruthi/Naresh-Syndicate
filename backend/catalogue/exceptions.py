from rest_framework.views import exception_handler


def custom_exception_handler(exc, context):
    """Ensure consistent JSON error responses across all API endpoints."""
    response = exception_handler(exc, context)
    if response is not None:
        detail = response.data
        message = 'Request failed.'
        if isinstance(detail, dict):
            if 'detail' in detail:
                message = str(detail['detail'])
            else:
                first_key = next(iter(detail), None)
                if first_key:
                    first_val = detail[first_key]
                    message = f'{first_key}: {first_val[0] if isinstance(first_val, list) else first_val}'
        elif isinstance(detail, list) and detail:
            message = str(detail[0])

        response.data = {
            'success': False,
            'message': message,
            'errors': detail,
        }
    return response
