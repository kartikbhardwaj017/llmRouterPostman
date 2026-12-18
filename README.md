# LLM Router

`coach` is a writing-assistant CLI with three commands: `proofread` (lists issues), `revise` (interactive rewrite with user feedback between rounds), and `score` (multi-criteria + LLM-derived metrics).
Every command goes through `LLMRouter` — your job is to implement it in `starter-nodejs/router/core.js` so the CLI works end-to-end.

```sh
cd starter-nodejs
node main.js proofread sample.txt
node main.js revise sample.txt
node main.js score sample.txt
```
