# Blood Donor Finder System

## Description
A full-stack web app built with Node.js, Express, MongoDB, EJS & Bootstrap
to connect blood donors with patients in need.

## Setup Instructions
1. Clone the repo
2. npm install
3. Copy .env.example to .env and fill values
4. node scripts/seed.js  (optional)
5. npm start

## API Endpoints
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | /api/auth/register | Register a new user | No |
| POST | /api/auth/login | Login user & get token | No |
| GET | /api/auth/logout | Logout user | No |
| GET | /api/auth/me | Get current user profile | Yes |
| GET | /api/donors | Get all donors | No |
| GET | /api/donors/search | Search donors by blood group & city | No |
| GET | /api/donors/:id | Get single donor by ID | No |
| POST | /api/donors | Create a new donor | Yes |
| PUT | /api/donors/:id | Update donor details | Yes |
| DELETE | /api/donors/:id | Delete a donor | Yes |
| GET | /api/requests | Get all blood requests | No |
| GET | /api/requests/:id | Get single request | No |
| POST | /api/requests | Create a blood request | Yes |
| PUT | /api/requests/:id | Update request status | Yes |
| DELETE | /api/requests/:id | Delete a request | Yes |
| GET | /api/hospitals | Get all hospitals | No |
| POST | /api/hospitals | Add a new hospital | Admin |

## Features
- User registration & JWT authentication
- Full CRUD for Donors, Blood Requests, Hospitals
- Search donors by blood group + city
- Filter requests by urgency and status
- Responsive Bootstrap UI with EJS templates
- Role-based access (admin/user)
- Session management
- Pagination

## Tech Stack
Node.js, Express.js, MongoDB, Mongoose, EJS, Bootstrap 5, JWT, BcryptJS, Express-Validator, Cloudinary, Multer

## Screenshots
[Add screenshots here after running]

## Author
[Your Name] — BSSE, COMSATS University, Vehari Campus
