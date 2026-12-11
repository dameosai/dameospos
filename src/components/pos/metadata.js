/**
 * POS & Reservation Metadata & Tracking Configuration
 * 
 * Provides centralized SEO metadata, robots directives (index/noindex, follow/nofollow),
 * OpenGraph, Twitter tags, and analytics tracking configurations for POS and Reservation pages.
 */

// Tracking & Analytics Configuration (Google Tag Manager, Meta Pixel, Analytics)
export const trackingConfig = {
  // Flag to enable or disable tracking scripts / follow tracking
  allowTracking: true,
  
  // Robots Directives: control search engine crawlers and link tracking
  robots: {
    // POS terminal: private internal terminal -> "donot follow" for tracking
    pos: {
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
    // Reservation portal: public dining reservations -> "follow"
    reservation: {
      index: true,
      follow: true, // "follow" for search engines and referral tracking
      nocache: false,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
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
  canonicalPath = "/cafe-demo/pos/pos",
  keywords = ["POS", "Point of Sale", "Sajiwa", "Restaurant", "Table Reservation", "Food Ordering"],
}) {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://sajiwa-pos.dameosai.com";

  return {
    title: `${title} | Sajiwa POS & Dining`,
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
      title: `${title} | Sajiwa POS`,
      description,
      url: `${baseUrl}${canonicalPath}`,
      siteName: "Sajiwa POS",
      locale: "en_US",
      type: "website",
      images: [
        {
          url: "/og-pos.png",
          width: 1200,
          height: 630,
          alt: "Sajiwa POS Dashboard",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | Sajiwa POS`,
      description,
    },
    other: {
      "tracking:follow": follow ? "follow" : "donot-follow",
      "tracking:category": "restaurant-pos",
    },
  };
}

// Pre-configured metadata exports for POS & Reservation
export const posMetadata = createPageMetadata({
  title: "Product Ordering & Terminal",
  description: "High performance Point-of-Sale terminal for Sajiwa restaurant. Manage product orders, tables, and checkout seamlessly.",
  follow: false, // Internal terminal: do not follow for tracking
  index: false,
  canonicalPath: "/cafe-demo/pos/pos",
});

export const reservationMetadata = createPageMetadata({
  title: "Table Booking & Reservations",
  description: "Real-time table reservation and seating management for Sajiwa healthy dining. Reserve your bowl and table today.",
  follow: true, // Public-facing booking: follow enabled for search indexing
  index: true,
  canonicalPath: "/cafe-demo/pos/reservation",
});

export const historyMetadata = createPageMetadata({
  title: "Non-Deletable Order History & Audit Logs",
  description: "Permanent audit log of historical transactions, POS agent IDs, and settled table orders.",
  follow: false, // Internal audit: do not follow for tracking
  index: false,
  canonicalPath: "/cafe-demo/pos/history",
});

export const ordersMetadata = createPageMetadata({
  title: "Live Kitchen Orders & Status Management",
  description: "Track and manage active table orders with pending, cooking, delivered states and cancellation control.",
  follow: false, // Internal terminal: do not follow for tracking
  index: false,
  canonicalPath: "/cafe-demo/pos/orders",
});

export const notificationsMetadata = createPageMetadata({
  title: "Notifications & System Alerts",
  description: "Complete log of live order status changes, order creation events, cancellations, and table reservations.",
  follow: false, // Internal alerts: do not follow for tracking
  index: false,
  canonicalPath: "/cafe-demo/pos/notifications",
});

export const authMetadata = createPageMetadata({
  title: "POS Terminal Authentication & Lock",
  description: "Sign in or unlock the Sajiwa POS terminal with your agent username and security PIN.",
  follow: false, // Internal authentication: do not follow for tracking
  index: false,
  canonicalPath: "/cafe-demo/pos/auth/login",
});

export const profileMetadata = createPageMetadata({
  title: "POS Agent Profile",
  description: "View active POS agent identity, assigned terminal, and session details.",
  follow: false, // Internal profile: do not follow for tracking
  index: false,
  canonicalPath: "/cafe-demo/pos/profile",
});

export const settingMetadata = createPageMetadata({
  title: "POS Terminal Setting",
  description: "Configure POS security PIN and terminal preferences.",
  follow: false, // Internal setting: do not follow for tracking
  index: false,
  canonicalPath: "/cafe-demo/pos/setting",
});
