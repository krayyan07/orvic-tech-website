# Orvic Tech Website

A separate design copy of the Orvic Tech agency site with a scroll-driven screen well and curved product reel. The concept uses Orvic Tech’s existing project artwork, content, and planner.

## Run locally

Run `docker compose up --build -d --wait` and open [the local concept](http://127.0.0.1:4391). Set `CONCEPT_PORT` to choose another local port. Run `docker compose logs -f web` to see server output and `docker compose down` to stop it. Compose stores concept inquiries in the independent `orvic-website-concept_inquiries` volume.

## Public testing preview

Build the local web and PHP images first, then run `docker compose -f compose.staging.yaml up -d --wait`. The staging app has its own inquiry volume. Read the temporary HTTPS address from `docker compose -f compose.staging.yaml logs tunnel`. The address requires the host, Docker and tunnel to stay online and can change when the tunnel restarts.

## Develop on the host

Use Node.js 24 and PHP 8.4. Start the inquiry backend on loopback with `php -S 127.0.0.1:8081 -t backend/public`. In another terminal, run `npm ci` and `npm run dev`. For a production preview of the frontend, run `npm run build` and `npm start`. Compose runs both services together.

## Inquiries

The website forwards `POST /api/inquiries` to the private PHP service. PHP validates the contact details, service choices and project reference, applies rate limits and writes each accepted inquiry as a private JSON record before confirming delivery. `ORVIC_INQUIRY_ORIGIN` sets the backend address for the website. Compose supplies it automatically. Set `ORVIC_INQUIRY_DIR` on the PHP service to a persistent, private directory outside the web root on the deployment host. Local development defaults to `private/inquiries` (excluded from Git). The form confirms submission after the write succeeds. Configure storage backups and an operational process for checking incoming inquiries before opening a public site. An ephemeral filesystem is unsuitable for live leads.

## Sav Live

From your website entry in Sav Live, obtain its public widget key, register the site's allowed origin, and enable its inbox. Set `NEXT_PUBLIC_SAV_LIVE_ORIGIN` to the Sav Live origin that serves `/widget.js` and `NEXT_PUBLIC_SAV_LIVE_WIDGET_KEY` to that site's public widget key before building. The widget supplies its own chat launcher. The direct agency contact form is available independently.

## Verification

Run `npm test`, `npm run build` and `npm run typecheck`. With the concept preview running, run `python tests/concept_scroll.py` to check the new scroll sequences, navigation, and the inquiry dialog in Microsoft Edge. Build the test image with `docker build -f backend/Dockerfile -t orvic-inquiries-test .`, then run `npm run test:php` to exercise submissions in a disposable PHP container with temporary storage.
