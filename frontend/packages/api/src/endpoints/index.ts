// One file per backend area (auth, specialists, ...), each a factory taking an ApiClient
export {
  createAdminApi,
  type AdminApi,
  type AdminSpecialistListParams,
  type UserListParams,
} from "./admin"
export { createAuthApi, type AuthApi } from "./auth"
export { createConditionsApi, type ConditionsApi } from "./conditions"
export { createCountriesApi, type CountriesApi } from "./countries"
export { createCredentialsApi, type CredentialsApi } from "./credentials"
export {
  createDiscoveryApi,
  searchQuery,
  type DiscoveryApi,
  type FieldFilter,
  type FilterOperator,
  type SpecialistSearchParams,
} from "./discovery"
export { createLocationsApi, type LocationsApi } from "./locations"
export { createReviewsApi, type ReviewsApi } from "./reviews"
export { createSpecialistsApi, type SpecialistsApi } from "./specialists"
export { createSpecialtiesApi, type SpecialtiesApi } from "./specialties"
export {
  createSyndicatesApi,
  type SpecialistListParams,
  type SyndicatesApi,
} from "./syndicates"
export { withQuery, type QueryParams } from "./query"
export type { CallOptions } from "./types"
