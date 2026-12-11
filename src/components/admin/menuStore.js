"use client";

export const MENU_CATEGORIES_STORAGE_KEY = "DameosPOS_menu_categories";
export const MENU_PRODUCTS_STORAGE_KEY = "DameosPOS_menu_products";
export const MENU_UPDATED_EVENT = "DameosPOS_menu_updated";

const IMG = {
  wrap: "https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=400&q=80",
  sandwich: "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=400&q=80",
  fries: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=400&q=80",
  loadedFries: "https://images.unsplash.com/photo-1585109649139-366815a0d713?auto=format&fit=crop&w=400&q=80",
  deal: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=400&q=80",
  burger: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=400&q=80",
  paratha: "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?auto=format&fit=crop&w=400&q=80",
  wings: "https://images.unsplash.com/photo-1567620832903-9fc6debc209f?auto=format&fit=crop&w=400&q=80",
  nuggets: "https://images.unsplash.com/photo-1562967914-608f82629710?auto=format&fit=crop&w=400&q=80",
  pizzaClassic: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=400&q=80",
  pizzaSpecial: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=400&q=80",
  pizzaPremium: "https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?auto=format&fit=crop&w=400&q=80",
  pasta: "https://images.unsplash.com/photo-1621996346565-e3d5d6641806?auto=format&fit=crop&w=400&q=80",
  shake: "https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=400&q=80",
  coffee: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=400&q=80",
  tea: "https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=400&q=80",
  juice: "https://images.unsplash.com/photo-1613478223719-2ab802602423?auto=format&fit=crop&w=400&q=80",
  sauce: "https://images.unsplash.com/photo-1472476443507-c7a5948772fc?auto=format&fit=crop&w=400&q=80",
};

export const DEFAULT_MENU_IMAGE = IMG.deal;

export const MENU_ITEM_STATUSES = ["Available", "Last 5 items", "Sold out"];

export const INITIAL_MENU_CATEGORIES = [
  {
    id: "cat-special-deals",
    name: "Special Deals",
    description: "Value combo meals & limited-time bundles",
  },
  {
    id: "cat-burgers",
    name: "Burgers",
    description: "Crispy, grilled, and double-stacked burgers",
  },
  {
    id: "cat-pizza",
    name: "Pizza",
    description: "Classic, special, and premium oven pizzas",
  },
  {
    id: "cat-wraps",
    name: "Wraps",
    description: "Tortilla wraps with grilled & crispy fillings",
  },
  {
    id: "cat-sandwiches",
    name: "Sandwiches",
    description: "Club, tikka, and malai toasted sandwiches",
  },
  {
    id: "cat-paratha-rolls",
    name: "Paratha Rolls",
    description: "Flaky paratha rolls, shawarma & platters",
  },
  {
    id: "cat-pasta",
    name: "Pasta",
    description: "Creamy & baked half/full pasta bowls",
  },
  {
    id: "cat-chicken-bites",
    name: "Chicken Bites",
    description: "Crispy wings, baked wings, and nuggets",
  },
  {
    id: "cat-fries",
    name: "Fries",
    description: "French fries, masala fries & loaded trays",
  },
  {
    id: "cat-shakes-tea",
    name: "Shakes & Tea",
    description: "Ice cream shakes, coffee & hot teas",
  },
  {
    id: "cat-fresh-juices",
    name: "Fresh Juices",
    description: "Seasonal pressed juices & fresh coolers",
  },
  {
    id: "cat-add-on",
    name: "Add-On",
    description: "Dips, cheese slices & extra toppings",
  },
];

