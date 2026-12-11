"use client"

import { isApiError } from "@workspace/api"
import { CrudList, CrudRow } from "@workspace/dashboard/crud"
import { localizedLabel } from "@workspace/i18n"
import { useLocale, useTranslations } from "next-intl"

import { RetiredBadge } from "../retired-badge"
import { LookupForm } from "./lookup-form"
import { LOOKUP_KINDS, type LookupKindName } from "./lookup-kinds"
import type { Lookup } from "./lookup-schema"

const keyOf = (item: Lookup) => item.id ?? ""

/** The texts a search looks through: the code and every name */
const searchable = (item: Lookup) =>
  [item.code, item.name, item.label, item.label_fr, item.label_ar]
    .filter(Boolean)
    .join(" ")
    .toLowerCase()

/** /catalog's specialties or conditions: search, add, edit, retire, delete */
export function LookupSection({ kind }: { kind: LookupKindName }) {
  const t = useTranslations(`Catalog.${kind}`)
  const tCatalog = useTranslations("Catalog")
  const locale = useLocale()
  const { icon, list, remove } = LOOKUP_KINDS[kind]
  const labelOf = (item: Lookup) => localizedLabel(item, locale)

  return (
    <CrudList<Lookup>
      texts={{
        add: t("add"),
        list: t("list"),
        searchLabel: t("searchLabel"),
        searchPlaceholder: t("searchPlaceholder"),
        empty: t("empty"),
        noMatch: (search) => t("noMatch", { search }),
      }}
      icon={icon}
      load={list}
      getKey={keyOf}
      compare={(a, b) => labelOf(a).localeCompare(labelOf(b), locale)}
      matches={(item, search) =>
        searchable(item).includes(search.trim().toLowerCase())
      }
      renderRow={(item, { edit, removed }) => (
        <CrudRow
          title={labelOf(item)}
          detail={<span dir="ltr">{item.code}</span>}
          badges={
            !item.is_active && (
              <RetiredBadge>{tCatalog("retired")}</RetiredBadge>
            )
          }
          onEdit={edit}
          remove={
            remove && {
              title: t("deleteTitle", { name: labelOf(item) }),
              description: t("deleteDescription"),
              onConfirm: async () => {
                await remove.run(keyOf(item))
                removed()
              },
              errorMessage: (error) =>
                isApiError(error) && error.code === remove.inUseError
                  ? t("inUse")
                  : null,
            }
          }
        />
      )}
      renderForm={(props) => <LookupForm kind={kind} {...props} />}
    />
  )
}
