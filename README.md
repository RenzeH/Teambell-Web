<p align="center"><img src="assets/teambell.png" width="80" alt="Teambell"></p>

<h1 align="center">Teambell</h1>

<p align="center">Calls from your website, answered by your whole company.</p>

<p align="center"><a href="https://juyue.tw/en/products/call">Product page</a> · <a href="https://juyue.tw/en/contact">Contact</a></p>

**English** · [繁體中文](README.zh-TW.md) · [日本語](README.ja.md) · [Français](README.fr.md)

<img src="assets/teambell-hero.jpg" alt="An incoming Teambell call on a Mac, next to an iPhone">

A visitor clicks once and talks to your company from the browser. Nothing to dial, nothing to install. Your team answers on Mac or iPhone.

This repository holds the code that runs in your visitors’ browsers, published so you can see exactly what it does. The server, apps and console are not included.

## Quick start

Add one line to your page, with your own site key:

```html
<script src="https://call.juyue.tw/widget.js" data-site-key="pk_your_site_key" async></script>
```

Load the script from the address above; there is nothing to host. Teambell is not open for sign-up yet, so site keys will be available once the apps are released.

### Options

| Attribute | Required | Description |
|---|---|---|
| `data-site-key` | Yes | Your site key |
| `data-label` | No | Text on the call button |

## What happens on a call

1. The page loads the button’s style settings and shows the button. The call window does not load, and the microphone is not requested.
2. The visitor clicks, and the call window opens.
3. They enter a name and phone number, then start the call.
4. Your Macs and iPhones ring. If nobody answers, the visitor can leave a message.

## Privacy and security

- Audio travels through a relay, so neither side sees the other’s IP address.
- If calls are recorded, the visitor is told before the call starts.
- Site keys are public by design. Browsers only open the call window on websites you have registered.
- Sign-in, permissions and rate limits are enforced on the server. Checks in this code only help people fill in the form.

Found a vulnerability? Please read [SECURITY.md](SECURITY.md).

## Files

| File | Purpose |
|---|---|
| [`widget.js`](public/widget.js) | Call button, and opening the call window |
| [`embed.js`](public/embed.js) | Call window: details, calls and messages |
| [`embed.css`](public/embed.css) | Call window styles |
| [`recorder-worklet.js`](public/recorder-worklet.js) | Voice message recording |

## License

Source available under the [Business Source License 1.1](LICENSE). In short:

- **You can** read, study, modify and test it, and use it with Teambell on your own company’s websites.
- **You cannot** use it for another calling service, sell it, or include it in something you provide to others.
- Each version becomes available under the MIT License four years after it is published.

The LICENSE file is what applies. For a commercial license, write to [services@juyue.tw](mailto:services@juyue.tw). The Teambell name and logo belong to JUYUE, LLC and are not covered by the license.

© 2026 JUYUE, LLC
