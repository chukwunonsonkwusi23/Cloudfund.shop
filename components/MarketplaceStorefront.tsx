"use client";

import AddIcon from "@mui/icons-material/Add";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import CategoryOutlinedIcon from "@mui/icons-material/CategoryOutlined";
import CheckroomOutlinedIcon from "@mui/icons-material/CheckroomOutlined";
import ChairOutlinedIcon from "@mui/icons-material/ChairOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import DevicesOtherOutlinedIcon from "@mui/icons-material/DevicesOtherOutlined";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import FavoriteIcon from "@mui/icons-material/Favorite";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import HomeOutlinedIcon from "@mui/icons-material/HomeOutlined";
import LocalGroceryStoreOutlinedIcon from "@mui/icons-material/LocalGroceryStoreOutlined";
import MenuBookOutlinedIcon from "@mui/icons-material/MenuBookOutlined";
import PaymentOutlinedIcon from "@mui/icons-material/PaymentOutlined";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import RemoveIcon from "@mui/icons-material/Remove";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import ShoppingBagOutlinedIcon from "@mui/icons-material/ShoppingBagOutlined";
import SportsBasketballOutlinedIcon from "@mui/icons-material/SportsBasketballOutlined";
import StorefrontOutlinedIcon from "@mui/icons-material/StorefrontOutlined";
import SupportAgentOutlinedIcon from "@mui/icons-material/SupportAgentOutlined";
import VerifiedUserOutlinedIcon from "@mui/icons-material/VerifiedUserOutlined";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Container,
  Badge,
  Drawer,
  FormControl,
  IconButton,
  MenuItem,
  Select,
  Snackbar,
  Skeleton,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import MainLayouts from "../layouts/MainLayouts";
import { MARKETPLACE_CATEGORIES } from "@/lib/marketplace-categories";
import { getAllProducts, MarketProduct } from "../src/lib/supabase-marketplace";
import ValueProposition from "./ValueProposition";

type CartLine = {
  product: MarketProduct;
  quantity: number;
};

const currency = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
});

const productDetailsHref = (productId: string) =>
  `/marketplace/products/${encodeURIComponent(productId)}`;

const HERO_CATEGORY_IMAGES = [
  { src: "/Categories/electronics.jpg", label: "Electronics" },
  { src: "/Categories/women clothing.jpg", label: "Fashion" },
  { src: "/Categories/groceries.jpg", label: "Groceries" },
  { src: "/Categories/furniture.jpg", label: "Home & furniture" },
];
const CATEGORY_IMAGES: Record<string, string> = {
  Accessories: "/Categories/Accessories.jpg",
  "Women's Clothing": "/Categories/women clothing.jpg",
  "Men's Clothing": "/Categories/men clothing.jpg",
  Appliances: "/Categories/appliance.jpg",
  "Beauty and Health": "/Categories/beauty and health.jpg",
  Electronics: "/Categories/electronics.jpg",
  Furniture: "/Categories/furniture.jpg",
  Sports: "/Categories/sport.jpg",
  Books: "/Categories/book.jpg",
  Groceries: "/Categories/groceries.jpg",
};

function getCategoryIcon(categoryName: string) {
  const name = categoryName.toLowerCase();
  if (name.includes("cloth") || name.includes("fashion") || name.includes("wear")) return <CheckroomOutlinedIcon />;
  if (name.includes("furniture") || name.includes("home")) return <ChairOutlinedIcon />;
  if (name.includes("grocery") || name.includes("food")) return <LocalGroceryStoreOutlinedIcon />;
  if (name.includes("book")) return <MenuBookOutlinedIcon />;
  if (name.includes("sport")) return <SportsBasketballOutlinedIcon />;
  if (name.includes("electronic") || name.includes("appliance") || name.includes("accessor")) return <DevicesOtherOutlinedIcon />;
  return <CategoryOutlinedIcon />;
}

function getDisplayCategory(product: MarketProduct) {
  if (
    product.category.trim().toLowerCase() === "accessories" &&
    /\blaptop\b/i.test(product.name)
  ) {
    return "Electronics";
  }
  return product.category;
}