export const INITIAL_MENU_PRODUCTS = [
  // SPECIAL DEALS
  {
    id: "ng-deal-1",
    name: "Couple Deal",
    category: "Special Deals",
    price: 1099,
    status: "Available",
    image: IMG.deal,
    description: "Small Pizza, Macaroni Pasta (Half), 2 Glass Cold Drink, 2 Gulab Jamun (Save Rs. 300)",
  },
  {
    id: "ng-deal-2",
    name: "Fahhhhhh Deal",
    category: "Special Deals",
    price: 2999,
    status: "Available",
    image: IMG.pizzaSpecial,
    description: "1 Large Pizza, 5pc Crunchy Wings, Crunchy & Macaroni Pasta (H), 2 Dips, 4 Gulab Jamun, 4 Drinks",
  },
  {
    id: "ng-deal-3",
    name: "Student Deal",
    category: "Special Deals",
    price: 1199,
    status: "Available",
    image: IMG.sandwich,
    description: "Club Sandwich, 2pc Crunchy Wings, Half Fries, 2 Cold Drink, 1 Dip Sauce, 2 Gulab Jamun (3PM-8PM)",
  },
  {
    id: "ng-deal-4",
    name: "Triple Threat",
    category: "Special Deals",
    price: 1899,
    status: "Available",
    image: IMG.pizzaPremium,
    description: "1 Large Pizza (Classic), 3 Glass Cold Drink, 3 Gulab Jamun (Save Rs. 500)",
  },

  // WRAPS
  {
    id: "ng-wrap-1",
    name: "Nova Signature Wrap",
    category: "Wraps",
    price: 649,
    status: "Available",
    image: IMG.wrap,
    description: "House signature grilled chicken wrap with special sauces",
  },
  {
    id: "ng-wrap-2",
    name: "Malai Boti Wrap",
    category: "Wraps",
    price: 549,
    status: "Available",
    image: IMG.wrap,
    description: "Creamy malai boti chunks rolled in warm tortilla",
  },
  {
    id: "ng-wrap-3",
    name: "Arabian Wrap",
    category: "Wraps",
    price: 549,
    status: "Available",
    image: IMG.wrap,
    description: "Middle-eastern spiced chicken wrap with garlic sauce",
  },
  {
    id: "ng-wrap-4",
    name: "Grill Wrap",
    category: "Wraps",
    price: 649,
    status: "Available",
    image: IMG.wrap,
    description: "Char-grilled chicken fillets with crisp lettuce",
  },
  {
    id: "ng-wrap-5",
    name: "Zinger Wrap",
    category: "Wraps",
    price: 549,
    status: "Available",
    image: IMG.wrap,
    description: "Crispy fried zinger strips with mayo and salad",
  },

  // SANDWICHES
  {
    id: "ng-sand-1",
    name: "Nova Signature Sandwich",
    category: "Sandwiches",
    price: 649,
    status: "Available",
    image: IMG.sandwich,
    description: "Triple-layered signature grilled chicken & cheese sandwich",
  },
  {
    id: "ng-sand-2",
    name: "Club Sandwich",
    category: "Sandwiches",
    price: 549,
    status: "Available",
    image: IMG.sandwich,
    description: "Classic toasted club sandwich with chicken, egg & veggies",
  },
  {
    id: "ng-sand-3",
    name: "Grill Sandwich",
    category: "Sandwiches",
    price: 549,
    status: "Available",
    image: IMG.sandwich,
    description: "Grilled chicken breast with herbs and melted cheese",
  },
  {
    id: "ng-sand-4",
    name: "Malai Boti Sandwich",
    category: "Sandwiches",
    price: 549,
    status: "Available",
    image: IMG.sandwich,
    description: "Tender malai boti chicken between toasted bread",
  },
  {
    id: "ng-sand-5",
    name: "Tikka Sandwich",
    category: "Sandwiches",
    price: 549,
    status: "Available",
    image: IMG.sandwich,
    description: "Spiced chicken tikka sandwich with signature sauce",
  },

  // FRIES
  {
    id: "ng-fries-1",
    name: "H French Fries",
    category: "Fries",
    price: 149,
    status: "Available",
    image: IMG.fries,
    description: "Half portion crispy golden French fries",
  },
  {
    id: "ng-fries-2",
    name: "F French Fries",
    category: "Fries",
    price: 299,
    status: "Available",
    image: IMG.fries,
    description: "Full portion crispy golden French fries",
  },
  {
    id: "ng-fries-3",
    name: "Masala Fries",
    category: "Fries",
    price: 329,
    status: "Available",
    image: IMG.fries,
    description: "Spicy chaat-masala seasoned crispy fries",
  },
  {
    id: "ng-fries-4",
    name: "Mayo Fries",
    category: "Fries",
    price: 399,
    status: "Available",
    image: IMG.loadedFries,
    description: "Golden fries topped with creamy garlic mayo",
  },
  {
    id: "ng-fries-5",
    name: "Pizza Fries",
    category: "Fries",
    price: 599,
    status: "Available",
    image: IMG.loadedFries,
    description: "Loaded fries baked with pizza sauce, chicken & mozzarella",
  },
  {
    id: "ng-fries-6",
    name: "Loaded Fries",
    category: "Fries",
    price: 599,
    status: "Available",
    image: IMG.loadedFries,
    description: "Fully loaded fries with sauces, jalapeños & chicken chunks",
  },

  // BURGERS
  {
    id: "ng-burger-1",
    name: "Crummy Yummy Burger",
    category: "Burgers",
    price: 499,
    status: "Available",
    image: IMG.burger,
    description: "Crispy crumbed chicken burger with house sauce",
  },
  {
    id: "ng-burger-2",
    name: "Peri Peri Burger",
    category: "Burgers",
    price: 499,
    status: "Available",
    image: IMG.burger,
    description: "Flame-grilled peri peri chicken burger",
  },
  {
    id: "ng-burger-3",
    name: "Double Decker Burger",
    category: "Burgers",
    price: 649,
    status: "Available",
    image: IMG.burger,
    description: "Double patty stacked burger with cheese",
  },
  {
    id: "ng-burger-4",
    name: "Beef Petty Burger",
    category: "Burgers",
    price: 749,
    status: "Available",
    image: IMG.burger,
    description: "Juicy grilled beef patty with cheddar cheese",
  },
  {
    id: "ng-burger-5",
    name: "Grill Burger",
    category: "Burgers",
    price: 599,
    status: "Available",
    image: IMG.burger,
    description: "Char-grilled chicken fillet burger",
  },
  {
    id: "ng-burger-6",
    name: "Genz Burger",
    category: "Burgers",
    price: 499,
    status: "Available",
    image: IMG.burger,
    description: "Signature Gen-Z style spicy chicken burger",
  },
  {
    id: "ng-burger-7",
    name: "Pizza Burger",
    category: "Burgers",
    price: 549,
    status: "Available",
    image: IMG.burger,
    description: "Pizza-stuffed patty topped with melted mozzarella",
  },
  {
    id: "ng-burger-8",
    name: "Zinger Burger",
    category: "Burgers",
    price: 400,
    status: "Available",
    image: IMG.burger,
    description: "Crunchy fried zinger fillet with lettuce and mayo",
  },
  {
    id: "ng-burger-9",
    name: "Mighty Burger",
    category: "Burgers",
    price: 599,
    status: "Available",
    image: IMG.burger,
    description: "Extra-large mighty chicken burger with double cheese",
  },
  {
    id: "ng-burger-10",
    name: "Tower Burger",
    category: "Burgers",
    price: 549,
    status: "Available",
    image: IMG.burger,
    description: "Tall crispy fillet burger with hash brown & cheese",
  },
  {
    id: "ng-burger-11",
    name: "Petty Burger",
    category: "Burgers",
    price: 299,
    status: "Available",
    image: IMG.burger,
    description: "Classic chicken patty burger",
  },

  // PARATHA ROLLS
  {
    id: "ng-roll-1",
    name: "Zinger Paratha Roll",
    category: "Paratha Rolls",
    price: 399,
    status: "Available",
    image: IMG.paratha,
    description: "Crispy zinger strips wrapped in flaky paratha",
  },
  {
    id: "ng-roll-2",
    name: "Chicken Paratha Roll",
    category: "Paratha Rolls",
    price: 349,
    status: "Available",
    image: IMG.paratha,
    description: "Spiced BBQ chicken rolled in crispy paratha",
  },
  {
    id: "ng-roll-3",
    name: "Arabian Paratha Roll",
    category: "Paratha Rolls",
    price: 349,
    status: "Available",
    image: IMG.paratha,
    description: "Arabian-style chicken with garlic sauce in paratha",
  },
  {
    id: "ng-roll-4",
    name: "Kabab Paratha Roll",
    category: "Paratha Rolls",
    price: 349,
    status: "Available",
    image: IMG.paratha,
    description: "Seekh kabab with chutney & onions in flaky paratha",
  },
  {
    id: "ng-roll-5",
    name: "Pizza Paratha Roll",
    category: "Paratha Rolls",
    price: 399,
    status: "Available",
    image: IMG.paratha,
    description: "Cheesy pizza-style stuffed paratha roll",
  },
  {
    id: "ng-roll-6",
    name: "Chicken Shawarma",
    category: "Paratha Rolls",
    price: 249,
    status: "Available",
    image: IMG.wrap,
    description: "Classic pita chicken shawarma with tahini garlic sauce",
  },
  {
    id: "ng-roll-7",
    name: "Zinger Shawarma",
    category: "Paratha Rolls",
    price: 299,
    status: "Available",
    image: IMG.wrap,
    description: "Crispy zinger chicken shawarma",
  },
  {
    id: "ng-roll-8",
    name: "Malai Shawarma",
    category: "Paratha Rolls",
    price: 299,
    status: "Available",
    image: IMG.wrap,
    description: "Creamy malai boti shawarma",
  },
  {
    id: "ng-roll-9",
    name: "Chicken Shawarma Plater",
    category: "Paratha Rolls",
    price: 699,
    status: "Available",
    image: IMG.paratha,
    description: "Full chicken shawarma platter with pita, fries & dips",
  },

  // CHICKEN BITES
  {
    id: "ng-bite-1",
    name: "Crispy Wings 10pcs",
    category: "Chicken Bites",
    price: 649,
    status: "Available",
    image: IMG.wings,
    description: "10 pieces golden crispy fried wings",
  },
  {
    id: "ng-bite-2",
    name: "Crispy Wings 5pcs",
    category: "Chicken Bites",
    price: 329,
    status: "Available",
    image: IMG.wings,
    description: "5 pieces golden crispy fried wings",
  },
  {
    id: "ng-bite-3",
    name: "Oven Baked Wings 10pcs",
    category: "Chicken Bites",
    price: 649,
    status: "Available",
    image: IMG.wings,
    description: "10 pieces herb-roasted oven baked wings",
  },
  {
    id: "ng-bite-4",
    name: "Oven Baked Wings 5pcs",
    category: "Chicken Bites",
    price: 329,
    status: "Available",
    image: IMG.wings,
    description: "5 pieces herb-roasted oven baked wings",
  },
  {
    id: "ng-bite-5",
    name: "Honey Chilli Wings 10pcs",
    category: "Chicken Bites",
    price: 749,
    status: "Available",
    image: IMG.wings,
    description: "10 pieces glazed in sweet & spicy honey chilli sauce",
  },
  {
    id: "ng-bite-6",
    name: "Nuggets 10pcs",
    category: "Chicken Bites",
    price: 599,
    status: "Available",
    image: IMG.nuggets,
    description: "10 pieces crispy chicken nuggets with dip",
  },
  {
    id: "ng-bite-7",
    name: "Nuggets 5pcs",
    category: "Chicken Bites",
    price: 299,
    status: "Available",
    image: IMG.nuggets,
    description: "5 pieces crispy chicken nuggets",
  },

  // PIZZA CLASSIC FLAVOURS (S: 549 | M: 1249 | L: 1549)
  {
    id: "ng-piz-1",
    name: "Tikka Pizza (S)",
    category: "Pizza",
    price: 549,
    status: "Available",
    image: IMG.pizzaClassic,
    description: "Classic Flavour • S: 549 | M: 1249 | L: 1549",
  },
  {
    id: "ng-piz-2",
    name: "Fajita Pizza (S)",
    category: "Pizza",
    price: 549,
    status: "Available",
    image: IMG.pizzaClassic,
    description: "Classic Flavour • S: 549 | M: 1249 | L: 1549",
  },
  {
    id: "ng-piz-3",
    name: "B.B.Q Pizza (S)",
    category: "Pizza",
    price: 549,
    status: "Available",
    image: IMG.pizzaClassic,
    description: "Classic Flavour • S: 549 | M: 1249 | L: 1549",
  },
  {
    id: "ng-piz-4",
    name: "Achari Pizza (S)",
    category: "Pizza",
    price: 549,
    status: "Available",
    image: IMG.pizzaClassic,
    description: "Classic Flavour • S: 549 | M: 1249 | L: 1549",
  },
  {
    id: "ng-piz-5",
    name: "Peri Peri Pizza (S)",
    category: "Pizza",
    price: 549,
    status: "Available",
    image: IMG.pizzaClassic,
    description: "Classic Flavour • S: 549 | M: 1249 | L: 1549",
  },
  {
    id: "ng-piz-6",
    name: "Cheese Lover Pizza (S)",
    category: "Pizza",
    price: 549,
    status: "Available",
    image: IMG.pizzaClassic,
    description: "Classic Flavour • S: 549 | M: 1249 | L: 1549",
  },
  {
    id: "ng-piz-7",
    name: "Veggie Lover Pizza (S)",
    category: "Pizza",
    price: 549,
    status: "Available",
    image: IMG.pizzaClassic,
    description: "Classic Flavour • S: 549 | M: 1249 | L: 1549",
  },

  // PIZZA SPECIAL FLAVOURS
  {
    id: "ng-piz-8",
    name: "Supreme Pizza (S)",
    category: "Pizza",
    price: 599,
    status: "Available",
    image: IMG.pizzaSpecial,
    description: "Special Flavour • S: 599 | M: 1399 | L: 1699",
  },
  {
    id: "ng-piz-9",
    name: "Malai Boti Pizza (S)",
    category: "Pizza",
    price: 599,
    status: "Available",
    image: IMG.pizzaSpecial,
    description: "Special Flavour • S: 599 | M: 1399 | L: 1699",
  },
  {
    id: "ng-piz-10",
    name: "Pepperoni Pizza (S)",
    category: "Pizza",
    price: 599,
    status: "Available",
    image: IMG.pizzaSpecial,
    description: "Special Flavour • S: 599 | M: 1399 | L: 1699",
  },
  {
    id: "ng-piz-11",
    name: "Bihari Kabab Pizza (S)",
    category: "Pizza",
    price: 649,
    status: "Available",
    image: IMG.pizzaSpecial,
    description: "Special Flavour • S: 649 | M: 1549 | L: 1849",
  },
  {
    id: "ng-piz-12",
    name: "Kabab Crust Pizza (S)",
    category: "Pizza",
    price: 649,
    status: "Available",
    image: IMG.pizzaSpecial,
    description: "Special Flavour • S: 649 | M: 1549 | L: 1849",
  },
  {
    id: "ng-piz-13",
    name: "Kabab Crown Pizza (S)",
    category: "Pizza",
    price: 649,
    status: "Available",
    image: IMG.pizzaSpecial,
    description: "Special Flavour • S: 649 | M: 1549 | L: 1849",
  },
  {
    id: "ng-piz-14",
    name: "Cheese Crust Pizza (S)",
    category: "Pizza",
    price: 649,
    status: "Available",
    image: IMG.pizzaSpecial,
    description: "Special Flavour • S: 649 | M: 1549 | L: 1849",
  },

  // PIZZA PREMIUM FLAVOURS
  {
    id: "ng-piz-15",
    name: "Nova Signature Pizza (S)",
    category: "Pizza",
    price: 749,
    status: "Available",
    image: IMG.pizzaPremium,
    description: "Premium Flavour • S: 749 | M: 1849 | L: 2249",
  },
  {
    id: "ng-piz-16",
    name: "Cheesy Crown Pizza (S)",
    category: "Pizza",
    price: 749,
    status: "Available",
    image: IMG.pizzaPremium,
    description: "Premium Flavour • S: 749 | M: 1849 | L: 2249",
  },
  {
    id: "ng-piz-17",
    name: "Double Decker Pizza (S)",
    category: "Pizza",
    price: 749,
    status: "Available",
    image: IMG.pizzaPremium,
    description: "Premium Flavour • S: 749 | M: 1849 | L: 2249",
  },
  {
    id: "ng-piz-18",
    name: "Lazania Pizza (S)",
    category: "Pizza",
    price: 749,
    status: "Available",
    image: IMG.pizzaPremium,
    description: "Premium Flavour • S: 749 | M: 1849 | L: 2249",
  },
  {
    id: "ng-piz-19",
    name: "Malai Donor Pizza (S)",
    category: "Pizza",
    price: 749,
    status: "Available",
    image: IMG.pizzaPremium,
    description: "Premium Flavour • S: 749 | M: 1849 | L: 2249",
  },
  {
    id: "ng-piz-20",
    name: "Chicken Crust Pizza (S)",
    category: "Pizza",
    price: 749,
    status: "Available",
    image: IMG.pizzaPremium,
    description: "Premium Flavour • S: 749 | M: 1849 | L: 2249",
  },

  // PASTA (Half & Full)
  {
    id: "ng-pasta-1",
    name: "Chicken Crunchy Pasta (H)",
    category: "Pasta",
    price: 349,
    status: "Available",
    image: IMG.pasta,
    description: "Half portion • Full: Rs. 649",
  },
  {
    id: "ng-pasta-2",
    name: "Chicken Crunchy Pasta (F)",
    category: "Pasta",
    price: 649,
    status: "Available",
    image: IMG.pasta,
    description: "Full portion creamy baked crunchy pasta",
  },
  {
    id: "ng-pasta-3",
    name: "Chicken Macaroni Pasta (H)",
    category: "Pasta",
    price: 349,
    status: "Available",
    image: IMG.pasta,
    description: "Half portion • Full: Rs. 649",
  },
  {
    id: "ng-pasta-4",
    name: "Chicken Macaroni Pasta (F)",
    category: "Pasta",
    price: 649,
    status: "Available",
    image: IMG.pasta,
    description: "Full portion chicken macaroni pasta",
  },
  {
    id: "ng-pasta-5",
    name: "Chicken Creamy Pasta (H)",
    category: "Pasta",
    price: 349,
    status: "Available",
    image: IMG.pasta,
    description: "Half portion • Full: Rs. 649",
  },
  {
    id: "ng-pasta-6",
    name: "Chicken Creamy Pasta (F)",
    category: "Pasta",
    price: 649,
    status: "Available",
    image: IMG.pasta,
    description: "Full portion rich creamy chicken pasta",
  },
  {
    id: "ng-pasta-7",
    name: "Alfredo Pasta (H)",
    category: "Pasta",
    price: 349,
    status: "Available",
    image: IMG.pasta,
    description: "Half portion • Full: Rs. 749",
  },
  {
    id: "ng-pasta-8",
    name: "Alfredo Pasta (F)",
    category: "Pasta",
    price: 749,
    status: "Available",
    image: IMG.pasta,
    description: "Full portion classic chicken Alfredo fettuccine",
  },

  // ICE CREAM SHAKES, COFFEE & TEA
  {
    id: "ng-shake-1",
    name: "Chocolate Ice Cream Shake",
    category: "Shakes & Tea",
    price: 400,
    status: "Available",
    image: IMG.shake,
    description: "Rich chocolate ice cream shake",
  },
  {
    id: "ng-shake-2",
    name: "Catberry Chocolate Shake",
    category: "Shakes & Tea",
    price: 400,
    status: "Available",
    image: IMG.shake,
    description: "Cadbury chocolate blended ice cream shake",
  },
  {
    id: "ng-shake-3",
    name: "Strawberry Ice Cream Shake",
    category: "Shakes & Tea",
    price: 400,
    status: "Available",
    image: IMG.shake,
    description: "Strawberry ice cream thick shake",
  },
  {
    id: "ng-shake-4",
    name: "Vanilla Shake",
    category: "Shakes & Tea",
    price: 400,
    status: "Available",
    image: IMG.shake,
    description: "Classic vanilla bean ice cream shake",
  },
  {
    id: "ng-shake-5",
    name: "Mango Ice Cream Shake",
    category: "Shakes & Tea",
    price: 400,
    status: "Available",
    image: IMG.shake,
    description: "Sweet mango ice cream shake",
  },
  {
    id: "ng-shake-6",
    name: "Cold Coffee",
    category: "Shakes & Tea",
    price: 300,
    status: "Available",
    image: IMG.coffee,
    description: "Chilled blended iced coffee",
  },
  {
    id: "ng-shake-7",
    name: "Black Coffee",
    category: "Shakes & Tea",
    price: 150,
    status: "Available",
    image: IMG.coffee,
    description: "Freshly brewed hot black coffee",
  },
  {
    id: "ng-shake-8",
    name: "Black Tea",
    category: "Shakes & Tea",
    price: 150,
    status: "Available",
    image: IMG.tea,
    description: "Hot brewed black tea",
  },
  {
    id: "ng-shake-9",
    name: "Green Tea",
    category: "Shakes & Tea",
    price: 100,
    status: "Available",
    image: IMG.tea,
    description: "Refreshing hot green tea",
  },
  {
    id: "ng-shake-10",
    name: "Kashmiri Tea",
    category: "Shakes & Tea",
    price: 200,
    status: "Available",
    image: IMG.tea,
    description: "Traditional pink Kashmiri chai topped with pistachios",
  },

  // SHAKES (Regular)
  {
    id: "ng-shake-11",
    name: "Apple Shake",
    category: "Shakes & Tea",
    price: 250,
    status: "Available",
    image: IMG.shake,
    description: "Fresh chilled apple milk shake",
  },
  {
    id: "ng-shake-12",
    name: "Banana Shake",
    category: "Shakes & Tea",
    price: 250,
    status: "Available",
    image: IMG.shake,
    description: "Creamy fresh banana shake",
  },
  {
    id: "ng-shake-13",
    name: "Strawberry Shake",
    category: "Shakes & Tea",
    price: 300,
    status: "Available",
    image: IMG.shake,
    description: "Fresh strawberry milk shake",
  },
  {
    id: "ng-shake-14",
    name: "Mango Shake",
    category: "Shakes & Tea",
    price: 300,
    status: "Available",
    image: IMG.shake,
    description: "Fresh seasonal mango shake",
  },
  {
    id: "ng-shake-15",
    name: "Oreo Shake",
    category: "Shakes & Tea",
    price: 300,
    status: "Available",
    image: IMG.shake,
    description: "Crunchy Oreo cookie blended shake",
  },
  {
    id: "ng-shake-16",
    name: "Kit Kat Shake",
    category: "Shakes & Tea",
    price: 300,
    status: "Available",
    image: IMG.shake,
    description: "Kit Kat wafer chocolate shake",
  },
  {
    id: "ng-shake-17",
    name: "Peach Shake",
    category: "Shakes & Tea",
    price: 250,
    status: "Available",
    image: IMG.shake,
    description: "Fresh peach milk shake",
  },
  {
    id: "ng-shake-18",
    name: "Pina Colada",
    category: "Shakes & Tea",
    price: 250,
    status: "Available",
    image: IMG.shake,
    description: "Pineapple & coconut creamy mocktail",
  },
  {
    id: "ng-shake-19",
    name: "Khajur Shake",
    category: "Shakes & Tea",
    price: 250,
    status: "Available",
    image: IMG.shake,
    description: "Sweet dates milk shake",
  },
  {
    id: "ng-shake-20",
    name: "Khuya Khajur Shake",
    category: "Shakes & Tea",
    price: 300,
    status: "Available",
    image: IMG.shake,
    description: "Rich khoya & dates special shake",
  },
  {
    id: "ng-shake-21",
    name: "Banana Khajur",
    category: "Shakes & Tea",
    price: 300,
    status: "Available",
    image: IMG.shake,
    description: "Energy-packed banana & dates shake",
  },

  // FRESH JUICES
  {
    id: "ng-juice-1",
    name: "Apple Juice",
    category: "Fresh Juices",
    price: 200,
    status: "Available",
    image: IMG.juice,
    description: "Freshly pressed apple juice",
  },
  {
    id: "ng-juice-2",
    name: "Strawberry Juice",
    category: "Fresh Juices",
    price: 250,
    status: "Available",
    image: IMG.juice,
    description: "Fresh strawberry juice",
  },
  {
    id: "ng-juice-3",
    name: "Mango Juice",
    category: "Fresh Juices",
    price: 200,
    status: "Available",
    image: IMG.juice,
    description: "Fresh mango juice",
  },
  {
    id: "ng-juice-4",
    name: "Pineapple Juice",
    category: "Fresh Juices",
    price: 250,
    status: "Available",
    image: IMG.juice,
    description: "Fresh tropical pineapple juice",
  },
  {
    id: "ng-juice-5",
    name: "Qinno Juice",
    category: "Fresh Juices",
    price: 200,
    status: "Available",
    image: IMG.juice,
    description: "Freshly squeezed kinnow orange juice",
  },
  {
    id: "ng-juice-6",
    name: "Musambi Juice",
    category: "Fresh Juices",
    price: 200,
    status: "Available",
    image: IMG.juice,
    description: "Fresh sweet lime juice",
  },
  {
    id: "ng-juice-7",
    name: "Grapes Juice",
    category: "Fresh Juices",
    price: 250,
    status: "Available",
    image: IMG.juice,
    description: "Fresh black & green grape juice",
  },
  {
    id: "ng-juice-8",
    name: "Peach Juice",
    category: "Fresh Juices",
    price: 200,
    status: "Available",
    image: IMG.juice,
    description: "Fresh peach juice",
  },
  {
    id: "ng-juice-9",
    name: "Blueberry Juice",
    category: "Fresh Juices",
    price: 200,
    status: "Available",
    image: IMG.juice,
    description: "Chilled blueberry juice",
  },
  {
    id: "ng-juice-10",
    name: "Mint Margarita",
    category: "Fresh Juices",
    price: 200,
    status: "Available",
    image: IMG.juice,
    description: "Refreshing mint, lemon & soda cooler",
  },
  {
    id: "ng-juice-11",
    name: "Lemanate",
    category: "Fresh Juices",
    price: 200,
    status: "Available",
    image: IMG.juice,
    description: "Classic chilled lemonade",
  },
  {
    id: "ng-juice-12",
    name: "Fresh Lime",
    category: "Fresh Juices",
    price: 200,
    status: "Available",
    image: IMG.juice,
    description: "Zesty fresh lime soda",
  },
  {
    id: "ng-juice-13",
    name: "Red Anaar",
    category: "Fresh Juices",
    price: 650,
    status: "Available",
    image: IMG.juice,
    description: "100% pure fresh red pomegranate juice",
  },
  {
    id: "ng-juice-14",
    name: "White Anaar",
    category: "Fresh Juices",
    price: 850,
    status: "Available",
    image: IMG.juice,
    description: "100% pure fresh Kandahari white pomegranate juice",
  },

  // ADD-ON & EXTRA TOPPING
  {
    id: "ng-add-1",
    name: "Cheese Slice",
    category: "Add-On",
    price: 89,
    status: "Available",
    image: IMG.sauce,
    description: "Single cheddar cheese slice add-on",
  },
  {
    id: "ng-add-2",
    name: "Special Sauce",
    category: "Add-On",
    price: 59,
    status: "Available",
    image: IMG.sauce,
    description: "Nova Grill signature dip sauce",
  },
  {
    id: "ng-add-3",
    name: "Diamond Sauce",
    category: "Add-On",
    price: 59,
    status: "Available",
    image: IMG.sauce,
    description: "Creamy diamond dip sauce",
  },
  {
    id: "ng-add-4",
    name: "Taterd Sauce",
    category: "Add-On",
    price: 59,
    status: "Available",
    image: IMG.sauce,
    description: "Tangy tartar dip sauce",
  },
  {
    id: "ng-add-5",
    name: "Extra Cheese Topping (S)",
    category: "Add-On",
    price: 99,
    status: "Available",
    image: IMG.sauce,
    description: "Extra mozzarella cheese • S: 99 | M: 149 | L: 199",
  },
  {
    id: "ng-add-6",
    name: "Extra Chicken Topping (S)",
    category: "Add-On",
    price: 99,
    status: "Available",
    image: IMG.nuggets,
    description: "Extra seasoned chicken • S: 99 | M: 149 | L: 199",
  },
];

