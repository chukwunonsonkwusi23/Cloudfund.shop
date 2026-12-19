"use client";

import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Stack,
  Typography,
} from "@mui/material";
import Link from "next/link";
import { useEffect, useState } from "react";
import MainLayouts from "../../../../layouts/MainLayouts";
import {
  deleteMarketplaceProduct,
  getAllProductsForAdmin,
  MarketProduct,
  subscribeToAdminSession,
} from "../../../lib/supabase-marketplace";
import { currencyFormatter } from "../../../../utility";

export default function AdminProductsPage() {
  const [authorized, setAuthorized] = useState(false);
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState<MarketProduct[]>([]);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [productToDelete, setProductToDelete] = useState<MarketProduct | null>(null);
  const [deletingProductId, setDeletingProductId] = useState<string | null>(null);

  useEffect(() => {
    return subscribeToAdminSession((isAdmin, sessionError) => {
      setAuthorized(isAdmin);
      setError(sessionError ?? "");
      if (!isAdmin) {
        setLoading(false);
        if (!sessionError) {
          setError("Sign in with a marketplace owner account to manage products.");
        }
        return;
      }

      setLoading(true);
      void getAllProductsForAdmin()
        .then(setProducts)
        .catch((loadError) => {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Unable to load marketplace products."
          );
        })
        .finally(() => setLoading(false));
    });
  }, []);

  const handleDeleteProduct = async () => {
    if (!productToDelete) return;

    setError("");
    setNotice("");
    setDeletingProductId(productToDelete.id);

    try {
      const deleted = await deleteMarketplaceProduct(productToDelete.id);
      setProducts((current) =>
        current.filter((product) => product.id !== productToDelete.id)
      );
      setNotice(
        deleted.imageCleanupWarning ??
          `${productToDelete.name} was deleted from the marketplace.`
      );
      setProductToDelete(null);
    } catch (deleteError) {
      setError(
        deleteError instanceof Error
          ? deleteError.message
          : "Unable to delete this product."
      );
    } finally {
      setDeletingProductId(null);
    }
  };

  return (
    <MainLayouts>
      <Box sx={{ minHeight: "70vh", py: { xs: 4, md: 7 }, background: "#f7f4ef" }}>
        <Container maxWidth="lg">
          <Stack spacing={3}>
            <Box>
              <Typography variant="overline" sx={{ color: "#a94438", fontWeight: 800, letterSpacing: "0.12em" }}>
                Owner tools
              </Typography>
              <Typography component="h1" variant="h3" sx={{ color: "#203c35", fontWeight: 750 }}>
                Marketplace products
              </Typography>
              <Typography color="text.secondary" sx={{ mt: 1 }}>
                Review live product listings and remove products that should no longer appear in the marketplace.
              </Typography>
            </Box>

            <Button component={Link} href="/admin/monitoring" sx={{ alignSelf: "flex-start", color: "#203c35", px: 0 }}>
              ← Back to owner monitoring
            </Button>

            {loading ? <Alert severity="info">Loading marketplace products…</Alert> : null}
            {error ? <Alert severity="error">{error}</Alert> : null}
            {notice ? (
              <Alert severity={notice.startsWith("Product deleted, but") ? "warning" : "success"}>
                {notice}
              </Alert>
            ) : null}
            {!loading && !authorized ? (
              <Button component={Link} href="/admin/login" variant="contained" sx={{ alignSelf: "flex-start", background: "#203c35" }}>
                Owner sign in
              </Button>
            ) : null}

            {authorized && !loading && products.length === 0 ? (
              <Alert severity="info">There are no marketplace products to manage.</Alert>
            ) : null}

            {authorized ? products.map((product) => (
              <Card key={product.id} sx={{ border: "1px solid #e2e7e1", borderRadius: 2.5, boxShadow: "0 10px 30px rgba(32,60,53,.05)" }}>
                <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
                  <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" spacing={2}>
                    <Box>
                      <Typography variant="h6" sx={{ color: "#203c35", fontWeight: 750 }}>
                        {product.name}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                        {product.category} · {product.storeName}
                      </Typography>
                      <Typography variant="caption" sx={{ display: "block", color: "#738078", mt: 0.75 }}>
                        Vendor: {product.vendorName} · Stock: {product.stock}
                      </Typography>
                    </Box>
                    <Stack direction={{ xs: "row", sm: "column" }} alignItems={{ xs: "center", sm: "flex-end" }} justifyContent="space-between" spacing={1}>
                      <Typography variant="h6" sx={{ color: "#203c35", fontWeight: 750, whiteSpace: "nowrap" }}>
                        {currencyFormatter(product.price, { currency: "NGN" })}
                      </Typography>
                      <Button
                        color="error"
                        size="small"
                        startIcon={<DeleteOutlineIcon />}
                        aria-label={`Delete ${product.name}`}
                        disabled={deletingProductId !== null}
                        onClick={() => {
                          setError("");
                          setNotice("");
                          setProductToDelete(product);
                        }}
                      >
                        Delete product
                      </Button>
                    </Stack>
                  </Stack>
                </CardContent>
              </Card>
            )) : null}
          </Stack>
        </Container>
      </Box>

      <Dialog
        open={Boolean(productToDelete)}
        onClose={() => {
          if (!deletingProductId) setProductToDelete(null);
        }}
        aria-labelledby="admin-delete-product-title"
      >
        <DialogTitle id="admin-delete-product-title">Delete marketplace product?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            {productToDelete
              ? `“${productToDelete.name}” from ${productToDelete.storeName} will be permanently removed from the marketplace. This action cannot be undone.`
              : ""}
          </DialogContentText>
          {error ? <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert> : null}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setProductToDelete(null)} disabled={deletingProductId !== null}>
            Cancel
          </Button>
          <Button
            color="error"
            variant="contained"
            onClick={handleDeleteProduct}
            disabled={deletingProductId !== null}
          >
            {deletingProductId ? "Deleting…" : "Delete product"}
          </Button>
        </DialogActions>
      </Dialog>
    </MainLayouts>
  );
}
