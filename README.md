# NestJS Authentication API

A RESTful API built with NestJS, TypeScript, TypeORM, and PostgreSQL. This project demonstrates authentication, authorization, email verification, validation, and testing following NestJS best practices.

## Features

- JWT Authentication
- User Registration
- User Login
- Email Verification
- Password Hashing (bcrypt)
- PostgreSQL Database
- TypeORM
- DTO Validation
- Environment Configuration
- Swagger Documentation
- Unit Testing with Jest
- Helmet Security
- Rate Limiting (Throttler)

## Tech Stack

- NestJS
- TypeScript
- PostgreSQL
- TypeORM
- JWT
- Nodemailer
- Jest
- Swagger

## Installation

```bash
npm install
```

## Environment Variables

Create a `.env` file in the project root and configure:

```env
DATABASE_HOST=
DATABASE_PORT=
DATABASE_USERNAME=
DATABASE_PASSWORD=
DATABASE_NAME=

JWT_SECRET=
JWT_EXPIRES_IN=

MAIL_HOST=
MAIL_PORT=
MAIL_USER=
MAIL_PASSWORD=
```

## Running the Application

Development

```bash
npm run start:dev
```

Production

```bash
npm run build
npm run start:prod
```

## Running Tests

```bash
npm run test
npm run test:cov
npm run test:e2e
```

## API Documentation

After starting the server, visit:

```
http://localhost:3000/api
```

## Project Structure

```
src/
├── mail/
├── products/
├── reviews/
├── uploads/
├── users/
├── utils/
├── app.module.ts/
└── main.ts
```

## License

This project is for educational and portfolio purposes.