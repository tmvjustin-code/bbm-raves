BBM RAVES – PRIVATE TEST WEBSITE

STATUS
- Mobile-friendly BBM Raves site.
- Server-side password gate for all pages except the login page.
- Password: bbm704!
- Password is not included in public HTML/JavaScript. The server verifies a salted PBKDF2 hash.
- Successful login creates an HttpOnly, Secure, SameSite=Strict session cookie (12 hours).
- Logout button included.
- Test-only: no real payments are processed; no tickets are issued yet.

DEPLOYMENT TARGET
Cloudflare Pages (Functions middleware included).
Upload/deploy the project with Cloudflare Pages Functions enabled. Do not upload only the contents of /public; the /functions folder and _routes.json are required for password protection.
Recommended deployment: connect this folder/repository to Cloudflare Pages or deploy using Wrangler:
  npx wrangler pages deploy public --project-name bbm-raves-tester
Keep the `functions` folder and `_routes.json` at the project root for Pages Functions. If deploying from a phone, use a GitHub repository connected to Cloudflare Pages; direct drag-and-drop static upload may omit server-side Functions and would NOT be password protected.

PAYMENT CONNECTION (later)
Edit only public/config.js and add public checkout URLs:
  donationUrl: "YOUR_PUBLIC_PAYPAL_DONATION_OR_CHECKOUT_LINK"
  ticketCheckoutUrl: "YOUR_TICKET_PROVIDER_CHECKOUT_URL"
These are public checkout links, not account credentials. Do not put bank login, IBAN account access, PayPal password, API secret, or private keys in this file.
Your bank account is linked privately inside the PayPal/payment provider dashboard. Visitors do not see your bank details.
A real ticket shop needs ticket inventory, order records, confirmation emails, ticket/QR generation and entry validation; this starter currently provides the website and link slots, not those backend ticket functions.

BEFORE PUBLIC LAUNCH
1. Fill in the real legal operator details and contact address in Impressum.
2. Write a real privacy policy for the selected hosting/payment services.
3. Identify the actual donation recipient and written agreement; publish transparent money flow before accepting donations.
4. Set event date, venue, ticket categories, quantity, fees, terms, cancellation/refund policy and age requirements.
5. Clarify who is legally the event organizer and payment recipient.
6. Have the legal/tax setup checked. A private organizer is not automatically entitled to issue donation receipts.

SECURITY NOTES
- The password gate is server-side; do not deploy as a static-only website.
- Anyone you give the shared tester password to can pass the gate. Share it only with trusted testers.
- The session lasts 12 hours; testers can log out manually.
- For public launch, remove the shared test gate or replace it with individual accounts/access controls.
