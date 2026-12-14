// Site-wide feature switches.

/**
 * The print shop (/print). While false it is hidden from the public: no navigation or footer
 * links, no pre-rendered pages, not in sitemap.xml or llms.txt, and /print URLs return the 404
 * page to visitors. Signed-in admins can still open /print to preview it, and the admin print
 * orders and settings pages keep working. Set to true to launch it.
 */
export const PRINT_SHOP_PUBLIC = false;
