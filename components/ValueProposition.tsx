import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { Box, Button, Container, Grid, Typography } from "@mui/material";
import Link from "next/link";

const shoppingSteps = [
  {
    number: "01",
    title: "Explore approved shops",
    description: "Browse products from shops approved to sell on Cloudfund, and compare items across the marketplace.",
  },
  {
    number: "02",
    title: "Check out in one place",
    description: "Add products to your bag and provide your delivery details when you are ready to order.",
  },
  {
    number: "03",
    title: "Follow your order",
    description: "After checkout, use Track an order with your order reference and email to see the latest status.",
  },
];

export default function ValueProposition() {
  return (
    <>
      <Box component="section" aria-labelledby="shopping-guide-title" sx={{ borderTop: "1px solid var(--border)", backgroundColor: "var(--surface)" }}>
        <Container maxWidth="xl" sx={{ py: { xs: 5, md: 7 } }}>
          <Box sx={{ maxWidth: 680, mb: 4 }}>
            <Typography component="p" variant="overline" sx={{ color: "var(--primary-strong)", fontWeight: 700, letterSpacing: 1.5, mb: 1 }}>
              A straightforward way to shop
            </Typography>
            <Typography id="shopping-guide-title" component="h2" sx={{ color: "var(--navy)", fontSize: { xs: 30, md: 40 }, lineHeight: 1.15, fontWeight: 750, mb: 2 }}>
              Shop independent, all in one place.
            </Typography>
          </Box>

          <Grid container spacing={2.5}>
            {shoppingSteps.map((step) => (
              <Grid item xs={12} md={4} key={step.number}>
                <Box component="article" sx={{ height: "100%", p: { xs: 2.5, md: 3 }, border: "1px solid var(--border)", borderRadius: 2.5, backgroundColor: "var(--background)" }}>
                  <Typography sx={{ color: "var(--primary-strong)", fontSize: 13, fontWeight: 800, letterSpacing: 1.2, mb: 2 }}>{step.number}</Typography>
                  <Typography component="h3" sx={{ color: "var(--navy)", fontSize: 21, fontWeight: 700, mb: 1 }}>{step.title}</Typography>
                  <Typography sx={{ color: "var(--grey)", fontSize: 15, lineHeight: 1.75 }}>{step.description}</Typography>
                </Box>
              </Grid>
            ))}
          </Grid>

          <Button component={Link} href="/track-order" endIcon={<ArrowForwardIcon />} sx={{ mt: 3, color: "var(--primary-strong)", fontWeight: 700 }}>
            Track an order
          </Button>
        </Container>
      </Box>

      <Box component="section" aria-labelledby="vendor-promo-title" sx={{ py: { xs: 4, md: 6 }, backgroundColor: "var(--background)" }}>
        <Container maxWidth="xl">
          <Box sx={{ position: "relative", overflow: "hidden", p: { xs: 3, md: 5 }, borderRadius: 3, color: "#fff", backgroundColor: "var(--navy)" }}>
            <Box aria-hidden="true" sx={{ position: "absolute", width: 280, height: 280, right: -80, top: -130, borderRadius: "50%", backgroundColor: "rgba(0,155,119,.28)" }} />
            <Box sx={{ position: "relative", zIndex: 1, maxWidth: 700 }}>
              <Typography component="p" variant="overline" sx={{ color: "var(--secondary)", fontWeight: 750, letterSpacing: 1.4 }}>
                For independent sellers
              </Typography>
              <Typography id="vendor-promo-title" component="h2" sx={{ mt: 0.5, color: "#fff", fontSize: { xs: 27, md: 36 }, lineHeight: 1.2, fontWeight: 750 }}>
                Bring your products to Cloudfund.
              </Typography>
              <Typography sx={{ mt: 1.25, mb: 2.5, maxWidth: 560, color: "rgba(255,255,255,.82)", fontSize: 15, lineHeight: 1.7 }}>
                Apply to open a vendor shop, then manage your product listings from your dashboard after approval.
              </Typography>
              <Button component={Link} href="/vendor/register" variant="contained" sx={{ px: 3, py: 1.2, color: "var(--navy)", backgroundColor: "var(--secondary)", "&:hover": { backgroundColor: "#e5bd37" } }}>
                Become a Vendor
              </Button>
            </Box>
          </Box>
        </Container>
      </Box>
    </>
  );
}
