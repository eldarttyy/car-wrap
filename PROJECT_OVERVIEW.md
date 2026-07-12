# No PainT Wraps — Project Overview

## Project Summary

No PainT Wraps is an online storefront for vinyl vehicle wraps and window tint/ceramic coating services, built for a business that sells precision-cut wrap film and installation-adjacent services for cars, trucks, SUVs, vans, and motorcycles. The site lets a shopper pick their exact vehicle, preview it in different wrap colors and finishes before buying anything, browse a proprietary catalog as well as listings from outside retailers, and manage an account with orders, saved addresses, and order tracking. It's aimed at everyday car owners shopping for a wrap or tint job, not at a wrap shop's internal operations — there is no installer- or admin-facing tooling.

## Current State

This is a functioning prototype/MVP with real, working infrastructure underneath a mock content layer. Authentication, accounts, a database, and checkout-adjacent order/cart records are wired to a genuine production-grade database — this is not a static demo. However, the actual products, prices, reviews, and marketing copy are all sample data bundled into the app rather than pulled from a live product catalog or payment processor. In plain terms: an account can be created and signed into for real, a cart and orders can be created and inspected for real, but the "buy" flows for external retailer products send the shopper off-site to complete a purchase, and there is currently no payment-processor integration for products sold directly on the site. The application is deployed to a cloud hosting platform with a real hosted database, so it is live and reachable, but it should be understood as a working showcase/foundation rather than a revenue-generating storefront with genuine inventory and payments.

## Full Feature List

**Vehicle-first shopping experience.** The centerpiece of the homepage is a step-by-step vehicle picker: a shopper selects their vehicle's make, then model, then year, and is shown wrap options that match. Once a vehicle is chosen, the shopper can preview it wrapped in any color from a curated palette, or pick an arbitrary custom color, and see a photorealistic before/after comparison slider showing their actual vehicle photo recolored to that shade. This recoloring is done live in the browser using a custom image-processing routine that analyzes a vehicle photo's body-panel shading and remaps it to the chosen color while preserving highlights and shadows, so the preview looks like a real paint/wrap job rather than a flat color overlay. This exists to solve the single biggest hesitation in wrap shopping — not knowing what your own car will actually look like in a given color — before the shopper ever adds anything to a cart.

**Vehicle-type explorer.** A newer, complementary way to browse: instead of searching by make/model, a shopper can browse by vehicle category (sedan, SUV, truck, motorcycle, MPV/minivan, and similar groupings), see popular models within that category, and get a similar wrapped-preview experience. This was added most recently, alongside a full rebrand of the site's name and identity.

**Catalog browsing and search.** There is a home catalog grid showcasing the store's own wrap products, plus a dedicated search experience that lets a shopper search across both wraps and window tint film by color, finish, brand, or tint darkness. Search results can be compared side-by-side across multiple outside sellers, showing each seller's price for the same or equivalent product, with a "compare prices" view and deep links out to each retailer's own site to complete the purchase there. Prices shown are dated with a "last verified" timestamp so it's transparent that they're not live-synced.

**Shop Wraps (outside-retailer explorer).** A separate section lets a shopper browse wrap film listings sourced from real third-party retailers (well-known wrap/vinyl brands and marketplaces), with an in-app "picks" system — a lightweight saved-items drawer, distinct from the main cart, for shortlisting outside-retailer products a shopper is comparing before clicking through to buy.

**Tint & ceramic coating information hub.** A dedicated page walks a shopper through window tint technology choices (dyed, carbon, and ceramic film), legal tint darkness considerations, and multi-year ceramic paint-protection service packages, functioning as an educational/lead-generation page for services rather than a cart-based purchase flow.

**Shopping cart.** A conventional cart holds line items (product, chosen color/finish variant, quantity) and persists it — for a signed-in shopper it's stored against their account in the database, and there's a local-storage fallback path so a cart isn't lost for a shopper who isn't logged in.

**Account system.** Shoppers can create an account with an email and password, or sign in with a Google account. Email/password signups go through an email-verification step (a verification link is generated and, since no real email-sending service is wired up yet, is currently printed to the server log rather than actually emailed — a placeholder for a future email provider). There's also a full forgot-password / reset-password flow using the same kind of time-limited, single-use token. Signed-in shoppers get an account dashboard covering: an overview/summary tile view, a profile page for editing personal details, a saved-addresses manager (add, edit, remove, set a default shipping address), and an orders section.

**Order history and tracking.** The orders section lists a shopper's past orders and lets them drill into any single order to see its line items, current status (processing, shipped, out for delivery, delivered, or cancelled), a shipping-address snapshot taken at the time the order was placed, and a visual timeline of tracking events (e.g., "picked up," "arrived at facility") if a carrier tracking number is attached. Nothing currently creates real orders from a live checkout — the data model and viewing UI are fully built, but the piece that turns a completed purchase into an order record isn't connected to a payment processor yet.

