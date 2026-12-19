"use client";

import { Box, Button, Container, Grid, Typography } from "@mui/material";
import Image from "next/image";
import NextLink from "next/link";

const shopLinks = [
  { label: "Home", href: "/" },
  { label: "Browse products", href: "/marketplace" },
  { label: "Track an order", href: "/track-order" },
  { label: "About Cloudfund", href: "/about" },
];

const vendorLinks = [
  { label: "Become a vendor", href: "/vendor/register" },
  { label: "Vendor login", href: "/vendor/login" },
];

const linkSx = {
  display: "block",
  mb: 1.25,
  color: "rgba(255,255,255,.76)",
  fontSize: 14,
  textDecoration: "none",
  "&:hover": { color: "var(--secondary)" },
};

export default function MarketplaceFooter() {
  return (
    <Box
      component="footer"
      sx={{ backgroundColor: "var(--navy)", color: "#fff" }}
    >
      <Container maxWidth="xl" sx={{ py: { xs: 5, md: 7 } }}>
        <Grid container spacing={{ xs: 4, md: 5 }}>
          <Grid item xs={12} md={4}>
            <NextLink
              href="/"
              aria-label="Cloudfund home"
              style={{ display: "inline-block", textDecoration: "none" }}
            >
              <Image
                src="/cloudfund-footer-v2.png"
                alt="Cloudfund — Buy, Sell, We Deliver"
                width={819}
                height={369}
                style={{ display: "block", width: 172, height: "auto" }}
              />
            </NextLink>
            <Typography sx={{ maxWidth: 350, mt: 2, color: "rgba(255,255,255,.72)", fontSize: 14, lineHeight: 1.75 }}>
              Discover products from independent shops and place marketplace orders in one place.
            </Typography>
          </Grid>

          <Grid item xs={6} sm={4} md={2}>
            <Typography component="h2" sx={{ mb: 2, color: "#fff", fontSize: 15, fontWeight: 750 }}>
              Shop
            </Typography>
            {shopLinks.map((link) => (
              <NextLink href={link.href} key={link.href} style={{ textDecoration: "none" }}>
                <Box component="span" sx={linkSx}>{link.label}</Box>
              </NextLink>
            ))}
          </Grid>

          <Grid item xs={6} sm={4} md={2}>
            <Typography component="h2" sx={{ mb: 2, color: "#fff", fontSize: 15, fontWeight: 750 }}>
              Sell on Cloudfund
            </Typography>
            {vendorLinks.map((link) => (
              <NextLink href={link.href} key={link.href} style={{ textDecoration: "none" }}>
                <Box component="span" sx={linkSx}>{link.label}</Box>
              </NextLink>
            ))}
          </Grid>

          <Grid item xs={12} sm={4} md={4}>
            <Typography component="h2" sx={{ mb: 1.5, color: "#fff", fontSize: 15, fontWeight: 750 }}>
              Help & information
            </Typography>
            <Button
              onClick={() => window.dispatchEvent(new Event("cloudfund-open-support"))}
              sx={{
                mb: 1,
                px: 0,
                color: "var(--secondary)",
                fontWeight: 700,
                "&:hover": { backgroundColor: "transparent", color: "#fff" },
              }}
            >
              Contact support
            </Button>
            <Typography sx={{ color: "rgba(255,255,255,.68)", fontSize: 13, lineHeight: 1.7 }}>
              FAQ, shipping, returns, and legal pages are not yet published. Social profiles are not configured.
            </Typography>
          </Grid>
        </Grid>

        <Box
          sx={{
            mt: { xs: 4, md: 6 },
            pt: 2.5,
            borderTop: "1px solid rgba(255,255,255,.18)",
            display: "flex",
            flexDirection: { xs: "column", sm: "row" },
            justifyContent: "space-between",
            gap: 1,
            color: "rgba(255,255,255,.68)",
            fontSize: 12,
          }}
        >
          <Typography component="span" sx={{ fontSize: "inherit" }}>
            © {new Date().getFullYear()} Cloudfund.Shop. All rights reserved.
          </Typography>
          <Typography component="span" sx={{ fontSize: "inherit" }}>
            Independent shops. One marketplace.
          </Typography>
        </Box>
      </Container>
    </Box>
  );
}
