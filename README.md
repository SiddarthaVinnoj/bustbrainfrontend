# BustBrains Form Builder

A full-stack form builder application that integrates with Airtable. Users can create dynamic forms, submit responses, and sync data with Airtable tables. The app supports conditional logic for dynamic form visibility and webhooks for bidirectional data sync.

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Setup Instructions](#setup-instructions)
  - [Backend Setup](#backend-setup)
  - [Frontend Setup](#frontend-setup)
- [Airtable OAuth Setup Guide](#airtable-oauth-setup-guide)
- [Data Model Explanation](#data-model-explanation)
- [Conditional Logic Explanation](#conditional-logic-explanation)
- [Webhook Configuration](#webhook-configuration)
- [How to Run the Project](#how-to-run-the-project)
- [Project Structure](#project-structure)
- [API Endpoints](#api-endpoints)

## Features

- **Form Builder**: Create custom forms with multiple field types
- **Dynamic Questions**: Support for conditional logic to show/hide questions
- **Airtable Integration**: Seamlessly sync form responses to Airtable
- **Webhook Support**: Real-time sync between Airtable and the app
- **Multiple Field Types**: Single-line text, multi-line text, single select, multi-select, attachments, etc.
- **Response Validation**: Required fields, option validation, and type checking
- **Response History**: View all submitted responses for each form

## Tech Stack

**Backend:**
- Node.js with Express.js
- MongoDB for storing form definitions and responses
- Mongoose as ODM
- Airtable API for data integration
- Axios for HTTP requests

**Frontend:**
- React 19 with Vite
- React Router for navigation
- Axios for API communication
- Tailwind CSS for styling
- ESLint for code quality

## Setup Instructions

### Backend Setup

#### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or MongoDB Atlas)
- Airtable Personal Access Token (PAT)

#### Step 1: Install Dependencies

```bash
cd backend
npm install
```

#### Step 2: Configure Environment Variables

Create a `.env` file in the `backend` directory with the following variables:

```env
# Server Configuration
PORT=5000

# MongoDB Connection
MONGO_URI=mongodb://localhost:27017/bustbrains

# Airtable Configuration
AIRTABLE_PAT=your_personal_access_token_here
AIRTABLE_BASE_ID=your_base_id_here
AIRTABLE_TABLE_ID=your_table_id_here

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:5173

# Webhook Security
WEBHOOK_SECRET=your_secure_secret_key_here
```

**Environment Variables Explained:**
- `PORT`: Express server port (default: 5000)
- `MONGO_URI`: MongoDB connection string
- `AIRTABLE_PAT`: Personal Access Token from Airtable (see Airtable OAuth Setup Guide)
- `FRONTEND_URL`: Frontend URL for CORS policy
- `WEBHOOK_SECRET`: Secret key for validating Airtable webhooks

#### Step 3: Start the Backend Server

```bash
npm start
# or with nodemon for development:
npx nodemon server.js
```

The server will run on `http://localhost:5000`.

### Frontend Setup

#### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

#### Step 1: Install Dependencies

```bash
cd frontend
npm install
```

#### Step 2: Configure API Endpoint

The frontend is configured to communicate with the backend at `http://localhost:5000`. If you're running the backend on a different host/port, update the API URLs in the component files:

- `src/components/FormBuilder.jsx`
- `src/components/FormViewer.jsx`
- `src/components/Responses.jsx`

Look for `http://localhost:5000` and replace with your backend URL.

#### Step 3: Start the Development Server

```bash
npm run dev
```

The frontend will run on `http://localhost:5173`.

## Airtable OAuth Setup Guide

### Step 1: Create an Airtable Account

Visit [Airtable](https://airtable.com) and create a free account.

### Step 2: Create a Base and Table

1. Create a new base (or use an existing one)
2. Create a table with the fields you want to collect data for
3. Note the **Base ID** (format: `appXXXXXXXXXXXXXX`) and **Table ID** (format: `tblXXXXXXXXXXXXXX`)

To find these IDs:
- Open your base in Airtable
- The Base ID is in the URL: `https://airtable.com/appXXXXXXXXXXXXXX/...`
- Click on the table name and select "Copy table ID" from the context menu

### Step 3: Generate a Personal Access Token (PAT)

**Airtable has moved from API keys to Personal Access Tokens for better security.**

1. Go to [Airtable Account Settings](https://airtable.com/account)
2. Click on **Tokens** in the left sidebar
3. Click **+ Create token**
4. Give your token a name (e.g., "BustBrains Form Builder")
5. Select the following scopes:
   - `data.records:read`
   - `data.records:write`
   - `schema.bases:read`
   - `webhook:manage`
6. Select your base(s) for access
7. Click **Create token**
8. **Copy the token immediately** (it won't be shown again)
9. Paste it into your `.env` file as `AIRTABLE_PAT`

### Step 4: Add Token to Environment

Update your `.env` file:

```env
AIRTABLE_PAT=pat_xxxxxxxxxxxxxxxxxxxxx
AIRTABLE_BASE_ID=appXXXXXXXXXXXXXX
AIRTABLE_TABLE_ID=tblXXXXXXXXXXXXXX
```

## Data Model Explanation

### Form Schema (MongoDB)

```javascript
{
  owner: ObjectId,                    // Reference to User who created the form
  airtableBaseId: String,             // Airtable Base ID
  airtableTableId: String,            // Airtable Table ID
  title: String,                      // Form title
  questions: [
    {
      questionKey: String,            // Unique identifier for the question (e.g., "q1")
      fieldId: String,                // Airtable field ID
      fieldName: String,              // Airtable field name (column name)
      label: String,                  // Display label for the question
      type: String,                   // Field type (text, singleSelect, multipleSelects, etc.)
      required: Boolean,              // Whether the field is mandatory
      options: [String],              // Available choices for select fields
      conditionalRules: {
        logic: String,                // "AND" or "OR" logic for conditions
        conditions: [
          {
            questionKey: String,      // Question to check
            operator: String,         // "equals", "notEquals", "contains"
            value: Mixed              // Value to compare against
          }
        ]
      }
    }
  ],
  createdAt: Date,
  updatedAt: Date
}
```

### Response Schema (MongoDB)

```javascript
{
  formId: ObjectId,                   // Reference to the Form
  airtableRecordId: String,           // ID of the record in Airtable
  answers: Object,                    // Key-value pairs of answers
                                      // Example: { "q1": "John", "q2": "NYC" }
  deletedInAirtable: Boolean,         // Flag if deleted in Airtable
  createdAt: Date,
  updatedAt: Date
}
```

### User Schema (MongoDB)

```javascript
{
  name: String,                       // Optional user name
  createdAt: Date,
  updatedAt: Date
}
```

## Conditional Logic Explanation

Conditional logic allows you to show/hide questions based on the values of other questions.

### How It Works

1. Each question can have optional `conditionalRules` with:
   - **logic**: `"AND"` (all conditions must match) or `"OR"` (at least one condition must match)
   - **conditions**: Array of condition objects

2. Each condition checks:
   - **questionKey**: Which question to evaluate
   - **operator**: How to compare (`equals`, `notEquals`, `contains`)
   - **value**: What value to compare against

### Example

```json
{
  "questionKey": "q2",
  "label": "How many employees?",
  "type": "singleSelect",
  "options": ["1-10", "11-50", "50+"],
  "conditionalRules": {
    "logic": "AND",
    "conditions": [
      {
        "questionKey": "q1",
        "operator": "equals",
        "value": "yes"
      }
    ]
  }
}
```

**This means:** Show question q2 only if question q1's answer equals "yes".

### Operators

- **equals**: Exact match (case-sensitive for strings)
- **notEquals**: Not an exact match
- **contains**: Substring match (for text fields)

### Frontend Implementation

The `shouldShowQuestion()` function in `src/utils/conditionalLogic.js` evaluates these rules:

```javascript
export function shouldShowQuestion(conditionalRules, answers) {
  if (!conditionalRules || !conditionalRules.conditions?.length) {
    return true; // No conditions = always show
  }

  const { logic = 'AND', conditions } = conditionalRules;
  const results = conditions.map(condition => {
    const { questionKey, operator, value } = condition;
    const answer = answers[questionKey];

    switch (operator) {
      case 'equals':
        return answer === value;
      case 'notEquals':
        return answer !== value;
      case 'contains':
        return String(answer).includes(value);
      default:
        return true;
    }
  });

  return logic === 'AND' ? results.every(r => r) : results.some(r => r);
}
```

## Webhook Configuration

Webhooks enable real-time synchronization between Airtable and your app.

### What Are Webhooks?

When data changes in Airtable, it sends an HTTP POST request to your webhook endpoint with details about the change. Your app can then:
- Update the local database
- Trigger notifications
- Sync data back to your frontend

### How to Set Up Webhooks

#### Step 1: Configure Your Backend Endpoint

Your webhook endpoint is:
```
POST http://your-backend-domain.com/api/webhooks/airtable
```

#### Step 2: Register Webhook in Airtable

1. Use the Airtable API or the official Airtable Automations feature to register a webhook
2. Provide:
   - **Endpoint URL**: Your webhook endpoint (must be HTTPS in production)
   - **Cursor for table**: The table to monitor (optional; monitor all if not specified)

#### Step 3: Secure Your Webhook

All Airtable webhooks include an `X-Airtable-Signature` header. The app verifies this signature using:

```javascript
const crypto = require('crypto');
const sigHeader = req.headers['x-airtable-signature'];
const secret = process.env.WEBHOOK_SECRET;
const computed = crypto.createHmac('sha256', secret).update(raw).digest('hex');

if (sigHeader !== computed) {
  return res.status(401).json({ message: 'Unauthorized webhook request' });
}
```

**Set `WEBHOOK_SECRET` in your `.env` to a secure value.**

#### Step 4: Handle Webhook Events

The webhook handler processes three event types:

- **`create`**: New record added in Airtable → Create response in MongoDB
- **`update`**: Record updated in Airtable → Update response in MongoDB
- **`delete`**: Record deleted in Airtable → Mark response as `deletedInAirtable: true`

### Testing Webhooks Locally

For local development (when your server isn't publicly accessible):

1. Use a tunneling service like **ngrok**:
   ```bash
   ngrok http 5000
   ```

2. Use the public URL (e.g., `https://abc123.ngrok.io/api/webhooks/airtable`) as your webhook endpoint

3. Test with a tool like **Postman** or **curl**:
   ```bash
   curl -X POST http://localhost:5000/api/webhooks/airtable \
     -H "Content-Type: application/json" \
     -H "X-Airtable-Signature: your-signature-here" \
     -d '{"type":"create","record":{"id":"rec123","fields":{"Name":"John"}}}'
   ```

## How to Run the Project

### Prerequisites

- Node.js (v16+)
- MongoDB running locally or MongoDB Atlas URI
- Airtable account with Base and Table set up
- Airtable Personal Access Token

### Quick Start

#### 1. Backend

```bash
cd backend
npm install
# Create .env file with values from Airtable setup
echo "PORT=5000
MONGO_URI=mongodb://localhost:27017/bustbrains
AIRTABLE_PAT=your_token_here
AIRTABLE_BASE_ID=appXXXXXXXXXXXXXX
AIRTABLE_TABLE_ID=tblXXXXXXXXXXXXXX
FRONTEND_URL=http://localhost:5173
WEBHOOK_SECRET=your_secret_here" > .env

npm start
# Server runs at http://localhost:5000
```

#### 2. Frontend

```bash
cd frontend
npm install
npm run dev
# App runs at http://localhost:5173
```

#### 3. Access the App

Open your browser to `http://localhost:5173` and:

1. **Go to "Build Form"**: Enter Base ID and Table ID, click "Fetch Fields"
2. **Customize Questions**: Edit labels and mark required fields
3. **Create Form**: Click "Create Form" to save
4. **Fill Form**: Navigate to `/form/{formId}` to fill out the form
5. **View Responses**: Go to "Responses" and enter a Form ID to see all submissions

### Development Commands

**Backend:**
```bash
cd backend
npm start               # Run server
npx nodemon server.js  # Run with auto-restart on file changes
```

**Frontend:**
```bash
cd frontend
npm run dev     # Development server with hot reload
npm run build   # Production build
npm run lint    # Run ESLint
npm run preview # Preview production build locally
```

## Project Structure

```
BustBrains labs/
├── backend/
│   ├── controllers/
│   │   ├── formController.js         # Form creation and field fetching
│   │   ├── responseController.js     # Response validation and submission
│   │   ├── webhookController.js      # Webhook event handling
│   │   └── authController.js         # Authentication (placeholder)
│   ├── models/
│   │   ├── Form.js                   # Form schema
│   │   ├── Response.js               # Response schema
│   │   └── User.js                   # User schema
│   ├── routes/
│   │   ├── formRoutes.js             # Form endpoints
│   │   ├── responseRoutes.js         # Response endpoints
│   │   ├── webhookRoutes.js          # Webhook endpoints
│   │   └── authRoutes.js             # Auth endpoints (placeholder)
│   ├── utils/
│   │   └── conditional.js            # Conditional logic utilities
│   ├── server.js                     # Express app setup
│   ├── package.json                  # Backend dependencies
│   └── .env                          # Environment variables (git-ignored)
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── FormBuilder.jsx       # Create and configure forms
│   │   │   ├── FormViewer.jsx        # Display and fill forms
│   │   │   ├── Responses.jsx         # View submitted responses
│   │   │   └── Navbar.jsx            # Navigation
│   │   ├── utils/
│   │   │   └── conditionalLogic.js   # Question visibility logic
│   │   ├── App.jsx                   # Main app component
│   │   ├── main.jsx                  # React entry point
│   │   └── index.css                 # Global styles
│   ├── package.json                  # Frontend dependencies
│   ├── vite.config.js                # Vite configuration
│   └── index.html                    # HTML template
│
└── README.md                         # This file
```

## API Endpoints

### Forms

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/forms/tables` | Get available Airtable tables |
| GET | `/api/forms/fields` | Get fields for a table |
| POST | `/api/forms` | Create a new form |
| GET | `/api/forms/:formId` | Get form details |

### Responses

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/forms/:formId/responses` | Submit form response |
| GET | `/api/forms/:formId/responses` | Get all responses for a form |

### Webhooks

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/webhooks/airtable` | Handle Airtable webhooks |

## Troubleshooting

### MongoDB Connection Error
- Ensure MongoDB is running: `mongod` (local) or check your MongoDB Atlas URI
- Verify `MONGO_URI` in `.env` is correct

### Airtable API Errors
- Check that `AIRTABLE_PAT` is valid and has the required scopes
- Verify `AIRTABLE_BASE_ID` and `AIRTABLE_TABLE_ID` are correct (use IDs, not names)
- Ensure the table exists in the base

### CORS Errors
- Update `FRONTEND_URL` in backend `.env` to match your frontend URL
- In production, update CORS settings in `server.js`

### Webhook Not Firing
- Ensure your backend is publicly accessible (use ngrok for local testing)
- Check webhook registration in Airtable
- Verify `WEBHOOK_SECRET` matches between Airtable config and `.env`

## License

MIT

## Support

For issues or questions, please refer to the documentation above or open an issue in the repository.
