"use client";

import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Container,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import MainLayouts from "../../../../layouts/MainLayouts";
import { registerVendor } from "../../../lib/supabase-marketplace";

export default function VendorRegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    fullName: "",
    storeName: "",
    email: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (field: string, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setNotice("");
    setSubmitting(true);

    try {
      const registration = await registerVendor(form);
      if (registration.needsEmailConfirmation) {
        setNotice("Check your email to confirm your account, then sign in to continue.");
        return;
      }
      router.push("/vendor/dashboard");
    } catch (registrationError) {
      setError(
        registrationError instanceof Error
          ? registrationError.message
          : "Unable to create the vendor account."
      );
        } finally {
          setSubmitting(false);
    }
  };

  return (
    <MainLayouts>
      <Box sx={{ minHeight: "70vh", backgroundColor: "var(--background)", py: { xs: 5, md: 8 } }}>
        <Container maxWidth="sm">
          <Card sx={{ border: "1px solid var(--border)", borderRadius: 3, backgroundColor: "var(--surface)", boxShadow: "0 16px 40px rgba(16,42,67,.08)" }}>
            <CardContent sx={{ p: { xs: 2.5, sm: 4 } }}>
              <Stack spacing={3}>
                <Box>
                  <Typography variant="overline" sx={{ color: "var(--primary-strong)", fontWeight: 700 }}>
                    New vendor
                  </Typography>
                  <Typography variant="h4" sx={{ color: "var(--navy)", fontWeight: 750 }}>
                    Create your vendor account
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                    New shops are reviewed before product listings go live.
                  </Typography>
                </Box>

                {error ? <Alert severity="error">{error}</Alert> : null}
                {notice ? <Alert severity="success">{notice}</Alert> : null}

                <form onSubmit={handleSubmit}>
                  <Stack spacing={2}>
                    <TextField
                      label="Full name"
                      value={form.fullName}
                      onChange={(event) => handleChange("fullName", event.target.value)}
                      autoComplete="name"
                      required
                      fullWidth
                    />
                    <TextField
                      label="Store name"
                      value={form.storeName}
                      onChange={(event) => handleChange("storeName", event.target.value)}
                      autoComplete="organization"
                      required
                      fullWidth
                    />
                    <TextField
                      label="Business email"
                      type="email"
                      value={form.email}
                      onChange={(event) => handleChange("email", event.target.value)}
                      autoComplete="email"
                      required
                      fullWidth
                    />
                    <TextField
                      label="Password"
                      type="password"
                      value={form.password}
                      onChange={(event) => handleChange("password", event.target.value)}
                      autoComplete="new-password"
                      required
                      fullWidth
                    />
                    <Button type="submit" disabled={submitting} variant="contained" sx={{ background: "var(--primary-strong)", color: "#fff", py: 1.5, borderRadius: 2, "&:hover": { background: "#006b53" } }}>
                      {submitting ? "Creating account..." : "Create account"}
                    </Button>
                  </Stack>
                </form>

                <Button component={Link} href="/vendor/login" sx={{ color: "var(--primary-strong)" }}>
                  Already have an account? Login
                </Button>
              </Stack>
            </CardContent>
          </Card>
        </Container>
      </Box>
    </MainLayouts>
  );
}
