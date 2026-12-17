import json
import boto3

dynamodb = boto3.resource('dynamodb')
table = dynamodb.Table('photos')
s3 = boto3.client('s3')

HEADERS = {'Content-Type': 'application/json'}


def lambda_handler(event, context):
    try:
        response = table.scan()
        items = response.get('Items', [])

        photos = []
        for item in items:
            view_url = s3.generate_presigned_url(
                'get_object',
                Params={
                    'Bucket': item['bucket'],
                    'Key': item['key']
                },
                ExpiresIn=3600
            )

            photos.append({
                'photoId': item['photoId'],
                'key': item['key'],
                'size': int(item['size']),
                'uploadedAt': item['uploadedAt'],
                'url': view_url
            })

        photos.sort(key=lambda p: p['uploadedAt'])

        return {
            'statusCode': 200,
            'headers': HEADERS,
            'body': json.dumps({'photos': photos})
        }

    except Exception as e:
        print('Error:', str(e))
        return {
            'statusCode': 500,
            'headers': HEADERS,
            'body': json.dumps({'error': 'Could not load photos'})
        }