function notifyMenuChanged() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(MENU_UPDATED_EVENT));
}

export function getStoredCategories() {
  if (typeof window === "undefined") return INITIAL_MENU_CATEGORIES;
  try {
    const raw = localStorage.getItem(MENU_CATEGORIES_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(
        MENU_CATEGORIES_STORAGE_KEY,
        JSON.stringify(INITIAL_MENU_CATEGORIES)
      );
      return INITIAL_MENU_CATEGORIES;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      localStorage.setItem(
        MENU_CATEGORIES_STORAGE_KEY,
        JSON.stringify(INITIAL_MENU_CATEGORIES)
      );
      return INITIAL_MENU_CATEGORIES;
    }
    return parsed;
  } catch {
    return INITIAL_MENU_CATEGORIES;
  }
}

export function saveStoredCategories(categories) {
  if (typeof window === "undefined") return;
  localStorage.setItem(MENU_CATEGORIES_STORAGE_KEY, JSON.stringify(categories));
  notifyMenuChanged();
}

export function getStoredProducts() {
  if (typeof window === "undefined") return INITIAL_MENU_PRODUCTS;
  try {
    const raw = localStorage.getItem(MENU_PRODUCTS_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(
        MENU_PRODUCTS_STORAGE_KEY,
        JSON.stringify(INITIAL_MENU_PRODUCTS)
      );
      return INITIAL_MENU_PRODUCTS;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      localStorage.setItem(
        MENU_PRODUCTS_STORAGE_KEY,
        JSON.stringify(INITIAL_MENU_PRODUCTS)
      );
      return INITIAL_MENU_PRODUCTS;
    }
    return parsed;
  } catch {
    return INITIAL_MENU_PRODUCTS;
  }
}

