# Personal Finance Tracker

A cross-platform mobile application built with **React Native + Expo** that lets users log in, manage expenses, track budgets, get budget notifications, and visualize spending habits. Built for **ABCD Ltd**.

---

## Features

- **Secure login** with username/password validation and auto-login (AsyncStorage session).
- **Expense CRUD** — create, view, list, and delete expenses backed by MockAPI.
- **Dashboard analytics** — total spending, monthly spending, remaining budget, expenses by category.
- **Charts** — pie chart (spending by category) and bar chart (category comparison).
- **Search & filter** expenses, with pull-to-refresh.
- **Budget notifications** — local push warning when a category exceeds its budget.
- **Offline cache** — expenses are cached locally so the app stays usable when the network drops.
- **Modern finance UI** built with React Native Paper.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | React Native, Expo (SDK 52) |
| Navigation | React Navigation (native stack) |
| HTTP | Axios |
| State | React Context API |
| Storage | AsyncStorage |
| UI | React Native Paper |
| Charts | react-native-chart-kit + react-native-svg |
| Notifications | expo-notifications |

---

## Project Structure

```
.
├── App.js                  # Root: providers + navigator
├── index.js                # Expo entry point
├── app.json                # Expo configuration
├── babel.config.js
└── src/
    ├── api/
    │   └── axiosConfig.js       # Axios instance + error interceptor
    ├── services/
    │   ├── authService.js       # Login / register
    │   └── expenseService.js    # Expense CRUD
    ├── screens/
    │   ├── LoginScreen.js
    │   ├── DashboardScreen.js
    │   ├── AddExpenseScreen.js
    │   ├── ExpensesListScreen.js
    │   └── ExpenseDetailsScreen.js
    ├── components/
    │   ├── ExpenseCard.js
    │   ├── BudgetCard.js
    │   └── CustomButton.js
    ├── navigation/
    │   └── AppNavigator.js
    ├── context/
    │   ├── AuthContext.js
    │   └── ExpenseContext.js
    ├── utils/
    │   ├── validators.js
    │   └── notifications.js
    ├── theme/
    │   └── theme.js             # Colors, spacing, Paper theme
    └── assets/
```

---

## Getting Started

### Prerequisites

- Node.js 18+
- Expo Go app (on a physical device) **or** an Android emulator / iOS simulator

### Install & Run

```bash
npm install
npx expo start
```

Then:

- Press `a` for the Android emulator
- Press `i` for the iOS simulator
- Or scan the QR code with **Expo Go** on a physical device

---

## API

Base URL: `https://67ac71475853dfff53dab929.mockapi.io/api/v1`

| Action | Method | Endpoint |
| --- | --- | --- |
| Login (fetch by username) | GET | `/users?username=<username>` |
| Create expense | POST | `/expenses` |
| List user expenses | GET | `/expenses?userId=<id>` |
| Expense details | GET | `/expenses/:id` |
| Delete expense | DELETE | `/expenses/:id` |

### Login

The app fetches the user by `username`, then verifies the password locally.
Make sure your MockAPI **users** collection has records with `username` and `password`
fields. Example user:

```json
{ "id": "2", "username": "user@gmail.com", "password": "123456", "name": "Jane" }
```

### Expense payload

```json
{
  "title": "Lunch",
  "amount": 3000,
  "description": "School lunch",
  "category": "Food",
  "date": "2026-05-29",
  "userId": "2"
}
```

---

## Validation Rules

**Login**

- Username required
- Password required

**Expense form**

- Title required
- Amount must be numeric and greater than 0
- Category required
- Description (if provided) must be at least 3 characters

---

## Budgets & Notifications

Default monthly budgets per category are defined in `src/context/ExpenseContext.js`
(`DEFAULT_BUDGETS`). When the cumulative spend for a category exceeds its budget,
a local notification is fired:

> Warning: Food budget exceeded!

Notification permission is requested automatically after login. Notifications are
best-effort and are skipped silently on platforms that don't support them (e.g. web).

---

## Security Notes

- Passwords are never stored in plain text on the device — only non-sensitive
  session data is persisted to AsyncStorage.
- All user inputs are validated before submission.
- API failures are caught and surfaced as friendly messages (Snackbar / Alert).

---

## Architecture

```
Presentation Layer (Screens / Components)
        │
        ▼
Service / API Layer (services + axiosConfig)
        │
        ▼
MockAPI Backend
```

State is shared via React Context (`AuthContext`, `ExpenseContext`), keeping screens
thin and the data flow predictable.
