import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { Box, Button, Container, Grid, Typography } from "@mui/material";
import Link from "next/link";
import MainLayouts from "../../../layouts/MainLayouts";

export default function AboutPage() {
  return (
    <MainLayouts>
      <Box sx={{ minHeight: "70vh", py: { xs: 6, md: 10 }, backgroundColor: "var(--background)" }}>
        <Container maxWidth="lg">
          <Box sx={{ maxWidth: 760, mb: { xs: 4, md: 6 } }}>
            <Typography component="p" variant="overline" sx={{ color: "var(--primary-strong)", fontWeight: 750, letterSpacing: 1.4 }}>
              About Cloudfund.Shop
            </Typography>
            <Typography component="h1" sx={{ mt: 1, color: "var(--navy)", fontSize: { xs: 36, md: 52 }, lineHeight: 1.1, fontWeight: 800, letterSpacing: "-.03em" }}>
              A marketplace for independent shops.
            </Typography>
            <Typography sx={{ mt: 2, color: "var(--grey)", fontSize: { xs: 16, md: 18 }, lineHeight: 1.75 }}>
              Cloudfund.Shop brings product listings from approved independent vendors together, so customers can explore different shops and place marketplace orders in one place.
            </Typography>
          </Box>

          <Grid container spacing={2.5}>
            <Grid item xs={12} md={6}>
              <Box component="section" sx={{ height: "100%", p: { xs: 2.5, md: 3.5 }, border: "1px solid var(--border)", borderRadius: 3, backgroundColor: "var(--surface)" }}>
                <Typography component="h2" sx={{ color: "var(--navy)", fontSize: 22, fontWeight: 750 }}>
                  For shoppers
                </Typography>
                <Typography sx={{ mt: 1, color: "var(--grey)", lineHeight: 1.75 }}>
                  Browse products by category, compare listings, add items to your bag, and complete payment through Paystack. After payment, use your order reference and checkout email to see available tracking updates.
                </Typography>
                <Button component={Link} href="/marketplace" endIcon={<ArrowForwardIcon />} sx={{ mt: 2, color: "var(--primary-strong)", fontWeight: 700 }}>
                  Browse the marketplace
                </Button>
              </Box>
            </Grid>
            <Grid item xs={12} md={6}>
              <Box component="section" sx={{ height: "100%", p: { xs: 2.5, md: 3.5 }, border: "1px solid var(--border)", borderRadius: 3, backgroundColor: "var(--surface)" }}>
                <Typography component="h2" sx={{ color: "var(--navy)", fontSize: 22, fontWeight: 750 }}>
                  For independent vendors
                </Typography>
                <Typography sx={{ mt: 1, color: "var(--grey)", lineHeight: 1.75 }}>
                  Vendors can apply for an account and, after approval, publish products and manage their catalog from the vendor dashboard.
                </Typography>
                <Button component={Link} href="/vendor/register" endIcon={<ArrowForwardIcon />} sx={{ mt: 2, color: "var(--primary-strong)", fontWeight: 700 }}>
                  Apply to sell
                </Button>
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>
    </MainLayouts>
  );
}
