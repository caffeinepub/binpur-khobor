# Binpur Khobor — Step 1: Login/Signup/Home

## Current State
New project. No existing source files. A village-style HD hero image has been generated at `/assets/generated/binpur-village-hero.dim_1200x800.jpg`.

## Requested Changes (Diff)

### Add
- **Authentication screens** (Login, Signup, Forgot Password) — full-page, mobile-first forms
- **Math captcha** on Login and Signup (e.g., "What is 4 + 8?") — frontend-generated, validated client-side before submission
- **Home page** — premium design with village hero banner, app branding, feature navigation cards
- **Real backend** — Motoko actor storing user accounts, hashed passwords (text), sessions (token map), and hardcoded admin account
- **Admin hardcoded** — phone: `891871916`, email: `dearbinpur2.0@gmail.com`, role: admin, golden verified badge
- **Admin auto-follow** — every new user registration auto-follows the admin; admin cannot be unfollowed
- **Golden verified badge** — shown next to admin username everywhere
- **Auth state** — app checks login state on load; unauthenticated users land on Login screen
- **Logout** — clears session, redirects to Login

### Modify
- Nothing (new project)

### Remove
- Any "Get Started" / splash screen (do not build one)

## Implementation Plan

### Backend (Motoko)
- User record: `{ id, phone, email, passwordHash, name, role, createdAt, following: [UserId] }`
- Admin seeded at init with hardcoded credentials
- `register(phone/email, password, name)` — creates user, auto-adds admin to following list
- `login(identifier, password)` → returns session token
- `logout(token)` → invalidates token
- `getMe(token)` → returns current user profile
- `resetPasswordRequest(identifier)` → returns a reset code (stored in state, no email since email is disabled)
- `resetPassword(code, newPassword)` → updates password
- `isAdmin(userId)` → bool check

### Frontend
- **Route guard**: if no session token in localStorage → show Login screen
- **Login page**: identifier (phone/email) + password + math captcha + "Forgot Password" link
- **Signup page**: name + phone + email + password + confirm password + math captcha
- **Forgot Password page**: enter identifier → get reset code shown on screen → enter code + new password
- **Home page**: 
  - Village hero banner with dark overlay, "Dear Binpur" heading, subtitle
  - Top bar: search (Flipkart style), notification icon, orders icon, delivery partner icon, 3-dot menu (Become Seller, Refer & Earn)
  - Feature category cards: Shopping, Grocery, Food Delivery, Social Feed
  - Stories row placeholder (UI only, no data yet)
  - Bottom navigation: Home, Reels, Create (+), Orders, Profile
- All icons: Lucide React (professional, no emoji)
- Design: mobile-first max-width 430px centered, dark/premium color scheme, clean typography