**Internationalization (English/Russian).** The entire interface — including product names, color names, marketing copy, and review text — can be toggled between English and Russian via a language switcher. This is a genuine content-translation layer, not just a UI-label translation: even catalog color names and customer review text have Russian counterparts.

**Light/dark theme.** A theme toggle switches the whole interface between light and dark visual modes, respecting the shopper's system preference by default.

**Trust and social-proof elements.** The homepage includes a customer testimonial/social-proof carousel, star ratings and review counts on products, and a reviews section on individual product pages, all currently backed by sample review content rather than a live reviews service.

**Accessibility touches.** There's a "skip to content" link for keyboard/screen-reader users, ARIA labeling and live-region announcements on the interactive vehicle configurator (announcing step changes), and an accessibility-focused testing addon wired into the component-development environment.

## Architecture Overview (Conceptual)

The application is a single unified web app that renders pages on the server and hands off interactivity to the browser only where needed (for things like the live color-recoloring preview, the cart drawer, and the step-by-step configurator). There is no separate backend service to talk to over a network — server-side logic lives in the same codebase as the pages themselves and runs as part of rendering a page or handling a form submission.

Underneath, there's a real relational database that stores everything account-related: user records, linked Google sign-ins, password-reset/verification tokens, saved addresses, shopping carts and their line items, and orders with their line items and tracking-event history. This part of the system is fully real infrastructure, not sample data.

Sitting alongside that database layer is a deliberately separated "content and catalog" layer that is currently backed entirely by bundled sample data files rather than external services — think of it as a set of clearly labeled swap points. There's one swap point for the product catalog itself (currently sample wrap/tint products with prices, images, and fitment rules), one for general site content like the hero banner and testimonials, one for customer reviews, one for search, and one for the "outside retailer" product feed used by the price-comparison and Shop Wraps features. Each of these is written against a defined contract describing what a real backend would need to provide (for example, "a real product catalog service must be able to list products, fetch one by its identifier, and list featured items"), so that connecting to a real e-commerce platform, headless CMS, or search service later means writing one new implementation of that contract rather than rewriting the pages that use it.

Authentication is handled by a dedicated identity layer that supports two ways of signing in — a traditional email/password flow (with passwords stored as one-way hashes, never in plain text) and "Sign in with Google." A lightweight gatekeeper checks every request to an account-related page and redirects signed-out visitors to log in, while carefully allowing the login/signup/password-reset pages themselves to stay reachable without being signed in. Session information is packaged into a signed token the browser holds, rather than requiring a database lookup on every single request, which keeps account pages fast.

The visual design system is built from a shared library of small reusable interface pieces (buttons, form fields, badges, color swatches, sliders, drawers, and so on) that are developed and visually tested in isolation from the rest of the app, which is how consistency is maintained across the many different sections (homepage, search, shop-wraps, tint/ceramic, account) without each one reinventing its own buttons and inputs.

## What's Been Done So Far

The project began as a scaffolded starter application and was built out in a small number of large passes rather than many incremental commits, suggesting rapid, focused build sessions rather than long-running iterative development. The first substantive milestone established the core commerce experience — the product catalog, cart, vehicle configurator, and general site structure. A second large pass ("3.0") appears to have significantly expanded the feature set to roughly its current shape: search, the outside-retailer comparison shopping experience, the tint/ceramic hub, account pages, and the bilingual/theming layer.

After that foundational build, the project moved from a purely local/demo setup toward something deployable: the database was switched from a simple file-based local database to a proper hosted relational database suited for a real cloud deployment, which is the point at which the project became genuinely deployable to the public internet rather than only runnable on one developer's machine.

Following that infrastructure change, a security issue was identified and fixed in the signup flow: it was previously possible for someone to "claim" an account that had already been created via Google sign-in by signing up with a password using that same email address, which would have amounted to an account-takeover vulnerability. The fix ensures that signup only ever creates a brand-new account, and any email address that's already associated with an existing account — however that account originated — is rejected at signup, with password-recovery-via-email as the sanctioned path for a Google-only account holder who wants to add a password later.

Most recently, the homepage was adjusted twice in quick succession — first to hide a "Shop wraps" promotional call-to-action from the hero section, then to relabel the homepage's main catalog section heading — followed by a larger change that rebranded the entire site to its current name and identity and introduced the vehicle-type/category explorer as a new browsing path alongside the existing make/model/year configurator.

## Known Gaps or Incomplete Work

There is no live payment processing. Nothing in the codebase currently connects a completed cart to a real payment provider, so while carts and even order records can exist in the database, there is no working "pay and place an order" pathway for products sold directly by the site. The order-tracking and order-history features are fully built on the viewing side but have no real trigger that creates an order from an actual purchase yet.

