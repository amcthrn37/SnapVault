# SnapVault – AWS Photo Gallery

A responsive photography gallery built using HTML, CSS, and JavaScript, and deployed using Amazon S3 static website hosting.

## Live Demo

[View SnapVault Website](http://snapvault-gallery-novaris.s3-website.ap-south-1.amazonaws.com)

### Website Preview

![SnapVault Website Screenshot](Screenshot.png)

## Project Overview

SnapVault is a visually engaging photo gallery designed to display a curated collection of photographs. It features a dark aesthetic, interactive image cards, smooth animations, and a lightbox for viewing photographs.

The project is hosted on Amazon S3 as a static website.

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

## Technologies Used

- **HTML5** – Website structure
- **CSS3** – Styling, animations, and responsive design
- **JavaScript** – Interactive functionality
- **JSON** – Photo information and image paths
- **Amazon S3** – Static website hosting
- **AWS CLI** – Uploading project files to S3
- **Git & GitHub** – Version control and project hosting

## AWS Deployment

The project is deployed using Amazon S3 static website hosting.

Deployment steps:

1. Created an S3 bucket.
2. Enabled static website hosting.
3. Configured public read access for website objects.
4. Uploaded website files using AWS CLI.
5. Accessed the website through the S3 website endpoint.

## Project Structure

```text
SnapVault/
│
├── index.html
├── style.css
├── script.js
├── photos.json
│
└── photos/
    ├── photo1.jpg
    ├── photo2.jpg
    ├── ...
    └── photo12.jpg
```

## Photo Credits

Photographs used in this project are sourced from Pexels.

Credits:

- yashbhardwaj18
- Manoah Ruiz Rodriguez
- Allan Carvalho
- Sadman Alam
- Yasin Tetik
- Daniel J. Schwarz
- Kovyrina
- Maldives Local Adventure
- Radu Daniel
- apasaric
- guihankenne
- Natalja Baskova

## Author

**Amali**

GitHub: [@amcthrn37](https://github.com/amcthrn37)

---

Built as a hands-on cloud deployment project to explore AWS S3 static website hosting.