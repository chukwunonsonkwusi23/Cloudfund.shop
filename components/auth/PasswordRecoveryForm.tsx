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
import { FormEvent, useState } from "react";
import MainLayouts from "../../layouts/MainLayouts";
import { sendPasswordRecoveryEmail } from "../../src/lib/supabase-marketplace";

type AccountType = "vendor" | "admin";

type PasswordRecoveryFormProps = {
  accountType: AccountType;
};

const accountDetails = {
  vendor: {
    eyebrow: "Vendor portal",
    title: "Recover your password",
    backHref: "/vendor/login",
    backLabel: "Back to vendor sign in",
  },
  admin: {
    eyebrow: "Marketplace administration",
    title: "Recover owner password",
    backHref: "/admin/login",
    backLabel: "Back to owner sign in",
  },
};

export default function PasswordRecoveryForm({
  accountType,
}: PasswordRecoveryFormProps) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const details = accountDetails[accountType];

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      await sendPasswordRecoveryEmail(email, accountType);
      setSent(true);
    } catch (recoveryError) {
      setError(
        recoveryError instanceof Error
          ? recoveryError.message
          : "Unable to send a password recovery email."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <MainLayouts>
      <Box
        sx={{
          minHeight: "70vh",
          backgroundColor: "var(--background)",
          py: { xs: 5, md: 8 },
        }}
      >
        <Container maxWidth="sm">
          <Card
            sx={{
              border: "1px solid var(--border)",
              borderRadius: 3,
              backgroundColor: "var(--surface)",
              boxShadow: "0 16px 40px rgba(16,42,67,.08)",
            }}
          >
            <CardContent sx={{ p: { xs: 2.5, sm: 4 } }}>
              <Stack spacing={3}>
                <Box>
                  <Typography
                    variant="overline"
                    sx={{ color: "var(--primary-strong)", fontWeight: 700 }}
                  >
                    {details.eyebrow}
                  </Typography>
                  <Typography
                    component="h1"
                    variant="h4"
                    sx={{ color: "var(--navy)", fontWeight: 750 }}
                  >
                    {details.title}
                  </Typography>
                  <Typography color="text.secondary" sx={{ mt: 1 }}>
                    Enter the email address linked to your account. If it
                    matches an account, we’ll send a password reset link.
                  </Typography>
                </Box>

                {error ? <Alert severity="error">{error}</Alert> : null}
                {sent ? (
                  <Alert severity="success">
                    If an account exists for this email, a password reset link
                    has been sent. Check your inbox and spam folder.
                  </Alert>
                ) : (
                  <Box component="form" onSubmit={handleSubmit}>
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
                      <Button
                        type="submit"
                        disabled={submitting}
                        variant="contained"
                        sx={{
                          backgroundColor: "var(--primary-strong)",
                          color: "#fff",
                          py: 1.5,
                          borderRadius: 2,
                          "&:hover": { backgroundColor: "#006b53" },
                        }}
                      >
                        {submitting ? "Sending reset link..." : "Send reset link"}
                      </Button>
                    </Stack>
                  </Box>
                )}

                <Link
                  href={details.backHref}
                  style={{ color: "var(--primary-strong)", width: "fit-content" }}
                >
                  {details.backLabel}
                </Link>
              </Stack>
            </CardContent>
          </Card>
        </Container>
      </Box>
    </MainLayouts>
  );
}