export function saveStoredProducts(products) {
  if (typeof window === "undefined") return;
  localStorage.setItem(MENU_PRODUCTS_STORAGE_KEY, JSON.stringify(products));
  notifyMenuChanged();
}

export function createStoredCategory({ name, description = "" }) {
  const cleanName = String(name || "").trim();
  const cleanDescription = String(description || "").trim();
  if (!cleanName) {
    return { ok: false, error: "Category name is required." };
  }

  const categories = getStoredCategories();
  const duplicate = categories.some(
    (c) => c.name.trim().toLowerCase() === cleanName.toLowerCase()
  );
  if (duplicate) {
    return { ok: false, error: `Category "${cleanName}" already exists.` };
  }

  const slug =
    cleanName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "category";
  const suffix = Date.now().toString(36).slice(-4);
  const category = {
    id: `cat-${slug}-${suffix}`,
    name: cleanName,
    description: cleanDescription,
  };

  saveStoredCategories([...categories, category]);
  return { ok: true, category };
}

export function updateStoredCategory(categoryId, { name, description = "" }) {
  const cleanName = String(name || "").trim();
  const cleanDescription = String(description || "").trim();
  if (!cleanName) {
    return { ok: false, error: "Category name is required." };
  }

  const categories = getStoredCategories();
  const target = categories.find((c) => c.id === categoryId);
  if (!target) {
    return { ok: false, error: "Category not found." };
  }

  const duplicate = categories.some(
    (c) =>
      c.id !== categoryId &&
      c.name.trim().toLowerCase() === cleanName.toLowerCase()
  );
  if (duplicate) {
    return { ok: false, error: `Category "${cleanName}" already exists.` };
  }

  const oldName = target.name;
  let updatedCategory = null;
  const nextCategories = categories.map((cat) => {
    if (cat.id !== categoryId) return cat;
    updatedCategory = {
      ...cat,
      name: cleanName,
      description: cleanDescription,
    };
    return updatedCategory;
  });

  if (oldName !== cleanName) {
    const products = getStoredProducts();
    const nextProducts = products.map((product) =>
      product.category === oldName
        ? { ...product, category: cleanName }
        : product
    );
    localStorage.setItem(
      MENU_PRODUCTS_STORAGE_KEY,
      JSON.stringify(nextProducts)
    );
  }

  saveStoredCategories(nextCategories);
  return { ok: true, category: updatedCategory, oldName };
}

