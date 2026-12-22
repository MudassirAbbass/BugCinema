# BugCinema

Interaction replay · by Mudassir Abbas

Use the recording lab to produce a real JSON trace, import it and play, scrub or jump to errors. The display is a normalized viewport with the last twelve clicked target sizes centered at click positions. It is a schematic replay, not video or a DOM reconstruction.

## Embed in your own app

Load recorder.js as a normal script and call BugCinema.begin() after the tester consents. Label safe targets with data-trace, exclude sensitive areas with data-private, use BugCinema.mark('step') for checkpoints and BugCinema.save() to stop and download. The recorder keeps up to 2,000 events in memory, ignores typed values and records error classes and line numbers. Review custom labels and traces before sharing. No transmission by the recorder. The lab throws an intentional error for testing.

## Launch

Use Node.js 24 or newer. No package downloads are required. Extract the folder first. On Windows double-click **Start.cmd**, or run `node server.mjs` from this folder and open [the workspace](http://127.0.0.1:4314). Stop with Ctrl+C. Change the PORT environment variable when launching manually to pick another port.

## Verification and internals

Run `node --test test.mjs`. The suite checks the engine, a real HTTP round trip, local origin controls and storage behavior. The front end is in index.html, style.css and ui.js. The server calls run(input) in engine.mjs. See the sample object in test.mjs for a request. POST /api/run accepts JSON up to 8 MiB, with the X-Session value from the local page. Responses provide a title and project-specific fields.

Responses are retained locally in .data/history.sqlite in plain text. History can open or delete any of the latest 60 saved results. GET /api/history lists results, GET or DELETE /api/history/{id} opens or removes one. Send save=false as a JSON boolean to skip persistence. Keep the data folder private. This single-user tool listens on loopback. Do not expose it through a public tunnel or share the session token.
