// default open-next.config.ts file created by @opennextjs/cloudflare
import { defineCloudflareConfig } from "@opennextjs/cloudflare";
// import r2IncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/r2-incremental-cache";

const config = defineCloudflareConfig({
	// For best results consider enabling R2 caching
	// See https://opennext.js.org/cloudflare/caching for more details
	// incrementalCache: r2IncrementalCache
});

// OpenNext invokes this command to compile the Next.js app. Keeping it
// separate means the project's default `npm run build` can safely generate
// the complete worker and assets bundle without recursively invoking itself.
config.buildCommand = "npm run next-build";

export default config;
