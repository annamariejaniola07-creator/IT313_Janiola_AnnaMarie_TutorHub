# TutorHub

**Campus Peer Tutoring Application**

IT313 – Mobile Programming

![TutorHub Logo](assets/logo.png)

## Project Information

| Information | Details |
|---|---|
| Application Name | TutorHub |
| Student | Anna Marie Janiola |
| Course | IT313 - Mobile Programming |
| Institution | University of Science and Technology of Southern Philippines |
| Campus | Villanueva Campus |
| Instructor | Jomar C. Llevado, MIT |
| Version | 1.0.0 |
| Platform | Android |
| UI Theme | Sky Blue |

## Project Description

TutorHub is a mobile application designed to help students discover, browse, and book campus peer tutoring sessions. It allows students to manage their bookings, check in using their device location, and receive session reminder notifications.

## Application Screenshots

| Branding | Registration | Sessions |
|---|---|---|
| <img src="screenshot/logo.png" width="250"> | <img src="screenshot/register.png" width="250"> | <img src="screenshot/session.png" width="250"> |

| Session Details | Book Session | My Bookings |
|---|---|---|
| <img src="screenshot/sessiondetails.png" width="250"> | <img src="screenshot/booksession.png" width="250"> | <img src="screenshot/mybooking.png" width="250"> |

| Profile |
|---|
| <img src="screenshot/profile.png" width="250"> |

## Android APK

Download and install TutorHub on your Android device using the link below.