export function deleteStoredCategory(
  categoryId,
  { deleteProducts = true, fallbackCategory = "" } = {}
) {
  const categories = getStoredCategories();
  const target = categories.find((c) => c.id === categoryId);
  if (!target) {
    return { ok: false, error: "Category not found." };
  }

  const nextCategories = categories.filter((c) => c.id !== categoryId);
  const products = getStoredProducts();
  let nextProducts = products;

  if (deleteProducts) {
    nextProducts = products.filter((p) => p.category !== target.name);
  } else if (fallbackCategory) {
    nextProducts = products.map((p) =>
      p.category === target.name ? { ...p, category: fallbackCategory } : p
    );
  }

  if (typeof window !== "undefined") {
    localStorage.setItem(
      MENU_PRODUCTS_STORAGE_KEY,
      JSON.stringify(nextProducts)
    );
  }
  saveStoredCategories(nextCategories);
  return { ok: true, category: target };
}

export function createStoredProduct({
  name,
  category,
  price,
  status = "Available",
  description = "",
  image = "",
}) {
  const cleanName = String(name || "").trim();
  const cleanCategory = String(category || "").trim();
  const numericPrice = Number(price);

  if (!cleanName) {
    return { ok: false, error: "Dish name is required." };
  }
  if (!cleanCategory) {
    return { ok: false, error: "Category is required." };
  }
  if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
    return { ok: false, error: "Please enter a valid price greater than 0." };
  }

  const products = getStoredProducts();
  const product = {
    id: `item-${Date.now().toString(36)}-${Math.random()
      .toString(36)
      .slice(2, 6)}`,
    name: cleanName,
    category: cleanCategory,
    price: Math.round(numericPrice),
    status: MENU_ITEM_STATUSES.includes(status) ? status : "Available",
    description: String(description || "").trim(),
    image: String(image || "").trim() || DEFAULT_MENU_IMAGE,
  };

  saveStoredProducts([product, ...products]);
  return { ok: true, product };
}

