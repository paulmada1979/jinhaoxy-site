// Logs every contact-form inquiry into the sites dashboard (Supabase project
// uswcqetbwqxnvzroqzqo, table `inquiries`) so leads are recorded even when
// nobody reads the info@ inbox. Uses the project's PUBLISHABLE key, which is
// public by design: it can only call the insert-only `log_inquiry` function,
// never read the table. Failures are swallowed so the form always works.
const SUPABASE_URL = "https://uswcqetbwqxnvzroqzqo.supabase.co";
const PUBLISHABLE_KEY = "sb_publishable_lp5LMe8oJN6eeXVjzBbQxQ_wJ_LUKUB";

export async function logInquiry(i: {
  name: string;
  email: string;
  company?: string;
  product?: string;
  landingPage?: string;
  message: string;
  country?: string;
}): Promise<void> {
  try {
    await fetch(`${SUPABASE_URL}/rest/v1/rpc/log_inquiry`, {
      method: "POST",
      headers: {
        apikey: PUBLISHABLE_KEY,
        Authorization: `Bearer ${PUBLISHABLE_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        p_site_key: "jinhao",
        p_contact_name: i.name,
        p_contact_email: i.email,
        p_company: i.company || null,
        p_product: i.product || null,
        p_landing_page: i.landingPage || null,
        p_message: i.message,
        p_country: i.country || null,
      }),
      signal: AbortSignal.timeout(4000),
    });
  } catch (e) {
    console.error("logInquiry failed", e);
  }
}
