"use client";

import CloseIcon from "@mui/icons-material/Close";
import MenuIcon from "@mui/icons-material/Menu";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import ShoppingBagOutlinedIcon from "@mui/icons-material/ShoppingBagOutlined";
import {
  AppBar,
  Badge,
  Box,
  Button,
  IconButton,
  List,
  ListItemButton,
  SwipeableDrawer,
  Toolbar,
} from "@mui/material";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import styles from "./Heade.module.css";

const routes = [
  { href: "/", label: "Home" },
  { href: "/marketplace", label: "Shop" },
  { href: "/track-order", label: "Track Order" },
  { href: "/vendor/login", label: "Vendor Login" },
];

function readCartCount() {
  try {
    const storedCart: unknown = JSON.parse(
      window.localStorage.getItem("cloudfund-cart") ?? "[]"
    );
    if (!Array.isArray(storedCart)) return 0;

    return storedCart.reduce((total: number, line: unknown) => {
      if (!line || typeof line !== "object" || !("quantity" in line)) {
        return total;
      }
      const quantity = line.quantity;
      return typeof quantity === "number" && Number.isSafeInteger(quantity) && quantity > 0
        ? total + quantity
        : total;
    }, 0);
  } catch {
    return 0;
  }
}

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    const updateCartCount = () => setCartCount(readCartCount());
    const updateSearch = (event: Event) => {
      const query = (event as CustomEvent<unknown>).detail;
      if (typeof query === "string") setSearch(query);
    };
    updateCartCount();
    setSearch(new URLSearchParams(window.location.search).get("q") ?? "");
    window.addEventListener("storage", updateCartCount);
    window.addEventListener("cloudfund-cart-updated", updateCartCount);
    window.addEventListener("cloudfund-search", updateSearch);
    return () => {
      window.removeEventListener("storage", updateCartCount);
      window.removeEventListener("cloudfund-cart-updated", updateCartCount);
      window.removeEventListener("cloudfund-search", updateSearch);
    };
  }, []);

  const submitSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const query = search.trim();
    window.dispatchEvent(new CustomEvent("cloudfund-search", { detail: query }));
    router.push(query ? `/marketplace?q=${encodeURIComponent(query)}` : "/marketplace");
    setDrawerOpen(false);
  };

  const openBag = () => {
    if (pathname === "/" || pathname === "/marketplace") {
      window.dispatchEvent(new Event("cloudfund-open-cart"));
      return;
    }
    router.push("/marketplace?openCart=1");
  };

  const searchField = (
    <Box component="form" onSubmit={submitSearch} className={styles.search}>
      <IconButton type="submit" size="small" aria-label="Search marketplace">
        <SearchRoundedIcon fontSize="small" />
      </IconButton>
      <input
        type="search"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        placeholder="Search products or shops"
        aria-label="Search products or shops"
        className={styles.searchInput}
      />
    </Box>
  );

  return (
    <AppBar
      position="sticky"
      elevation={0}
      color="inherit"
      className={styles.root}
      sx={{ top: 0, zIndex: 1200, backgroundColor: "#fff" }}
    >
      <ToastContainer />
      <Toolbar disableGutters className={styles.toolbar}>
        <Box className={`${styles.inner} section-inner`}>
          <Link href="/" className={styles.brand} aria-label="Cloudfund home">
            <Image
              src="/cloudfund.png?v=20261219"
              alt="Cloudfund — Buy, Sell, We Deliver"
              width={819}
              height={369}
              priority
              className={styles.brandLogo}
            />
          </Link>

          <Box component="nav" className={styles.desktopNav} aria-label="Main navigation">
            {routes.map((route) => {
              const active =
                route.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(route.href);
              return (
                <Link
                  key={route.href}
                  href={route.href}
                  aria-current={active ? "page" : undefined}
                  className={`${styles.navLink}${active ? ` ${styles.active}` : ""}`}
                >
                  {route.label}
                </Link>
              );
            })}
          </Box>

          <Box sx={{ display: { xs: "none", xl: "block" } }}>{searchField}</Box>

          <IconButton
            onClick={openBag}
            aria-label={`Open shopping bag, ${cartCount} items`}
            className={styles.bagButton}
          >
            <Badge badgeContent={cartCount} color="primary" max={99}>
              <ShoppingBagOutlinedIcon />
            </Badge>
          </IconButton>

          <Button
            component={Link}
            href="/marketplace"
            variant="contained"
            className={styles.shopButton}
          >
            Shop Now
          </Button>

          <IconButton
            onClick={() => setDrawerOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={drawerOpen}
            className={styles.menuButton}
          >
            <MenuIcon />
          </IconButton>
        </Box>
      </Toolbar>

      <SwipeableDrawer
        anchor="right"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        onOpen={() => setDrawerOpen(true)}
        PaperProps={{ className: styles.drawer }}
      >
        <Box className={styles.drawerHeader}>
          <Link href="/" aria-label="Cloudfund home" onClick={() => setDrawerOpen(false)}>
            <Image
              src="/cloudfund.png?v=20261219"
              alt="Cloudfund"
              width={819}
              height={369}
              className={styles.drawerLogo}
            />
          </Link>
          <IconButton onClick={() => setDrawerOpen(false)} aria-label="Close navigation menu">
            <CloseIcon />
          </IconButton>
        </Box>
        <Box sx={{ px: 2, pb: 2 }}>{searchField}</Box>
        <List component="nav" aria-label="Mobile navigation" sx={{ px: 1 }}>
          {routes.map((route) => {
            const active =
              route.href === "/"
                ? pathname === "/"
                : pathname.startsWith(route.href);
            return (
              <ListItemButton
                component={Link}
                href={route.href}
                key={route.href}
                selected={active}
                aria-current={active ? "page" : undefined}
                onClick={() => setDrawerOpen(false)}
                className={styles.drawerLink}
              >
                {route.label}
              </ListItemButton>
            );
          })}
        </List>
        <Box sx={{ mt: "auto", p: 2 }}>
          <Button
            component={Link}
            href="/marketplace"
            variant="contained"
            fullWidth
            onClick={() => setDrawerOpen(false)}
          >
            Shop Now
          </Button>
        </Box>
      </SwipeableDrawer>
    </AppBar>
  );
}
