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
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import MainLayouts from "../../layouts/MainLayouts";
import { getSupabaseClient } from "../../src/lib/supabase";
import { verifyPasswordRecoveryAccount } from "../../src/lib/supabase-marketplace";

type AccountType = "vendor" | "admin";

type PasswordResetFormProps = {
  accountType: AccountType;
};

const accountDetails = {
  vendor: {
    eyebrow: "Vendor portal",
    title: "Set a new password",
    loginHref: "/vendor/login",
  },
  admin: {
    eyebrow: "Marketplace administration",
    title: "Reset owner password",
    loginHref: "/admin/login",
  },
};

type ResetStatus = "checking" | "ready" | "updating" | "success" | "error";

export default function PasswordResetForm({
  accountType,
}: PasswordResetFormProps) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [status, setStatus] = useState<ResetStatus>("checking");
  const [message, setMessage] = useState("");
  const [messageIsError, setMessageIsError] = useState(false);
  const details = accountDetails[accountType];

  useEffect(() => {
    let active = true;
    let checked = false;
    let client: ReturnType<typeof getSupabaseClient>;

    try {
      client = getSupabaseClient();
    } catch (clientError) {
      setStatus("error");
      setMessageIsError(true);
      setMessage(
        clientError instanceof Error
          ? clientError.message
          : "Supabase is not configured."
      );
      return () => {
        active = false;
      };
    }

    const verifySession = async () => {
      if (checked) return;
      checked = true;

      try {
        const { data, error } = await client.auth.getSession();
        if (error) throw error;
        if (!data.session) {
          throw new Error("This password reset link is invalid or has expired.");
        }

        await verifyPasswordRecoveryAccount(accountType);
        if (active) setStatus("ready");
      } catch (resetError) {
        if (!active) return;
        setStatus("error");
        setMessageIsError(true);
        setMessage(
          resetError instanceof Error
            ? resetError.message
            : "Unable to verify this password reset link."
        );
      }
    };

    const {
      data: { subscription },
    } = client.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY" && session) {
        checked = false;
        queueMicrotask(() => void verifySession());
      }
    });

    void verifySession();

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [accountType]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage("");
    setMessageIsError(false);

    if (password.length < 8) {
      setStatus("ready");
      setMessageIsError(true);
      setMessage("Your password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setStatus("ready");
      setMessageIsError(true);
      setMessage("The passwords do not match.");
      return;
    }

    setStatus("updating");

    let passwordUpdated = false;
    try {
      const client = getSupabaseClient();
      await verifyPasswordRecoveryAccount(accountType);
      const { error } = await client.auth.updateUser({ password });
      if (error) throw error;
      passwordUpdated = true;

      const { error: signOutError } = await client.auth.signOut();
      if (signOutError) {
        throw new Error(
          "Your password was updated, but automatic sign-out failed. Please sign out before sharing this device."
        );
      }

      setStatus("success");
      setMessageIsError(false);
      setMessage("Your password has been updated. Redirecting to sign in...");
      window.setTimeout(() => router.replace(details.loginHref), 1200);
    } catch (resetError) {
      setStatus("ready");
      setMessageIsError(true);
      const fallbackMessage = passwordUpdated
        ? "Your password was updated, but automatic sign-out failed. Please sign out before sharing this device."
        : "Unable to update your password.";
      setMessage(
        resetError instanceof Error ? resetError.message : fallbackMessage
      );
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
                    Choose a new password with at least 8 characters.
                  </Typography>
                </Box>

                {status === "checking" ? (
                  <Alert severity="info">Verifying your reset link...</Alert>
                ) : null}
                {message ? (
                  <Alert
                    severity={
                      messageIsError
                        ? "error"
                        : status === "success"
                          ? "success"
                          : "info"
                    }
                  >
                    {message}
                  </Alert>
                ) : null}

                {status === "ready" || status === "updating" ? (
                  <Box component="form" onSubmit={handleSubmit}>
                    <Stack spacing={2}>
                      <TextField
                        label="New password"
                        type="password"
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        autoComplete="new-password"
                        inputProps={{ minLength: 8 }}
                        required
                        fullWidth
                      />
                      <TextField
                        label="Confirm new password"
                        type="password"
                        value={confirmPassword}
                        onChange={(event) => setConfirmPassword(event.target.value)}
                        autoComplete="new-password"
                        inputProps={{ minLength: 8 }}
                        required
                        fullWidth
                      />
                      <Button
                        type="submit"
                        disabled={status === "updating"}
                        variant="contained"
                        sx={{
                          backgroundColor: "var(--primary-strong)",
                          color: "#fff",
                          py: 1.5,
                          borderRadius: 2,
                          "&:hover": { backgroundColor: "#006b53" },
                        }}
                      >
                        {status === "updating" ? "Updating password..." : "Update password"}
                      </Button>
                    </Stack>
                  </Box>
                ) : null}

                <Button
                  href={details.loginHref}
                  sx={{ alignSelf: "flex-start", color: "var(--primary-strong)" }}
                >
                  Back to sign in
                </Button>
              </Stack>
            </CardContent>
          </Card>
        </Container>
      </Box>
    </MainLayouts>
  );
}
