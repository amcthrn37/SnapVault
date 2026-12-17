import boto3
import uuid
from urllib.parse import unquote_plus

dynamodb = boto3.resource('dynamodb')
table = dynamodb.Table('photos')


def lambda_handler(event, context):
    for record in event['Records']:
        bucket = record['s3']['bucket']['name']
        key = unquote_plus(record['s3']['object']['key'])
        size = record['s3']['object']['size']
        uploaded_at = record['eventTime']

        table.put_item(
            Item={
                'photoId': str(uuid.uuid4()),
                'bucket': bucket,
                'key': key,
                'size': size,
                'uploadedAt': uploaded_at
            }
        )

    return {'statusCode': 200}
