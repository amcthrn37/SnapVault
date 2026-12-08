
import json
import boto3
import uuid
from urllib.parse import quote, unquote

s3 = boto3.client("s3")

BUCKET_NAME = "photo-gallery-uploads26"
UPLOAD_PREFIX = "uploads/"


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

    allowed_types = {
        "image/jpeg": ".jpg",
        "image/png": ".png",
        "image/webp": ".webp"
    }

    if file_type not in allowed_types:
        return response(400, {
            "error": "Unsupported file type"
        })

    unique_name = str(uuid.uuid4()) + allowed_types[file_type]

    file_key = UPLOAD_PREFIX + unique_name

    upload_url = s3.generate_presigned_url(
        "put_object",
        Params={
            "Bucket": BUCKET_NAME,
            "Key": file_key,
            "ContentType": file_type,
            "Metadata": {
                "original-filename": quote(file_name, safe="~!*'()")
            }
        },
        ExpiresIn=300
    )

    return response(200, {
        "uploadUrl": upload_url,
        "key": file_key,
        "fileName": file_name
    })


def get_uploaded_photos():

    photos = []

    paginator = s3.get_paginator("list_objects_v2")

    pages = paginator.paginate(
        Bucket=BUCKET_NAME,
        Prefix=UPLOAD_PREFIX
    )

    for page in pages:

        for obj in page.get("Contents", []):

            key = obj["Key"]

            if not key.lower().endswith(
                (".jpg", ".jpeg", ".png", ".webp")
            ):
                continue

            view_url = s3.generate_presigned_url(
                "get_object",
                Params={
                    "Bucket": BUCKET_NAME,
                    "Key": key
                },
                ExpiresIn=3600
            )

            metadata = s3.head_object(
                Bucket=BUCKET_NAME,
                Key=key
            ).get("Metadata", {})

            original_name = unquote(
                metadata.get(
                    "original-filename",
                    key.split("/")[-1]
                )
            )

            photos.append({
                "file": view_url,
                "title": original_name,
                "key": key
            })

    # Newest uploads first
    photos.sort(
        key=lambda photo: photo["key"],
        reverse=True
    )

    return response(200, {
        "photos": photos
    })


def lambda_handler(event, context):

    try:

        route = event.get("routeKey", "")

        if route == "POST /generate-upload-url":

            return generate_upload_url(event)

        elif route == "GET /photos":

            return get_uploaded_photos()

        else:

            return response(404, {
                "error": "Route not found"
            })

    except Exception as e:

        print("Error:", str(e))

        return response(500, {
            "error": str(e)
        })
