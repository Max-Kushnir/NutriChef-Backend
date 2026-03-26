import { createApp } from "./app.js";
import { loadEnv } from "./utils/env.js";

const env = loadEnv();
const app = createApp();

app.listen(env.PORT, () => {
  console.log(`API listening on port ${env.PORT} (${env.NODE_ENV})`);
});
