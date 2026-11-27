import os
from django.conf import settings
from django.core.exceptions import ValidationError
from PIL import Image, UnidentifiedImageError


def validate_uploaded_image(image_file):
    """
    Validate uploaded image extension, size, and actual binary image integrity.
    """
    if not image_file:
        return

    ext = os.path.splitext(image_file.name)[1].lower()
    allowed_exts = getattr(settings, 'ALLOWED_IMAGE_EXTENSIONS', {'.jpg', '.jpeg', '.png', '.webp'})
    if ext not in allowed_exts:
        raise ValidationError(
            f'Unsupported image format "{ext}". Allowed formats: {", ".join(sorted(allowed_exts))}.'
        )

    max_bytes = getattr(settings, 'MAX_UPLOAD_IMAGE_SIZE_BYTES', 5 * 1024 * 1024)
    if image_file.size > max_bytes:
        max_mb = round(max_bytes / (1024 * 1024), 2)
        raise ValidationError(f'Image file size exceeds the {max_mb} MB limit.')

    # Verify binary image contents with Pillow
    try:
        current_pos = image_file.tell() if hasattr(image_file, 'tell') else 0
        img = Image.open(image_file)
        img.verify()
        if hasattr(image_file, 'seek'):
            image_file.seek(current_pos)
    except (UnidentifiedImageError, Exception) as exc:
        raise ValidationError('Uploaded file is not a valid or supported image.') from exc
