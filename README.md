# Message Jam

A sample inbox you can open in a browser. It started as a Canva Code page. This repository is the standalone copy: the Canva editor scripts are gone, and the inbox behavior lives in `app.js`.

The conversations are sample data. Replies you type are added to the open thread in this browser session. Nothing is sent to iMessage, WhatsApp, or any other service.

## Run

Open `index.html` in a browser, or serve the folder:

```bash
python -m http.server 8080
```

Then visit `http://localhost:8080`.

## License

MIT. See [LICENSE](LICENSE).