[Download TutorHub APK](https://expo.dev/accounts/annamariejaniola07s-team/projects/anna-marie-janiola/builds/e86bb51d-2663-4d81-93d6-4c91ce0b2dbb)

### Installation Instructions

1. Open the APK link on your Android device.
2. Download the application.
3. Allow installation from unknown sources if prompted.
4. Install and open TutorHub.
5. Register or sign in using your account.

## Main Features

- User registration and authentication
- Browse available tutoring sessions
- Search tutoring sessions
- Category filtering
- View session details
- Favorite tutoring sessions
- Book tutoring sessions
- Booking conflict detection
- Form validation
- View personal bookings
- Cancel bookings with confirmation
- GPS-based check-in within 200 meters
- Local session reminder notifications
- User profile management
- Profile photo selection
- Loading, empty, and error states
- Custom application logo and splash screen
- Sky Blue user interface

## Technology Stack

| Technology | Purpose |
|---|---|
| React Native | Mobile application development |
| Expo | Mobile development framework |
| TypeScript | Type-safe programming |
| Supabase | Database and authentication |
| TanStack React Query | Server state and data fetching |
| React Navigation | Screen navigation |
| Zustand | State management |
| AsyncStorage | Local data persistence |
| Expo Location | GPS-based check-in |
| Expo Notifications | Local session reminders |
| Expo Image Picker | Profile photo selection |
| Jest | Automated testing |
| Git and GitHub | Version control |
| Expo EAS | Android APK deployment |

## Installation and Setup

### Prerequisites

- Node.js
- npm
- Expo Go
- Android device or emulator
- Supabase account

### 1. Install Dependencies

Open the project folder in Visual Studio Code and run:

```bash
npm install
```

### 2. Configure Environment Variables

Create a `.env` file in the project root directory.

```env
EXPO_PUBLIC_SUPABASE_URL=your_supabase_url
EXPO_PUBLIC_SUPABASE_KEY=your_supabase_publishable_key
```

Replace the values with your Supabase project configuration.

Do not commit private credentials or service-role keys.

### 3. Configure the Database

Open the Supabase SQL Editor and execute the database schema located in:

```text
supabase/schema.sql
```

The application uses Supabase to manage authentication, available tutoring sessions, and student bookings.

### 4. Run the Application

```bash
npx expo start --clear
```

Scan the QR code using Expo Go on your Android device.

## Project Structure

```text
TutorHub/
├── assets/
│   └── logo.png
├── screenshot/
│   ├── booksession.png
│   ├── logo.png
│   ├── mybooking.png
│   ├── profile.png
│   ├── register.png
│   ├── session.png
│   └── sessiondetails.png
├── src/
│   ├── __tests__/
│   ├── components/
│   ├── context/
│   ├── hooks/
│   ├── navigation/
│   ├── screens/
│   ├── services/
│   ├── store/
│   ├── theme/
│   ├── types/
│   └── utils/
├── supabase/
│   └── schema.sql
├── App.tsx
├── app.json
├── eas.json
├── package.json
├── tsconfig.json
└── README.md
```

## Backend Integration

TutorHub uses Supabase for authentication and database operations.

The backend supports:

- Student account authentication
- Tutoring session retrieval
- Booking creation
- Booking cancellation
- Check-in status updates
- Row Level Security
- Personal booking management

## Device Features

### Location-Based Check-In

The application uses the device's GPS location to determine the student's distance from the tutoring session venue.

Students can successfully check in when they are within 200 meters of the designated tutoring room.

### Local Notifications

Students can schedule and cancel local notifications for their booked tutoring sessions.

### Profile Photo

Students can personalize their profile by selecting an image, subject to device permissions.

## User Interface Design

TutorHub uses a Sky Blue theme that provides a clean, consistent, and student-friendly interface.

The application includes:

- Custom open-book logo
- Sky Blue primary colors
- Light background
- Rounded cards and buttons
- Consistent typography
- Bottom tab navigation
- User-friendly form layouts
- Responsive mobile interface

## Testing and Validation

### Expo Doctor

```bash
npx expo-doctor
```

Result during deployment preparation:

```text
20/20 checks passed. No issues detected!
```

### TypeScript Validation

```bash
npx tsc --noEmit
```

TypeScript validation completed without reported errors during deployment preparation.

### Automated Testing

```bash
npm test -- --runInBand
```

Automated test results will be documented after final verification.

## Android Deployment

The application uses Expo Application Services (EAS) for Android deployment.

```bash
eas build --platform android --profile preview
```

The preview build generates an installable Android APK.

## Functionality Log

| Functionality | Video Timestamp | Presented By |
|---|---|---|
| Application introduction | Pending | Anna Marie Janiola |
| Application logo and splash screen | Pending | Anna Marie Janiola |
| Registration and login | Pending | Anna Marie Janiola |
| Browse tutoring sessions | Pending | Anna Marie Janiola |
| Search and category filtering | Pending | Anna Marie Janiola |
| Session details | Pending | Anna Marie Janiola |
| Book tutoring sessions | Pending | Anna Marie Janiola |
| View personal bookings | Pending | Anna Marie Janiola |
| Booking conflict detection | Pending | Anna Marie Janiola |
| GPS check-in | Pending | Anna Marie Janiola |
| Reminder notifications | Pending | Anna Marie Janiola |
| Cancel booking | Pending | Anna Marie Janiola |
| User profile | Pending | Anna Marie Janiola |
| Form validation | Pending | Anna Marie Janiola |
| Loading, empty, and error states | Pending | Anna Marie Janiola |
| Testing and verification | Pending | Anna Marie Janiola |
| Performance optimization | Pending | Anna Marie Janiola |
| Android APK demonstration | Pending | Anna Marie Janiola |

## Demo Account

A dedicated demonstration account may be provided to the instructor separately.

## Known Limitations

- Internet connectivity is required for backend operations.
- GPS accuracy depends on the device and surrounding environment.
- Location and notification features require device permissions.
- GPS proximity validation is performed by the application.

## Project Links

- [Android APK Download](https://expo.dev/accounts/annamariejaniola07s-team/projects/anna-marie-janiola/builds/e86bb51d-2663-4d81-93d6-4c91ce0b2dbb)
- Video Demonstration: To be added.

## Developer

**Anna Marie Janiola**

IT313 - Mobile Programming

University of Science and Technology of Southern Philippines

Villanueva Campus