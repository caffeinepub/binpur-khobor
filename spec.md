# Binpur Khobor - P1 Features: Delivery Partner System + Chat Enhancements + Short Video Shop (Reels)

## Current State

- Full auth system (login/signup with math captcha) working
- Home page with referral section, wallet summary, food section preview
- Referral & wallet system fully functional in backend (Motoko)
- Chat system: full text/image/voice DMs between users, admin support chat
- Delivery Dashboard: basic UI with online toggle, hardcoded mock data, no backend integration
- Reels page: static hardcoded reels with like/save buttons, no product tags, no video upload
- Admin panel: SaaS-style with users, orders, delivery partners, settings tabs
- Backend has: UserProfile, Posts, Notifications, AdminSettings, Referral, Wallet, Withdrawal, Chat

## Requested Changes (Diff)

### Add

**Delivery Partner System:**
- Delivery partner registration form (Full Name, Phone, Email, Address, Aadhaar upload, Driving License optional, PAN Card optional, Vehicle Type, Vehicle Number, Bank/UPI)
- Delivery partner login page (mobile + password, no OTP)
- Delivery partner dashboard with: online toggle, assigned orders list, accept/reject, order status updates (Picked Up / Out for Delivery / Delivered), earnings/wallet view, withdrawal history
- Backend: DeliveryPartner record (registration data, approval status, online status), DeliveryOrder (assignment, status tracking), DeliveryWallet (earnings, withdrawals)
- Admin delivery controls: approve/suspend partners, manually assign orders, set commission, view analytics
- Location-based delivery charge: Haversine formula, ₹15 local (Binpur pincodes 721514/721504), ₹30 standard, ₹50 long distance (10-20km override)
- Mock notification system when order placed (FCM-ready)
- Contact visibility: show delivery partner phone only during active delivery, hide after delivered

**Short Video Shop (Reels):**
- Seller video upload (15-60s videos) with product tag
- "Buy Now" button overlay on reel with product info
- Tappable product tags that open product detail/add to cart
- Like / Comment / Share functionality (backed by backend)
- Admin approval required before reel publishing
- Scrollable vertical reels-style feed (already exists, needs enhancement)

**Chat Enhancements:**
- Order-related quick message option (pre-set messages inside order details)
- Chat visible inside order details page
- Admin monitoring tab (already partially exists)
- Notification badge on chat icon (already exists)

### Modify

- DeliveryDashboard.tsx: replace static UI with real backend-connected delivery partner flow
- ReelsPage.tsx: add product tags, buy now button, seller upload UI, admin approval flow
- AdminPage.tsx: add delivery partner management, reels approval, commission settings
- types.ts: add new page types (delivery-register, delivery-login)
- App.tsx: wire new delivery registration/login routes
- TopNavbar.tsx: delivery partner icon already exists, ensure it routes to correct page

### Remove

- Hardcoded mock delivery data from DeliveryDashboard.tsx
- Hardcoded static REELS array from ReelsPage.tsx (replace with backend data)

## Implementation Plan

1. **Backend (Motoko)**: Add DeliveryPartner registration/approval, DeliveryOrder assignment/status, DeliveryWallet, DeliverySettings (commission, charge rules), Reel (video post with product tag, admin approval), ReelInteraction (likes/comments)
2. **Frontend - Delivery Partner Registration**: New page with form, image upload preview, compression, Aadhaar/license/PAN upload
3. **Frontend - Delivery Partner Login**: Simple mobile+password login page
4. **Frontend - Delivery Partner Dashboard**: Full dashboard with online toggle, assigned orders, status updates, earnings/wallet, withdrawal request
5. **Frontend - Enhanced Reels Page**: Backend-connected reels with product tags, buy now overlay, like/comment/share, seller upload modal
6. **Frontend - Admin Delivery Controls**: Approve partners, assign orders, set commission, view analytics
7. **Frontend - Admin Reels Moderation**: Approve/reject reels before publishing
8. **Wire up routing**: delivery-register, delivery-login pages in App.tsx
