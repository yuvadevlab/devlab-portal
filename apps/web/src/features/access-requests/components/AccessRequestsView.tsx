"use client";

/**
 * @file apps/web/src/features/access-requests/components/AccessRequestsView.tsx
 * @description Admin console view listing incoming app access/demo requests with approve/reject actions.
 * @module @devlab/portal-web/features/access-requests/components
 */

import React, { useCallback, useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { Badge, Button, Input, Text, UIHeading } from "@devlab-portal/ui";
import { API_BASE_URL, getAuthToken } from "@/lib/api-client";
import { API_ROUTES } from "@/lib/constants/routes";
import { ACCESS_REQUESTS_COPY } from "@/lib/ui-copy/access-requests";

export interface AccessRequestRecord {
  id: string;
  appId: string;
  name: string;
  email: string;
  primaryGoal: string | null;
  notes: string | null;
  status: "PENDING" | "APPROVED" | "REJECTED";
  createdAt: string;
}

export const AccessRequestsView: React.FC = () => {
  const copy = ACCESS_REQUESTS_COPY.ADMIN;
  const [items, setItems] = useState<AccessRequestRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [appFilter, setAppFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadRequests = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const token = getAuthToken();
      const params = new URLSearchParams();
      if (appFilter.trim()) params.set("appId", appFilter.trim());
      if (statusFilter) params.set("status", statusFilter);
      const query = params.toString();
      const url = `${API_BASE_URL.replace(/\/+$/, "")}${API_ROUTES.ACCESS_REQUESTS}${query ? `?${query}` : ""}`;

      const response = await fetch(url, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });

      if (!response.ok) {
        setError(copy.ERROR_LOAD);
        return;
      }

      const data = (await response.json()) as AccessRequestRecord[];
      setItems(Array.isArray(data) ? data : []);
    } catch {
      setError(copy.ERROR_LOAD);
    } finally {
      setLoading(false);
    }
  }, [appFilter, statusFilter, copy.ERROR_LOAD]);

  useEffect(() => {
    void loadRequests();
  }, [loadRequests]);

  const handleReview = async (id: string, status: "APPROVED" | "REJECTED") => {
    setBusyId(id);
    setError(null);
    try {
      const token = getAuthToken();
      const url = `${API_BASE_URL.replace(/\/+$/, "")}${API_ROUTES.ACCESS_REQUEST_BY_ID(id)}`;
      const response = await fetch(url, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ status }),
      });

      if (!response.ok) {
        setError(copy.ERROR_REVIEW);
        return;
      }

      await loadRequests();
    } catch {
      setError(copy.ERROR_REVIEW);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section className="portal-page-stack">
      <div className="portal-page-header">
        <div>
          <UIHeading as="h1">{copy.TITLE}</UIHeading>
          <Text color="muted">{copy.SUBTITLE}</Text>
        </div>
        <Button variant="outline" size="sm" onClick={() => void loadRequests()} disabled={loading}>
          <RefreshCw size={14} />
          <span>{copy.REFRESH}</span>
        </Button>
      </div>

      <div className="dl-flex dl-gap-3 dl-items-center">
        <Input
          type="text"
          value={appFilter}
          onChange={(e) => setAppFilter(e.target.value)}
          placeholder={copy.FILTER_APP_PLACEHOLDER}
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="dl-select-trigger"
          aria-label={copy.COLUMNS.STATUS}
        >
          <option value="">{copy.FILTER_ALL_STATUS}</option>
          <option value="PENDING">PENDING</option>
          <option value="APPROVED">APPROVED</option>
          <option value="REJECTED">REJECTED</option>
        </select>
      </div>

      {error && <Text role="alert">{error}</Text>}
      {loading && <Text color="muted">{copy.LOADING}</Text>}
      {!loading && items.length === 0 && <Text color="muted">{copy.EMPTY}</Text>}

      {!loading && items.length > 0 && (
        <div className="dl-table-wrap">
          <table className="dl-table">
            <thead>
              <tr>
                <th>{copy.COLUMNS.APP}</th>
                <th>{copy.COLUMNS.REQUESTER}</th>
                <th>{copy.COLUMNS.GOAL}</th>
                <th>{copy.COLUMNS.NOTES}</th>
                <th>{copy.COLUMNS.STATUS}</th>
                <th>{copy.COLUMNS.CREATED}</th>
                <th>{copy.COLUMNS.ACTIONS}</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id}>
                  <td>{item.appId}</td>
                  <td>
                    <div>{item.name}</div>
                    <Text variant="body-sm" color="muted">
                      {item.email}
                    </Text>
                  </td>
                  <td>{item.primaryGoal || copy.EMPTY_CELL}</td>
                  <td>{item.notes || copy.EMPTY_CELL}</td>
                  <td>
                    <Badge
                      variant={
                        item.status === "APPROVED"
                          ? "success"
                          : item.status === "REJECTED"
                            ? "destructive"
                            : "secondary"
                      }
                    >
                      {item.status}
                    </Badge>
                  </td>
                  <td>{new Date(item.createdAt).toLocaleDateString()}</td>
                  <td>
                    {item.status === "PENDING" ? (
                      <div className="dl-flex dl-gap-2">
                        <Button
                          size="sm"
                          disabled={busyId === item.id}
                          onClick={() => void handleReview(item.id, "APPROVED")}
                        >
                          {copy.ACTION_APPROVE}
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={busyId === item.id}
                          onClick={() => void handleReview(item.id, "REJECTED")}
                        >
                          {copy.ACTION_REJECT}
                        </Button>
                      </div>
                    ) : (
                      copy.EMPTY_CELL
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};
