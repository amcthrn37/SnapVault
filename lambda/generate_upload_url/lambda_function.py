import json
import boto3
import uuid
from urllib.parse import quote
from botocore.config import Config

s3 = boto3.client(
    "s3",
    config=Config(signature_version="s3v4")
)

BUCKET_NAME = "photo-gallery-uploads26"
UPLOAD_PREFIX = "uploads/"
MAX_SIZE = 5 * 1024 * 1024

ALLOWED_TYPES = {
    "image/jpeg": ".jpg",
    "image/png": ".png"
}


def response(status_code, body):
    return {
        "statusCode": status_code,
        "headers": {
            "Content-Type": "application/json",
            "Cache-Control": "no-store"
        },
        "body": json.dumps(body)
    }


def generate_upload_url(event):
    body = json.loads(event.get("body") or "{}")

    file_name = body.get("fileName", "photo")
    file_type = body.get("fileType", "")
    file_size = body.get("fileSize")

    if file_type not in ALLOWED_TYPES:
        return response(400, {
            "error": "Only JPG and PNG files are allowed"
        })

    if (
        not isinstance(file_size, int)
        or isinstance(file_size, bool)
        or file_size <= 0
    ):
        return response(400, {
            "error": "Missing or invalid file size"
        })

    if file_size > MAX_SIZE:
        return response(400, {
            "error": "Photo must be 5 MB or smaller"
        })

    file_key = (
        UPLOAD_PREFIX
        + str(uuid.uuid4())
        + ALLOWED_TYPES[file_type]
    )

    upload_url = s3.generate_presigned_url(
        "put_object",
        Params={
            "Bucket": BUCKET_NAME,
            "Key": file_key,
            "ContentType": file_type,
            "ContentLength": file_size,
            "Metadata": {
                "original-filename": quote(
                    file_name,
                    safe="~!*'()"
                )
            }
        },
        ExpiresIn=300
    )

    return response(200, {
        "uploadUrl": upload_url,
        "key": file_key,
        "fileName": file_name
    })


def lambda_handler(event, context):
    try:
        route = event.get("routeKey", "")

        if route == "POST /generate-upload-url":
            return generate_upload_url(event)

        return response(404, {
            "error": "Route not found"
        })

    except Exception as e:
        print("Error:", str(e))
        return response(500, {
            "error": "Internal server error"
        })
