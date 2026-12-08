# SnapVault – AWS Photo Gallery

A responsive photography gallery built using HTML, CSS, and JavaScript, deployed using Amazon S3 static website hosting and enhanced with serverless AWS services for secure photo uploads.

## Live Demo

[View SnapVault Website](http://snapvault-gallery-novaris.s3-website.ap-south-1.amazonaws.com)

## Website Preview

![SnapVault Website Screenshot](Screenshot.png)

## Project Overview

SnapVault is a visually engaging photo gallery designed to display a curated collection of photographs. It features a dark aesthetic, interactive image cards, smooth animations, and a lightbox for viewing photographs.

The project is hosted on Amazon S3 as a static website and uses AWS Lambda and API Gateway to support secure photo uploads to a separate private S3 bucket.

## Features

- Responsive photo gallery layout
- Dark-themed interface with gradient styling
- Interactive hover effects and image zoom
- Lightbox image viewer
- Previous and next image navigation
- Keyboard navigation support
- Smooth scroll animations
- 3D mouse tilt effects
- Dynamic photo loading using JSON
- Photo uploads using presigned S3 URLs
- Unique filenames generated for uploaded photos
- Original filename display in the gallery
- Private S3 storage for uploaded photographs

## Technologies Used

- **HTML5** – Website structure
- **CSS3** – Styling, animations, and responsive design
- **JavaScript** – Interactive functionality and upload handling
- **Python** – AWS Lambda backend
- **JSON** – Photo information and image paths
- **Amazon S3** – Static website hosting and private photo storage
- **AWS Lambda** – Serverless backend processing
- **Amazon API Gateway** – HTTP API endpoints
- **Boto3** – AWS SDK for Python
- **AWS CLI** – Uploading project files to S3
- **Git & GitHub** – Version control and project hosting

## AWS Architecture

SnapVault uses two separate S3 buckets:

1. **Website Bucket:** Hosts the static website files.
2. **Private Upload Bucket:** Stores photographs uploaded by users, with Block Public Access enabled.

### Photo Upload Workflow

1. The user selects a photo on the website.
2. JavaScript sends the filename and content type to API Gateway.
3. API Gateway invokes the AWS Lambda function.
4. Lambda generates a unique S3 object key and a presigned PUT URL valid for 5 minutes.
5. The browser uploads the photo directly to the private S3 bucket using the presigned URL.
6. The gallery retrieves uploaded photos through the API using presigned GET URLs.

### Architecture Flow

```text
         User / Browser
                |
                v
        SnapVault Website
          (Amazon