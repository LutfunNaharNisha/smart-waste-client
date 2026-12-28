# ♻️ EcoCycle — Smart Waste Collection & Recycling Platform

A modern, full-stack waste management and recycling platform that connects households and businesses with waste collection services. EcoCycle streamlines waste collection requests, pickup scheduling, online payments, waste sorting, and recycling management through an intelligent, role-based system.

## 🌐 Live Application

**Frontend:** [https://smart-waste-client-gray.vercel.app/](https://smart-waste-client-gray.vercel.app/)

**Backend API:** [https://smart-waste-server-beta.vercel.app/](https://smart-waste-server-beta.vercel.app/)

**Frontend Repository:** [GitHub](https://github.com/LutfunNaharNisha/smart-waste-client)

**Backend Repository:** [GitHub](https://github.com/LutfunNaharNisha/smart-waste-server)

---

## 🔐 Admin Test Credentials

Use the following credentials to access the EcoCycle Admin Dashboard:

| Field        | Credentials          |
| ------------ | -------------------- |
| **Name**     | Lutfun Nahar Nisha   |
| **Email**    | `admin@ecocycle.com` |
| **Password** | `Admin123!`          |

## **Note:** These credentials are provided for testing and evaluation purposes only.

## 📖 Overview

EcoCycle is designed to simplify waste collection and encourage responsible recycling through a centralized digital platform.

The application supports three distinct user roles:

- **Admin:** Manages the entire platform, including users, operators, waste categories, collection areas, requests, and business analytics.
- **Operator:** Handles assigned collection requests, schedules pickups, records actual waste quantities, calculates collection fees through the backend workflow, and manages recycling records.
- **Customer:** Requests waste collection, tracks collection progress, makes payments, and views collection and recycling history.

The platform also integrates an AI-powered Waste Management Assistant to help users understand waste categories, recycling processes, and waste reduction practices.

## ✨ Key Features

### 🌍 Public Website

- Modern, responsive landing page.
- Dynamic waste categories fetched from the backend.
- Waste management services overview.
- Recycling awareness and educational content.
- Information about the collection process.
- Publicly accessible informational pages.

### 🔐 Authentication & Authorization

- Email and password authentication.
- Google OAuth authentication.
- Better Auth integration.
- Role-based dashboard redirection.
- Protected routes and role-based access control.
- Secure session and JWT-based API authentication.

### 👤 Customer Dashboard

- Dashboard overview with collection statistics.
- Submit waste collection requests.
- Select multiple waste categories.
- Provide estimated waste quantities and pickup information.
- Track collection requests and their statuses.
- View detailed collection information and progress timelines.
- Cancel eligible collection requests.
- View payment history and transaction details.
- Manage profile information.

### 🚚 Operator Dashboard

- Overview of assigned collection requests.
- Collection statistics and charts.
- View assigned customer requests.
- Schedule waste pickups.
- Record actual collected waste quantities.
- Upload collection proof images.
- View automatically calculated final collection fees.
- Record recyclable and non-recyclable waste quantities.
- Manage recycling processing status.

### 🛡️ Admin Dashboard

- Platform-wide analytics and statistics.
- Manage waste categories and pricing.
- Manage operator accounts.
- Manage collection areas.
- Approve, reject, and assign collection requests.
- Reassign operators when necessary.
- Monitor collection and payment statuses.
- View revenue, waste collection, and recycling statistics.

### 💳 Payment Integration

- Stripe payment gateway integration.
- Secure payment session creation through the backend.
- Payment result handling.
- Transaction history.
- Payment status tracking.
- Support for failed and cancelled payment flows.

### 🤖 AI Waste Management Assistant

- Gemini AI integration.
- Answer recycling-related questions.
- Explain waste categories and accepted materials.
- Suggest appropriate categories based on waste descriptions.
- Guide customers through the collection process.
- Provide waste reduction and recycling tips.

### 🔔 Additional Features

- In-app notifications.
- Image uploads using ImageBB.
- Form validation.
- Search, sorting, filtering, and pagination.
- Responsive layouts for mobile, tablet, and desktop.
- Loading skeletons and error handling.
- Custom 404, 500, and access-denied pages.

---

## 🛠️ Technology Stack

| Category              | Technologies                        |
| --------------------- | ----------------------------------- |
| Framework             | Next.js (App Router)                |
| Language              | TypeScript                          |
| UI Components         | shadcn/ui                           |
| Styling               | Tailwind CSS                        |
| Animations            | Motion / Framer Motion              |
| Authentication        | Better Auth                         |
| Form Management       | React Hook Form                     |
| Validation            | Zod                                 |
| Charts                | Recharts                            |
| Backend Communication | REST API                            |
| Database              | MongoDB (through backend)           |
| Payment               | Stripe                              |
| AI                    | Google Gemini API (through backend) |
| Image Hosting         | ImageBB                             |
| Deployment            | Vercel                              |

---

## ⚙️ Getting Started

### Prerequisites

Make sure you have the following installed:

- Node.js (LTS recommended)
- npm, Bun, or your project's configured package manager
- Git

### Installation

**1. Clone the repository**

```bash
git clone https://github.com/LutfunNaharNisha/smart-waste-client.git
```

**2. Navigate to the project directory**

```bash
cd smart-waste-client
```

**3. Install dependencies**

```bash
npm install
```

**4. Configure environment variables**

Create a `.env.local` file in the project root.

```env
# Backend API
NEXT_PUBLIC_API_URL=https://smart-waste-server-beta.vercel.app

# Better Auth
NEXT_PUBLIC_BETTER_AUTH_URL=https://smart-waste-server-beta.vercel.app
```

Use the exact variable names expected by the application. Never expose private authentication secrets or API keys through `NEXT_PUBLIC_` variables.

**5. Start the development server**

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📁 Project Structure

The following is a representative structure. Refer to the actual repository for the complete implementation.

```text
smart-waste-client/
├── public/
│   ├── images/
│   ├── icons/
│   └── favicon.ico
│
├── src/
│   ├── app/
│   │   ├── (public)/
│   │   ├── (auth)/
│   │   ├── dashboard/
│   │   ├── operator/
│   │   ├── admin/
│   │   └── api/
│   │
│   ├── components/
│   │   ├── ui/
│   │   ├── shared/
│   │   ├── dashboard/
│   │   └── forms/
│   │
│   ├── hooks/
│   ├── lib/
│   ├── services/
│   ├── providers/
│   ├── types/
│   └── utils/
│
├── .env.example
├── package.json
├── tsconfig.json
└── README.md
```

---

## 🔌 Backend Integration

EcoCycle uses a separately deployed Express.js backend for business logic, database operations, payment processing, and AI integration.

**Production Backend:**

[https://smart-waste-server-beta.vercel.app/](https://smart-waste-server-beta.vercel.app/)

The frontend communicates with the backend through REST API requests.

Protected requests use:

```http
Authorization: Bearer <token>
```

The backend verifies authentication tokens and checks user permissions before processing protected operations.

---

## 🔄 Collection Workflow

```mermaid
flowchart TD
    A[Customer Submits Request] --> B[Admin Reviews Request]
    B --> C{Approved?}
    C -->|No| D[Request Rejected]
    C -->|Yes| E[Operator Assigned]
    E --> F[Operator Schedules Pickup]
    F --> G[Waste Collection]
    G --> H[Actual Weight Recorded]
    H --> I[Backend Calculates Final Fee]
    I --> J[Customer Makes Payment]
    J --> K{Payment Verified?}
    K -->|No| J
    K -->|Yes| L[Waste Sorting and Recycling]
    L --> M[Request Completed]
```

---

## 🚀 Deployment

The frontend is deployed on **Vercel**.

Production deployment:

[https://smart-waste-client-gray.vercel.app/](https://smart-waste-client-gray.vercel.app/)

For deployment:

1. Import the frontend repository into Vercel.
2. Configure the project root directory.
3. Add the required production environment variables.
4. Configure the backend API URL.
5. Deploy the application.

Ensure the production frontend URL is allowed by the backend's CORS configuration.

---

## 🔗 Related Repository

| Repository | Link                                                                         |
| ---------- | ---------------------------------------------------------------------------- |
| Frontend   | [smart-waste-client](https://github.com/LutfunNaharNisha/smart-waste-client) |
| Backend    | [smart-waste-server](https://github.com/LutfunNaharNisha/smart-waste-server) |

---

## 🌱 Project Goal

EcoCycle aims to encourage responsible waste disposal, improve waste collection efficiency, promote recycling awareness, and create a more sustainable environment through technology.
