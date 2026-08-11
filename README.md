# RESTful Backend API & React Frontend Solution - Product Management

## Overview
This repository contains a full-stack solution featuring a RESTful backend API built with **.NET 8** and a modern frontend developed with **React**. The solution manages `Product` and `Item` resources and is designed with high scalability, maintainability, and industry best practices in mind. Both the frontend and backend are fully containerized using Docker.

## Tech Stack
### Backend
*   **Framework:** .NET 8 / ASP.NET Core Web API
*   **Database:** MS SQL Server with Entity Framework Core
*   **Authentication:** JWT (JSON Web Tokens) with Refresh Token
*   **Architecture:** Clean Architecture, Generic Repository Pattern, Unit of Work
*   **Validation:** FluentValidation
*   **Testing:** xUnit, Moq
*   **Documentation:** Swagger / OpenAPI

### Frontend
*   **Framework:** React
*   **Routing & State:** React Router, Context API / Redux (depending on implementation)
*   **Styling:** CSS / Styling Framework

### DevOps & Infrastructure
*   **Containerization:** Docker & Docker Compose

## Project Architecture & Best Practices
The backend enforces dependency inversion and separation of concerns through a layered Clean Architecture approach:
*   **Generic Repository Pattern:** Implemented to abstract data access logic, reduce code duplication, and ensure a standardized approach to database operations across all entities.
*   **Domain Layer:** Core entities (`Product`, `Item`), enums, and custom exceptions.
*   **Application Layer:** Business logic, DTOs, Service interfaces, and FluentValidation rules.
*   **Infrastructure Layer:** Data access components, EF Core `DbContext`, and Identity services.
*   **API Layer:** Controllers, Global Error Handling Middleware, and dependency injection.

## Database Schema
The API interacts with two primary tables:
*   `Product`: Stores product details (`Id`, `ProductName`, `CreatedBy`, `CreatedOn`, `ModifiedBy`, `ModifiedOn`).
*   `Item`: Stores item quantities linked to products (`Id`, `ProductId`, `Quantity`).

## Getting Started

### Prerequisites
*   [Docker Desktop](https://www.docker.com/products/docker-desktop) (Recommended for easiest setup)
*   [.NET 8 SDK](https://dotnet.microsoft.com/download/dotnet/8.0) (If running locally without Docker)
*   [Node.js](https://nodejs.org/) (If running React locally without Docker)

### Running via Docker (Recommended)
The entire application (Database, Backend API, and React Frontend) can be spun up using Docker Compose.
1.  **Clone the repository:**
    ```bash
    git clone https://github.com/MrJaber-07/crntask.
    cd crntask
    ```
2.  **Run Docker Compose:**
    ```bash
    docker-compose up --build
    ```
3.  **Access the Applications:**
    *   **React Frontend:** `http://localhost:3000`
    *   **Swagger API Docs:** `http://localhost:8080/swagger`

### Security & Performance Highlights
*   **Security:** Implemented JWT-based authentication with secure token handling and strict CORS policies.
*   **Performance:** Utilized EF Core's `AsNoTracking()` for read-only queries and asynchronous (`async/await`) programming throughout all layers to maximize thread efficiency.
