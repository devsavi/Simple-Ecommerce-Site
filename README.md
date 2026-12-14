# LoopCart E-Commerce Store

LoopCart is a full-stack e-commerce application with a React storefront, a Spring Boot REST API, JWT authentication, PostgreSQL persistence, and Gmail SMTP email support.

The project is designed as a portfolio-ready demonstration of frontend development, REST API design, database modeling, authentication, transactional order processing, role-based administration, and email workflows.

<div align="center">

![LoopCart Home Page](./image1.png)

</div>

## Table of Contents

- [Overview](#overview)
- [Screenshots](#screenshots)
- [Key Features](#key-features)
- [Technology Stack](#technology-stack)
- [System Architecture](#system-architecture)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Backend Configuration](#backend-configuration)
- [Database Setup](#database-setup)
- [Run the Application](#run-the-application)
- [API Overview](#api-overview)
- [Available Scripts](#available-scripts)
- [Important Configuration Notes](#important-configuration-notes)
- [Known Limitations](#known-limitations)
- [Portfolio Documentation](#portfolio-documentation)

## Overview

LoopCart allows customers to browse products, view product details, create an account, log in, maintain a server-backed cart, place an order, enter shipping information, and complete a simulated payment flow.

Administrators can manage products, users, orders, payments, contact messages, newsletter subscriptions, and email communication from a dedicated dashboard.

The frontend and backend run as separate applications:

- Frontend: React 18 + Vite, available at `http://localhost:5173`
- Backend API: Spring Boot, available at `http://localhost:8080/api`
- API documentation: Swagger UI at `http://localhost:8080/swagger-ui/index.html`
- Database: PostgreSQL

## Screenshots

### Home Page

![LoopCart Home Page](./image1.png)

The home page introduces the LoopCart store, displays trending products, and provides navigation to the full product collection.

### Shop Page

![LoopCart Shop Page](./image2.png)

The shop page presents the complete product catalog and supports browsing products and adding items to the cart.

### Cart

![LoopCart Cart](./image3.png)

The cart page lets users review selected products, update quantities, remove items, and continue to order summary and checkout.

### Checkout Page

![LoopCart Checkout Page](./image4.png)

The checkout page collects shipping information and payment details and displays a complete order total.

## Key Features

### Storefront

- Responsive home and shop pages
- Featured/trending product display
- Product details
- Product filtering and catalog browsing
- Shopping cart with quantity controls
- Order summary and shipping checkout
- Order success confirmation
- Product and order data loaded through REST APIs
- FAQ, contact, privacy, and terms pages

### Authentication and Accounts

- Login with username or email
- Three-step registration:
  1. Email submission
  2. Six-digit OTP verification
  3. Account and profile completion
- JWT bearer authentication
- User profile page
- Role-aware navigation for users and administrators
- Logout and browser authentication cleanup

### Cart, Orders, and Payments

- Authenticated server-backed cart
- Add, update, remove, and clear cart items
- Create an order from the current cart
- Create direct orders through the backend API
- Display order items and totals
- Collect shipping details
- Simulate credit-card payment processing
- Validate order ownership and pending status
- Validate stock availability
- Reduce inventory after successful payment
- Transition confirmed orders through fulfillment statuses

### Administration

- Dedicated admin dashboard
- Product add, edit, and delete operations
- Product category, price, stock, image, and status management
- User listing and profile viewing
- Admin/non-admin user creation
- Safe deletion rules for admin and active-order users
- Order listing and date/status filtering
- Mark orders confirmed, shipped, or delivered
- View order payment details
- View and update contact message status
- Send email to newsletter subscribers
- Send email replies to contact submitters

### Email Integration

- OTP email delivery during registration
- Contact form submission storage
- Newsletter subscription management
- Gmail SMTP integration
- Email delivery logging support

## Technology Stack

### Frontend

| Technology | Purpose |
|---|---|
| React 18 | Component-based user interface |
| Vite 5 | Development server and production build |
| React Router DOM 7 | Browser routing |
| Tailwind CSS 3 | Utility-first styling |
| Custom CSS | Global styles and animations |
| Lucide React | Interface icons |
| Browser `fetch` | REST API communication |
| React Hooks | Component and application state |
| `localStorage` | JWT, user, cart, and order persistence |

### Backend

| Technology | Purpose |
|---|---|
| Java 17 | Backend language |
| Spring Boot 3.5.7 | REST application framework |
| Spring Web | HTTP controllers and JSON responses |
| Spring Data JPA/Hibernate | Database access and entity mapping |
| PostgreSQL | Primary relational database |
| Spring Security | Security filter chain |
| JJWT 0.12.3 | JWT creation and validation |
| Spring Mail | Gmail SMTP email delivery |
| SpringDoc OpenAPI | Swagger/OpenAPI documentation |
| Maven | Dependency management and builds |
| Lombok | Reduced Java boilerplate |
| dotenv-java | Loading backend environment variables |

## System Architecture

```text
React Browser Client
        |
        | HTTP/JSON + Bearer JWT
        v
Spring Boot REST API
        |
        +-- Controllers
        +-- DTOs
        +-- Services
        +-- JWT Authentication Filter
        +-- Spring Security
        +-- Spring Data Repositories
        |
        v
PostgreSQL Database

External Integration
        |
        +-- Gmail SMTP
```

The frontend uses `VITE_API_BASE_URL` to locate the API and automatically attaches the saved bearer token to authenticated requests. The backend uses `SecurityContextHolder` to identify the authenticated username and retrieve user-specific data.

## Project Structure

```text
Simple-Ecommerce-Site/
├── README.md
├── PORTFOLIO_DOCUMENTATION.md
├── image1.png                 # Home page
├── image2.png                 # Shop page
├── image3.png                 # Cart
├── image4.png                 # Checkout page
├── frontend/
│   ├── public/
│   │   └── products/
│   ├── src/
│   │   ├── components/
│   │   │   ├── admin/
│   │   │   ├── auth/
│   │   │   ├── common/
│   │   │   ├── layout/
│   │   │   ├── shop/
│   │   │   └── ui/
│   │   ├── data/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── package.json
│   └── .env.example
└── backend/
    ├── src/main/java/com/example/loopcart/
    │   ├── config/
    │   ├── controller/
    │   ├── dto/
    │   ├── filter/
    │   ├── model/
    │   ├── repository/
    │   ├── service/
    │   └── util/
    ├── src/main/resources/
    ├── src/test/
    ├── pom.xml
    ├── schema.sql
    └── .env.example
```

## Prerequisites

Install the following before running the project:

- Java 17
- Maven 3.6.3 or newer
- Node.js and npm
- PostgreSQL
- Gmail account with a generated app password for email and OTP features

## Database Setup

Start PostgreSQL and create the application database:

```sql
CREATE DATABASE loopcart;
```

The default configuration is:

```text
Host: localhost
Port: 5432
Database: loopcart
Username: postgres
```

The JPA configuration uses:

```properties
spring.jpa.hibernate.ddl-auto=update
```

This creates or updates tables from the Java entity classes when Spring Boot starts.

> **Warning:** Do not execute `backend/schema.sql` as normal setup. The copied script contains destructive `DROP TABLE` statements. Create only the empty PostgreSQL database and let JPA create the schema.

## Backend Configuration

Copy `backend/.env.example` to `backend/.env`:

```dotenv
DB_PASSWORD=your_database_password_here
EMAIL_USERNAME=your_gmail_address@gmail.com
EMAIL_APP_PASSWORD=your_gmail_app_password_here
```

The database and mail settings are read from `backend/src/main/resources/application.properties`.

Gmail app passwords require:

- A Gmail account with 2-Step Verification enabled
- A generated app password
- `EMAIL_APP_PASSWORD` set to the app password, not the normal account password

Do not commit real database passwords or email credentials.

## Frontend Configuration

Copy `frontend/.env.example` to `frontend/.env` if the backend does not use the default address:

```dotenv
VITE_API_BASE_URL=http://localhost:8080/api
```

The default backend URL is:

```text
http://localhost:8080/api
```

The default Vite origin is `http://localhost:5173`, and it is allowed by the backend CORS configuration.

## Run the Application

Open two terminals from the repository root.

### Start the Backend

```powershell
cd backend
mvn spring-boot:run
```

Backend URLs:

- API: `http://localhost:8080/api`
- Swagger UI: `http://localhost:8080/swagger-ui/index.html`

### Start the Frontend

```powershell
cd frontend
npm ci
npm run dev
```

Open `http://localhost:5173` in the browser.

## API Overview

The REST API is organized beneath `/api`.

### Authentication and Registration

| Method | Endpoint | Purpose |
|---|---|---|
| `POST` | `/api/Authentication/Login` | Login and receive a JWT |
| `POST` | `/api/EmailVerification/SendOtp` | Send an OTP |
| `POST` | `/api/EmailVerification/VerifyOtp` | Verify an OTP |
| `POST` | `/api/Register/NewUser` | Register a standard user |
| `GET` | `/api/User/Profile` | Retrieve the logged-in user's profile |

### Products

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/Products` | Retrieve all products |
| `POST` | `/api/Admin/Products/AddProduct` | Add a product |
| `PATCH` | `/api/Admin/Products/EditProduct` | Update a product |
| `DELETE` | `/api/Admin/Products?id={id}` | Delete a product |

### Cart

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/Cart/Items` | Retrieve the user's cart |
| `POST` | `/api/Cart/AddItem` | Add a cart item |
| `PATCH` | `/api/Cart/UpdateItem` | Update a quantity |
| `DELETE` | `/api/Cart/RemoveItem/{productId}` | Remove an item |
| `DELETE` | `/api/Cart/Clear` | Clear the cart |

### Orders and Payments

| Method | Endpoint | Purpose |
|---|---|---|
| `POST` | `/api/Order/CreateFromCart` | Create an order from the cart |
| `POST` | `/api/Order/CreateDirect` | Create a direct order |
| `GET` | `/api/Order/Orders` | Retrieve the user's orders |
| `GET` | `/api/Order/Orders/{orderId}` | Retrieve order details |
| `POST` | `/api/Payment/Process` | Process a simulated payment |
| `GET` | `/api/Payment/Payments` | Retrieve payment records |

### Administration and Communication

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/Admin/Users` | Retrieve users |
| `POST` | `/api/Admin/Users/Create` | Create a user |
| `DELETE` | `/api/Admin/Users/Delete?id={id}` | Delete a user |
| `GET` | `/api/Admin/AllOrders` | Retrieve all orders |
| `POST` | `/api/Admin/Orders/MarkConfirmed` | Confirm an order |
| `POST` | `/api/Admin/Orders/MarkShipped` | Ship an order |
| `POST` | `/api/Admin/Orders/MarkDelivered` | Mark an order delivered |
| `POST` | `/api/Contact` | Submit a contact message |
| `POST` | `/api/Newsletter/Subscribe` | Subscribe to the newsletter |

Authenticated endpoints require a token in the request header:

```http
Authorization: Bearer <jwt>
```

## Available Scripts

### Frontend

```powershell
cd frontend
npm run dev
npm run build
npm run lint
npm run preview
```

### Backend

```powershell
cd backend
mvn test
mvn spring-boot:run
mvn clean package
```

The current tests include Spring application-context coverage and OTP service tests.

## Important Configuration Notes

- Passwords are currently stored and compared as plain text in `UserService`. Use BCrypt or another secure password encoder before production deployment.
- The JWT signing key is currently defined in Java source. Move it to an environment variable or secret manager and rotate it regularly.
- The public `/api/Register/NewAdmin` endpoint should be restricted to authorized administrators in production.
- All `/api/Admin/**` routes should also be enforced with an explicit administrator role check.
- The payment flow currently simulates a credit-card payment. It does not use a real payment gateway or process real card charges.
- JWTs are stored in `localStorage`; production applications should evaluate secure cookies and cross-site scripting protections.
- CORS settings currently allow localhost development origins.
- The `backend/schema.sql` file includes destructive statements and is not intended for automatic startup initialization.
- The frontend combines API products with local sample products for catalog continuity.

## Known Limitations

- No real payment gateway integration
- No production-ready password hashing
- No refresh-token workflow
- Hardcoded JWT signing key
- Public administrator registration endpoint
- Limited automated test coverage
- No database migration history through Flyway/Liquibase
- Local frontend state is partially duplicated with server state
- Frontend role checks do not replace backend authorization
- No Docker or CI/CD deployment configuration
- Payment card fields are demonstration fields only

## Portfolio Documentation

For a detailed project breakdown, see [PORTFOLIO_DOCUMENTATION.md](PORTFOLIO_DOCUMENTATION.md).

It includes:

- Full frontend and backend documentation
- Database entities and relationships
- REST endpoint details
- Authentication and security flow
- Checkout and payment sequence
- OTP registration flow
- Project structure
- Architecture explanation
- Local setup
- Portfolio talking points
- Future improvements
