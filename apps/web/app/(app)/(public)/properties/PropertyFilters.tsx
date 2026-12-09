import { Button, Checkbox, NumberField, Select, TextField, type SelectOption } from '@estate/ui';
import { ADDED_WITHIN_WINDOWS, LISTING_TYPES, type PropertySearch } from '@estate/validators';
import { NearMeButton } from './NearMeButton.js';
import { ADDED_WITHIN_LABELS, LISTING_TYPE_LABELS } from './search-params.js';

/**
 * EPIC-F catalogue filter bar (master spec §C.10). A plain GET `<form>` whose
 * controls are native `<select>` / number inputs, so the entire surface is
 * server-rendered and works without JavaScript — the URL is the single source of
 * truth (submitting navigates to `/properties?…`, which resets to page 1 because
 * the form carries no `page` field). Filters/sort are applied together on submit.
 *
 * Price inputs are in pounds (£), the unit a customer thinks in; the route
 * converts to the pence the column stores.
 */

const SALE_TYPE_OPTIONS: SelectOption[] = [
  { value: '', label: 'Buy or rent' },
  { value: 'sale', label: 'For sale' },
  { value: 'rent', label: 'To rent' },
];

const LISTING_TYPE_OPTIONS: SelectOption[] = [
  { value: '', label: 'Any type' },
  ...LISTING_TYPES.map((type) => ({ value: type, label: LISTING_TYPE_LABELS[type] })),
];

const SORT_OPTIONS: SelectOption[] = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'price_asc', label: 'Price (low to high)' },
  { value: 'price_desc', label: 'Price (high to low)' },
];

const RADIUS_OPTIONS: SelectOption[] = [
  { value: '', label: 'Any distance' },
  ...[1, 3, 5, 10, 15].map((n) => ({ value: String(n), label: String(n) })),
];

const UNIT_OPTIONS: SelectOption[] = [
  { value: 'mi', label: 'Miles' },
  { value: 'km', label: 'Km' },
];

/** §C.10 advanced filter — the "added to site" window options. */
const ADDED_WITHIN_OPTIONS: SelectOption[] = [
  { value: '', label: 'Anytime' },
  ...ADDED_WITHIN_WINDOWS.map((window) => ({
    value: window,
    label: `Last ${ADDED_WITHIN_LABELS[window]}`,
  })),
];

/** "Any … / 1+ / 2+ / …" options for a minimum bedroom/bathroom count. */
function minCountOptions(noun: string): SelectOption[] {
  return [
    { value: '', label: `Any ${noun}` },
    ...[1, 2, 3, 4, 5].map((n) => ({ value: String(n), label: `${n}+` })),
  ];
}

/** Default-value for a numeric Select, '' when the filter is unset. */
function countValue(value: number | undefined): string {
  return value != null ? String(value) : '';
}

export interface PropertyFiltersProps {
  /** The currently-applied filters, used to pre-fill each control. */
  current: PropertySearch;
}

export function PropertyFilters({ current }: PropertyFiltersProps) {
  return (
    <form
      method="get"
      action="/properties"
      aria-label="Filter properties"
      className="mb-8 flex flex-col gap-6"
    >
      {/* Primary filters — always visible. */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <TextField
          name="location"
          label="Location"
          placeholder="Town or postcode"
          defaultValue={current.location ?? ''}
        />
        <Select
          name="saleType"
          label="Buy or rent"
          options={SALE_TYPE_OPTIONS}
          defaultValue={current.saleType ?? ''}
        />
        <Select
          name="listingType"
          label="Property type"
          options={LISTING_TYPE_OPTIONS}
          defaultValue={current.listingType ?? ''}
        />
        <Select
          name="bedroomsMin"
          label="Bedrooms"
          options={minCountOptions('beds')}
          defaultValue={countValue(current.bedroomsMin)}
        />
        <NumberField
          name="priceMin"
          label="Min price (£)"
          min={0}
          step={1000}
          defaultValue={current.priceMin}
        />
        <NumberField
          name="priceMax"
          label="Max price (£)"
          min={0}
          step={1000}
          defaultValue={current.priceMax}
        />
        <Select name="sort" label="Order by" options={SORT_OPTIONS} defaultValue={current.sort} />
      </div>

      {/* Advanced filters (§C.10: bathrooms, radius, added-to-site window, New Homes).
          A native <details> disclosure declutters the bar into an on-demand drawer —
          "More filters" on mobile and desktop alike. It stays no-JS: a CLOSED <details>
          still submits its controls, so the URL remains the single source of truth. */}
      <details className="group border-divider border-t pt-4">
        <summary className="t-body-md text-brand-primary inline-flex min-h-[var(--size-touch-target-min)] cursor-pointer list-none items-center gap-2 [&::-webkit-details-marker]:hidden">
          <span>More filters</span>
          <span aria-hidden="true">▾</span>
        </summary>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Select
            name="bathroomsMin"
            label="Bathrooms"
            options={minCountOptions('baths')}
            defaultValue={countValue(current.bathroomsMin)}
          />
          <Select
            name="radius"
            label="Distance"
            options={RADIUS_OPTIONS}
            defaultValue={current.radius != null ? String(current.radius) : ''}
          />
          <Select name="unit" label="Unit" options={UNIT_OPTIONS} defaultValue={current.unit} />
          <Select
            name="addedWithin"
            label="Added to site"
            options={ADDED_WITHIN_OPTIONS}
            defaultValue={current.addedWithin ?? ''}
          />
          <div className="flex items-end">
            <Checkbox
              name="newHomesOnly"
              label="New homes only"
              defaultChecked={current.newHomesOnly ?? false}
            />
          </div>
        </div>
      </details>

      {/* Coordinates for radius search — populated by "Search near me" (browser geolocation). */}
      <input type="hidden" name="lat" defaultValue={current.lat ?? ''} />
      <input type="hidden" name="lng" defaultValue={current.lng ?? ''} />

      {/* Action row: the two distinct actions (geolocation search vs apply-filters) are
          stacked full-width on mobile for easy tapping; a right-aligned auto-width row
          above sm. */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
        <NearMeButton className="w-full sm:w-auto" />
        <Button type="submit" className="w-full sm:w-auto">
          Apply filters
        </Button>
      </div>
    </form>
  );
}
