// Request and response shapes from the backend contract (openapi.yaml).
// Regenerate src/generated/openapi.ts with `pnpm --filter @workspace/api generate`
// whenever the backend changes the spec. JSON keys stay snake_case, as on the wire.
import type { components } from "./generated/openapi"

type Schemas = components["schemas"]

/** Any schema from the contract by name, e.g. Schema<"SpecialistProfile"> */
export type Schema<Name extends keyof Schemas> = Schemas[Name]

export type Role = Schemas["Role"]
export type SignupRole = Schemas["SignupRole"]
/** Locales the backend accepts (email language). Same values as @workspace/i18n. */
export type ApiLocale = Schemas["Locale"]

export type SignupRequest = Schemas["SignupRequest"]
export type SignupResponse = Schemas["SignupResponse"]
export type VerifyOtpRequest = Schemas["VerifyOtpRequest"]
export type PasswordSetupResponse = Schemas["PasswordSetupResponse"]
export type ResendOtpRequest = Schemas["ResendOtpRequest"]
export type SetPasswordRequest = Schemas["SetPasswordRequest"]
export type LoginRequest = Schemas["LoginRequest"]
export type SessionResponse = Schemas["SessionResponse"]
export type ForgotPasswordRequest = Schemas["ForgotPasswordRequest"]
export type ResetPasswordRequest = Schemas["ResetPasswordRequest"]

export type SpecialistResponse = Schemas["SpecialistResponse"]
export type Gender = Schemas["Gender"]
export type SpecialistVerificationStatus =
  Schemas["SpecialistVerificationStatus"]
export type SpecialistOnboardingRequest = Schemas["SpecialistOnboardingRequest"]
export type SpecialistUpdateRequest = Schemas["SpecialistUpdateRequest"]
/** A specialist's public text (title, headline, bio) in one locale */
export type SpecialistProfileResponse = Schemas["SpecialistProfileResponse"]
export type SpecialistProfileWriteRequest =
  Schemas["SpecialistProfileWriteRequest"]
export type SyndicateSummary = Schemas["SyndicateSummary"]
/** A syndicate with its contact details and owner (staff and admins) */
export type SyndicateResponse = Schemas["SyndicateResponse"]
export type SyndicateCreateRequest = Schemas["SyndicateCreateRequest"]
export type SyndicateUpdateRequest = Schemas["SyndicateUpdateRequest"]
/** A staff member of a syndicate; exactly one per syndicate is the owner */
export type SyndicateStaffResponse = Schemas["SyndicateStaffResponse"]
export type SyndicateStaffInviteRequest = Schemas["SyndicateStaffInviteRequest"]
export type UserSummary = Schemas["UserSummary"]
export type UserDetail = Schemas["UserDetail"]
export type UserPage = Schemas["UserPage"]
export type UserUpdateRequest = Schemas["UserUpdateRequest"]
export type AdminInviteRequest = Schemas["AdminInviteRequest"]

/** A stored public image: its URL changes on every upload */
export type ImageResponse = Schemas["ImageResponse"]

export type CredentialType = Schemas["CredentialType"]
export type CredentialStatus = Schemas["CredentialsVerificationStatus"]
export type CredentialResponse = Schemas["CredentialResponse"]
/** The fields of a credential (create and edit); the document is sent apart */
export type CredentialFields = Schemas["CredentialUpdateRequest"]
/** A short-lived link to a private document: open it, never store it */
export type DocumentAccessResponse = Schemas["DocumentAccessResponse"]

export type Country = Schemas["Country"]
export type CountryWriteRequest = Schemas["CountryWriteRequest"]
/** A condition specialists can treat, named in each locale (label, label_fr, label_ar) */
export type Condition = Schemas["Condition"]
export type ConditionWriteRequest = Schemas["ConditionWriteRequest"]
export type SpecialistLocation = Schemas["SpecialistLocation"]
export type SpecialistLocationWriteRequest =
  Schemas["SpecialistLocationWriteRequest"]
export type WeekDay = Schemas["WeekDay"]
/** One opening window on one weekday, "HH:mm" to "HH:mm" */
export type SpecialistAvailability = Schemas["SpecialistAvailability"]
export type SpecialistAvailabilityWriteRequest =
  Schemas["SpecialistAvailabilityWriteRequest"]

/** A specialty (speech therapy, ...), named in each locale like a condition */
export type Specialty = Schemas["Specialty"]
export type SpecialtyWriteRequest = Schemas["SpecialtyWriteRequest"]
/** What anyone sees of a verified specialist, in the locale asked for */
export type SpecialistPublicProfile = Schemas["SpecialistPublicProfile"]
/** What a visitor did on a public profile: opened it, or tapped WhatsApp */
export type AnalyticsEventType = Schemas["AnalyticsEventType"]
export type AnalyticsEventRequest = Schemas["AnalyticsEventRequest"]
/** A specialist's figures over a span of days (views, unique visitors, WhatsApp clicks) */
export type AnalyticsPeriod = Schemas["AnalyticsPeriod"]
/** One Beirut calendar day of those figures */
export type AnalyticsDailyRow = Schemas["AnalyticsDailyRow"]
export type AnalyticsSummaryResponse = Schemas["AnalyticsSummaryResponse"]
/** The specialist dashboard's summary: who, verification, last 7 and 30 days */
export type DashboardResponse = Schemas["DashboardResponse"]
/** A verified, unexpired credential, with the syndicate that verified it */
export type PublicCredential = Schemas["PublicCredential"]
/** One specialist in search results, with the one location that matched */
export type SpecialistSearchResult = Schemas["SpecialistSearchResult"]
export type SpecialistSearchPage = Schemas["SpecialistSearchPage"]
/** A specialist as their syndicate's staff (and admins) list them */
export type SpecialistManagementRow = Schemas["SpecialistManagementRow"]
export type SpecialistManagementPage = Schemas["SpecialistManagementPage"]
export type UserStatus = Schemas["UserStatus"]
