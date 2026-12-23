# SynapMedha

### Connect. Collaborate. Create.

A student collaboration platform to discover opportunities, build teams, recruit collaborators and find mock interview partners.

---

## Table of Contents

1. [Overview](#overview)
2. [Problem Statement](#problem-statement)
3. [Key Features](#key-features)
4. [System Architecture](#system-architecture)
5. [Technology Stack](#technology-stack)
6. [Prerequisites](#prerequisites)
7. [Installation](#installation)
8. [Configuration](#configuration)
9. [User Workflows](#user-workflows)
10. [API Documentation](#api-documentation)
11. [Database Design](#database-design)
12. [Security and Validation](#security-and-validation)
13. [Testing and Validation](#testing-and-validation)
14. [AI Development Experience – Code0](#ai-development-experience--code0)
15. [Screenshots and Demonstration](#screenshots-and-demonstration)
16. [Future Enhancements](#future-enhancements)
17. [Author](#author)

---

## 1. Overview

**SynapMedha** is a student collaboration platform designed to bring students, opportunities and collaboration together in one place.

It provides a centralized environment where students can discover competitions, recruit teammates, connect with other students and practise interviews with suitable partners.

The platform focuses on making student collaboration easier by connecting people with shared academic interests, technical skills and career goals.

### Key Highlights

- **Opportunity Discovery:** Explore intracollege, intercollege and off-campus opportunities.
- **Team Recruitment:** Create recruitment postings and find students with suitable skills.
- **Collaborative Communication:** Communicate with accepted team members through team-specific chats.
- **Mock Interview Matching:** Discover interview partners, manage availability and exchange invitations.
- **Student Profiles:** Showcase skills, interests, experience and professional links.

## 2. Problem Statement

Students frequently face difficulties finding suitable teammates for hackathons, technical competitions, academic projects and other collaborative opportunities.

Even when opportunities are available, students may struggle to find people with complementary skills or connect with interested participants from other colleges.

Similarly, students preparing for technical interviews often lack a convenient way to find peers for mock interview practice.

SynapMedha addresses these challenges through a unified platform that supports opportunity discovery, team formation, student networking and mock interview partner matching.

## 3. Key Features

### 3.1 Authentication and Student Profiles

- User registration and login.
- Protected routes and authenticated access.
- Profile creation and editing.
- College information, skills, interests and biography.
- GitHub and LinkedIn profile links.
- Resume link management.
- Profile picture support.
- Public student profiles.

### 3.2 Event Discovery

- Discover events and competitions.
- Browse intracollege opportunities.
- Explore intercollege opportunities.
- Discover off-campus opportunities.
- Search events by name.
- Category-based filtering.

### 3.3 Recruit Collaborators

- Create team recruitment postings for events.
- Specify the number of required members.
- Define individual roles and descriptions.
- Manage available positions.
- Browse recruitment opportunities.
- Apply to join existing teams.
- Accept or reject applications.
- Track application status.
- Manage team memberships.

### 3.4 Team Communication

- Team-specific chat functionality.
- Communication between accepted team members.
- Access conversations associated with team memberships.

### 3.5 MockIt – Mock Interview Partner Matching

MockIt helps students find peers to practise interviews with.

- Discover potential mock interview partners.
- Manage availability.
- Send and receive invitations.
- Accept or reject invitations.
- Share meeting links with partners.

---

## 4. System Architecture

SynapMedha follows a client-server architecture with a React frontend, an Express backend and MongoDB for persistent data storage.

### Architecture Overview

```text
                  STUDENT
                     |
                     v
             REACT FRONTEND
                     |
                     | REST API Requests
                     v
              EXPRESS SERVER
                     |
          +----------+----------+
          |          |          |
          v          v          v
      ROUTES    MIDDLEWARE  CONTROLLERS
          |          |          |
          +----------+----------+
                     |
                     v
                MONGOOSE
                     |
                     v
                  MONGODB
```

### Frontend Layer

The frontend is developed using React.js.

Responsibilities include:

- Rendering application pages and components.
- Managing user interactions.
- Handling authentication state.
- Communicating with backend APIs.
- Displaying events, recruitment postings and profiles.
- Supporting application and invitation workflows.

### Backend Layer

The backend is developed using Node.js and Express.js.

Responsibilities include:

- Handling HTTP requests.
- Implementing application business logic.
- Managing authentication and authorization.
- Validating incoming requests.
- Processing recruitment and invitation workflows.
- Interacting with MongoDB through Mongoose.

### Database Layer

MongoDB stores application data, including:

- User profiles.
- Events.
- Team postings.
- Applications and memberships.
- Chats and messages.
- Mock interview-related records.

---

## 5. Technology Stack

| Component | Technology | Purpose |
|---|---|---|
| Frontend | React.js | User interface |
| Programming Language | JavaScript | Application logic |
| Backend | Node.js | Server-side runtime |
| API Framework | Express.js | REST API development |
| Database | MongoDB | Data persistence |
| ODM | Mongoose | Schema modelling and database operations |
| Authentication | JWT | Token-based authentication |
| Styling | CSS | Interface styling |
| Version Control | Git | Source code management |
| Repository Hosting | GitHub | Project hosting |

---

## 6. Prerequisites

Before installing SynapMedha, ensure that the following are available:

- Node.js
- npm
- MongoDB Atlas account or local MongoDB installation
- Git
- Visual Studio Code or another code editor

---

## 7. Installation

### Step 1: Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd SynapMedha
```

### Step 2: Install backend dependencies

```bash
cd server
npm install
```

### Step 3: Configure backend environment

Create a `.env` file inside the `server` directory.

Refer to the Configuration section for the required variables.

### Step 4: Start the backend

```bash
npm run dev
```

Use the actual backend start script defined in `server/package.json`.

### Step 5: Install frontend dependencies

Open another terminal:

```bash
cd client
npm install
```

### Step 6: Start the frontend

```bash
npm run dev
```

Use the actual frontend start script defined in `client/package.json`.

### Step 7: Access the application

Open the local frontend URL displayed in the terminal.

Register a new account to begin using SynapMedha.

---

## 8. Configuration

The backend requires environment variables for database connectivity, authentication and server configuration.

Example configuration (replace variable names and values with those used in the actual implementation):

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
```

The frontend may also require an environment variable for the backend API URL.

**Important:** Never commit `.env` files, database credentials or authentication secrets to GitHub.

---

## 9. User Workflows

### 9.1 Student Registration and Login

1. A student opens the application.
2. Creates an account using the registration form.
3. Logs in using their credentials.
4. Accesses authenticated application features.

### 9.2 Event Discovery

1. The student opens the home page.
2. Selects an opportunity category.
3. Searches for events.
4. Opens an event to explore available recruitment postings.

### 9.3 Team Recruitment

1. A student selects an event.
2. Creates a team recruitment posting.
3. Defines required roles and available positions.
4. Other students discover the posting.
5. Interested students submit applications.
6. The posting owner reviews applications.
7. The owner accepts or rejects applicants.

### 9.4 Team Communication

1. A student applies to join a team.
2. The posting owner accepts the application.
3. The accepted student becomes a team member.
4. Eligible team members access the corresponding team chat.

### 9.5 MockIt Workflow

1. A student explores available mock interview partners.
2. Manages their availability.
3. Sends an invitation to another student.
4. The recipient accepts or rejects the invitation.
5. Meeting details can be shared with the accepted partner.

---

## 10. API Documentation

SynapMedha uses REST APIs to connect the frontend and backend.

The backend organizes API functionality through routes, controllers and middleware.

### Main API Modules

| Module | Responsibility |
|---|---|
| Authentication | Registration, login and profile management |
| Events | Event creation and discovery |
| Team Recruitment | Recruitment postings and applications |
| Team Membership | Managing accepted team members |
| Chat | Team communication |
| MockIt | Partner discovery, availability and invitations |

### Authentication

Protected API endpoints use authentication middleware to verify the user's identity before allowing access to authorized operations.

### API Reference

Detailed endpoint documentation, including HTTP methods, request parameters, request bodies and response examples, will be added after reviewing the final backend routes.

---

## 11. Database Design

MongoDB is used as the primary database, with Mongoose providing schema definitions, validation and database interaction.

The application uses separate models to represent different entities and their relationships.

### Main Data Entities

| Entity | Purpose |
|---|---|
| User | Student accounts and profile information |
| Event | Event and competition information |
| TeamPosting | Team recruitment details |
| TeamApplication | Applications submitted by students |
| TeamMembership | Accepted team memberships |
| Chat | Team conversation records |
| Message | Individual chat messages |
| MockIt-related models | Interview partner and invitation data |

*The final entity list and relationships will be aligned with the actual model files.*

---

## 12. Security and Validation

SynapMedha incorporates authentication, authorization and data validation to support reliable application workflows.

Implemented security and validation mechanisms include:

- JWT-based authentication.
- Protected API routes.
- Password handling through the authentication implementation.
- Mongoose schema validation.
- Required-field validation.
- Role and category restrictions using enumerated values.
- Authorization checks for protected operations.
- Error responses for invalid requests and unauthorized access.

---

## 13. Testing and Validation

The application is tested through its major user workflows and API operations.

### Workflows to Verify

- User registration and login.
- Profile creation and updates.
- Event creation and discovery.
- Category-based event filtering.
- Team posting creation.
- Application submission.
- Application acceptance and rejection.
- Team membership management.
- Team chat access.
- Mock interview partner discovery.
- Invitation management.

### API Validation

API requests are checked for:

- Successful responses.
- Invalid input handling.
- Authentication failures.
- Authorization restrictions.
- Database operation results.
- Appropriate error responses.

Known limitations will be documented as part of the final testing review.

---

## 14. AI Development Experience – Code0

Code0, a VS Code extension, is used as an AI development assistant during the development of SynapMedha.

It supports activities such as understanding existing code, component development, API implementation, database integration, debugging and refactoring.

### Documented Development Activities

The following activities will be completed and documented with actual Code0 usage.

### 1.Project Architecture Review and Improvement Analysis

**Activity:** Analysed the overall SynapMedha application architecture using Code0.

**How Code0 Helped:**
- Reviewed the React frontend and Node.js/Express backend architecture.
- Examined frontend-backend communication and the organization of routes, middleware and controllers.
- Analysed MongoDB and Mongoose models and their relationships.
- Identified potential improvements in security, authentication, error handling, database indexing, API design and frontend performance.
- Suggested architectural improvements such as centralized error handling, request validation, pagination, real-time communication using Socket.IO and automated testing.

**Independent Verification:**
Reviewed the existing project structure, backend routes, controllers, database models and frontend API calls to understand the architecture and compare it with Code0's observations.

**Outcome:**
Developed a clearer understanding of the application's architecture and identified potential areas for improving security, maintainability, scalability and performance.

### 2. React Component Review – Home.jsx

**Activity:** Used Code0 to review `client/src/pages/Home.jsx` for code readability, state management, API handling and error handling.

**How Code0 Helped:**
- Evaluated the component's state management and React `useEffect` usage.
- Reviewed API communication through the centralized `apiRequest` utility.
- Identified potential race conditions caused by multiple requests when switching event categories.
- Suggested using `useMemo` to optimize client-side event filtering.
- Identified maintainability improvements, including reusable category constants, shared logout logic and CSS classes.
- Recommended safer error handling and request cancellation.

**Independent Verification:**
Reviewed the existing component structure, state variables, API calls, effect dependencies and event filtering logic. Compared the recommendations with the current implementation.

**Outcome:**
Gained a better understanding of React component optimization, asynchronous API handling, state management and defensive error handling. Identified improvements that could make the frontend more maintainable and reliable without changing existing functionality.

### 3. Backend Authentication and Security Review – authControllers.js

**Activity:** Used Code0 to review the Express authentication controllers for input validation, error handling, authentication, authorization and security.

**How Code0 Helped:**
- Analysed registration, login, profile management, password changes and password-reset workflows.
- Identified potential email normalization and validation issues.
- Highlighted password-strength and profile URL validation improvements.
- Identified a possible duplicate-registration race condition.
- Flagged password-reset token exposure and user enumeration risks.
- Suggested improvements to error handling and consistency across authentication endpoints.

**Independent Verification:**
Reviewed the authentication controller implementations and corresponding Mongoose user schema to understand how credentials are validated, passwords are handled, reset tokens are processed and user data is accessed.

**Outcome:**
Improved understanding of backend authentication security, input validation, authorization and error-handling practices. Identified potential improvements to make authentication workflows more secure and reliable while preserving existing API contracts.



### Independent Understanding

Code0 is used as a development assistant. Its suggestions are reviewed and validated by checking the implementation, testing relevant workflows and understanding how the resulting code behaves.

---

## 15. Screenshots and Demonstration

Application screenshots and demonstration links will be added here.

| Application Area | Screenshot |
|---|---|
| Home Page |
![alt text](image.png)|
| Student Profile | ![alt text](image-1.png)
| Event Discovery | ![alt text](image-2.png) |
| Team Recruitment | ![alt text](image-3.png) |
| Application Management | ![alt text](image-4.png)|
| Team Chat | ![alt text](image-5.png) |
| MockIt | ![alt text](image-6.png) |

**Live Application:** To be added.

[Download Project Demo](https://drive.google.com/file/d/1CizGL9ip4tkRxvc8njnMVdcCl5_AVUdv/view?usp=sharing)

---

## 16. Future Enhancements

Potential future improvements include:

- Real-time notifications.
- Enhanced student recommendation and matching.
- Advanced search and filtering.
- Improved collaboration features.
- Additional application monitoring and testing.

---

## 17. Author

**Basudora Mukunda Priya**

Computer Science and Engineering

- GitHub: [MukundaPriyaBasudora](https://github.com/MukundaPriyaBasudora)
- LinkedIn: [Basudora Mukunda Priya](https://www.linkedin.com/in/basudora-mukunda-priya-44175b332/)

---

*SynapMedha – Connecting students, creating opportunities, and building together.*