"use client";

import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Grid,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import MainLayouts from "../../../../layouts/MainLayouts";
import { MARKETPLACE_CATEGORIES } from "@/lib/marketplace-categories";
import {
  getProductImageValidationError,
  addProductToVendor,
  deleteMarketplaceProduct,
  getVendorActivities,
  getVendorProducts,
  logoutVendor,
  MarketActivity,
  MarketProduct,
  MarketVendor,
  subscribeToVendorSession,
} from "../../../lib/supabase-marketplace";
import { currencyFormatter } from "../../../../utility";

export default function VendorDashboardPage() {
  const router = useRouter();
  const [vendor, setVendor] = useState<MarketVendor | null>(null);
  const [products, setProducts] = useState<MarketProduct[]>([]);
  const [activities, setActivities] = useState<MarketActivity[]>([]);
  const [loading, setLoading] = useState(true);
  const categoryOptions = Array.from(new Set([
    ...MARKETPLACE_CATEGORIES,
    ...products.map((product) => product.category).filter(Boolean),
  ]));
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [productToDelete, setProductToDelete] = useState<MarketProduct | null>(null);
  const [deletingProductId, setDeletingProductId] = useState<string | null>(null);
  const [productError, setProductError] = useState("");
  const [productNotice, setProductNotice] = useState("");
  const [form, setForm] = useState({
    name: "",
    category: "",
    description: "",
    price: "",
    stock: "",
  });

  useEffect(() => {
    return subscribeToVendorSession((currentVendor, sessionError) => {
      if (!currentVendor) {
        if (sessionError) setError(sessionError);
        setLoading(false);
        router.replace("/vendor/login");
        return;
      }

      setVendor(currentVendor);
      Promise.all([
        getVendorProducts(currentVendor.id),
        getVendorActivities(currentVendor.id),
      ])
        .then(([vendorProducts, vendorActivities]) => {
          setProducts(vendorProducts);
          setActivities(vendorActivities);
        })
        .catch((loadError) => {
          setError(loadError instanceof Error ? loadError.message : "Unable to load dashboard.");
        })
        .finally(() => setLoading(false));
    });
  }, [router]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!vendor) {
      return;
    }

    setError("");
    setSubmitting(true);
    try {
      await addProductToVendor(vendor, {
        ...form,
        price: Number(form.price),
        stock: Number(form.stock),
        imageFile,
      });
      setForm({ name: "", category: "", description: "", price: "", stock: "" });
      setImageFile(null);
      const [vendorProducts, vendorActivities] = await Promise.all([
        getVendorProducts(vendor.id),
        getVendorActivities(vendor.id),
      ]);
      setProducts(vendorProducts);
      setActivities(vendorActivities);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Unable to publish product.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleImageSelection = (file: File | null) => {
    setError("");
    if (!file) {
      setImageFile(null);
      return;
    }

    const validationError = getProductImageValidationError(file);
    if (validationError) {
      setImageFile(null);
      setError(validationError);
      return;
    }
    setImageFile(file);
  };

  const handleDeleteProduct = async () => {
    if (!vendor || !productToDelete) return;

    setProductError("");
    setProductNotice("");
    setDeletingProductId(productToDelete.id);

    try {
      const deleted = await deleteMarketplaceProduct(productToDelete.id);
      setProducts((current) =>
        current.filter((product) => product.id !== productToDelete.id)
      );
      setProductNotice(
        deleted.imageCleanupWarning ??
          `${productToDelete.name} was deleted from your products.`
      );
      setProductToDelete(null);
    } catch (deleteError) {
      setProductError(
        deleteError instanceof Error
          ? deleteError.message
          : "Unable to delete this product."
      );
    } finally {
      setDeletingProductId(null);
    }
  };

  const handleLogout = async () => {
    await logoutVendor();
    router.push("/vendor/login");
  };

  if (!vendor) {
    return (
      <MainLayouts>
        <Box sx={{ minHeight: "60vh", display: "grid", placeItems: "center", backgroundColor: "var(--background)" }}>
          {loading ? <CircularProgress aria-label="Loading vendor dashboard" color="primary" /> : null}
        </Box>
      </MainLayouts>
    );
  }

  return (
    <MainLayouts>
      <Box sx={{ minHeight: "70vh", py: { xs: 4, md: 6 }, backgroundColor: "var(--background)" }}>
        <Container maxWidth="lg">
          <Stack direction={{ xs: "column", md: "row" }} justifyContent="space-between" alignItems={{ xs: "flex-start", md: "center" }} spacing={2} sx={{ mb: { xs: 3, md: 4 } }}>
            <Box>
              <Typography component="p" variant="overline" sx={{ display: "block", color: "var(--primary-strong)", fontWeight: 800, letterSpacing: "0.12em", mb: 1 }}>
                Vendor dashboard
              </Typography>
              <Typography component="h1" variant="h3" sx={{ color: "var(--navy)", fontWeight: 750, letterSpacing: "-0.025em" }}>
                {vendor.storeName}
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{ mt: 1 }}>
                Manage your products and track your shop activity.
              </Typography>
            </Box>
            <Button variant="outlined" onClick={handleLogout} sx={{ borderColor: "var(--primary-strong)", color: "var(--primary-strong)", borderRadius: 2, px: 2.5, fontWeight: 650 }}>
              Log out
            </Button>
          </Stack>

          <Grid container spacing={2.5} sx={{ mb: 4 }}>
            <Grid item xs={12} md={4}>
              <Card sx={{ borderRadius: 2.5, boxShadow: "0 8px 24px rgba(16,42,67,.05)", border: "1px solid var(--border)" }}>
                <CardContent sx={{ px: 3, py: 2.5 }}>
                  <Typography variant="overline" color="text.secondary" sx={{ fontWeight: 700, letterSpacing: "0.08em" }}>Products</Typography>
                  <Typography variant="h3" sx={{ color: "var(--navy)", fontWeight: 750, mt: 0.5 }}>{products.length}</Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={4}>
              <Card sx={{ borderRadius: 2.5, boxShadow: "0 8px 24px rgba(16,42,67,.05)", border: "1px solid var(--border)" }}>
                <CardContent sx={{ px: 3, py: 2.5 }}>
                  <Typography variant="overline" color="text.secondary" sx={{ fontWeight: 700, letterSpacing: "0.08em" }}>Owner</Typography>
                  <Typography variant="h5" sx={{ color: "var(--navy)", fontWeight: 700, mt: 0.5 }}>{vendor.fullName}</Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={4}>
              <Card sx={{ borderRadius: 2.5, boxShadow: "0 8px 24px rgba(16,42,67,.05)", border: "1px solid var(--border)" }}>
                <CardContent sx={{ px: 3, py: 2.5 }}>
                  <Typography variant="overline" color="text.secondary" sx={{ fontWeight: 700, letterSpacing: "0.08em" }}>Email</Typography>
                  <Typography variant="body1" sx={{ color: "var(--navy)", fontWeight: 650, mt: 0.5, overflowWrap: "anywhere" }}>{vendor.email}</Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {vendor.status === "pending" ? (
            <Alert severity="warning" sx={{ mb: 3 }}>
              Your shop is being reviewed. You can prepare your store, but product publishing unlocks after owner approval.
            </Alert>
          ) : null}
          {vendor.status === "suspended" ? (
            <Alert severity="error" sx={{ mb: 3 }}>
              Your shop is paused and cannot publish products. Contact the marketplace owner for more information.
            </Alert>
          ) : null}

          <Grid container spacing={3}>
            <Grid item xs={12} md={5}>
              <Card sx={{ borderRadius: 2.5, boxShadow: "0 8px 26px rgba(16,42,67,.06)", border: "1px solid var(--border)" }}>
                <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
                  <Typography component="h2" variant="h5" sx={{ mb: 2.5, color: "var(--navy)", fontWeight: 750 }}>Add new product</Typography>
                  {error ? <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>{error}</Alert> : null}
                  {vendor.status === "approved" ? <form onSubmit={handleSubmit}>
                    <Stack spacing={2}>
                      <TextField required label="Product name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} fullWidth />
                      <TextField
                        select
                        required
                        label="Category"
                        value={form.category}
                        onChange={(event) => setForm({ ...form, category: event.target.value })}
                        helperText="Choose the category that best describes your product."
                        fullWidth
                      >
                        <MenuItem value="" disabled>Select a category</MenuItem>
                        {categoryOptions.map((category) => (
                          <MenuItem key={category} value={category}>{category}</MenuItem>
                        ))}
                      </TextField>
                      <TextField required label="Description" multiline minRows={3} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} fullWidth />
                      <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                        <TextField required label="Price" type="number" inputProps={{ min: 0, step: "0.01" }} value={form.price} onChange={(event) => setForm({ ...form, price: event.target.value })} fullWidth />
                        <TextField required label="Stock" type="number" inputProps={{ min: 0, step: 1 }} value={form.stock} onChange={(event) => setForm({ ...form, stock: event.target.value })} fullWidth />
                      </Stack>
                      <Button component="label" variant="outlined" sx={{ borderColor: "var(--border)", color: "var(--navy)" }}>
                        {imageFile ? imageFile.name : "Choose product photo"}
                        <input
                          hidden
                          accept="image/jpeg,image/png,image/webp"
                          type="file"
                          onChange={(event) => handleImageSelection(event.target.files?.[0] ?? null)}
                        />
                      </Button>
                      <Typography variant="caption" color="text.secondary">
                        JPG, PNG, or WebP · maximum 5 MB
                      </Typography>
                      <Button type="submit" disabled={submitting} variant="contained" sx={{ background: "var(--primary-strong)", color: "#fff", borderRadius: 2, py: 1.4, "&:hover": { background: "#006b53" } }}>
                        {submitting ? "Uploading and publishing..." : "Publish product"}
                      </Button>
                    </Stack>
                  </form> : null}
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={7}>
              <Card sx={{ borderRadius: 2.5, boxShadow: "0 8px 26px rgba(16,42,67,.06)", border: "1px solid var(--border)" }}>
                <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
                  <Typography component="h2" variant="h5" sx={{ mb: 2.5, color: "var(--navy)", fontWeight: 750 }}>Your products</Typography>
                  {productError ? <Alert severity="error" sx={{ mb: 2 }}>{productError}</Alert> : null}
                  {productNotice ? <Alert severity={productNotice.startsWith("Product deleted, but") ? "warning" : "success"} sx={{ mb: 2 }}>{productNotice}</Alert> : null}
                  <Stack spacing={2}>
                    {products.length === 0 ? (
                      <Alert severity="info">You have not published any products yet.</Alert>
                    ) : (
                      products.map((product) => (
                        <Box key={product.id} sx={{ p: { xs: 2, sm: 2.5 }, border: "1px solid var(--border)", borderRadius: 2, background: "var(--surface)" }}>
                          <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" spacing={2}>
                            <Box>
                              <Typography variant="h6" sx={{ color: "var(--navy)", fontWeight: 750 }}>{product.name}</Typography>
                              <Typography variant="body2" color="text.secondary" sx={{ display: "block", mt: 0.5 }}>{product.category}</Typography>
                            </Box>
                            <Stack direction={{ xs: "row", sm: "column" }} alignItems={{ xs: "center", sm: "flex-end" }} justifyContent="space-between" spacing={1}>
                              <Typography variant="h6" sx={{ color: "var(--navy)", fontWeight: 750, whiteSpace: "nowrap" }}>
                                {currencyFormatter(product.price, { currency: "NGN" })}
                              </Typography>
                              <Button
                                size="small"
                                color="error"
                                startIcon={<DeleteOutlineIcon />}
                                onClick={() => {
                                  setProductError("");
                                  setProductNotice("");
                                  setProductToDelete(product);
                                }}
                                disabled={deletingProductId !== null}
                                aria-label={`Delete ${product.name}`}
                              >
                                Delete product
                              </Button>
                            </Stack>
                          </Stack>
                          <Typography variant="body2" sx={{ display: "block", mt: 1.5, color: "var(--color)" }}>{product.description}</Typography>
                          <Typography variant="caption" sx={{ display: "block", mt: 1, color: "var(--grey)" }}>Stock: {product.stock}</Typography>
                        </Box>
                      ))
                    )}
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          <Box sx={{ mt: 4 }}>
            <Card sx={{ borderRadius: 2.5, boxShadow: "0 8px 24px rgba(16,42,67,.05)", border: "1px solid var(--border)" }}>
              <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
                <Typography component="h2" variant="h5" sx={{ mb: 2.5, color: "var(--navy)", fontWeight: 750 }}>Recent activity</Typography>
                <Stack spacing={1.5}>
                  {activities.length === 0 ? (
                    <Alert severity="info">No activity recorded yet.</Alert>
                  ) : (
                    activities.map((activity) => (
                      <Box key={activity.id} sx={{ p: 2, background: "var(--background)", borderRadius: 2, border: "1px solid var(--border)" }}>
                        <Typography variant="body2" sx={{ color: "var(--navy)", fontWeight: 750 }}>{activity.type}</Typography>
                        <Typography variant="body2" sx={{ color: "var(--color)", mt: 0.5 }}>{activity.description}</Typography>
                        <Typography variant="caption" sx={{ display: "block", color: "var(--grey)", mt: 1 }}>
                          {new Date(activity.createdAt).toLocaleString()}
                        </Typography>
                      </Box>
                    ))
                  )}
                </Stack>
              </CardContent>
            </Card>
          </Box>

          <Dialog
            open={Boolean(productToDelete)}
            onClose={() => {
              if (!deletingProductId) setProductToDelete(null);
            }}
            aria-labelledby="delete-product-title"
          >
            <DialogTitle id="delete-product-title">Delete this product?</DialogTitle>
            <DialogContent>
              <DialogContentText>
                {productToDelete
                  ? `“${productToDelete.name}” will be removed from your shop. This action cannot be undone.`
                  : ""}
              </DialogContentText>
              {productError ? <Alert severity="error" sx={{ mt: 2 }}>{productError}</Alert> : null}
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 2 }}>
              <Button
                onClick={() => setProductToDelete(null)}
                disabled={deletingProductId !== null}
              >
                Cancel
              </Button>
              <Button
                color="error"
                variant="contained"
                onClick={handleDeleteProduct}
                disabled={deletingProductId !== null}
              >
                {deletingProductId ? "Deleting..." : "Delete product"}
              </Button>
            </DialogActions>
          </Dialog>
        </Container>
      </Box>
    </MainLayouts>
  );
}
