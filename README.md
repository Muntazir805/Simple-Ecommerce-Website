# Simple E-Commerce Website Assignment

A beginner-friendly e-commerce assignment built with HTML, CSS, Bootstrap 5, JavaScript ES modules, Firebase Authentication, Cloud Firestore and Cloudinary.

## Features
- Admin: dashboard, category CRUD, product CRUD, customer list, order list/status update.
- User: signup, login, Google login, forgot password, categories, products, cart, checkout with Cash on Delivery, order history.
- Stripe: frontend-only "Coming Soon" option. No Stripe backend or payment processing is included.

## Setup
1. Create a Firebase project and enable **Email/Password** and **Google** sign-in in Authentication.
2. Create a Firestore database.
3. Open `shared/firebase-config.js` and replace the placeholder Firebase settings.
4. Open `shared/config.js` and add your Cloudinary cloud name and unsigned upload preset.
5. Serve the folder using VS Code Live Server. Do not open HTML files directly with `file://`.
6. Register a user from the website. In Firestore, open `users/{that-user-uid}` and manually add the field `role` with value `admin` to make that account the admin.
7. Open `Admin/index.html` to access the admin panel.

## Firestore collections
- `users`
- `Category`
- `Products`
- `Orders`

## Existing field names retained
Categories: `categoryName`, `categoryKey`, `createdAt`

Products: `productName`, `productPrice`, `productDescription`, `productCategory`, `productCategoryKey`, `productImageUrl`, `createdAt`

Users: `name`, `email`, `contactNo`, `imageUrl`, `createdAt`, optional `role`

Orders: `userId`, `customerName`, `email`, `contactNo`, `address`, `items`, `subtotal`, `deliveryCharges`, `total`, `paymentMethod`, `status`, `createdAt`

## Important notes
- Passwords are never saved in Firestore. Firebase Authentication manages them.
- Cloudinary unsigned uploads are suitable for a simple assignment/demo. For a production application, use a secure upload setup.
- Stripe is only shown as a future payment option. It does not accept or process payments.
- Firestore rules below are a simple starting point for this assignment, not a complete production security design.