export function updateStoredProduct(productId, updatedFields) {
  const products = getStoredProducts();
  const target = products.find((p) => p.id === productId);
  if (!target) {
    return { ok: false, error: "Menu item not found." };
  }

  const cleanName = String(updatedFields.name ?? target.name).trim();
  const cleanCategory = String(
    updatedFields.category ?? target.category
  ).trim();
  const numericPrice = Number(updatedFields.price ?? target.price);

  if (!cleanName) {
    return { ok: false, error: "Dish name is required." };
  }
  if (!cleanCategory) {
    return { ok: false, error: "Category is required." };
  }
  if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
    return { ok: false, error: "Please enter a valid price greater than 0." };
  }

  let updatedProduct = null;
  const nextProducts = products.map((product) => {
    if (product.id !== productId) return product;
    updatedProduct = {
      ...product,
      name: cleanName,
      category: cleanCategory,
      price: Math.round(numericPrice),
      status: MENU_ITEM_STATUSES.includes(updatedFields.status)
        ? updatedFields.status
        : product.status,
      description: String(
        updatedFields.description ?? product.description ?? ""
      ).trim(),
      image:
        String(updatedFields.image ?? product.image ?? "").trim() ||
        DEFAULT_MENU_IMAGE,
    };
    return updatedProduct;
  });

  saveStoredProducts(nextProducts);
  return { ok: true, product: updatedProduct };
}

export function deleteStoredProduct(productId) {
  const products = getStoredProducts();
  const nextProducts = products.filter((p) => p.id !== productId);
  saveStoredProducts(nextProducts);
  return nextProducts;
}
