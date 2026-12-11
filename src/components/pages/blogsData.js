export const BLOG_POSTS = [
  {
    slug: "how-modern-pos-reduces-kitchen-ticket-delays",
    title: "How a Modern POS & KDS Cuts Kitchen Ticket Delays by 40%",
    category: "Operations",
    date: "December 8, 2026",
    readTime: "4 min read",
    author: "DameosPOS Editorial Team",
    excerpt:
      "Connecting front-of-house ordering directly to your Kitchen Display System eliminates handwritten tickets and speeds up table turns.",
    content: [
      "During peak dinner service, even a two-minute delay between order entry and kitchen prep can create bottlenecks across the entire dining room.",
      "With DameosPOS, every order placed at the counter or tableside is routed instantaneously to the Kitchen Display System (KDS) with clear course sequencing and modifier highlights.",
      "Chefs can mark items as preparing or ready in one tap, automatically notifying servers and updating floor table status in real time.",
    ],
  },
  {
    slug: "managing-multi-outlet-restaurant-analytics-in-pkr",
    title: "Managing Multi-Outlet Restaurant Analytics in PKR",
    category: "Analytics",
    date: "December 3, 2026",
    readTime: "5 min read",
    author: "DameosAI Product Team",
    excerpt:
      "Track daily revenue, shift performance, and top-selling menu items across all your cafe and restaurant branches from one dashboard.",
    content: [
      "Growing hospitality brands need visibility into every outlet without waiting for end-of-week spreadsheets.",
      "DameosPOS unifies live sales, category breakdowns, and staff shift summaries in PKR so owners can spot high-margin items and peak hours immediately.",
      "Immutable audit history ensures every void, discount, and refund is logged with full accountability.",
    ],
  },
  {
    slug: "floor-plan-and-table-reservation-best-practices",
    title: "Floor Plan & Table Reservation Best Practices for Busy Cafes",
    category: "Guest Experience",
    date: "November 25, 2026",
    readTime: "3 min read",
    author: "DameosPOS Editorial Team",
    excerpt:
      "Use live table status indicators and reservation linking to seat guests faster and maximize dining room capacity.",
    content: [
      "A well-organized floor plan helps hosts and servers see at a glance which tables are available, occupied, or reserved.",
      "In DameosPOS, reservations link directly to the POS order screen so servers can open a tab for arriving guests in seconds.",
      "Combining reservation timing with live kitchen prep status keeps wait times predictable and guests happy.",
    ],
  },
];

export function getBlogBySlug(slug) {
  return BLOG_POSTS.find((post) => post.slug === slug) || null;
}
