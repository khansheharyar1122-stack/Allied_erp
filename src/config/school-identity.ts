/**
 * School identity — the ONE place to change the school's name, short code, logo and the
 * example e-mail domain shown in form placeholders.
 *
 * The values below are intentionally the previous school's name and logo, kept temporarily
 * until the new school's branding is ready (see SETUP-CHECKLIST.md). Edit them here; the
 * login page, sidebar, portals, mark sheets, fee vouchers, report cards, e-mails and API
 * fallbacks all read from this file.
 *
 * Contact details (address, phone, e-mail, principal, campus) are NOT set here. They are
 * per-school data stored in Firestore and entered by an admin in Admin → Settings; printed
 * vouchers and report cards read them from there.
 *
 * Keep this file free of secrets: it is bundled into the browser.
 */
export const SCHOOL_IDENTITY = {
  /** Short school name used in headers, fallbacks and e-mails. */
  shortName: "Allied School",
  /** Full application name (browser tab title, login page, e-mails). */
  appName: "Allied School Management System",
  /** Compact name shown in auth-page footers. */
  systemName: "Allied School System",
  /** Short code shown on lesson plans / mark sheets and used as the default student-login prefix. */
  shortCode: "ASD",
  /** Name printed on mark sheets, e.g. "Allied School (ASD)". */
  printName: "Allied School (ASD)",
  /** Student and teacher portal titles. */
  studentPortalName: "Allied Student Portal",
  teacherPortalName: "Allied Teacher App",
  /** Default domain for generated student login IDs and form placeholders. */
  defaultLoginDomain: "alliedschool.edu",
  logo: {
    /** App/UI logo (login, sidebar, favicon). */
    app: "/images/logo.png",
    /** Official logo printed on fee vouchers, report cards and mark sheets. */
    official: "/images/allied-schools-logo.jpeg",
    alt: "Allied School Logo",
  },
} as const;
