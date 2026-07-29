# Slot-Booking-Application-Assignment-1
The Slot Booking App helps to close the loop. POs or Delivery Schedules can be flipped to a Shipment within the Shipment Collaboration app. The announced shipments can then automatically be integrated to the Slot Booking app where a consignee can appoint a suitable slot for the shipment.
## Features

- View available booking slots for the next 3 days
- User authentication (Login/Register)
- Book available slots
- Cancel bookings
- User dashboard to view booking history
- Prevent double booking
- Responsive design for desktop and mobile
- Real-time slot availability updates
- Secure data storage

## Services

The application supports booking for:

- Senior Wellness Program
- Mobility Assessment
- Physiotherapy Session
- Yoga & Fitness Program
- Health Consultation

## Tech Stack

### Frontend
- React.js
- HTML5
- CSS3
- JavaScript
- Bootstrap / Tailwind CSS

### Backend
- Node.js
- Express.js

### Database
- MongoDB

### Authentication
- JWT (JSON Web Token)
- Password Hashing (bcrypt)

## Project Structure

```
slot-booking-app/
│
├── client/
│   ├── src/
│   ├── public/
│   └── package.json
│
├── server/
│   ├── controllers/
│   ├── routes/
│   ├── models/
│   ├── middleware/
│   ├── config/
│   └── server.js
│
├── README.md
└── package.json
```

## Installation

### Clone Repository

```bash
git clone https://github.com/yourusername/slot-booking-app.git
```

### Install Dependencies

Backend

```bash
cd server
npm install
```

Frontend

```bash
cd client
npm install
```

## Environment Variables

Create a `.env` file inside the server folder.

```
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

## Run the Project

Start Backend

```bash
npm start
```

Start Frontend

```bash
npm run dev
```

The application will run on:

- Frontend: http://localhost:5173
- Backend: http://localhost:5000

## User Workflow

1. Register or log in.
2. Browse available slots for the next three days.
3. Select a service.
4. Choose an available time slot.
5. Confirm booking.
6. View booking details on the dashboard.
7. Cancel booking if required.

## Dashboard

Users can:

- View booked slots
- Check booking status
- Cancel bookings
- View booking history

## Future Enhancements

- Email notifications
- SMS reminders
- Online payment integration
- Admin dashboard
- Calendar integration
- QR code for booking confirmation
- Waitlist feature

## Screens

- Home Page
- Login/Register
- Available Slots
- Booking Confirmation
- User Dashboard
- Profile Page

## Security

- JWT Authentication
- Password Encryption
- Protected Routes
- Input Validation
- Duplicate Booking Prevention

## License

This project is developed for educational and internship purposes.
