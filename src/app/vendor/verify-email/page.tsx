"use client";

import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import ErrorOutlineRoundedIcon from "@mui/icons-material/ErrorOutlineRounded";
import { Alert, Box, Button, Card, CardContent, Container, Stack, Typography } from "@mui/material";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import MainLayouts from "../../../../layouts/MainLayouts";

type VerificationState = "loading" | "confirmed" | "error";

export default function VendorEmailVerificationPage() {
  const searchParams = useSearchParams();
  const [state, setState] = useState<VerificationState>("loading");
  const [message, setMessage] = useState("Verifying your email address…");

  useEffect(() => {
    const token = searchParams.get("token");

    if (!token) {
      setState("error");
      setMessage("This confirmation link is missing information. Please request a new one.");
      return;
    }

    let active = true;
    const verifyEmail = async () => {
      try {
        const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
        if (!supabaseUrl) throw new Error("Supabase is not configured.");

        const response = await fetch(`${supabaseUrl}/auth/v1/verify`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            apikey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "",
          },
          body: JSON.stringify({ token, type: "signup" }),
        });
        const result = await response.json() as { message?: string; error?: string };

        if (!response.ok) throw new Error(result.message || result.error || "Email verification failed.");
        if (!active) return;

        setState("confirmed");
        setMessage("Your vendor email address is confirmed. You can now sign in.");
      } catch (verificationError) {
        if (!active) return;

        setState("error");
        setMessage(
          verificationError instanceof Error
            ? verificationError.message
            : "We could not confirm your email address. Please try again."
        );
      }
    };

    void verifyEmail();

    return () => {
      active = false;
    };
  }, [searchParams]);

  const isConfirmed = state === "confirmed";
  const isError = state === "error";

  return (
    <MainLayouts>
      <Box sx={{ minHeight: "70vh", display: "grid", placeItems: "center", backgroundColor: "var(--background)", px: 2, py: { xs: 5, md: 8 } }}>
        <Container maxWidth="sm">
          <Card sx={{ border: "1px solid var(--border)", borderRadius: 3, backgroundColor: "var(--surface)", boxShadow: "0 16px 40px rgba(16,42,67,.08)" }}>
            <CardContent sx={{ p: { xs: 3, md: 5 } }}>
              <Stack spacing={3} alignItems="center" textAlign="center">
                <Box
                  sx={{
                    width: 84,
                    height: 84,
                    display: "grid",
                    placeItems: "center",
                    borderRadius: "50%",
                    backgroundColor: isConfirmed ? "rgba(0,155,119,.1)" : isError ? "#fff0ed" : "#eef2f6",
                    color: isConfirmed ? "var(--primary-strong)" : isError ? "#bf5538" : "var(--navy)",
                  }}
                >
                  {isConfirmed ? (
                    <CheckCircleRoundedIcon sx={{ fontSize: 48 }} />
                  ) : isError ? (
                    <ErrorOutlineRoundedIcon sx={{ fontSize: 48 }} />
                  ) : (
                    <EmailOutlinedIcon sx={{ fontSize: 48 }} />
                  )}
                </Box>

                <Box>
                  <Typography variant="overline" sx={{ color: isConfirmed ? "var(--primary-strong)" : isError ? "#bf5538" : "var(--navy)", fontWeight: 800 }}>
                    {isConfirmed ? "Email confirmed" : isError ? "Confirmation failed" : "Confirming email"}
                  </Typography>
                  <Typography variant="h4" sx={{ mt: 1, color: "var(--navy)", fontWeight: 700 }}>
                    {isConfirmed ? "Your vendor account is ready." : isError ? "We could not verify your account." : "Checking your confirmation link…"}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1, lineHeight: 1.7 }}>
                    {message}
                  </Typography>
                </Box>

                {isConfirmed ? (
                  <Box sx={{ width: "100%" }}>
                    <Alert severity="success">
                      Your email has been verified. Your vendor profile is now ready for review.
                    </Alert>
                  </Box>
                ) : null}

                {isError ? (
                  <Box sx={{ width: "100%" }}>
                    <Alert severity="error">
                      The link may have expired or already been used. Please register again or request a new confirmation email.
                    </Alert>
                  </Box>
                ) : null}

                {isConfirmed ? (
                  <Button
                    component={Link}
                    href="/vendor/login"
                    variant="contained"
                    sx={{ width: "100%", background: "var(--primary-strong)", px: 3, py: 1.5, borderRadius: 2, fontWeight: 700, "&:hover": { background: "#006b53" } }}
                  >
                    Go back and login
                  </Button>
                ) : null}

                <Button component={Link} href="/vendor/register" sx={{ color: "var(--primary-strong)", fontWeight: 700 }}>
                  Return to vendor registration
                </Button>
              </Stack>
            </CardContent>
          </Card>
        </Container>
      </Box>
    </MainLayouts>
  );
}
