import { type NextRequest, NextResponse } from "next/server"
import { setSessionCookie, createSession } from "@/lib/session"
import prisma from "@/lib/prisma"

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const code = searchParams.get("code")
  const error = searchParams.get("error")

  if (error) {
    return NextResponse.redirect(new URL(`/login?error=${error}`, request.url))
  }

  if (!code) {
    return NextResponse.redirect(new URL("/login?error=no_code", request.url))
  }

  try {
    // Exchange authorization code for tokens
    const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code,
        client_id: process.env.GOOGLE_CLIENT_ID,
        client_secret: process.env.GOOGLE_CLIENT_SECRET,
        redirect_uri: `${process.env.NEXTAUTH_URL}/api/auth/google/callback`,
        grant_type: "authorization_code",
      }),
    })

    if (!tokenResponse.ok) {
      console.error("[v0] Token exchange failed")
      return NextResponse.redirect(new URL("/login?error=token_failed", request.url))
    }

    const { access_token } = await tokenResponse.json()

    // Fetch user info from Google
    const userResponse = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
      headers: { Authorization: `Bearer ${access_token}` },
    })

    if (!userResponse.ok) {
      console.error("[v0] User info fetch failed")
      return NextResponse.redirect(new URL("/login?error=user_info_failed", request.url))
    }

    const googleUser = await userResponse.json()

    const user = await prisma.user.upsert({
      where: { email: googleUser.email },
      update: { name: googleUser.name },
      create: {
        email: googleUser.email,
        name: googleUser.name,
      },
    })

    // Create session token
    const token = await createSession(user.id, user.email)
    await setSessionCookie(token)

    return NextResponse.redirect(new URL("/", request.url))
  } catch (error) {
    console.error("[v0] OAuth callback error:", error)
    return NextResponse.redirect(new URL("/login?error=callback_failed", request.url))
  }
}
