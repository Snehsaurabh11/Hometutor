import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// No page cache storage: nothing on the site uses timed revalidation.
export default defineCloudflareConfig();
