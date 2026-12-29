/**
 * @file apps/web/src/app/(dashboard)/access-requests/page.tsx
 * @description Admin console route for reviewing app access and demo requests.
 * @module @devlab/portal-web/app/(dashboard)/access-requests
 */

import React from "react";
import { AccessRequestsView } from "@/features/access-requests/components/AccessRequestsView";

export default function AccessRequestsPage(): React.JSX.Element {
  return <AccessRequestsView />;
}
