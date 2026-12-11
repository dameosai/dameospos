/**
 * Admin Dashboard Metadata & Tracking Configuration
 *
 * Provides centralized SEO metadata, robots directives (index/noindex, follow/nofollow),
 * OpenGraph, Twitter tags, and analytics tracking configurations for Admin pages.
 */

export const trackingConfig = {
  allowTracking: false,

  robots: {
    admin: {
      index: false,
      follow: false,
      nocache: true,
      googleBot: {
        index: false,
        follow: false,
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
    doNotTrackRespect: true,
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
  canonicalPath = "/cafe-demo/admin/dashboard",
  keywords = ["Admin", "Dashboard", "DameosPOS", "POS", "Restaurant Operations"],
}) {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://DameosPOS-pos.dameosai.com";

  return {
    title: `${title} | DameosPOS Admin`,
    description,
    keywords,
    metadataBase: new URL(baseUrl),
    alternates: {
      canonical: canonicalPath,
    },
    robots: {
      index,
      follow,
      nocache: !index,
      googleBot: {
        index,
        follow,
        noimageindex: !index,
      },
    },
    openGraph: {
      title: `${title} | DameosPOS Admin`,
      description,
      url: `${baseUrl}${canonicalPath}`,
      siteName: "DameosPOS Admin",
      locale: "en_US",
      type: "website",
      images: [
        {
          url: "/og-pos.png",
          width: 1200,
          height: 630,
          alt: "DameosPOS Admin Dashboard",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | DameosPOS Admin`,
      description,
    },
    other: {
      "tracking:follow": follow ? "follow" : "donot-follow",
      "tracking:category": "restaurant-admin",
    },
  };
}

export const adminMetadata = createPageMetadata({
  title: "Admin Operations Portal",
  description: "Centralized administrative overview for DameosPOS restaurant revenue, orders, floor tables, and menu catalog.",
  follow: false,
  index: false,
  canonicalPath: "/cafe-demo/admin",
});

export const dashboardMetadata = createPageMetadata({
  title: "Admin Dashboard & Operations Overview",
  description: "Real-time administrative dashboard for DameosPOS restaurant operations, live orders, dining floor availability, and menu categories.",
  follow: false,
  index: false,
  canonicalPath: "/cafe-demo/admin/dashboard",
});

export const employeesMetadata = createPageMetadata({
  title: "Employees Management",
  description: "Manage Admin, POS, and Kitchen employee profiles, roles, terminal permissions, and active account status.",
  follow: false,
  index: false,
  canonicalPath: "/cafe-demo/admin/employees",
});

export const menuMetadata = createPageMetadata({
  title: "Menu & Category Management",
  description: "Manage restaurant menu categories, dishes, pricing, descriptions, and item availability synced with POS.",
  follow: false,
  index: false,
  canonicalPath: "/cafe-demo/admin/menu",
});

export const userMetadata = createPageMetadata({
  title: "User Management",
  description: "Manage registered user accounts with User role access and active account status.",
  follow: false,
  index: false,
  canonicalPath: "/cafe-demo/admin/user",
});
