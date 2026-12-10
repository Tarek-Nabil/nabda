// Nabda Search Page (React JavaScript Only)
import React from "react";
import { useSearchParams } from "react-router-dom";
import { SearchForm } from "../components/forms/SearchForm";
import { EmergencyNote, DemoBadge } from "../components/common/CommonBits";
import { DEFAULT_FILTERS, EQUIPMENT_OPTIONS } from "../utils/constants";

export function Search() {
  const [searchParams] = useSearchParams();

  const initialFilters = {
    area: searchParams.get("area") || DEFAULT_FILTERS.area,
    type: searchParams.get("type") || DEFAULT_FILTERS.type,
    sort: searchParams.get("sort") || DEFAULT_FILTERS.sort,
  };
  for (const eq of EQUIPMENT_OPTIONS) {
    initialFilters[eq.key] = searchParams.get(eq.key) === "true";
  }

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-lg-9">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <EmergencyNote />
          </div>
          <div className="mb-2 text-start">
            <DemoBadge />
          </div>
          <SearchForm initial={initialFilters} />
        </div>
      </div>
    </div>
  );
}