export default function MarketplaceStorefront() {
  const pathname = usePathname();
  const isFullCatalog = pathname === "/marketplace";
  const [products, setProducts] = useState<MarketProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All products");
  const [sort, setSort] = useState("featured");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [cart, setCart] = useState<CartLine[]>([]);
  const [cartLoaded, setCartLoaded] = useState(false);
  const [likedProducts, setLikedProducts] = useState<string[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [cartNotice, setCartNotice] = useState("");
  const [checkoutName, setCheckoutName] = useState("");
  const [checkoutEmail, setCheckoutEmail] = useState("");
  const [checkoutPhone, setCheckoutPhone] = useState("");
  const [checkoutAddress, setCheckoutAddress] = useState("");
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [checkoutError, setCheckoutError] = useState("");
  useEffect(() => {
    let active = true;
    getAllProducts()
      .then((items) => {
        if (active) setProducts(items);
      })
      .catch((loadError) => {
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Products could not be loaded. Please try again."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
  
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setSearch(params.get("q") ?? "");
    if (params.get("openCart") === "1") {
      setCartOpen(true);
      params.delete("openCart");
      const query = params.toString();
      window.history.replaceState(
        window.history.state,
        "",
        `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`
      );
    }

    const updateSearch = (event: Event) => {
      const query = (event as CustomEvent<unknown>).detail;
      if (typeof query === "string") setSearch(query);
    };
    window.addEventListener("cloudfund-search", updateSearch);
    return () => window.removeEventListener("cloudfund-search", updateSearch);
  }, []);

  useEffect(() => {
    const openCart = () => setCartOpen(true);
    window.addEventListener("cloudfund-open-cart", openCart);
    return () => window.removeEventListener("cloudfund-open-cart", openCart);
  }, []);

  useEffect(() => {
    try {
      const storedCart = window.localStorage.getItem("cloudfund-cart");
      if (storedCart) setCart(JSON.parse(storedCart) as CartLine[]);

      const storedLikes = window.localStorage.getItem("cloudfund-liked-products");
      if (storedLikes) setLikedProducts(JSON.parse(storedLikes) as string[]);
    } catch {
      window.localStorage.removeItem("cloudfund-cart");
      window.localStorage.removeItem("cloudfund-liked-products");
    }
    setCartLoaded(true);
  }, []);

  useEffect(() => {
    if (cartLoaded) {
      window.localStorage.setItem("cloudfund-cart", JSON.stringify(cart));
      window.dispatchEvent(new Event("cloudfund-cart-updated"));
    }
  }, [cart, cartLoaded]);

  useEffect(() => {
    window.localStorage.setItem("cloudfund-liked-products", JSON.stringify(likedProducts));
  }, [likedProducts]);

  const toggleLike = (productId: string) => {
    setLikedProducts((current) =>
      current.includes(productId)
        ? current.filter((id) => id !== productId)
        : [...current, productId]
    );
  };

  const marketplaceProducts = products.map((product) => ({
    ...product,
    category: getDisplayCategory(product),
  }));
  const discoveredCategories = Array.from(
    new Set(marketplaceProducts.map((product) => product.category).filter(Boolean))
  );
  const categories = [
    "All products",
    ...MARKETPLACE_CATEGORIES,
    ...discoveredCategories.filter(
      (item) => !MARKETPLACE_CATEGORIES.includes(item as (typeof MARKETPLACE_CATEGORIES)[number])
    ),
  ];
  const normalizedSearch = search.trim().toLowerCase();
  const approvedProducts = marketplaceProducts.filter(
    (product) => product.vendorStatus === "approved"
  );
  const approvedCategories = Array.from(
    new Set(approvedProducts.map((product) => product.category).filter(Boolean))
  );
  const homepageCategories = [
    ...MARKETPLACE_CATEGORIES,
    ...approvedCategories.filter(
      (item) => !MARKETPLACE_CATEGORIES.includes(item as (typeof MARKETPLACE_CATEGORIES)[number])
    ),
  ];
  const visibleProducts = approvedProducts
    .filter((product) => category === "All products" || product.category === category)
    .filter((product) =>
      [product.name, product.description, product.category, product.storeName]
        .join(" ")
        .toLowerCase()
        .includes(normalizedSearch)
    )
    .filter((product) => !minPrice || product.price >= Number(minPrice))
    .filter((product) => !maxPrice || product.price <= Number(maxPrice))
    .sort((first, second) => {
      if (sort === "price-low") return first.price - second.price;
      if (sort === "price-high") return second.price - first.price;
      return second.createdAt.localeCompare(first.createdAt);
    });
  const productGroups = isFullCatalog
    ? [
        ...categories.slice(1).map((groupName) => ({
          name: groupName,
          products: visibleProducts.filter((product) => product.category === groupName),
        })).filter((group) => group.products.length > 0),
        ...(visibleProducts.some((product) => !product.category)
          ? [{ name: "Other products", products: visibleProducts.filter((product) => !product.category) }]
          : []),
      ]
    : [
        { name: "Featured finds", products: visibleProducts.slice(0, 5) },
        ...(visibleProducts.length > 5
          ? [{ name: "More to explore", products: visibleProducts.slice(5, 10) }]
          : []),
      ];
  const cartCount = cart.reduce((total, line) => total + line.quantity, 0);
  const cartTotal = cart.reduce(
    (total, line) => total + line.product.price * line.quantity,
    0
  );
  const addToCart = (product: MarketProduct) => {
    setCart((current) => {
      const existing = current.find((line) => line.product.id === product.id);
      if (!existing) return [...current, { product, quantity: 1 }];
      if (existing.quantity >= product.stock) return current;
      return current.map((line) =>
        line.product.id === product.id
          ? { ...line, quantity: line.quantity + 1 }
          : line
      );
    });
    setCartNotice(`${product.name} added to your bag`);
  };

  const changeQuantity = (productId: string, change: number) => {
    setCart((current) =>
      current
        .map((line) =>
          line.product.id === productId
            ? { ...line, quantity: line.quantity + change }
            : line
        )
        .filter((line) => line.quantity > 0)
    );
  };

  const removeFromCart = (productId: string) => {
    setCart((current) =>
      current.filter((line) => line.product.id !== productId)
    );
  };

  const beginCheckout = async () => {
    setCheckoutLoading(true);
    setCheckoutError("");
    try {
      const response = await fetch("/api/payments/initialize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: checkoutName,
          email: checkoutEmail,
          phone: checkoutPhone,
          address: checkoutAddress,
          items: cart.map(({ product, quantity }) => ({ productId: product.id, quantity })),
        }),
      });
      const result = await response.json();
      if (!response.ok || !result.authorizationUrl) {
        throw new Error(result.error ?? "Could not start checkout. Please try again.");
      }
      window.location.assign(result.authorizationUrl);
    } catch (error) {
      setCheckoutError(error instanceof Error ? error.message : "Could not start checkout. Please try again.");
      setCheckoutLoading(false);
    }
  };

  const clearFilters = () => {
    setSearch("");
    setCategory("All products");
    setSort("featured");
    setMinPrice("");
    setMaxPrice("");
    window.dispatchEvent(new CustomEvent("cloudfund-search", { detail: "" }));

    const params = new URLSearchParams(window.location.search);
    params.delete("q");
    const query = params.toString();
    window.history.replaceState(
      window.history.state,
      "",
      `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`
    );
  };

  return (
    <MainLayouts>
      <Box sx={{ minHeight: "100vh", background: "var(--background)", color: "var(--color)" }}>
        {!isFullCatalog ? (
          <>
            <Box
              component="section"
              aria-labelledby="marketplace-hero-title"
              sx={{
                overflow: "hidden",
                color: "#fff",
                backgroundColor: "var(--navy)",
              }}
            >
              <Container maxWidth="xl" sx={{ py: { xs: 5, sm: 7, md: 9 } }}>
                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: { xs: "1fr", md: "minmax(0, 1fr) minmax(0, .95fr)" },
                    alignItems: "center",
                    gap: { xs: 4, md: 6 },
                  }}
                >
                  <Box sx={{ maxWidth: 620 }}>
                    <Typography
                      component="p"
                      sx={{
                        display: "inline-flex",
                        px: 1.5,
                        py: 0.65,
                        mb: 2,
                        borderRadius: 20,
                        color: "var(--navy)",
                        backgroundColor: "var(--secondary)",
                        fontSize: 11,
                        fontWeight: 800,
                        letterSpacing: "0.08em",
                      }}
                    >
                      CLOUDFUND MARKETPLACE
                    </Typography>
                    <Typography
                      id="marketplace-hero-title"
                      component="h1"
                      sx={{
                        maxWidth: 620,
                        fontSize: { xs: 38, sm: 48, lg: 58 },
                        lineHeight: 1.08,
                        fontWeight: 800,
                        letterSpacing: "-0.035em",
                      }}
                    >
                      Everything You Need. All in One Marketplace.
                    </Typography>
                    <Typography
                      sx={{
                        maxWidth: 570,
                        mt: 2,
                        color: "rgba(255,255,255,.82)",
                        fontSize: { xs: 15, md: 17 },
                        lineHeight: 1.7,
                      }}
                    >
                      Discover quality products from independent shops. Compare your options, shop confidently, and use available order tracking.
                    </Typography>
                    <Stack
                      direction={{ xs: "column", sm: "row" }}
                      spacing={1.5}
                      sx={{ mt: 3.5, alignItems: { xs: "stretch", sm: "center" } }}
                    >
                      <Button
                        component={Link}
                        href="#catalog"
                        variant="contained"
                        sx={{
                          px: 2.8,
                          py: 1.25,
                          borderRadius: 20,
                          backgroundColor: "var(--primary-strong)",
                          color: "#fff",
                          fontWeight: 750,
                          "&:hover": { backgroundColor: "#006b53" },
                        }}
                      >
                        Shop Products
                      </Button>
                      <Button
                        component={Link}
                        href="/vendor/register"
                        sx={{
                          px: 2.4,
                          py: 1.2,
                          borderRadius: 20,
                          border: "1px solid rgba(255,255,255,.55)",
                          color: "#fff",
                          fontWeight: 650,
                          "&:hover": { backgroundColor: "rgba(255,255,255,.1)" },
                        }}
                      >
                        Become a Vendor
                      </Button>
                    </Stack>
                  </Box>

                  <Box
                    aria-label="Shop electronics, fashion, groceries, and home products"
                    sx={{
                      display: "grid",
                      gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                      gap: { xs: 1.25, sm: 1.75 },
                      transform: { md: "rotate(-2deg)" },
                    }}
                  >
                    {HERO_CATEGORY_IMAGES.map((item, index) => (
                      <Box
                        key={item.label}
                        sx={{
                          position: "relative",
                          overflow: "hidden",
                          minHeight: { xs: 120, sm: 150, md: 175 },
                          border: "1px solid rgba(255,255,255,.18)",
                          borderRadius: 3,
                          backgroundColor: "#1d3d58",
                          boxShadow: "0 16px 36px rgba(0,0,0,.18)",
                          ...(index === 0 && {
                            gridRow: { xs: "auto", md: "span 1" },
                          }),
                        }}
                      >
                        <Box
                          component="img"
                          src={item.src}
                          alt={item.label}
                          loading="lazy"
                          sx={{
                            width: "100%",
                            height: "100%",
                            minHeight: { xs: 120, sm: 150, md: 175 },
                            objectFit: "cover",
                            display: "block",
                            transition: "transform 300ms ease",
                            "&:hover": { transform: "scale(1.04)" },
                          }}
                        />
                        <Box
                          sx={{
                            position: "absolute",
                            inset: 0,
                            display: "flex",
                            alignItems: "flex-end",
                            px: 1.5,
                            py: 1.25,
                            color: "#fff",
                            fontSize: 13,
                            fontWeight: 700,
                            background: "linear-gradient(180deg, transparent 38%, rgba(16,42,67,.78) 100%)",
                          }}
                        >
                          {item.label}
                        </Box>
                      </Box>
                    ))}
                  </Box>
                </Box>
              </Container>
            </Box>

            <Container maxWidth="xl">
              <Box
                component="section"
                aria-label="Why shop with Cloudfund"
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "repeat(2, minmax(0, 1fr))", md: "repeat(4, minmax(0, 1fr))" },
                  gap: { xs: 2, md: 3 },
                  py: { xs: 3, md: 4 },
                  borderBottom: "1px solid var(--border)",
                  backgroundColor: "var(--surface)",
                }}
              >
                {[
                  {
                    icon: <VerifiedUserOutlinedIcon />,
                    title: "Approved shops",
                    description: "Vendors are reviewed before products go live.",
                  },
                  {
                    icon: <PaymentOutlinedIcon />,
                    title: "Paystack checkout",
                    description: "Payment continues on Paystack’s hosted checkout page.",
                  },
                  {
                    icon: <LocalShippingOutlinedIcon />,
                    title: "Order tracking",
                    description: "Check updates with your order reference.",
                  },
                  {
                    icon: <SupportAgentOutlinedIcon />,
                    title: "Shopping support",
                    description: "Get help from the Cloudfund chat widget.",
                  },
                ].map((benefit) => (
                  <Box key={benefit.title} sx={{ display: "flex", gap: 1.5, alignItems: "flex-start" }}>
                    <Box
                      aria-hidden="true"
                      sx={{
                        display: "grid",
                        placeItems: "center",
                        flex: "0 0 42px",
                        width: 42,
                        height: 42,
                        borderRadius: 2,
                        color: "var(--primary)",
                        backgroundColor: "rgba(0,155,119,.1)",
                        "& svg": { fontSize: 22 },
                      }}
                    >
                      {benefit.icon}
                    </Box>
                    <Box>
                      <Typography sx={{ color: "var(--navy)", fontSize: 14, fontWeight: 750 }}>
                        {benefit.title}
                      </Typography>
                      <Typography sx={{ mt: 0.35, color: "var(--grey)", fontSize: 12, lineHeight: 1.5 }}>
                        {benefit.description}
                      </Typography>
                    </Box>
                  </Box>
                ))}
              </Box>
            </Container>
          </>
        ) : null}

          {!isFullCatalog ? (
            <Container maxWidth="xl" sx={{ pt: { xs: 3, md: 4 }, pb: 1 }}>
              <Box component="section" aria-labelledby="shop-categories-title">
                <Stack direction="row" justifyContent="space-between" alignItems="end" sx={{ mb: 2 }}>
                  <Box>
                    <Typography component="h2" id="shop-categories-title" sx={{ color: "var(--navy)", fontSize: { xs: 22, md: 27 }, fontWeight: 800 }}>
                      Shop by category
                    </Typography>
                    <Typography sx={{ mt: 0.4, color: "var(--grey)", fontSize: 14 }}>
                      Explore everyday finds from independent shops.
                    </Typography>
                  </Box>
                  <Button component={Link} href="/marketplace" endIcon={<ArrowForwardIcon />} sx={{ color: "var(--primary-strong)", fontWeight: 750, display: { xs: "none", sm: "inline-flex" } }}>
                    View all products
                  </Button>
                </Stack>
                <Box sx={{ display: "grid", gridTemplateColumns: { xs: "repeat(2, minmax(0, 1fr))", sm: "repeat(3, minmax(0, 1fr))", md: "repeat(4, minmax(0, 1fr))", lg: "repeat(5, minmax(0, 1fr))" }, gap: { xs: 1, sm: 1.5 } }}>
                  {homepageCategories.map((item) => {
                    const categoryProducts = approvedProducts.filter((product) => product.category === item);
                    const itemCount = categoryProducts.length;
                    const categoryImage = CATEGORY_IMAGES[item] || categoryProducts.find((product) => product.image)?.image;
                    return (
                      <Button
                        key={item}
                        onClick={() => {
                          setCategory(item);
                          document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" });
                        }}
                        aria-label={`Browse ${item}, ${itemCount} ${itemCount === 1 ? "product" : "products"}`}
                        sx={{
                          minWidth: 0,
                          minHeight: { xs: 142, sm: 164, md: 180 },
                          display: "flex",
                          flexDirection: "column",
                          justifyContent: "flex-start",
                          gap: 0,
                          p: 0,
                          overflow: "hidden",
                          border: "1px solid var(--border)",
                          borderRadius: 2.5,
                          backgroundColor: "var(--surface)",
                          color: "var(--navy)",
                          textAlign: "left",
                          textTransform: "none",
                          boxShadow: "0 4px 14px rgba(16,42,67,.04)",
                          transition: "transform 180ms ease, box-shadow 180ms ease, border-color 180ms ease",
                          "&:hover": {
                            backgroundColor: "var(--surface)",
                            borderColor: "rgba(0,155,119,.45)",
                            boxShadow: "0 10px 24px rgba(16,42,67,.1)",
                            transform: "translateY(-3px)",
                          },
                        }}
                      >
                        <Box sx={{ width: "100%", aspectRatio: "1.5 / 1", flexShrink: 0, display: "grid", placeItems: "center", overflow: "hidden", color: "var(--primary)", backgroundColor: "rgba(0,155,119,.08)", "& svg": { fontSize: 30 } }}>
                          {categoryImage ? (
                            <Box
                              component="img"
                              src={categoryImage}
                              alt=""
                              loading="lazy"
                              sx={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                            />
                          ) : getCategoryIcon(item)}
                        </Box>
                        <Box sx={{ width: "100%", minWidth: 0, p: { xs: 1, sm: 1.25 } }}>
                          <Typography sx={{ color: "var(--navy)", fontSize: { xs: 12, sm: 14 }, fontWeight: 750, lineHeight: 1.25, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                            {item}
                          </Typography>
                          <Typography sx={{ mt: 0.4, color: "var(--grey)", fontSize: 11, fontWeight: 500 }}>
                            {loading ? "Explore" : `${itemCount} ${itemCount === 1 ? "item" : "items"}`}
                          </Typography>
                        </Box>
                      </Button>
                    );
                  })}
                </Box>
              </Box>
            </Container>
          ) : null}

          <Container maxWidth="xl" sx={{ pt: { xs: 0, md: 4 }, pb: { xs: 8, md: 5 } }}>
          {isFullCatalog ? (
            <Box sx={{ pb: { xs: 3, md: 4 } }}>
              <Typography variant="overline" sx={{ color: "var(--primary-strong)", fontWeight: 700, letterSpacing: 1.4 }}>
                Cloudfund Marketplace
              </Typography>
              <Typography component="h1" sx={{ color: "var(--navy)", fontSize: { xs: 32, md: 42 }, lineHeight: 1.15, fontWeight: 750, mt: 0.5 }}>
                Browse products by category.
              </Typography>
            </Box>
          ) : null}

          <Box id="catalog" sx={{ pt: 3 }}>
            <Box
              sx={{
                display: "flex",
                flexDirection: { xs: "column", md: "row" },
                alignItems: { md: "center" },
                justifyContent: { md: "space-between" },
                width: "100%",
                gap: 2,
                pb: 2,
                borderBottom: "1px solid var(--border)",
              }}
            >
              <Box>
                <Typography variant="h5" sx={{ color: "var(--navy)", fontWeight: 750, lineHeight: 1.2 }}>
                  {isFullCatalog ? "Products" : "Explore the marketplace"}
                </Typography>
                <Typography variant="body2" sx={{ color: "var(--grey)", mt: 0.5 }}>
                  {loading ? "Finding products from our sellers…" : `${visibleProducts.length} approved products to explore`}
                </Typography>
              </Box>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: 1,
                  flexShrink: 0,
                  width: { xs: "100%", md: "min(100%, 820px)" },
                }}
              >
                <Box sx={{ position: "relative", display: "flex", alignItems: "center", flex: { xs: "1 1 100%", sm: "1 1 235px" }, minWidth: { xs: "100%", sm: 220 } }}>
                  <SearchRoundedIcon aria-hidden="true" sx={{ position: "absolute", left: 12, width: 18, height: 18, color: "var(--grey)", pointerEvents: "none" }} />
                  <input
                    type="search"
                    value={search}
                    onChange={(event) => {
                      const query = event.target.value;
                      setSearch(query);
                      window.dispatchEvent(new CustomEvent("cloudfund-search", { detail: query }));
                    }}
                    placeholder="Search products and shops"
                    aria-label="Search products and shops"
                    style={{ boxSizing: "border-box", width: "100%", height: 42, paddingLeft: 42, paddingRight: 12, border: "1px solid var(--border)", borderRadius: 8, fontSize: 14, color: "var(--color)", backgroundColor: "var(--surface)" }}
                  />
                </Box>
                <FormControl
                  size="small"
                  sx={{ flex: "1 1 145px", minWidth: { xs: "calc(50% - 5px)", sm: 145 }, height: 42, backgroundColor: "var(--surface)" }}
                >
                  <Select value={category} onChange={(event) => setCategory(event.target.value)} aria-label="Filter products by category">
                    <MenuItem value="All products">All categories</MenuItem>
                    {categories.filter((item) => item !== "All products").map((item) => (
                      <MenuItem key={item} value={item}>{item}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
                <FormControl
                  size="small"
                  sx={{ flex: "1 1 145px", minWidth: { xs: "calc(50% - 5px)", sm: 145 }, height: 42, backgroundColor: "var(--surface)" }}
                >
                  <Select value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Sort products">
                    <MenuItem value="featured">Recently added</MenuItem>
                    <MenuItem value="price-low">Price: low to high</MenuItem>
                    <MenuItem value="price-high">Price: high to low</MenuItem>
                  </Select>
                </FormControl>
                <TextField
                  type="number"
                  label="Min price (₦)"
                  value={minPrice}
                  onChange={(event) => setMinPrice(event.target.value)}
                  size="small"
                  inputProps={{ min: 0, "aria-label": "Minimum price in Nigerian naira" }}
                  sx={{ flex: "1 1 130px", minWidth: { xs: "calc(50% - 5px)", sm: 130 }, backgroundColor: "var(--surface)" }}
                />
                <TextField
                  type="number"
                  label="Max price (₦)"
                  value={maxPrice}
                  onChange={(event) => setMaxPrice(event.target.value)}
                  size="small"
                  inputProps={{ min: 0, "aria-label": "Maximum price in Nigerian naira" }}
                  sx={{ flex: "1 1 130px", minWidth: { xs: "calc(50% - 5px)", sm: 130 }, backgroundColor: "var(--surface)" }}
                />
                <Button
                  onClick={() => setCartOpen(true)}
                  startIcon={<ShoppingBagOutlinedIcon />}
                  variant="outlined"
                  sx={{ height: 42, flex: "0 0 auto", borderColor: "var(--border)", color: "var(--navy)", whiteSpace: "nowrap", px: 2 }}
                >
                  Bag ({cartCount})
                </Button>
                <Button
                  onClick={clearFilters}
                  sx={{ height: 42, color: "var(--primary-strong)", fontWeight: 700 }}
                >
                  Clear filters
                </Button>
              </Box>
            </Box>

            {categories.length > 1 ? (
              <Box
                aria-label="Product categories"
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: { xs: 1, md: 2 },
                  mt: 1,
                  pb: { xs: 1, md: 0 },
                  overflowX: "auto",
                  scrollbarWidth: "none",
                  color: "var(--grey)",
                  "&::-webkit-scrollbar": { display: "none" },
                }}
              >
                {categories.map((item) => (
                  <Button
                    key={item}
                    type="button"
                    onClick={() => setCategory(item)}
                    aria-pressed={category === item}
                    sx={{
                      minWidth: "max-content",
                      px: { xs: 1.5, md: 0.75 },
                      py: { xs: 1, md: 0 },
                      color: category === item ? "var(--primary-strong)" : "var(--grey)",
                      backgroundColor: category === item ? { xs: "rgba(0,155,119,.1)", md: "transparent" } : "transparent",
                      borderRadius: { xs: 2, md: 0 },
                      fontSize: { xs: 13, md: 14 },
                      fontWeight: category === item ? 700 : 500,
                      lineHeight: 1.4,
                      textTransform: "none",
                      whiteSpace: "nowrap",
                      "&:hover": { backgroundColor: category === item ? { xs: "rgba(0,155,119,.14)", md: "transparent" } : "transparent" },
                    }}
                  >
                    {item}
                  </Button>
                ))}
              </Box>
            ) : null}

            {error ? <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert> : null}
            {loading ? (
              <Box
                role="status"
                aria-label="Loading products"
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "repeat(2, minmax(0, 1fr))", sm: "repeat(3, minmax(0, 1fr))", lg: "repeat(4, minmax(0, 1fr))" },
                  gap: { xs: 1.5, md: 2.5 },
                }}
              >
                {Array.from({ length: 8 }, (_, index) => (
                  <Card key={index} sx={{ overflow: "hidden", border: "1px solid var(--border)", borderRadius: 2.5 }}>
                    <Skeleton variant="rectangular" animation="wave" sx={{ aspectRatio: "1 / 1" }} />
                    <Box sx={{ p: 2 }}>
                      <Skeleton width="45%" />
                      <Skeleton width="85%" height={28} />
                      <Skeleton width="60%" />
                      <Skeleton variant="rounded" height={40} sx={{ mt: 1.5 }} />
                    </Box>
                  </Card>
                ))}
              </Box>
            ) : null}
            {!loading && !error && visibleProducts.length === 0 ? (
              <Box
                sx={{
                  py: { xs: 7, md: 10 },
                  px: 3,
                  textAlign: "center",
                  borderTop: "1px solid var(--border)",
                  borderBottom: "1px solid var(--border)",
                }}
              >
                <StorefrontOutlinedIcon sx={{ color: "var(--primary)", fontSize: 42, mb: 1 }} />
                <Typography variant="h5" sx={{ color: "var(--navy)", fontWeight: 700 }}>
                  {products.length === 0 ? "The first finds are on their way." : "No matches this time."}
                </Typography>
                <Typography color="text.secondary" sx={{ maxWidth: 460, mx: "auto", mt: 1, mb: 2.5 }}>
                  {products.length === 0
                    ? "Independent shops are getting ready to open here. Come back soon, or be among the first to sell."
                    : "Try another search or category to discover more from independent shops."}
                </Typography>
                {products.length === 0 ? (
                  <Button
                    component={Link}
                    href="/vendor/register"
                    endIcon={<ArrowForwardIcon />}
                    sx={{ color: "var(--primary-strong)", fontWeight: 700 }}
                  >
                    Open your shop
                  </Button>
                ) : (
                  <Button onClick={clearFilters} sx={{ color: "var(--primary-strong)" }}>
                    Clear filters
                  </Button>
                )}
              </Box>
            ) : null}

            {!isFullCatalog && visibleProducts.length > 10 ? (
              <Stack direction="row" justifyContent="center" sx={{ mb: 3 }}>
                <Button
                  component={Link}
                  href="/marketplace"
                  variant="outlined"
                  sx={{ borderColor: "var(--primary-strong)", color: "var(--primary-strong)", px: 3 }}
                >
                  View All
                </Button>
              </Stack>
            ) : null}

            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                gap: { xs: 4, md: 6 },
                pb: 3,
              }}
              aria-label="Product cards"
            >
              {productGroups.map((group) => (
                  <Box component="section" key={group.name || "featured-products"} aria-label={group.name || "Featured products"}>
                  {group.name ? (
                    <Stack direction="row" justifyContent="space-between" alignItems="baseline" sx={{ mb: 2 }}>
                      <Typography component="h2" sx={{ color: "var(--navy)", fontSize: { xs: 21, md: 25 }, fontWeight: 800, letterSpacing: "-0.02em" }}>
                        {group.name}
                      </Typography>
                      <Typography variant="body2" sx={{ color: "var(--grey)" }}>
                        {group.products.length} {group.products.length === 1 ? "product" : "products"}
                      </Typography>
                    </Stack>
                  ) : null}
                  <Box
                    sx={{
                      display: "grid",
                      gridTemplateColumns: { xs: "repeat(2, minmax(0, 1fr))", sm: "repeat(3, minmax(0, 1fr))", md: "repeat(4, minmax(0, 1fr))", xl: "repeat(5, minmax(0, 1fr))" },
                    gap: { xs: 1.5, md: 3 },
                  }}
                  >
                    {group.products.map((product) => (
                      <Box key={product.id} sx={{ minWidth: 0 }}>
                  <Card
                    sx={{
                      height: "100%",
                      border: "1px solid var(--border)",
                      borderRadius: 2.5,
                      boxShadow: "0 3px 14px rgba(16,42,67,.04)",
                      display: "flex",
                      flexDirection: "column",
                      background: "var(--surface)",
                      transition: "transform 180ms ease, box-shadow 180ms ease, border-color 180ms ease",
                      "&:hover": {
                        transform: "translateY(-3px)",
                        borderColor: "rgba(0,155,119,.4)",
                        boxShadow: "0 12px 28px rgba(16,42,67,.1)",
                      },
                    }}
                  >
                    <Box sx={{ position: "relative", overflow: "hidden", aspectRatio: "1 / 1", backgroundColor: "#f0f3f6" }}>
                      <Box
                        component={Link}
                        href={productDetailsHref(product.id)}
                        aria-label={`View ${product.name} details`}
                        sx={{ display: "block", width: "100%", height: "100%" }}
                      >
                        {product.image ? (
                          <Box
                            component="img"
                            src={product.image}
                            alt={product.name}
                            loading="lazy"
                            decoding="async"
                            sx={{ width: "100%", height: "100%", p: 1.25, objectFit: "contain", background: "#f0f3f6" }}
                          />
                        ) : (
                          <Box sx={{ width: "100%", height: "100%", background: "#e8edf2", display: "grid", placeItems: "center" }}>
                            <StorefrontOutlinedIcon sx={{ fontSize: 44, color: "#8a9aaa" }} />
                          </Box>
                        )}
                      </Box>
                      <IconButton
                        aria-label={likedProducts.includes(product.id) ? `Unlike ${product.name}` : `Like ${product.name}`}
                        aria-pressed={likedProducts.includes(product.id)}
                        size="small"
                        onClick={() => toggleLike(product.id)}
                        sx={{
                          position: "absolute",
                          top: 1,
                          right: 1,
                          width: 34,
                          height: 34,
                          backgroundColor: "rgba(255,255,255,.94)",
                          color: likedProducts.includes(product.id) ? "#d92d55" : "var(--grey)",
                          boxShadow: "0 4px 12px rgba(0,0,0,.09)",
                          "&:hover": {
                            backgroundColor: "#fff",
                            color: likedProducts.includes(product.id) ? "#d92d55" : "var(--primary)",
                            transform: "scale(1.06)",
                          },
                        }}
                      >
                        {likedProducts.includes(product.id) ? <FavoriteIcon sx={{ fontSize: 18 }} /> : <FavoriteBorderIcon sx={{ fontSize: 18 }} />}
                      </IconButton>
                    </Box>
                    <CardContent sx={{ display: "flex", flexDirection: "column", gap: 1, flex: 1, p: { xs: 1.5, md: 2.25 } }}>
                      <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={1}>
                        <Typography variant="caption" sx={{ color: "var(--primary-strong)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.04em", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {product.category || "Shop find"}
                        </Typography>
                        <Typography variant="body1" sx={{ color: "var(--navy)", fontWeight: 800, whiteSpace: "nowrap" }}>
                          {currency.format(product.price)}
                        </Typography>
                      </Stack>
                      <Typography
                        component={Link}
                        href={productDetailsHref(product.id)}
                        variant="subtitle1"
                        sx={{
                          color: "var(--color)",
                          fontWeight: 700,
                          lineHeight: 1.25,
                          display: "-webkit-box",
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: "vertical",
                          overflow: "hidden",
                          textDecoration: "none",
                          "&:hover": { textDecoration: "underline" },
                        }}
                      >
                        {product.name}
                      </Typography>
                      <Typography variant="caption" sx={{ color: "var(--grey)", lineHeight: 1.35 }}>
                        {product.storeName} · {product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}
                      </Typography>
                      <Button
                        onClick={() => addToCart(product)}
                        disabled={product.stock < 1}
                        variant="contained"
                        startIcon={<AddIcon />}
                        sx={{
                          mt: 0.5,
                          minHeight: { xs: 44, md: 42 },
                          background: "var(--primary-strong)",
                          color: "#fff",
                          fontWeight: 700,
                          boxShadow: "none",
                          textTransform: "none",
                          borderRadius: 2,
                          "&:hover": { background: "#006b53", boxShadow: "none" },
                        }}
                      >
                        {product.stock < 1 ? "Out of stock" : "Add to bag"}
                      </Button>
                    </CardContent>
                  </Card>
                </Box>
                    ))}
                  </Box>
                </Box>
              ))}
            </Box>

          </Box>
        </Container>
        {!isFullCatalog ? <ValueProposition /> : null}
      </Box>

      <Box
        component="nav"
        aria-label="Mobile marketplace navigation"
        sx={{
          display: { xs: "grid", md: "none" },
          gridTemplateColumns: "repeat(4, 1fr)",
          position: "fixed",
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: 1200,
          height: 68,
          backgroundColor: "rgba(255,255,255,.96)",
          borderTop: "1px solid #dfe5df",
          backdropFilter: "blur(14px)",
          px: 1,
          pb: "env(safe-area-inset-bottom)",
        }}
      >
        <Link href="/" style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 0.5, color: "var(--grey)", textDecoration: "none" }}>
          <HomeOutlinedIcon sx={{ fontSize: 22 }} />
          <Typography sx={{ fontSize: 10, fontWeight: 650 }}>Home</Typography>
        </Link>
        <Link href="/marketplace" style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 0.5, color: "var(--primary-strong)", textDecoration: "none" }}>
          <StorefrontOutlinedIcon sx={{ fontSize: 22 }} />
          <Typography sx={{ fontSize: 10, fontWeight: 650 }}>Shop</Typography>
        </Link>
        <Link href="/track-order" style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 0.5, color: "var(--grey)", textDecoration: "none" }}>
          <LocalShippingOutlinedIcon sx={{ fontSize: 22 }} />
          <Typography sx={{ fontSize: 10, fontWeight: 650 }}>Track</Typography>
        </Link>
        <Link href="/vendor/login" style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 0.5, color: "var(--grey)", textDecoration: "none" }}>
          <PersonOutlineIcon sx={{ fontSize: 22 }} />
          <Typography sx={{ fontSize: 10, fontWeight: 650 }}>Vendor</Typography>
        </Link>
      </Box>

      <Drawer anchor="right" open={cartOpen} onClose={() => setCartOpen(false)}>
        <Box sx={{ width: { xs: "100vw", sm: 420 }, height: "100%", overflowY: "auto", p: { xs: 2, sm: 3 }, backgroundColor: "var(--surface)" }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
            <Typography variant="h5" sx={{ color: "var(--navy)", fontWeight: 750 }}>Your bag ({cartCount})</Typography>
            <IconButton onClick={() => setCartOpen(false)} aria-label="Close bag">×</IconButton>
          </Stack>
          {cart.length === 0 ? (
            <Typography color="text.secondary">Your bag is empty. Browse the collection to add something you like.</Typography>
          ) : (
            <Stack spacing={2}>
              {cart.map(({ product, quantity }) => (
                <Box key={product.id} sx={{ py: 2, borderBottom: "1px solid var(--border)" }}>
                  <Stack direction="row" justifyContent="space-between" spacing={2}>
                    <Box>
                      <Typography sx={{ fontWeight: 700 }}>{product.name}</Typography>
                      <Typography variant="body2" color="text.secondary">{product.storeName}</Typography>
                      <Typography variant="body2" sx={{ mt: 0.5 }}>{currency.format(product.price)}</Typography>
                    </Box>
                    <Stack direction="row" alignItems="center" spacing={0.5}>
                      <IconButton size="small" onClick={() => changeQuantity(product.id, -1)} aria-label={`Remove one ${product.name}`}>
                        <RemoveIcon fontSize="small" />
                      </IconButton>
                      <Typography sx={{ minWidth: 1.5, textAlign: "center" }}>{quantity}</Typography>
                      <IconButton
                        size="small"
                        onClick={() => changeQuantity(product.id, 1)}
                        disabled={quantity >= product.stock}
                        aria-label={`Add one ${product.name}`}
                      >
                        <AddIcon fontSize="small" />
                      </IconButton>
                      <IconButton
                        size="small"
                        onClick={() => removeFromCart(product.id)}
                        aria-label={`Remove ${product.name} from bag`}
                        sx={{ color: "#a94438", "&:hover": { backgroundColor: "#fff0ed" } }}
                      >
                        <DeleteOutlineIcon fontSize="small" />
                      </IconButton>
                    </Stack>
                  </Stack>
                </Box>
              ))}
              <Stack direction="row" justifyContent="space-between" sx={{ pt: 1 }}>
                <Typography sx={{ fontWeight: 700 }}>Subtotal</Typography>
                <Typography sx={{ fontWeight: 700 }}>{currency.format(cartTotal)}</Typography>
              </Stack>
              <Typography variant="subtitle1" sx={{ fontWeight: 700, pt: 1 }}>Delivery and payment</Typography>
              <TextField label="Full name" value={checkoutName} onChange={(event) => setCheckoutName(event.target.value)} autoComplete="name" required fullWidth size="small" />
              <TextField label="Email" type="email" value={checkoutEmail} onChange={(event) => setCheckoutEmail(event.target.value)} autoComplete="email" required fullWidth size="small" />
              <TextField label="Phone number" value={checkoutPhone} onChange={(event) => setCheckoutPhone(event.target.value)} autoComplete="tel" required fullWidth size="small" />
              <TextField label="Delivery address" value={checkoutAddress} onChange={(event) => setCheckoutAddress(event.target.value)} autoComplete="street-address" required fullWidth multiline minRows={2} size="small" />
              {checkoutError && <Alert severity="error">{checkoutError}</Alert>}
              <Alert severity="info">Secure payment is completed on Paystack. Available payment methods depend on your Paystack account settings.</Alert>
              <Button
                variant="contained"
                onClick={beginCheckout}
                disabled={checkoutLoading || cart.length === 0 || !checkoutName.trim() || !checkoutEmail.trim() || !checkoutPhone.trim() || !checkoutAddress.trim()}
                sx={{ background: "var(--primary-strong)", py: 1.25, "&:hover": { background: "#006b53" } }}
              >
                {checkoutLoading ? "Starting secure checkout…" : `Continue to payment · ${currency.format(cartTotal)}`}
              </Button>
            </Stack>
          )}
        </Box>
      </Drawer>
      <Snackbar
        open={Boolean(cartNotice)}
        autoHideDuration={5000}
        onClose={() => setCartNotice("")}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
        sx={{ bottom: { xs: "calc(80px + env(safe-area-inset-bottom)) !important", sm: "24px !important" } }}
      >
        <Alert
          severity="success"
          variant="filled"
          onClose={() => setCartNotice("")}
          action={<Button color="inherit" size="small" onClick={() => { setCartNotice(""); setCartOpen(true); }}>View bag</Button>}
          sx={{ alignItems: "center", borderRadius: 3, boxShadow: "0 8px 28px rgba(15,45,35,.22)" }}
        >
          {cartNotice}
        </Alert>
      </Snackbar>
    </MainLayouts>
  );
}
