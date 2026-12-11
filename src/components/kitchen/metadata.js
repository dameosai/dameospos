/**
 * Kitchen Metadata & Tracking Configuration
 * 
 * Provides centralized SEO metadata, robots directives (index/noindex, follow/nofollow),
 * OpenGraph, Twitter tags, and analytics tracking configurations for Kitchen pages.
 */

// Tracking & Analytics Configuration (Google Tag Manager, Meta Pixel, Analytics)
export const trackingConfig = {
  // Flag to enable or disable tracking scripts / follow tracking
  allowTracking: true,

  // Robots Directives: control search engine crawlers and link tracking
  robots: {
    // Kitchen terminal: private internal terminal -> "donot follow" for tracking
    kitchen: {
      index: false,
      follow: false, // "donot follow"
      nocache: true,
      googleBot: {
        index: false,
        follow: false, // "donot follow" for tracking prevention
        noimageindex: true,
        "max-video-preview": -1,
        "max-image-preview": "none",
        "max-snippet": -1,
      },
    },
  },

  analytics: {
    googleAnalyticsId: process.env.NEXT_PUBLIC_GA_ID || "G-TRACKING-POS",
    metaPixelId: process.env.NEXT_PUBLIC_META_PIXEL_ID || "PIXEL-TRACKING-POS",
    doNotTrackRespect: true, // Honor browser Do-Not-Track (DNT) header
  },
};

/**
 * Helper to construct Next.js App Router Metadata with configurable follow/nofollow
 */
export function createPageMetadata({
  title,
  description,
  follow = false,
  index = false,
  canonicalPath = "/cafe-demo/kitchen/order",
  keywords = ["Kitchen", "KDS", "DameosPOS", "Restaurant", "Orders", "Food Preparation"],
}) {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://DameosPOS-pos.dameosai.com";

  return {
    title: `${title} | DameosPOS Kitchen & Dining`,
    description,
    keywords,
    metadataBase: new URL(baseUrl),
    alternates: {
      canonical: canonicalPath,
    },
    robots: {
      index: index,
      follow: follow, // Controls follow vs donot follow for tracking
      nocache: !index,
      googleBot: {
        index: index,
        follow: follow,
        noimageindex: !index,
      },
    },
    openGraph: {
      title: `${title} | DameosPOS Kitchen`,
      description,
      url: `${baseUrl}${canonicalPath}`,
      siteName: "DameosPOS Kitchen",
      locale: "en_US",
      type: "website",
      images: [
        {
          url: "/og-pos.png",
          width: 1200,
          height: 630,
          alt: "DameosPOS Kitchen Dashboard",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | DameosPOS Kitchen`,
      description,
    },
    other: {
      "tracking:follow": follow ? "follow" : "donot-follow",
      "tracking:category": "restaurant-kitchen",
    },
  };
}

// Pre-configured metadata exports for Kitchen
export const kitchenMetadata = createPageMetadata({
  title: "Kitchen Terminal & Active Orders",
  description: "Real-time kitchen terminal for DameosPOS restaurant. Monitor and manage incoming orders seamlessly.",
  follow: false, // Internal terminal: do not follow for tracking
  index: false,
  canonicalPath: "/cafe-demo/kitchen/order",
});

export const ordersMetadata = createPageMetadata({
  title: "Live Kitchen Orders & Status Management",
  description: "Track and manage active table orders with pending, cooking, delivered states and cancellation control.",
  follow: false, // Internal terminal: do not follow for tracking
  index: false,
  canonicalPath: "/cafe-demo/kitchen/order",
});

export const historyMetadata = createPageMetadata({
  title: "Non-Deletable Order History & Audit Logs",
  description: "Permanent audit log of historical transactions, kitchen agent IDs, and settled table orders.",
  follow: false, // Internal audit: do not follow for tracking
  index: false,
  canonicalPath: "/cafe-demo/kitchen/history",
});

export const notificationsMetadata = createPageMetadata({
  title: "Notifications & System Alerts",
  description: "Complete log of live order status changes, order creation events, cancellations, and table reservations.",
  follow: false, // Internal alerts: do not follow for tracking
  index: false,
  canonicalPath: "/cafe-demo/kitchen/notifications",
});

export const authMetadata = createPageMetadata({
  title: "Kitchen Terminal Authentication & Lock",
  description: "Sign in or unlock the DameosPOS Kitchen terminal with your agent username and security PIN.",
  follow: false, // Internal authentication: do not follow for tracking
  index: false,
  canonicalPath: "/cafe-demo/kitchen/auth/login",
});

export const profileMetadata = createPageMetadata({
  title: "Kitchen Agent Profile",
  description: "View active Kitchen agent identity, assigned terminal, and session details.",
  follow: false, // Internal profile: do not follow for tracking
  index: false,
  canonicalPath: "/cafe-demo/kitchen/profile",
});

export const settingMetadata = createPageMetadata({
  title: "Kitchen Terminal Setting",
  description: "Configure Kitchen security PIN and terminal preferences.",
  follow: false, // Internal setting: do not follow for tracking
  index: false,
  canonicalPath: "/cafe-demo/kitchen/setting",
});
