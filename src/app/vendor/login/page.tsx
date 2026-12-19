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
import { loginVendor } from "../../../lib/supabase-marketplace";

export default function VendorLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      await loginVendor(email, password);
      router.push("/vendor/dashboard");
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : "Unable to log in.");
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
                    Vendor portal
                  </Typography>
                  <Typography variant="h4" sx={{ color: "var(--navy)", fontWeight: 750 }}>
                    Sign in to your vendor dashboard
                  </Typography>
                </Box>

                {error ? <Alert severity="error">{error}</Alert> : null}

                <form onSubmit={handleSubmit}>
                  <Stack spacing={2}>
                    <TextField
                      label="Email"
                      type="email"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      autoComplete="email"
                      required
                      fullWidth
                    />
                    <TextField
                      label="Password"
                      type="password"
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      autoComplete="current-password"
                      required
                      fullWidth
                    />
                    <Button
                      component={Link}
                      href="/vendor/forgot-password"
                      sx={{ alignSelf: "flex-start", color: "var(--primary-strong)" }}
                    >
                      Forgot password?
                    </Button>
                    <Button type="submit" disabled={submitting} variant="contained" sx={{ background: "var(--primary-strong)", color: "#fff", py: 1.5, borderRadius: 2, "&:hover": { background: "#006b53" } }}>
                      {submitting ? "Signing in..." : "Login"}
                    </Button>
                  </Stack>
                </form>

                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Typography variant="body2" color="text.secondary">
                    Need an account?
                  </Typography>
                  <Button component={Link} href="/vendor/register" sx={{ color: "var(--primary-strong)" }}>
                    Create vendor account
                  </Button>
                </Stack>

              </Stack>
            </CardContent>
          </Card>
        </Container>
      </Box>
    </MainLayouts>
  );
}
