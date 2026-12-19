"use client";

import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Container,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import Link from "next/link";
import { useEffect, useState } from "react";
import MainLayouts from "../../../../../layouts/MainLayouts";
import {
  getMarketplaceProduct,
  MarketProduct,
} from "../../../../lib/supabase-marketplace";

const currency = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
});

export default function MarketplaceProductDetailsPage({
  params,
}: {
  params: { id: string };
}) {
  const [product, setProduct] = useState<MarketProduct | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    getMarketplaceProduct(params.id)
      .then((loadedProduct) => {
        if (active) setProduct(loadedProduct);
      })
      .catch((loadError) => {
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "We could not load this product. Please try again."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [params.id]);

  return (
    <MainLayouts>
      <Box sx={{ minHeight: "70vh", py: { xs: 4, md: 7 }, background: "#f7f4ef" }}>
        <Container maxWidth="lg">
          <Button
            component={Link}
            href="/marketplace"
            startIcon={<ArrowBackIcon />}
            sx={{ mb: 3, color: "#203c35", fontWeight: 700 }}
          >
            Back to marketplace
          </Button>

          {loading ? (
            <Box sx={{ minHeight: 360, display: "grid", placeItems: "center" }}>
              <CircularProgress aria-label="Loading product details" />
            </Box>
          ) : error ? (
            <Alert severity="error">{error}</Alert>
          ) : !product ? (
            <Paper sx={{ p: { xs: 3, md: 6 }, textAlign: "center", borderRadius: 3 }}>
              <Typography component="h1" variant="h5" sx={{ color: "#203c35", fontWeight: 750 }}>
                Product not found
              </Typography>
              <Typography color="text.secondary" sx={{ mt: 1 }}>
                This product may have been removed or is no longer available.
              </Typography>
            </Paper>
          ) : (
            <Paper
              component="article"
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", md: "minmax(0, 1fr) minmax(0, 1fr)" },
                gap: { xs: 3, md: 5 },
                p: { xs: 2, sm: 3, md: 4 },
                border: "1px solid #e2e7e1",
                borderRadius: 3,
                boxShadow: "0 12px 36px rgba(32,60,53,.07)",
              }}
            >
              <Box
                sx={{
                  minHeight: { xs: 260, sm: 360 },
                  aspectRatio: { xs: "1 / 1", md: "auto" },
                  display: "grid",
                  placeItems: "center",
                  overflow: "hidden",
                  borderRadius: 2,
                  backgroundColor: "#f0f3f6",
                }}
              >
                {product.image ? (
                  <Box
                    component="img"
                    src={product.image}
                    alt={product.name}
                    sx={{ display: "block", width: "100%", height: "100%", objectFit: "contain", p: 2 }}
                  />
                ) : (
                  <Typography color="text.secondary">No product image available</Typography>
                )}
              </Box>

              <Stack spacing={2.25} sx={{ py: { md: 1 } }}>
                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                  {product.category ? (
                    <Chip label={product.category} size="small" sx={{ backgroundColor: "#e7f2eb", color: "#203c35", fontWeight: 650 }} />
                  ) : null}
                  <Chip
                    label={product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}
                    size="small"
                    color={product.stock > 0 ? "success" : "default"}
                    variant="outlined"
                  />
                </Stack>

                <Box>
                  <Typography component="h1" variant="h4" sx={{ color: "#203c35", fontWeight: 800, lineHeight: 1.2 }}>
                    {product.name}
                  </Typography>
                  <Typography sx={{ mt: 1, color: "text.secondary" }}>
                    Sold by <strong>{product.storeName}</strong>
                    {product.vendorName ? ` · ${product.vendorName}` : ""}
                  </Typography>
                </Box>

                <Typography variant="h4" sx={{ color: "#006b53", fontWeight: 800 }}>
                  {currency.format(product.price)}
                </Typography>

                <Box>
                  <Typography component="h2" variant="h6" sx={{ color: "#203c35", fontWeight: 750, mb: 1 }}>
                    Product description
                  </Typography>
                  <Typography sx={{ color: "#52615b", whiteSpace: "pre-wrap", lineHeight: 1.75 }}>
                    {product.description || "The seller has not added a description for this product yet."}
                  </Typography>
                </Box>

                <Button
                  component={Link}
                  href="/marketplace"
                  variant="contained"
                  sx={{
                    alignSelf: { sm: "flex-start" },
                    mt: 1,
                    px: 3,
                    py: 1.25,
                    backgroundColor: "#006b53",
                    fontWeight: 750,
                    "&:hover": { backgroundColor: "#005844" },
                  }}
                >
                  Continue shopping
                </Button>
              </Stack>
            </Paper>
          )}
        </Container>
      </Box>
    </MainLayouts>
  );
}
