import { redirect } from "next/navigation"

export async function GET() {
  const clientId = process.env.GOOGLE_CLIENT_ID
  const redirectUri = `${process.env.NEXTAUTH_URL}/api/auth/google/callback`
  const scope = "openid profile email"
  const responseType = "code"

  const params = new URLSearchParams({
    client_id: clientId!,
    redirect_uri: redirectUri,
    response_type: responseType,
    scope,
    access_type: "offline",
  })

  redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`)
}
