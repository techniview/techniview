import { cp, mkdir, rm } from "node:fs/promises";

const assets = new URL("../public/monaco/", import.meta.url);
const source = new URL("../node_modules/monaco-editor/min/vs/", import.meta.url);
await mkdir(assets, { recursive: true });
const destination = new URL("vs/", assets);
await rm(destination, { recursive: true, force: true });
await cp(source, destination, { recursive: true });