Real transactional email is not connected. Verification and password-reset emails are not actually being sent anywhere — the links they'd contain are logged to the server console during development as a stand-in, with an explicit note in the code that this is a placeholder for a proper email-sending service.

The product catalog, site marketing content, customer reviews, and search results are all sample/mock data bundled directly into the app rather than pulled from a live product-management system, content system, or reviews platform, even though each of those areas is intentionally built with a clean swap-in point for a real service. Similarly, prices for outside-retailer listings are static, dated snapshots rather than continuously live prices — the interface is honest about this by showing when prices were last checked.

Two homepage sections — a "shop by category" grid and a "shop by color" wall of swatches — exist as fully built components but are currently switched off in the code with explicit placeholder markers noting they're meant to be turned back on later, suggesting a deliberate, temporary simplification of the homepage rather than abandoned work.

The vehicle-type explorer's underlying sample data currently reuses a small set of generic body-style photos (a generic car, SUV, truck, van, motorcycle image) as stand-ins for every specific make and model in that browsing path, with an explicit note in the code that each row should eventually get its own real stock and wrapped photo pair — visually distinctive vehicles like something as different-looking as a sports car currently borrow the closest generic photo rather than having a dedicated one.

The account system currently supports only two sign-in methods (email/password and Google); no other social sign-in options, two-factor authentication, or account deletion/data-export flows are present.

## Key Decisions and Tradeoffs

The clearest architectural theme across the project is a deliberate separation between "real infrastructure" and "swappable content," made explicit through documented interfaces for each external-facing concern (product catalog, site content, reviews, search, outside-retailer feed). The tradeoff accepted here is that, right now, none of the storefront's actual product/content data is real or live — everything a shopper browses is sample data — in exchange for a codebase where plugging in a real e-commerce platform, headless CMS, or search provider later shouldn't require touching the pages and components shoppers interact with, only writing a new data-source implementation behind each existing interface.

For identity, the decision to support both password-based accounts and Google sign-in, with automatic linking when the same email address is used for both, trades a small amount of complexity (a user record's password field being genuinely optional, representing "hasn't set a password yet" for Google-only accounts) for a smoother experience where a shopper isn't forced to remember which method they originally used. That same design is what created the account-takeover risk that was later found and fixed — a good illustration of a real security lesson baked into the current signup logic, where any pre-existing account for an email address, regardless of how it was created, now blocks a new signup rather than silently attaching a password to it.

Session handling was deliberately built around a signed token carried by the browser rather than a server-side session lookup on every request, favoring page-load speed and simpler infrastructure at hosting time over the ability to instantly invalidate a specific signed-in session from the server side.

The decision to build a from-scratch, in-browser color-recoloring engine (rather than, say, relying on pre-rendered images for every color/vehicle combination, or on a third-party visualization service) trades implementation complexity for something that scales to an arbitrary custom color choice and works entirely client-side without needing a rendering service or a combinatorial explosion of pre-made images — one real photo and one "mask" per vehicle, plus any number of colors, rather than one photo per vehicle-per-color.

Choosing to send outside-retailer purchases off-site to the retailer's own page, rather than trying to process those purchases within the app, reflects a realistic acknowledgment that the site is acting as a discovery/comparison layer for third-party inventory it doesn't control or fulfill — a legitimate and common pattern for a comparison-shopping experience, distinct from the site's own first-party wrap products, which are architected (via the catalog swap point) to eventually support a real, direct checkout.

## Dependencies and Integrations

**Hosted relational database.** All account, address, cart, and order data lives in a real hosted PostgreSQL-compatible database, chosen specifically to support deployment on a modern cloud hosting platform rather than a simple local file-based database used earlier in development.

**Google Sign-In.** The site integrates with Google's identity platform to let a shopper sign in with their existing Google account instead of creating a new password, requiring a registered application and credentials on Google's developer console side.

**Cloud hosting platform.** The application is configured and deployed for a mainstream, Next.js-native cloud hosting platform, which handles building and serving the site to the public internet.

**Third-party retailer catalogs (data-only, not a live API).** The Shop Wraps and price-comparison features reference several real, named outside vinyl-wrap and film retailers/marketplaces, along with allowances for pulling in real product photography hosted on a couple of major e-commerce image hosts. These are currently static reference data rather than a live, continuously synced integration with those retailers' own systems.

**No payment processor is currently integrated.** This is a notable absence rather than a dependency — worth calling out explicitly since it's the main blocker between the current prototype and a site that could process real, first-party purchases.

**No transactional email service is currently integrated.** Also a notable absence — verification and password-reset emails are stubbed out to server-console logging rather than sent through a real email-delivery service.

**Component-development and visual-testing tooling.** The interface's shared building blocks (buttons, swatches, sliders, and so on) are developed and visually verified in an isolated component-workshop environment with built-in accessibility checks, separate from the main application — this is a development-time tool, not something the deployed site depends on.
