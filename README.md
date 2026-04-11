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

### Home Page
The landing page of the application showcasing the core mission and quick navigation.
![Home Page](screenshots/home_page.png)

### Donor Listing
A comprehensive list of available blood donors with search and filter capabilities.
![Donor Listing](screenshots/donors_page.png)

### Blood Requests
Current blood requests from patients in need, including urgency levels.
![Blood Requests](screenshots/requests_page.png)

### Authentication
Secure user login and registration pages built with Bootstrap.
![Login Page](screenshots/login_page.png)
![Register Page](screenshots/register_page.png)

## API Endpoints Documentation

### Auth Endpoints
- `POST /api/auth/register`: Register a new user account.
- `POST /api/auth/login`: Authenticate and receive a JWT token.
- `GET /api/auth/logout`: Terminate user session.
- `GET /api/auth/me`: Retrieve current user profile (Requires Auth).

### Donor Endpoints
- `GET /api/donors`: List all donors with search & pagination.
- `GET /api/donors/:id`: Get detailed profile of a specific donor.
- `POST /api/donors`: Register as a new donor (Requires Auth).
- `PUT /api/donors/:id`: Update donor information (Owner/Admin only).
- `DELETE /api/donors/:id`: Remove donor profile (Owner/Admin only).

### Blood Request Endpoints
- `GET /api/requests`: View all blood requests.
- `POST /api/requests`: Post a new blood request (Requires Auth).
- `PATCH /api/requests/:id/status`: Update request status (Owner/Admin only).

## Project Requirements Fulfillment
This project satisfies all criteria for the **Lab Mid Term Exam (Spring-2026)**:
- ✅ **API Design**: RESTful endpoints with proper HTTP methods and status codes.
- ✅ **Database**: MongoDB integration with Mongoose schemas and validations.
- ✅ **Express & EJS**: Structured MVC project with dynamic rendering.
- ✅ **Bootstrap UI**: Fully responsive and consistent design.
- ✅ **Code Quality**: Readable, commented code with proper error handling middleware.
- ✅ **Extra Features**: Search, filtering, and cross-model relations.

## Author
**[Your Name]**
BSSE, Department of Computer Science
COMSATS University Islamabad, Vehari Campus
Submission Date: 30/04/2026
