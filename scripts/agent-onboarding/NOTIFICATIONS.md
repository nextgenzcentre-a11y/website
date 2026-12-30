# Recruiter transactional email and correction-request review

This change extends the new protected recruiter application and recruiter workspace. It does not change the existing student/agent legacy email trigger handlers in index.html. Existing Vercel Resend configuration is used server-side through the dedicated recruitment notification module only; the generic legacy email dispatcher is not called by this flow.

## Actual events and recipients

- Committed application -> receipt to verified Google applicant email and notice to the existing management mailbox.
- Committed approval for agreement review or rejection -> applicant and management notice.
- Authorised certificate issue or revocation -> applicant and management notice, without attached documents or codes.
- Authenticated correction request for the applicant’s own UID and email -> applicant and management receipt; an administrator may mark the request reviewed, also generating applicant and management notification. This deliberately does not change identity, contact/account email, agreement, certificate, commission or payment records automatically.
- Verified application status/correction history available before appointment; signed, active appointment still required for PDF certificate and commission records. The correction request allows a short description, explicitly excludes sensitive details/documents, is protected by exact existing UID and email, and allows one pending at a time with a finite history cap.

Messages use the existing approved sending identity NEXTGENZ CENTRE <admission@nextgenzcentre.space>, fixed management recipient nextgenzcentre@gmail.com, and only the verified immutable applicant email stored with each event. The subject, sender, template and recipients are not controllable through the public request body. Email content consists of event/next steps, opaque request reference and official portal URL; it excludes names, phone numbers, contact-change notes, commission/payment values, agreement details, signed PDFs and certificate verification codes.

## Commit and delivery semantics

The initial pending notification event is recorded in the same conditional write as the underlying application/decision/correction/issue. The protected store then conditionally claims a role-specific dispatch before attempting the server-to-server mail provider. Per-role stable Resend Idempotency-Key, persisted state, conditional claim, 60-second retry gap, maximum 3 ambiguous attempts and a 20-hour retry cutoff prevent blind duplicate sends within Resend's documented 24-hour idempotency retention window. Missing provider configuration counts as no attempt and leaves the notification pending. Successful HTTP/JSON provider acceptance with a nonempty message ID is labelled “Accepted by email service,” never delivered to inbox. Ambiguous responses or crashed claims remain unconfirmed; old or exhausted ambiguous events require manual provider reconciliation. An admin can retry only a pending event with a safe retry window; no arbitrary message or recipient is accepted. No mail failure reverses a committed application or certificate.

Official provider idempotency documentation: https://resend.com/docs/dashboard/emails/idempotency-keys

## Pre-production checklist

- Confirm the exact Vercel production project and authorised sender domain; provision RESEND_API_KEY only through Vercel secure environment configuration. No secrets in repo/client code. Use sending-only scope for the verified domain. Verify provider-account limits and deliverability without exposing private student/agent records.
- Correct Firebase Google sign-in domain/provider configuration and protected server-side storage/rules first; if the rules, verified UID/email, or protected store are not ready, no recruiter request should commit or trigger notification.
- Verify production with a purpose-made test applicant and explicitly authorised private recipient after owner permits sending real test messages. This task used only mock provider calls; no real message was sent and inbox delivery is unverified.
- Generic existing legacy email notifications are preserved, but their arbitrary recipient/body endpoint originated outside this targeted recruitment implementation; audit and harden the legacy dispatcher separately with compatible authenticated event routing before treating all legacy workflows as protected.

## Verification

Run `node --test scripts/agent-onboarding/agent-onboarding.test.mjs scripts/agent-onboarding/commission.test.mjs scripts/agent-onboarding/notifications.test.mjs`. Tests exercise duplicate and unauthorized submission denial, mock provider accept/failure/misconfiguration, persisted retry bounds/claims, committed status, approved certificate issue/revoke, private correction and review, and no disclosure of sensitive fields in emails. Browser harness is local with synthetic records, mocked Google/Firebase/provider, and no external network or live payments. It exercises actual registration, status, correction submit/review, accepted email receipt, friendly Firebase error handling, 375/768/1280 widths, native PDF issuance/download and ledger controls.
