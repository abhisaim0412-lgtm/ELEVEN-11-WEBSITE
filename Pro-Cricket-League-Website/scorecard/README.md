# Pro Corporate League — Live Scorecard

A branded scorecard site for **Pro Corporate League**, styled after
procorporateleague.com (navy `#061a44` + gold), that fetches live
tournament data directly from PCL's own API.

## Files

```
pcl-scorecard/
├── index.html         page structure
├── style.css           PCL navy/gold branding
├── config.js            ← edit this to change tournaments / add an API key
├── script.js             fetch + render logic
├── proxy-server.js       optional — only needed if you hit a CORS error
└── README.md
```

## Running it

**Easiest way:** just open `index.html` in a browser. It fetches
directly from:

```
https://procorporateleague.com/pcl_rest/api/v1/pcl/cat/8004
https://procorporateleague.com/pcl_rest/api/v1/pcl/cat/8002
```

These endpoints didn't require an API key when I tested them — they
returned data with a plain `fetch()`. If your manager's key turns out
to be required for other endpoints, put it in `config.js`:

```js
apiKey: "your-key-here",
```

and uncomment the `headers` line in `buildFetchOptions()` inside
`script.js`.

## Adding more tournaments

Open `config.js` and add a line to the `tournaments` array — the id
is just the number at the end of the URL your manager gives you:

```js
{ id: "8004", label: "PCL-10 — #CorporateKaWorldCup (Season 11)" },
{ id: "9001", label: "PCL-12 — New Season" },   // example
```

It'll show up in the dropdown at the top of the page automatically.

## If you see a CORS error

Browsers block a page from fetching another website's API unless
that website explicitly allows it. If the console shows something
like *"blocked by CORS policy"*:

1. Open a terminal in this folder.
2. Run: `node proxy-server.js`
3. Open `http://localhost:8787/index.html` instead of double-clicking the file.
4. In `config.js`, change `baseUrl` to `"/pcl-api/cat/"` (relative,
   so it goes through the proxy instead of hitting PCL directly).

The proxy is a small built-in Node script with no extra installs —
it just relays the request so the browser sees everything as one
origin.

## Notes

- Only the two tournament IDs your manager gave you (`8004`, `8002`)
  are wired up by default — add more any time in `config.js`.
- All the branding (colors, fonts, "Corporate Ka World Cup" tagline)
  is pulled from PCL's own site so it feels like an official company
  tool rather than a generic dashboard.
