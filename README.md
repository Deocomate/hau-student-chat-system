# HAU Chat — Student Communication System

Student research project (NCKH) at Hanoi University of Architecture: a real-time messaging system connecting students, classes, faculties and university departments.

## Architecture

| Folder | Role | Stack |
|---|---|---|
| `api-backend/` | REST + WebSocket server | Java 21, Spring Boot, Spring Security (OAuth2 resource server, JWT via Nimbus), Spring Data JPA, WebSocket/STOMP, MapStruct, PostgreSQL / MySQL |
| `frontend/` | Chat web app | Next.js, React, STOMP over SockJS, Tailwind CSS, Radix UI |
| `admin-backend/` | Admin back office for university data | PHP, Laravel, Blade |

## Features

- **Real-time chat** over WebSocket (STOMP), authenticated with JWT on both HTTP and the socket channel.
- **Conversation types:** direct messages, class channels and group chats with member management.
- **File sharing** in conversations.
- **University directory:** faculties, majors, classes, students, departments and department staff.
- **Web app pages:** sign-in, chat, profile and settings.
- **Admin:** manage faculties, majors, classes, students, departments, staff, groups and group members.

## Running locally

**API** (`api-backend/`)
```bash
# configure the database and JWT settings in src/main/resources/application.properties
./mvnw spring-boot:run
```

**Web app** (`frontend/`)
```bash
npm install
npm run dev
```

**Admin** (`admin-backend/`)
```bash
composer install
cp .env.example .env && php artisan key:generate
php artisan migrate
php artisan serve
```
