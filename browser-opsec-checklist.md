# Browser Extension OPSEC Checklist

## 1. Scrub and retire the current listing

- [ ] Log in to the Chrome Web Store Developer Dashboard.
- [ ] Switch the account to Non-trader and delete the physical address.
- [ ] Unpublish the extension.
- [ ] Create a dedicated Google account for `sub0x` using a domain email (for example, `support@testudo.vip`).
- [ ] Repackage and publish the extension under the new account to generate a new Extension ID.

## 2. Remove scraped copies and search caches

- [ ] Search Google for your exact street address in quotes alongside `"Testudo"` or `"sub0x"`.
- [ ] Check the old Extension ID on `chrome-stats.com`, `crx4chrome.com`, and `web.archive.org`.
- [ ] Email `support@chrome-stats.com` to request immediate removal if personal details appear.
- [ ] Use Google's Results about you tool (`myactivity.google.com/results-about-you`) to delist search results showing your home address or phone number.

## 3. Audit the extension package and code

- [ ] Check `manifest.json` to confirm the `author` field does not contain your legal name or personal email.
- [ ] Disable source maps in the production build so local file paths do not leak into bundled JavaScript.
- [ ] Check `git log` in any public repository to confirm commits use a pseudonymous name and a `noreply` email address.

## 4. Check the connected domain and privacy policy

- [ ] Run a WHOIS lookup on `testudo.vip` to confirm domain privacy protection is active.
- [ ] Review the hosted privacy policy page and remove any legal name, home address, or personal email.
- [ ] Replace removed details with the project name and a dedicated support email.
